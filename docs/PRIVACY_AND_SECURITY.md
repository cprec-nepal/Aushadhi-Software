# Aushadhi — Privacy & Security Notes

This document summarises what data Aushadhi stores, where it goes, how it is protected, and what remains to be done before real patient-facing operation. It complements [../PUBLISHING.md](../PUBLISHING.md) and [ADMIN_GUIDE.md](ADMIN_GUIDE.md).

> Aushadhi is a pilot-stage inventory/dispensing prototype. Passing tests or using HTTPS does not make it a certified clinical, tax or regulatory system. Complete local legal/privacy review, a security review, and a facility sign-off before entering real operational data.

---

## 1. Data inventory

### Browser (demo and client side in accounts mode)

| Storage key | Contents | Sensitivity |
|---|---|---|
| `aushadhi.facility.v1` (localStorage) | Facility workspaces: medicine catalog, batches, transactions (reference, recipient, notes), requisitions, bills (patient type, reference, and — only if identified checkout is enabled — name and phone), PAN/VAT numbers, VAT rate | Operational + potentially personal |
| `aushadhi.offline-grants.v1` (localStorage) | Signed offline JWT per facility (contains user id, email, facility id, role, expiry) | Credential-like |
| `aushadhi.pending.v1` (localStorage) | Unsynced snapshot payloads awaiting upload | Operational |
| `aushadhi.revisions.v1` (localStorage) | Last known server revision per facility | Low |
| `aushadhi.auth-meta.v1` (localStorage) | Email, display name, preferred facility | Personal (minimal) |
| `aushadhi.auth-config.v1` (localStorage) | Cached `/api/config` (includes the public key) | Public |
| `aushadhi.access.v1` (sessionStorage) | 15-minute access token | Credential |

Local storage is **not encrypted** and is readable by anyone with access to that browser profile. Use managed devices with disk encryption and screen locks.

### Server (accounts mode)

| Table | Contents |
|---|---|
| `users` | id, email, display name, bcrypt password hash, optional `google_sub`, status, system role, timestamps |
| `facilities` | id, name, district, status, plan, licence expiry, created_at |
| `memberships` | user ↔ facility with role and status |
| `invitations` | facility, email, role, SHA-256 token hash, expiry, accepted_at, created_by |
| `facility_snapshots` | One row per facility: revision, full JSON payload, updated_by, updated_at |
| `sheet_outbox` | Queue of privacy-minimised payloads for Sheets mirroring, attempts, last_error |

### Server logs
Errors are logged to stdout/stderr (`err.stack` for 5xx and Sheets mirror retries). Request bodies, passwords and tokens are not logged. Avoid putting personal data into URLs.

---

## 2. What is privacy-minimised

`sanitizeSheetsPayload` strips from every newly mirrored snapshot:

- Bill fields: patient type, patient name, patient phone, patient reference, PAN/VAT numbers, batch allocation
- Transaction fields: reference, recipient, notes, `synced`/`user`
- Medicine fields: none beyond removing unknown properties (notes are not part of the schema)
- Keeps: version, facility name, updatedAt, medicines (id, name, form, code, composition, unit, minStock, monthlyUse, unitCost, mrp, lastMovement, batches), transactions (id, medicineId, type, quantity, batch, company, at), requisitions (metadata + items), bills (totals, VAT rate, payment method, item names/quantities/prices), billing profile VAT rate only

`Code.gs` report tabs additionally omit any patient details and free-text transaction references, and select only the latest **complete** revision per facility.

**Caveat:** rows written to `AushadhiSync` by older versions may still contain patient fields. Review and clear historical rows before sharing the spreadsheet. The spreadsheet must remain private.

---

## 3. Authentication and authorization controls

- Passwords are bcrypt-hashed (cost 12); minimum 12 characters; no plaintext storage or logging.
- Access tokens: HS256 JWT, 15-minute expiry, stored in `sessionStorage` (cleared when the tab/browser closes), sent as `Authorization: Bearer`.
- Every authenticated API request reloads the user's status, memberships and facility status from PostgreSQL: blocking a user or membership, or expiring a licence, takes effect at the next online request.
- Roles enforced server-side per route (see [ADMIN_GUIDE.md](ADMIN_GUIDE.md#1-roles-and-permissions)).
- Invitations are random 32-byte tokens stored only as SHA-256 hashes, single-use, email-bound, 7-day expiry.
- Authentication endpoints are rate-limited (12 requests / 15 min / IP).
- Offline grants are RS256-signed JWTs verified in the browser with the public key from `/api/config`; they are facility- and role-scoped and expire within `OFFLINE_GRANT_DAYS` (max 30) or the licence expiry, whichever is sooner.
- Production configuration is validated at startup; unsafe settings abort startup (see [INSTALL.md](INSTALL.md)).
- CORS is limited to exact configured origins; `helmet` sets standard security headers (`x-powered-by` off; CSP disabled because the app uses inline scripts).
- The API trusts one reverse-proxy hop (`trust proxy = 1`) for rate limiting.
- Static serving ignores dotfiles and returns 404 for `/server/*`.

### Known limitations
- No multi-factor authentication, session revocation list, or refresh tokens. Logout clears client storage; a stolen access token is valid up to 15 minutes.
- Offline grants cannot be revoked before expiry on a disconnected device — up to 30 days. This requires explicit facility acceptance.
- Blocking a platform admin's account is prevented for self; there is no four-eyes approval.
- No account lockout beyond the IP rate limit; no captcha.
- No password-reset or email-verification delivery; operators must handle recovery out-of-band (e.g. re-invite/provision).
- No field-level encryption at rest in PostgreSQL; rely on host/volume encryption and database access controls.
- Browser storage is unencrypted and tamperable; a determined user can modify local data (demo mode has no server at all).
- The service worker caches only public shell assets; `/api` responses are never cached.

---

## 4. Patient data handling

- Checkout defaults to **anonymous**; **patient reference only** stores just a facility token. Both are acceptable for routine use.
- **Patient details** (name, optional phone) are optional and disabled in production (`PATIENT_IDENTIFIERS_ENABLED=false` and `/api/config` returns `patientIdentifiersEnabled:false`); production rejects snapshots containing them.
- In demo/development mode identified checkout stores name/phone in plain localStorage and includes them in the local bills CSV export. Do not enter real patient details until encrypted storage, access control and retention are designed and reviewed.
- Aushadhi does not collect diagnoses, clinical notes or prescriptions. It is not an electronic health record or prescribing system.
- Snapshots contain free-text `reference`, `recipient` and `notes` fields on transactions. Staff should not type patient identifiers there; the Sheets mirror strips these fields, but PostgreSQL and local storage keep them.
- CSV exports are plain files on the device — store them according to facility policy and delete when no longer needed.

### Recommended facility policy (minimum)
1. Keep identified checkout disabled; use references.
2. Staff do not type patient names/phones into notes, references or recipients.
3. Managed devices only, with screen lock and full-disk encryption; shared device profiles avoided.
4. Clear browser site data on device handover or loss (see [MANUAL.md](MANUAL.md#13-data-storage-backup-and-device-handover)).
5. Restrict the Google spreadsheet and review/clear historical rows.
6. Define retention and deletion for snapshots, backups and exports.

---

## 5. Deployment hardening checklist

- [ ] `NODE_ENV=production`, `AUTH_REQUIRED=true`, `ALLOW_SELF_SIGNUP=false`, `PATIENT_IDENTIFIERS_ENABLED=false`
- [ ] Strong `POSTGRES_PASSWORD`, `JWT_SECRET` (≥ 32 bytes), matching RSA-2048 offline keys from `scripts/generate-secrets.sh`
- [ ] `PUBLIC_APP_URL` and `CORS_ORIGINS` are exact HTTPS origins; HTTPS enforced with HSTS at the proxy
- [ ] `BIND_ADDRESS=127.0.0.1`; database not reachable from the internet; `DATABASE_SSL=true` for remote DB with certificate verification on
- [ ] `.env`, `secrets.generated.env`, service-account JSON excluded from Git (`*.env` ignored) and stored in a secret manager
- [ ] Unique, strong passwords for `platform_admin` and facility owners; bootstrap run interactively once
- [ ] Google Sheets kept private, shared only with the service account and authorized staff; historical rows reviewed
- [ ] Automated encrypted off-site backups with a tested restore
- [ ] Monitoring for `/api/health`, backups, Sheets queue and certificate expiry
- [ ] Facility privacy notice, consent/lawful basis, data-controller/processor roles, retention and incident reporting agreed with local advisers (see [../PUBLISHING.md](../PUBLISHING.md))

---

## 6. Incident response

1. Contain: block the account/facility (Platform users / Licensed facilities); rotate `JWT_SECRET` and offline keys; rotate the DB password/service-account key.
2. Assess: which data (snapshots, Sheets rows, local device storage, backups) and which people were exposed; consider the 30-day offline window.
3. Notify: facility data controller, privacy contact and (if required) the regulator, per your agreement.
4. Remediate: patch, restore from a verified backup if data was altered, force re-sign-in.
5. Review: post-incident notes, update this document and controls.

---

## 7. Reporting a problem

Contact CPREC Nepal at <mailto:info@cprecnepal.org.np> (do not include patient data or credentials in the report). Repository: <https://github.com/cprec-nepal/Aushadhi-Software>.
