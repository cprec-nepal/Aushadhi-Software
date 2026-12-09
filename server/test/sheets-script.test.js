const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const scriptSource = fs.readFileSync(path.join(__dirname, '../../Code.gs'), 'utf8');
const context = vm.createContext({
  Utilities: { formatDate: () => '2026-12-08' },
  Session: { getScriptTimeZone: () => 'UTC' },
  console
});
vm.runInContext(scriptSource, context, { filename: 'Code.gs' });

function sourceSheet(rows) {
  return { getDataRange: () => ({ getValues: () => rows }) };
}

test('Apps Script mirror reader reassembles latest complete snapshot and ignores retry duplicates', () => {
  const header = ['mirror_key', 'facility_id', 'facility_name', 'revision', 'created_at', 'chunk', 'payload_json'];
  const rows = [header,
    ['outbox-1-1', 'facility-a', 'Facility A', 1, '2026-01-01T00:00:00.000Z', '1/2', '{"facility":"Facility A","medicines":[],"transactions":'],
    // A retried append with the same mirror key must not overwrite its first payload chunk.
    ['outbox-1-1', 'facility-a', 'Facility A', 1, '2026-01-01T00:00:00.000Z', '1/2', 'invalid duplicate'],
    ['outbox-1-2', 'facility-a', 'Facility A', 1, '2026-01-01T00:00:00.000Z', '2/2', '[]}'],
    // Newer but incomplete revisions must not replace the last complete snapshot.
    ['outbox-2-1', 'facility-a', 'Facility A', 2, '2026-01-02T00:00:00.000Z', '1/2', '{"facility":"new",']
  ];
  const snapshots = context.readLatestSnapshots_(sourceSheet(rows));
  assert.equal(snapshots.length, 1);
  assert.equal(snapshots[0].revision, 1);
  assert.equal(snapshots[0].payload.facility, 'Facility A');
  assert.deepEqual(Array.from(snapshots[0].payload.medicines), []);
});

test('Bills report produces one non-identifying row per bill', () => {
  const result = context.buildReportData_([{
    facilityId: 'facility-a', facilityName: 'Facility A', revision: 4,
    createdAt: '2026-12-08T00:00:00.000Z',
    payload: {
      facility: 'Facility A', medicines: [],
      transactions: [{ id: 'tx-1', medicineId: 'med-1', type: 'issue', quantity: 1, reference: 'PATIENT-REF', recipient: 'Patient Name', notes: 'private note', at: '2026-12-08T00:30:00Z' }],
      requisitions: [], bills: [{
        number: 'BILL-2026-0001', createdAt: '2026-12-08T01:00:00.000Z',
        patientName: 'Private Person', patientPhone: '9800000000', patientReference: 'SECRET-REF',
        items: [{ code: 'PAR-500', name: 'Paracetamol', quantity: 2, unit: 'Tablet' }],
        subtotal: 100, discount: 5, vatRate: 13, vat: 12.35, total: 107.35, paymentMethod: 'Cash'
      }]
    }
  }]);
  assert.equal(result.bills.length, 1);
  assert.equal(result.bills[0][2], 'BILL-2026-0001');
  assert.equal(result.bills[0][5], 2);
  assert.equal(result.bills[0][10], 107.35);
  assert.doesNotMatch(JSON.stringify({ bills: result.bills, transactions: result.transactions }), /Private Person|9800000000|SECRET-REF|PATIENT-REF|Patient Name|private note/);
});
