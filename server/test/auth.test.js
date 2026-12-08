process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-123456';
process.env.OFFLINE_GRANT_DAYS = '30';
const { publicKey, privateKey } = require('node:crypto').generateKeyPairSync('rsa', { modulusLength: 2048 });
process.env.OFFLINE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' });
process.env.OFFLINE_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' });
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { issueOffline, issueAccess } = require('../src/server');

test('offline grant is facility-scoped, role-scoped and expires in at most 30 days', () => {
  const grant = issueOffline({ id: 'user-1', email: 'keeper@example.org' }, 'facility-1', 'storekeeper');
  const claims = jwt.verify(grant, process.env.OFFLINE_PUBLIC_KEY, { algorithms: ['RS256'], issuer: 'aushadhi-api', audience: 'aushadhi-offline' });
  assert.equal(claims.sub, 'user-1');
  assert.equal(claims.facility, 'facility-1');
  assert.equal(claims.role, 'storekeeper');
  assert.equal(claims.license, 'premium');
  assert.ok(claims.exp - claims.iat <= 30 * 24 * 60 * 60);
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
