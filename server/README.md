# Aushadhi API and account setup

The browser demo previously stored facility data only in `localStorage`. This API adds an online service foundation: PostgreSQL is authoritative; Google Sheets receives an append-only, privacy-minimized reporting mirror. The mirror excludes patient identifiers and free-text stock-movement references from new revisions; it is not a full backup or the transaction source of truth because concurrent inventory writes need database transactions and revision checks.

## Services and capabilities

- `POST /api/auth/login`: email/password login.
- `POST /api/auth/google`: accepts a Google Identity Services ID token.
- `POST /api/auth/register`: optional first-owner/facility registration; disabled unless `ALLOW_SELF_SIGNUP=true`.
- `GET /api/auth/me`, `POST /api/auth/password`: session validation and password change.
- `POST /api/auth/offline-verify`: online validation helper; offline app tickets are locally signature-verifiable with the published public key.
- `GET/PUT /api/facilities/:facilityId/snapshot`: facility-scoped snapshot sync with optimistic `If-Match` revisions. Conflicts return HTTP 409.
- `GET/POST /api/facilities/:facilityId/members`, `PATCH .../members/:userId`, and `POST /api/facilities/:facilityId/invitations`: facility owner/admin membership, role, block/restore and invitation management. Ownership cannot be changed through the membership route.
- `GET /api/admin/users?q=...`, `PATCH /api/admin/users/:userId`, `GET /api/admin/facilities`, and `PATCH /api/admin/facilities/:facilityId`: platform-admin directory, account block/restore, facility block/restore, plan and licence-expiry controls.
- `GET /api/admin/sheets-status`: mirror queue health for a platform admin.
- `GET /api/health`, `GET /api/config`: health and non-secret browser auth configuration.

The Administration view is shown to signed-in online platform admins and facility owners/admins. Facility membership controls remain facility-scoped; platform-admin controls require the `platform_admin` system role. Offline sessions do not expose administration because changes require server-side authorization.

Passwords are bcrypt-hashed. Online access tokens expire after 15 minutes and each API request re-checks user and facility membership status. Offline tickets use the configured asymmetric private key and are limited to 30 days. Blocking an account or membership takes effect on its next online API request; a disconnected device cannot learn about a block until it reconnects or the local ticket expires. Snapshot edits made offline are queued locally and only uploaded if the remote revision is unchanged. Conflicts are surfaced, never last-write-wins merged.

## Local setup

### Docker Compose (recommended for a reproducible pilot)

Requires Docker Engine and the Compose plugin. The compose stack runs PostgreSQL privately, waits for its health check, applies the idempotent schema migration, then serves the app/API on port 3000.

```sh
cp .env.example .env
# Generate strong secrets and replace every CHANGE_ME value before starting.
openssl rand -base64 48
openssl rand -hex 32  # PostgreSQL password, URL-safe for DATABASE_URL
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out offline-private.pem
openssl pkey -in offline-private.pem -pubout -out offline-public.pem
# Encode PEM contents with literal \\n between lines in .env; see below.
docker compose up --build -d
```

The root `.env.example` is a production template: replace the example HTTPS host in `PUBLIC_APP_URL` and `CORS_ORIGINS`, use private secrets, and keep `ALLOW_SELF_SIGNUP=false`. The app binds to `127.0.0.1` by default; terminate TLS at a maintained reverse proxy. For local development only, set `NODE_ENV=development`, `PUBLIC_APP_URL=http://localhost:3000`, `CORS_ORIGINS=http://localhost:3000`, and `ALLOW_SELF_SIGNUP=true`. Production startup validates auth, database, HTTPS origin, signing-key, and privacy settings. Patient-identifying checkout is disabled; snapshots containing patient names or phone numbers are rejected in production.

For localhost-only use, `PUBLIC_APP_URL` and `CORS_ORIGINS` may use `http://localhost:3000`. For a deployed facility service, put the app behind an HTTPS reverse proxy, set both values to its exact HTTPS origin, and do not expose PostgreSQL publicly. Use private deployment secrets rather than committing `.env`. Production self-signup is disabled. Run the one-time platform administrator bootstrap after the database migration:

```sh
cd server && npm run bootstrap:admin
# Or, with Docker Compose: docker compose exec api npm run bootstrap:admin
```

The bootstrap prompts for a password without echo and refuses if a platform admin already exists. A platform admin can onboard a facility with a 30-day trial, assign an existing user as owner, or create a seven-day owner invitation. Invitation and password-reset email delivery are not built in; share invite links only through an approved secure channel.

### Run the API directly

Requires Node.js 22+ and PostgreSQL 14+. Copy `server/.env.example` to `server/.env`, configure it, run `npm ci`, `npm run db:migrate`, and `npm start`. Set `DATABASE_SSL=true` when connecting to a managed PostgreSQL service that requires TLS (and verify its CA rather than disabling certificate checks). The static app must be served from the same origin as the API.


For local signing keys:

```sh
openssl rand -base64 48
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out offline-private.pem
openssl pkey -in offline-private.pem -pubout -out offline-public.pem
```

Set `OFFLINE_PRIVATE_KEY` and `OFFLINE_PUBLIC_KEY` to the PEM content in `.env` (replace newlines with literal `\n`). Keep the private key secret and back it up securely. Set `AUTH_REQUIRED=true` in the server environment. The app must be served from this Node server or a same-origin HTTPS reverse proxy so `/api` requests reach it. Never expose the database or service-account private key to the browser.

## Email/password and Google sign-in

Set `ALLOW_SELF_SIGNUP=true` only during controlled bootstrap if users should create the first owner account and facility. Turn it off again for invite-only operation. Configure a Google OAuth **Web application** client and its authorized origins in Google Cloud; set the matching client ID in `GOOGLE_CLIENT_ID`. The browser login offers Google sign-in when configured. Facility owners/admins can invite staff through `POST /api/facilities/:facilityId/invitations`; set `PUBLIC_APP_URL` to create a seven-day invite link. The link recipient can create an email/password account or accept with Google sign-in. Existing accounts can be added via the members endpoint. Promote the initial platform administrator through a controlled database operation after verifying the operator identity, for example `UPDATE users SET system_role='platform_admin' WHERE email='verified-admin@example.org';` in a secure SQL session; do not expose public admin signup.

Invite links are returned to the admin once in the Administration view and are not emailed by the starter. Share them through an approved secure channel. This starter does not deliver password-reset emails or invitation emails. Account recovery workflows must be integrated with a trusted mail provider before production rollout.

## Google Sheets mirror

Create a Google spreadsheet and a service account with access to it. Set `GOOGLE_SHEETS_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` on the server. The service account key stays server-side. The API creates the `AushadhiSync` sheet tab and a header row, then mirrors every committed snapshot revision through a retrying Postgres outbox. Rows include a deterministic `outbox-<id>-<chunk>` key; large privacy-minimized JSON report snapshots are split into chunks. Reassemble a report snapshot by facility ID and revision, sorting chunks and joining their payload cells. Restrict spreadsheet sharing to authorized staff; the mirror contains facility operational data and older rows created before identifier redaction may contain patient fields. Review and clear any such historical rows before enabling sharing. The database remains authoritative if the sheet is unavailable.

Google API quotas and sheet size limits apply. Keep the spreadsheet private and use access reviews/retention policies. Sheets append requests are not a transactional ledger and mirror retries can produce duplicate keys if the network fails after the append succeeded; de-duplicate by `mirror_key` during downstream reporting.

### Generate reporting tabs with Apps Script

`Code.gs` in the repository is a bound Google Apps Script report generator. Create/open the spreadsheet used for `GOOGLE_SHEETS_ID`, choose **Extensions → Apps Script**, paste the contents of `Code.gs` into the project, save, then reload the spreadsheet and choose **Aushadhi Reports → Generate / refresh report tabs**. Authorize the script when prompted. It reads the latest complete snapshot per facility from `AushadhiSync`, deduplicates mirror retries, and rebuilds `Dashboard`, `Facility Register`, `Medicine Stock`, `Batch Register`, `Transactions`, `Requisitions`, `Bills`, and `Read Me`. It never edits `AushadhiSync`; report tabs are cleared and regenerated on each run, and an empty/invalid source is rejected before the refresh. It enforces conservative volume limits and prevents overlapping refresh runs. Generated reports omit patient details and free-text movement references. Keep the entire workbook private: older source rows can contain data mirrored before redaction was added, so review/clear those rows before sharing.

## Offline and privacy caveats

The offline grant is signed and the client verifies it with the public key cached from `/api/config`. A 30-day grant is an explicit maximum revocation delay, not immediate revocation. The app's business data is currently kept in browser localStorage, which is not encrypted and is accessible to anyone using that browser profile. Install only on managed facility devices, use OS disk encryption and screen locks, avoid identified patient records, and clear browser data safely when a device changes hands. A hardened deployment still needs encrypted IndexedDB, device key management, backup/recovery, audited operational procedures, HTTPS, tested restore, and a conflict reconciliation UI.

The online snapshot API is implemented, but this starter does not yet supply a full organization IAM console or robust field-level merge for concurrent offline changes. Test account provisioning, role enforcement, backups, Sheets mirror recovery, and facility data reconciliation in a staging deployment before using operational or patient information.

## Tests

```sh
npm test
npm audit --omit=dev
```
