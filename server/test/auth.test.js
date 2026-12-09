process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-123456';
process.env.OFFLINE_GRANT_DAYS = '30';
const { publicKey, privateKey } = require('node:crypto').generateKeyPairSync('rsa', { modulusLength: 2048 });
process.env.OFFLINE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' });
process.env.OFFLINE_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' });
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { issueOffline, issueAccess, sanitizeSheetsPayload } = require('../src/server');

test('offline grant is facility-scoped, role-scoped and expires in at most 30 days', () => {
  const grant = issueOffline({ id: 'user-1', email: 'keeper@example.org' }, 'facility-1', 'storekeeper');
  const claims = jwt.verify(grant, process.env.OFFLINE_PUBLIC_KEY, { algorithms: ['RS256'], issuer: 'aushadhi-api', audience: 'aushadhi-offline' });
  assert.equal(claims.sub, 'user-1');
  assert.equal(claims.facility, 'facility-1');
  assert.equal(claims.role, 'storekeeper');
  assert.equal(claims.license, 'premium');
  assert.ok(claims.exp - claims.iat <= 30 * 24 * 60 * 60);
});

test('Sheets mirror strips patient identifiers and free-text transaction fields', () => {
  const clean = sanitizeSheetsPayload({
    facility: 'Facility A',
    billingProfile: { panNumber: 'PRIVATE-PAN', vatNumber: 'PRIVATE-VAT', vatRate: 13 },
    transactions: [{ id: 'tx-1', medicineId: 'med-1', type: 'issue', quantity: 1, reference: 'PATIENT-REF', recipient: 'Patient Name', notes: 'private note', batch: 'B-1', at: '2026-12-08T00:00:00Z' }],
    bills: [{ number: 'BILL-1', patientName: 'Patient Name', patientPhone: '9800000000', patientReference: 'PATIENT-REF', items: [{ name: 'Paracetamol', quantity: 1, unitPrice: 10 }], total: 10 }]
  });
  const serialized = JSON.stringify(clean);
  assert.doesNotMatch(serialized, /Patient Name|9800000000|PATIENT-REF|PRIVATE-PAN|PRIVATE-VAT|private note/);
  assert.equal(clean.billingProfile.vatRate, 13);
  assert.equal(clean.transactions[0].batch, 'B-1');
  assert.equal(clean.bills[0].items[0].name, 'Paracetamol');
});

test('online access token carries only currently assigned facility IDs', () => {
  const token = issueAccess({ id: 'user-1', email: 'keeper@example.org', system_role: 'user' }, [
    { id: 'active-1', facility_status: 'active', membership_status: 'active' },
    { id: 'blocked-2', facility_status: 'blocked', membership_status: 'active' },
    { id: 'blocked-membership', facility_status: 'active', membership_status: 'blocked' }
  ]);
  const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'aushadhi-api', audience: 'aushadhi-app' });
  assert.deepEqual(claims.facilities, ['active-1']);
  assert.equal(claims.type, 'access');
});
