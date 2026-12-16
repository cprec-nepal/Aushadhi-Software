# Aushadhi — Administrator Guide

For the platform operator, facility owners and facility admins running Aushadhi with the API (accounts mode). For everyday use of the screens see [MANUAL.md](MANUAL.md); for the operating procedure see [SOP.md](SOP.md); for installation see [INSTALL.md](INSTALL.md).

---

## 1. Roles and permissions

### System roles (`users.system_role`)

| Role | Meaning |
|---|---|
| `user` | Normal account |
| `platform_admin` | Operator-level administrator: onboard/block facilities, block/restore any account, view Sheets queue health |

### Facility membership roles (`memberships.role`)

| Role | Read facility data | Save snapshots (`PUT /snapshot`) | Receive offline grant | Manage members & invitations | Administration view |
|---|---|---|---|---|---|
| **owner** | yes | yes | yes | yes | yes |
| **admin** | yes | yes | yes | yes | yes |
| **pharmacist** | yes | yes | yes | no | no |
| **storekeeper** | yes | yes | yes | no | no |
| **viewer** | yes | no | no | no | no |

- Membership status is `active` or `blocked`; a blocked membership cannot access that facility.
- A facility with status `blocked` or an expired `license_expires_at` is rejected on every online request (`This facility licence has expired…`).
- The **owner** role cannot be changed through the members API; ownership transfer is a manual database operation performed by the operator.
- Offline grants are issued only to `owner`, `admin`, `pharmacist`, `storekeeper` and only while the licence is valid.

---

## 2. Onboarding a facility

1. Sign in as a `platform_admin` and open **Administration**.
2. **Onboard a facility** — enter facility / organisation name (2–120 chars), district and owner email.
3. The facility is created on the **trial** plan with a **30-day** licence (`NOW() + INTERVAL '30 days'`).
4. The owner email:
   - **Has an account** → owner membership is created immediately; tell them to sign in again.
   - **Has no account** → a 7-day owner invitation is created and a link `https://<PUBLIC_APP_URL>/#invite=<token>` is displayed once. Copy and share it over an approved secure channel (the app does not email it).
5. If the owner email belongs to a blocked account, onboarding is refused.

The new facility starts **empty** (no demo medicines) so staff must add the real catalog and opening stock.

To lift the trial limits later: **Licensed facilities** → choose plan (`trial` / `standard` / `premium`), set the licence expiry date, then **Save**. **Caution:** the row **Save** button submits plan, expiry **and a status toggle** together — for an active facility it asks to confirm blocking access. To change plan or expiry without toggling access, call `PATCH /api/admin/facilities/:facilityId` with only `plan` and/or `licenseExpiresAt` ([API.md](API.md)), or restore the facility immediately after saving.

---

## 3. Inviting and managing staff

*Facility owner or admin, for the currently selected facility.*

- **Invite staff** — email + role (`admin`, `pharmacist`, `storekeeper`, `viewer`). A 7-day invitation link is created and shown once. If the email already has an account, the API returns 409; assign the existing account via the members endpoint instead.
- **Facility members** table — shows name, email, role and status:
  - Change role with the dropdown (cannot change the owner).
  - **Block** / **Restore** toggles membership status for this facility.
- Invitations are single-use, tied to the email address, expire after 7 days, and are stored hashed (SHA-256) in `invitations`.
- Accepting an invitation (`POST /api/auth/accept-invite`) requires the matching email and a password of at least 12 characters; it creates the user and membership atomically.

### Account-wide controls (platform admin)
- **Platform users** — search, view role/facility count/status, **Block account** / **Restore account**. You cannot block your own platform-admin account. Blocking prevents every online API request (`403 This account is blocked or unavailable`) but cannot revoke a device that stays offline until its grant expires.
- **Licensed facilities** — block/restore the facility and edit plan/expiry (the **Save** button couples plan/expiry with the status toggle — see section 2).

---

## 4. Security model in practice

| Protection | Behaviour |
|---|---|
| Passwords | bcrypt (cost 12), minimum 12 characters, never logged |
| Access tokens | HS256 JWT, 15-minute expiry, issuer `aushadhi-api`, audience `aushadhi-app`; stored in `sessionStorage` |
| Per-request checks | User status and facility membership status are re-read from PostgreSQL on every authenticated request |
| Failed sign-in throttling | 12 requests / 15 minutes / IP across register, accept-invite, login, Google login, offline-verify |
| Offline grants | RS256 JWT signed with `OFFLINE_PRIVATE_KEY`, audience `aushadhi-offline`, facility-scoped, role-scoped, max 30 days and capped by licence expiry; verified in-browser with the public key from `/api/config` |
| Snapshot writes | Optimistic concurrency: `If-Match: <revision>` must equal the current revision or the request returns `409`; payload capped at 700 KB |
| Production privacy | Identified patient name/phone disabled; snapshots containing them rejected; Sheets payloads sanitised |
| Transport | HTTPS enforced via reverse proxy; CORS allow-list of exact origins; `helmet` headers; `x-powered-by` disabled; Express behind one trusted proxy |
| Startup guard | Unsafe production configuration fails closed (see [INSTALL.md](INSTALL.md#32-get-the-code-and-secrets)) |
| Static file exposure | `/server/*` is 404; `dotfiles` ignored; `.env` files are never served |
| Service account key | `GOOGLE_SERVICE_ACCOUNT_JSON` is read server-side only |
| Rate-limited sync queue | Outbox worker runs every 5 s, retries failed rows with `last_error`, batches of 10 |

### Operational security rules
- Keep `.env`, `secrets.generated.env` and the service-account JSON out of Git and chat; store in a secret manager.
- Use a dedicated, least-privilege database user and restrict network access to the database.
- Terminate TLS at a maintained proxy and enable HSTS there.
- Rotate `JWT_SECRET` and the offline RSA key pair on suspected compromise; force all users to sign in online again.
- Review the **Platform users** and **Licensed facilities** lists periodically and block leavers promptly.
- Remember the **30-day offline window**: a blocked user on a disconnected device keeps working until the grant expires. Manage devices or reduce `OFFLINE_GRANT_DAYS` if your facility accepts the shorter offline period.
- Browser storage is not encrypted. Do not store real patient identifiers. Identified checkout is disabled in production.

---

## 5. Sync, conflicts and reconciliation

- The browser queues a snapshot ~0.8 s after each change and sends `PUT /api/facilities/:id/snapshot` with `If-Match: baseRevision`.
- The server transaction locks the snapshot row, compares the revision, writes the next revision, inserts a `sheet_outbox` row and commits.
- If the revision differs, the server responds `409 Snapshot conflict; pull the latest revision before retrying` with the current revision. The browser keeps the local copy and shows **Sync paused**.
- **Reconciliation procedure** (manual, by design — there is no auto-merge):
  1. Export the local facility's CSVs (monthly stock, batches, transactions, bills, requisitions).
  2. On another tab/device signed in to the same facility, pull the server data (reload the facility).
  3. Compare stock, batches and transactions; enter the missing corrections via adjustments/receipts on the device you want to be authoritative.
  4. If the server copy is wrong, repeat the corrections there; the new revision will be the base for both devices.
- Offline edits made while disconnected are held in `aushadhi.pending.v1` and uploaded only if the base revision still matches when connectivity returns.
- The client stores the last known revision per facility in `aushadhi.revisions.v1`.

---

## 6. Database operations

Schema: `server/schema.sql` — tables `users`, `facilities`, `memberships`, `invitations`, `facility_snapshots`, `sheet_outbox`.

Useful SQL (run in a secure session; never paste secrets into tickets):

```sql
-- List facilities with licence state and member counts
SELECT f.name, f.status, f.plan, f.license_expires_at, COUNT(m.user_id) AS members
FROM facilities f LEFT JOIN memberships m ON m.facility_id=f.id
GROUP BY f.id ORDER BY f.name;

-- Show a user's memberships
SELECT u.email, f.name, m.role, m.status
FROM memberships m JOIN users u ON u.id=m.user_id JOIN facilities f ON f.id=m.facility_id
WHERE u.email='owner@example.org.np';

-- Extend a facility licence by one year (standard plan)
UPDATE facilities SET plan='standard', license_expires_at=NOW()+INTERVAL '1 year'
WHERE name='Example Health Post';

-- Promote a verified account to platform admin
UPDATE users SET system_role='platform_admin' WHERE email='verified-admin@example.org.np';

-- Force a password reset by clearing the hash (user must be re-invited/re-provisioned)
-- UPDATE users SET password_hash=NULL WHERE email='user@example.org.np';
```

### Backup and restore

```sh
# Logical backup (Compose)
docker compose exec db pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > backup-$(date +%F).dump

# Restore into a fresh database
docker compose exec -T db pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists < backup-2026-12-16.dump
```

- Schedule encrypted, off-site backups (e.g. `pg_dump` + `age`/`gpg` to object storage) and **test restoring** into a staging copy.
- Back up `.env`/secret-manager items and the Google service-account key separately.
- The Google Sheets mirror is **not** a backup.

### Outbox and Sheets queue health

- `GET /api/admin/sheets-status` (platform admin) returns `{ configured, pending, delivered, last_error }`.
- If `pending` grows: check `GOOGLE_SHEETS_ID` / service-account sharing, spreadsheet API quota, and `last_error`; fix and the worker will retry every 5 s.
- Duplicate `mirror_key` rows can appear if a network failure occurred after a successful append; `Code.gs` de-duplicates them when building reports.

---

## 7. Google Sheets mirror and report workbook

### Mirror
- Server writes to the `AushadhiSync` tab with header:
  `mirror_key, facility_id, facility_name, revision, created_at, chunk, payload_json`
- Payloads are privacy-minimised (`sanitizeSheetsPayload`): facility, version, updatedAt, medicines (without notes), transactions (without reference/recipient/notes/user), requisitions, bills (without patient data, PAN/VAT numbers), billing profile VAT rate only.
- Large payloads are split into ≤ 30,000-character chunks; reassemble by facility + revision, sorted by chunk number.
- Older rows written before the redaction existed may contain patient fields — restrict access and review/clear them before sharing.

### Report workbook (`Code.gs`)
1. Open the spreadsheet used for `GOOGLE_SHEETS_ID` → **Extensions → Apps Script**.
2. Paste the repository's `Code.gs` into the project and save.
3. Reload the spreadsheet; a menu **Aushadhi Reports → Generate / refresh report tabs** appears. (Or set a time-driven trigger to run `generateAushadhiWorkbook`.)
4. Authorize when prompted. The script:
   - deduplicates mirror retries and reassembles the **latest complete** snapshot per facility,
   - refuses to run on empty/invalid source (leaving existing tabs untouched),
   - uses a document lock so overlapping refreshes are prevented,
   - rewrites `Dashboard`, `Facility Register`, `Medicine Stock`, `Batch Register`, `Transactions`, `Requisitions`, `Bills`, `Read Me`,
   - never edits `AushadhiSync`,
   - omits patient details and free-text movement references,
   - enforces conservative size limits.
5. Keep the entire workbook private.

---

## 8. Monitoring and routine tasks

| Task | How / how often |
|---|---|
| Health check | `GET /api/health` every minute; alert if non-200 or `database != ok` |
| Backup success | Verify nightly dump exists and is non-empty; monthly restore drill |
| Sheets queue | Weekly check of Administration → Sheets mirror or `/api/admin/sheets-status` |
| Access review | Monthly: review platform users and facility memberships; block leavers |
| Licence expiry | Monthly: review facility list (trial expires after 30 days) |
| Log review | Review `docker compose logs api` for 5xx, `Sheets mirror retry scheduled`, configuration errors |
| Dependency updates | `cd server && npm audit --omit=dev` and update base image/Node periodically |
| Certificate | Ensure automatic renewal is working (Caddy/Let's Encrypt) |

---

## 9. Incident playbook

| Situation | Immediate action |
|---|---|
| Suspected account compromise | Block the account in Platform users; rotate `JWT_SECRET` (log everyone out); rotate offline keys if grants may be misused; review memberships and snapshots |
| Lost/stolen device | Block the user/membership; accept that the offline grant on that device remains valid until expiry (≤ 30 days); change shared passwords |
| Secret leak (`.env`, key, DB password) | Rotate PG password, `JWT_SECRET`, offline RSA pair, service-account key; redeploy; audit access logs |
| Bad snapshot saved | Use a database backup or reconstruct from CSV exports; there is no server-side snapshot history beyond `sheet_outbox` rows |
| Sheets mirror stopped | Check credentials/sharing/quota from `last_error`; fix and confirm `pending` drains |
| Database corruption | Restore the latest verified backup into a fresh volume; re-run migrations; confirm health |

---

## 10. Data retention and exit

- PostgreSQL holds facility snapshots (current revision only), users, memberships, invitations and the outbox.
- Provide facilities their CSV exports (monthly stock, batches, transactions, bills, requisitions) on request or at exit.
- To remove a facility: export its data, then delete the facility row (cascades snapshots, outbox, memberships, invitations) in a protected SQL session and confirm with the requester.
- Retain audit-database backups according to your data-processing agreement; delete Google Sheets rows and revoke service-account access on exit.
