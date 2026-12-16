#!/usr/bin/env node
'use strict';
/* End-to-end smoke check for the Aushadhi browser app.
 * Runs index.html + auth.js + app.js inside jsdom (installed on demand) in
 * demo mode and exercises the main workflows, asserting the UI renders and
 * no runtime errors occur. Usage: npm run smoke
 */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const jsdomPath = (() => {
  try { return require.resolve('jsdom'); }
  catch { return path.join(root, 'node_modules', 'jsdom'); }
})();

async function main() {
  let JSDOM;
  try {
    ({ JSDOM, VirtualConsole } = require(jsdomPath));
  } catch {
    console.error('jsdom is required for the smoke check. Run: npm install --no-save jsdom');
    process.exit(2);
  }
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(`jsdomError: ${e.message}`));
  vc.on('error', (...a) => errors.push(`console.error: ${a.join(' ')}`));
  vc.on('warn', (...a) => errors.push(`console.warn: ${a.join(' ')}`));
  vc.on('info', () => {});
  const dom = new JSDOM(html, { url: 'https://aushadhi-software.cprecnepal.org.np/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const { window } = dom;
  window.fetch = async () => ({ ok: false, json: async () => ({}) });
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  window.URL.createObjectURL = () => 'blob:smoke';
  window.URL.revokeObjectURL = () => {};
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.open = () => ({ document: { write() {}, close() {} }, focus() {}, print() {}, closed: false });
  window.HTMLAnchorElement.prototype.click = function () {};
  window.print = () => {};
  window.confirm = () => true;
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true });
  for (const file of ['auth.js', 'app.js']) {
    try { window.eval(fs.readFileSync(path.join(root, file), 'utf8')); }
    catch (e) { errors.push(`eval ${file}: ${e.stack}`); }
  }
  await new Promise(r => setTimeout(r, 500));
  const d = window.document;
  const results = [];
  const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); };

  check('page title loaded', /Aushadhi/.test(d.title), d.title);
  check('demo mode: no auth gate blocking', d.getElementById('authGate').hidden === true);
  check('dashboard metrics rendered', d.getElementById('totalItems').textContent === '20' && d.getElementById('barChart').children.length === 4,
    `items=${d.getElementById('totalItems').textContent} bars=${d.getElementById('barChart').children.length}`);
  check('attention list populated', d.getElementById('attentionList').children.length > 0, `${d.getElementById('attentionList').children.length} entries`);
  check('inventory table rendered', d.querySelectorAll('#inventoryRows tr').length === 20, `${d.querySelectorAll('#inventoryRows tr').length} rows`);
  check('transaction table rendered', d.querySelectorAll('#transactionRows tr').length > 0, `${d.querySelectorAll('#transactionRows tr').length} rows`);
  check('billing catalog rendered', d.getElementById('billingCatalog').children.length === 20, `${d.getElementById('billingCatalog').children.length} items`);
  check('patient privacy notice wired', (d.getElementById('billingPrivacyText')?.textContent || '').length > 20);

  // Interactions
  d.querySelector('.nav-link[data-view="billing"]').click();
  d.querySelector('#billingCatalog [data-add-med]')?.click();
  check('billing cart accepts an item', d.getElementById('cartCount').textContent === '1', d.getElementById('cartCount').textContent);

  // VAT guard then valid checkout at 0% VAT
  d.getElementById('vatRate').value = '0';
  d.getElementById('vatRate').dispatchEvent(new window.Event('input', { bubbles: true }));
  d.getElementById('patientType').value = 'anonymous';
  d.getElementById('patientType').dispatchEvent(new window.Event('change', { bubbles: true }));
  d.getElementById('checkoutButton').click();
  await new Promise(r => setTimeout(r, 100));
  check('anonymous checkout succeeds', d.querySelectorAll('#billHistoryRows tr').length === 1 && !d.getElementById('billingError').textContent,
    `rows=${d.querySelectorAll('#billHistoryRows tr').length} err=${d.getElementById('billingError').textContent}`);

  // Stock receipt via modal
  d.getElementById('quickReceive').click();
  const medSel = d.getElementById('formMedicine');
  medSel.value = medSel.options[0].value;
  d.getElementById('formQuantity').value = '10';
  d.getElementById('formBatch').value = 'SMOKE-B1';
  d.getElementById('formExpiry').value = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  d.getElementById('formCompany').value = 'Smoke Pharma';
  d.getElementById('movementForm').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 100));
  check('stock receipt saves and closes modal', d.getElementById('modalBackdrop').hidden === true, d.getElementById('formError').textContent);

  // Requisition + CSV reports
  d.querySelector('.nav-link[data-view="requisitions"]').click();
  d.getElementById('buildReq').click();
  await new Promise(r => setTimeout(r, 100));
  check('requisition created', d.getElementById('reqHistory').children.length === 1, `${d.getElementById('reqHistory').children.length} records`);
  d.querySelector('.nav-link[data-view="reports"]').click();
  for (const b of d.querySelectorAll('.report-button')) b.click();
  check('report buttons export without error', errors.length === 0);

  // Persistence
  const stored = JSON.parse(window.localStorage.getItem('aushadhi.facility.v1') || '{}');
  const facility = stored.facilities && Object.values(stored.facilities)[0];
  check('localStorage persists facility data', !!facility && facility.bills.length === 1 && facility.requisitions.length === 1,
    `bills=${facility?.bills?.length} reqs=${facility?.requisitions?.length}`);

  check('no runtime errors', errors.length === 0, errors.join(' | '));

  let failed = 0;
  for (const r of results) {
    console.log(`${r.ok ? 'ok' : 'FAIL'} - ${r.name}${r.detail ? ` (${r.detail})` : ''}`);
    if (!r.ok) failed++;
  }
  console.log(`\nSmoke summary: ${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
}

let VirtualConsole;
main().catch(e => { console.error(e); process.exit(1); });
