/**
 * Aushadhi reporting-sheet generator for a spreadsheet bound Apps Script project.
 *
 * Input: privacy-minimized append-only AushadhiSync report snapshots written by the API.
 * PostgreSQL remains the system of record. This script materializes the newest complete
 * snapshot per facility into report tabs and excludes patient and free-text identifiers.
 */
const AUSHADHI_SHEETS_ = {
  source: 'AushadhiSync',
  dashboard: 'Dashboard',
  facilities: 'Facility Register',
  medicines: 'Medicine Stock',
  batches: 'Batch Register',
  transactions: 'Transactions',
  requisitions: 'Requisitions',
  bills: 'Bills',
  readme: 'Read Me'
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Aushadhi Reports')
    .addItem('Generate / refresh report tabs', 'generateAushadhiWorkbook')
    .addToUi();
}

/** Run from the Aushadhi Reports menu after the API has written AushadhiSync rows. */
function generateAushadhiWorkbook() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) {
    ui.alert('A report refresh is already running. Please wait a moment and try again.');
    return;
  }
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const source = spreadsheet.getSheetByName(AUSHADHI_SHEETS_.source);
    if (!source) throw new Error('AushadhiSync was not found. Configure the API Sheets mirror first.');

    const snapshots = readLatestSnapshots_(source);
    if (!snapshots.length) throw new Error('No complete facility snapshots were found. Existing report tabs were left untouched.');
    const reportData = buildReportData_(snapshots);
    assertReportSize_(reportData);
    writeDashboard_(spreadsheet, reportData, snapshots);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.facilities,
      ['Facility', 'Facility ID', 'Latest revision', 'Latest mirror timestamp'], reportData.facilities);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.medicines,
      ['Facility', 'Facility ID', 'Medicine ID', 'Item code', 'Medicine', 'Form', 'Composition', 'Unit', 'Usable stock', 'Minimum stock', 'Monthly use', 'Cost price (NPR)', 'MRP (NPR)', 'Batch count', 'Stock status'], reportData.medicines);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.batches,
      ['Facility', 'Facility ID', 'Medicine code', 'Medicine', 'Batch number', 'Manufacturer', 'Quantity', 'Unit', 'Received date', 'Expiry date', 'Unit cost (NPR)', 'Batch status'], reportData.batches);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.transactions,
      ['Facility', 'Facility ID', 'Transaction ID', 'Date/time', 'Type', 'Medicine code', 'Medicine', 'Quantity', 'Unit', 'Batch', 'Company'], reportData.transactions);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.requisitions,
      ['Facility', 'Facility ID', 'Requisition number', 'Date/time', 'Status', 'District', 'Medicine code', 'Medicine', 'Form', 'Composition', 'Stock at request', 'Quantity requested', 'Unit'], reportData.requisitions);
    writeTable_(spreadsheet, AUSHADHI_SHEETS_.bills,
      ['Facility', 'Facility ID', 'Bill number', 'Date/time', 'Items (no patient details)', 'Quantity', 'Subtotal (NPR)', 'Discount (NPR)', 'VAT rate (%)', 'VAT (NPR)', 'Bill total (NPR)', 'Payment method'], reportData.bills);
    writeReadMe_(spreadsheet);
    SpreadsheetApp.flush();
    ui.alert('Aushadhi reports are ready',
      'Updated report tabs from the latest complete snapshot for ' + snapshots.length + ' facility/facilities. Patient and free-text transaction details are excluded from generated reports.',
      ui.ButtonSet.OK);
  } catch (error) {
    console.error('Aushadhi report refresh failed:', error);
    ui.alert('Aushadhi report refresh failed', String(error.message || error) + ' Source tab was not modified. Check the report tabs and rerun after correcting the issue.', ui.ButtonSet.OK);
  } finally {
    lock.releaseLock();
  }
}

/** Deduplicates retries, reassembles chunks, then selects the newest complete revision per facility. */
function readLatestSnapshots_(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(value => String(value).trim().toLowerCase());
  const col = {};
  headers.forEach((name, index) => { col[name] = index; });
  ['mirror_key', 'facility_id', 'facility_name', 'revision', 'created_at', 'chunk', 'payload_json'].forEach(name => {
    if (col[name] === undefined) throw new Error('AushadhiSync is missing expected column: ' + name);
  });

  const revisions = {};
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const facilityId = String(row[col.facility_id] || '').trim();
    const revision = Number(row[col.revision]);
    const mirrorKey = String(row[col.mirror_key] || '').trim();
    const chunkLabel = String(row[col.chunk] || '').trim();
    if (!facilityId || !mirrorKey || !Number.isFinite(revision) || !chunkLabel) continue;
    const chunkMatch = /^(\d+)\/(\d+)$/.exec(chunkLabel);
    if (!chunkMatch) continue;
    const chunkIndex = Number(chunkMatch[1]);
    const chunkCount = Number(chunkMatch[2]);
    if (chunkIndex < 1 || chunkCount < 1 || chunkIndex > chunkCount) continue;

    const key = facilityId + ':' + revision;
    if (!revisions[key]) {
      revisions[key] = {
        facilityId: facilityId,
        facilityName: String(row[col.facility_name] || ''),
        revision: revision,
        createdAt: row[col.created_at] || '',
        expectedChunks: chunkCount,
        chunks: {},
        mirrorKeys: {}
      };
    }
    const group = revisions[key];
    if (group.expectedChunks !== chunkCount || group.mirrorKeys[mirrorKey]) continue;
    group.mirrorKeys[mirrorKey] = true;
    if (group.chunks[chunkIndex] === undefined) group.chunks[chunkIndex] = String(row[col.payload_json] || '');
  }

  const latestByFacility = {};
  Object.keys(revisions).forEach(key => {
    const group = revisions[key];
    const indices = Object.keys(group.chunks).map(Number).sort((a, b) => a - b);
    if (indices.length !== group.expectedChunks) return;
    for (let i = 1; i <= group.expectedChunks; i++) if (group.chunks[i] === undefined) return;
    let payload;
    try {
      payload = JSON.parse(indices.map(index => group.chunks[index]).join(''));
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
          !Array.isArray(payload.medicines) || !Array.isArray(payload.transactions)) return;
    } catch (error) {
      console.warn('Skipping invalid AushadhiSync revision ' + key + ': ' + error.message);
      return;
    }
    const candidate = {
      facilityId: group.facilityId,
      facilityName: group.facilityName || payload.facility || '',
      revision: group.revision,
      createdAt: group.createdAt,
      payload: payload
    };
    const current = latestByFacility[group.facilityId];
    if (!current || candidate.revision > current.revision ||
        (candidate.revision === current.revision && String(candidate.createdAt) > String(current.createdAt))) {
      latestByFacility[group.facilityId] = candidate;
    }
  });
  return Object.keys(latestByFacility).map(id => latestByFacility[id])
    .sort((a, b) => a.facilityName.localeCompare(b.facilityName));
}

function buildReportData_(snapshots) {
  const data = { facilities: [], medicines: [], batches: [], transactions: [], requisitions: [], bills: [], summaries: [] };
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Etc/UTC', 'yyyy-MM-dd');
  snapshots.forEach(snapshot => {
    const state = snapshot.payload || {};
    const facility = snapshot.facilityName || state.facility || 'Unnamed facility';
    const medicines = Array.isArray(state.medicines) ? state.medicines : [];
    const transactions = Array.isArray(state.transactions) ? state.transactions : [];
    const requisitions = Array.isArray(state.requisitions) ? state.requisitions : [];
    const bills = Array.isArray(state.bills) ? state.bills : [];
    let usableUnits = 0;
    let lowStockItems = 0;
    let expiredBatches = 0;

    medicines.forEach(medicine => {
      const batches = Array.isArray(medicine.batches) ? medicine.batches : [];
      const usable = batches.reduce((sum, batch) => {
        const quantity = number_(batch.quantity);
        return sum + (String(batch.expiry || '') >= today ? quantity : 0);
      }, 0);
      const minimum = number_(medicine.minStock);
      usableUnits += usable;
      if (usable < minimum) lowStockItems++;
      data.medicines.push([
        facility, snapshot.facilityId, medicine.id || '', medicine.code || '', medicine.name || '',
        medicine.form || '', medicine.composition || '', medicine.unit || '', usable, minimum,
        number_(medicine.monthlyUse), number_(medicine.unitCost), number_(medicine.mrp), batches.length,
        usable <= 0 ? 'Out of stock' : usable < minimum ? 'Low stock' : 'Adequate'
      ]);
      batches.forEach(batch => {
        const expired = !!batch.expiry && String(batch.expiry) < today;
        if (expired && number_(batch.quantity) > 0) expiredBatches++;
        data.batches.push([
          facility, snapshot.facilityId, medicine.code || '', medicine.name || '', batch.number || '',
          batch.manufacturer || '', number_(batch.quantity), medicine.unit || '', batch.received || '',
          batch.expiry || '', number_(batch.unitCost ?? medicine.unitCost),
          expired ? 'Expired' : number_(batch.quantity) > 0 ? 'In date' : 'Depleted'
        ]);
      });
    });

    transactions.forEach(transaction => {
      const medicine = medicines.find(item => String(item.id) === String(transaction.medicineId)) || {};
      data.transactions.push([
        facility, snapshot.facilityId, transaction.id || '', transaction.at || '', transaction.type || '',
        medicine.code || '', medicine.name || '', number_(transaction.quantity), medicine.unit || '',
        transaction.batch || '', transaction.company || ''
      ]);
    });

    requisitions.forEach(requisition => {
      (Array.isArray(requisition.items) ? requisition.items : []).forEach(item => {
        const medicine = medicines.find(entry => String(entry.id) === String(item.medicineId)) || item;
        data.requisitions.push([
          facility, snapshot.facilityId, requisition.number || '', requisition.createdAt || '',
          requisition.status || '', requisition.district || '', medicine.code || item.code || '',
          medicine.name || item.name || '', medicine.form || item.form || '',
          medicine.composition || item.composition || '', number_(item.stockAtRequest),
          number_(item.quantity), medicine.unit || item.unit || ''
        ]);
      });
    });

    bills.forEach(bill => {
      const items = Array.isArray(bill.items) ? bill.items : [];
      data.bills.push([
        facility, snapshot.facilityId, bill.number || '', bill.createdAt || '',
        items.map(item => (item.name || item.code || 'Medicine') + ' × ' + number_(item.quantity)).join('; '),
        items.reduce((sum, item) => sum + number_(item.quantity), 0), number_(bill.subtotal),
        number_(bill.discount), number_(bill.vatRate), number_(bill.vat), number_(bill.total),
        bill.paymentMethod || ''
      ]);
    });

    const profile = state.billingProfile || {};
    data.facilities.push([facility, snapshot.facilityId, snapshot.revision, snapshot.createdAt]);
    data.summaries.push({
      facility: facility,
      facilityId: snapshot.facilityId,
      revision: snapshot.revision,
      medicineCount: medicines.length,
      usableUnits: usableUnits,
      lowStockItems: lowStockItems,
      expiredBatches: expiredBatches,
      transactionCount: transactions.length,
      requisitionCount: requisitions.length,
      billCount: bills.length,
      billedTotal: bills.reduce((sum, bill) => sum + number_(bill.total), 0),
      vatRate: number_(profile.vatRate)
    });
  });
  return data;
}

function assertReportSize_(data) {
  const maxRowsPerTab = 100000;
  const maxCells = 1500000;
  let cells = 0;
  Object.keys(data).forEach(key => {
    if (!Array.isArray(data[key])) return;
    if (data[key].length > maxRowsPerTab) throw new Error(key + ' report exceeds the safe limit of ' + maxRowsPerTab + ' rows. Use a database reporting pipeline for this volume.');
    data[key].forEach(row => { cells += row.length; });
  });
  if (cells > maxCells) throw new Error('The generated workbook exceeds the safe cell limit. Use a database reporting pipeline for this volume.');
}

function writeDashboard_(spreadsheet, data, snapshots) {
  const sheet = getOrCreateSheet_(spreadsheet, AUSHADHI_SHEETS_.dashboard);
  resetReportSheet_(sheet);
  sheet.getRange('A1:B1').merge().setValue('Aushadhi · Facility stock and activity');
  sheet.getRange('A1:B1').setBackground('#1f5b45').setFontColor('#ffffff').setFontWeight('bold').setFontSize(16);
  sheet.getRange('A2:B2').merge().setValue('Generated ' + new Date().toLocaleString() + ' · newest complete mirrored revision per facility');
  sheet.getRange('A2:B2').setFontColor('#60736a').setFontSize(10);
  const summaries = data.summaries;
  const metrics = [
    ['Metric', 'Value'],
    ['Facilities', summaries.length],
    ['Distinct medicine records', summaries.reduce((n, item) => n + item.medicineCount, 0)],
    ['Usable stock units', summaries.reduce((n, item) => n + item.usableUnits, 0)],
    ['Items below minimum', summaries.reduce((n, item) => n + item.lowStockItems, 0)],
    ['Expired batches with stock', summaries.reduce((n, item) => n + item.expiredBatches, 0)],
    ['Recorded transactions', summaries.reduce((n, item) => n + item.transactionCount, 0)],
    ['Bill total (NPR)', summaries.reduce((n, item) => n + item.billedTotal, 0)]
  ];
  sheet.getRange(4, 1, metrics.length, 2).setValues(metrics);
  styleHeader_(sheet.getRange(4, 1, 1, 2));
  sheet.getRange('A13:I13').setValues([['Facility', 'Facility ID', 'Revision', 'Medicine records', 'Usable units', 'Below minimum', 'Expired batches', 'Transactions', 'Bill total (NPR)']]);
  styleHeader_(sheet.getRange('A13:I13'));
  const rows = summaries.map(item => [item.facility, item.facilityId, item.revision, item.medicineCount,
    item.usableUnits, item.lowStockItems, item.expiredBatches, item.transactionCount, item.billedTotal]);
  if (rows.length) sheet.getRange(14, 1, rows.length, 9).setValues(rows.map(safeRow_));
  sheet.setFrozenRows(4);
  sheet.setColumnWidth(1, 240);
  sheet.setColumnWidths(2, 8, 145);
  sheet.getRange('A12').setValue('Latest complete facility snapshots: ' + snapshots.length);
  sheet.getRange('A12').setFontColor('#60736a');
  if (rows.length) sheet.getRange(13, 1, rows.length + 1, 9).createFilter();
}

function writeTable_(spreadsheet, name, headers, rows) {
  const sheet = getOrCreateSheet_(spreadsheet, name);
  resetReportSheet_(sheet);
  const allRows = [headers].concat(rows.map(safeRow_));
  sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  styleHeader_(sheet.getRange(1, 1, 1, headers.length));
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);
  sheet.getRange(1, 1, allRows.length, headers.length).setWrap(true);
  sheet.autoResizeColumns(1, headers.length);
  if (allRows.length > 1) sheet.getRange(1, 1, allRows.length, headers.length).createFilter();
}

function writeReadMe_(spreadsheet) {
  const sheet = getOrCreateSheet_(spreadsheet, AUSHADHI_SHEETS_.readme);
  resetReportSheet_(sheet);
  const rows = [
    ['Aushadhi reporting workbook', 'Details'],
    ['Refresh', 'Use Aushadhi Reports → Generate / refresh report tabs.'],
    ['Data source', 'AushadhiSync append-only, privacy-minimized report mirror. The script selects the latest complete revision per facility and ignores duplicate mirror keys. PostgreSQL remains authoritative.'],
    ['Tabs', 'Dashboard, Facility Register, Medicine Stock, Batch Register, Transactions, Requisitions, Bills.'],
    ['Privacy', 'Generated reports omit patient fields and free-text transaction references. Restrict the entire workbook, including AushadhiSync, because the raw source may contain older snapshots or sensitive operational data.'],
    ['Authority', 'PostgreSQL remains the source of truth. These tabs are reporting views; do not edit them as operational inventory records.'],
    ['Scale', 'The generator enforces conservative row and cell limits. Use a database reporting pipeline for larger organizations or high-volume facilities.'],
    ['Refresh safety', 'Running the generator clears and rebuilds only the named report tabs. AushadhiSync is read-only.'],
    ['Access control', 'Restrict spreadsheet and Apps Script access to authorized staff; apply retention and backup policies.']
  ];
  sheet.getRange(1, 1, rows.length, 2).setValues(rows.map(safeRow_));
  styleHeader_(sheet.getRange(1, 1, 1, 2));
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 170);
  sheet.setColumnWidth(2, 760);
  sheet.getRange(1, 1, rows.length, 2).setWrap(true);
  sheet.autoResizeRows(1, rows.length);
}

function resetReportSheet_(sheet) {
  const filter = sheet.getFilter();
  if (filter) filter.remove();
  sheet.getDataRange().getMergedRanges().forEach(range => range.breakApart());
  sheet.clear();
}

function getOrCreateSheet_(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function styleHeader_(range) {
  range.setBackground('#1f5b45').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
}

function safeRow_(row) {
  return row.map(value => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string' && /^[=+@]/.test(value)) return "'" + value;
    return value;
  });
}

function number_(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
