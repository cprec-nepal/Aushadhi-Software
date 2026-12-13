process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-123456';
process.env.OFFLINE_GRANT_DAYS = '30';
const { publicKey, privateKey } = require('node:crypto').generateKeyPairSync('rsa', { modulusLength: 2048 });
process.env.OFFLINE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' });
process.env.OFFLINE_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' });
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { issueOffline, issueAccess, sanitizeSheetsPayload, validateProductionConfig, productionSnapshotPrivacyError } = require('../src/server');

function validProductionConfig(overrides = {}) {
  return {
    NODE_ENV: 'production', JWT_SECRET: process.env.JWT_SECRET,
    DATABASE_URL: 'postgres://aushadhi:secret@db:5432/aushadhi', DATABASE_SSL: 'true',
    AUTH_REQUIRED: 'true', ALLOW_SELF_SIGNUP: 'false',
    PUBLIC_APP_URL: 'https://aushadhi.example.org', CORS_ORIGINS: 'https://aushadhi.example.org',
    OFFLINE_PRIVATE_KEY: process.env.OFFLINE_PRIVATE_KEY, OFFLINE_PUBLIC_KEY: process.env.OFFLINE_PUBLIC_KEY,
    ...overrides
  };
}

test('production startup validation accepts secure baseline config and rejects unsafe launch settings', () => {
  assert.equal(validateProductionConfig(validProductionConfig()), true);
  assert.throws(() => validateProductionConfig(validProductionConfig({ AUTH_REQUIRED: 'false' })), /AUTH_REQUIRED must be true/);
  assert.throws(() => validateProductionConfig(validProductionConfig({ PUBLIC_APP_URL: 'http://aushadhi.example.org', CORS_ORIGINS: 'http://aushadhi.example.org' })), /HTTPS/);
  assert.throws(() => validateProductionConfig(validProductionConfig({ ALLOW_SELF_SIGNUP: 'true' })), /ALLOW_SELF_SIGNUP must be false/);
  assert.throws(() => validateProductionConfig(validProductionConfig({ PATIENT_IDENTIFIERS_ENABLED: 'true' })), /Patient-identifying checkout/);
});

test('production snapshot validation blocks patient names and phone numbers but permits references', () => {
  const production = { NODE_ENV: 'production' };
  assert.match(productionSnapshotPrivacyError({ bills: [{ patientName: 'Patient' }] }, production), /disabled in production/);
  assert.match(productionSnapshotPrivacyError({ bills: [{ patient_phone: '9800000000' }] }, production), /disabled in production/);
  assert.equal(productionSnapshotPrivacyError({ bills: [{ patientReference: 'TOKEN-1', patientName: '', patientPhone: '' }] }, production), null);
  assert.equal(productionSnapshotPrivacyError({ bills: [{ patientName: 'Development test' }] }, { NODE_ENV: 'development' }), null);
});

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
