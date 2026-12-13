# Aushadhi — medicine stock prototype

An offline-first, browser-based prototype for facility medicine stock, batch/expiry tracking, requisitions and reporting, based on the attached CPREC Nepal application brief.

## Run the demo

This opens the front-end demo without authentication or remote sync. For the PostgreSQL + account-login API stack, use the Docker Compose steps in [`server/README.md`](server/README.md).

Serve the repository over HTTP (service workers do not work from `file://`):

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000`. The app has no build step or external runtime dependency. It is installable as a PWA in supported browsers; its app shell is cached for offline use, and facility data is stored in browser `localStorage`.

## Included prototype workflows

- Facility-scoped local workspaces with a 20-item essential-medicine tracer list.
- Stock register with minimum-level and near-expiry alerts, status filtering, search, and row-level plus/minus controls for receipt and issue flows.
- Searchable, keyboard-accessible filtering on every select dropdown (facility, medicine and movement type).
- Medicine selection previews its composition, usable stock and recorded company; known single-company details prefill receipts. Receipts capture company, batch and expiry, and issues consume usable batches in FEFO order.
- Positive and negative adjustments with a locally saved transaction audit trail.
- Requisition suggestions generated from current usable stock, minimum levels and configured monthly use; creating a request saves its snapshot and opens a print-ready district-store request letter, with CSV export available from history.
- CSV exports for monthly stock, batches/expiry, requisition suggestions and transactions.
- Billing checkout with recorded CP, editable MRP and capped selling rates, percentage/fixed discounts, per-item VAT applicability, facility PAN/VAT fields, payment methods, anonymous/reference/identified patient modes, an automatically generated and print-opened receipt, and FEFO stock deduction.
- Responsive dashboard, offline app-shell caching and on-device persistence.

The first launch includes illustrative sample facility stock and movement records for demonstration. The browser app has a configurable API integration scaffold under `server/`: PostgreSQL is the transactional source of truth; users sign in with email/password or Google Identity; facility memberships support owner, admin, pharmacist, storekeeper and viewer roles; online writes use optimistic snapshot revisions; blocked accounts/memberships are checked on every online API request. A Google Sheets service-account mirror writes append-only, chunked, privacy-minimized report snapshots to an `AushadhiSync` tab; patient identifiers and free-text transaction references are excluded from newly mirrored payloads. PostgreSQL remains the authoritative record and the sheet is not a full backup or transactional database. See `server/README.md` for setup.

Offline access tickets are signed with an asymmetric key and expire within 30 days. A device that is disconnected cannot receive an immediate remote block; it can remain usable until its ticket expires. Offline edits are held locally and uploaded only when the server revision still matches; on a revision conflict, the app leaves the local copy in place and reports that it needs reconciliation instead of silently overwriting server data. Browser storage is not tamper-proof or encrypted in this prototype. Do not rely on local offline authorization to protect sensitive patient data or high-value operations without managed-device controls and encrypted storage.

Online account/API features require deployment configuration (PostgreSQL, HTTPS, Google OAuth client, signing keys, and optional Sheets service-account access). This repository does not include production credentials or a live configured Sheets database. The sample data should be replaced with verified facility records. The authenticated administration view supports facility member roles/invitations and platform-admin controls for user status, facility licences, and Sheets queue health; it is not a substitute for a full enterprise IAM console. Email verification/password-reset delivery and conflict-merge UI are not included. Test authorization, recovery, and data handling in staging before rollout.

Identified billing mode is optional and stores the entered patient name and phone in unencrypted browser storage. It does not collect diagnoses or clinical notes, but it extends the proposal's original no-patient-level-data scope. Do not enter real patient details until authentication, encryption, access control, retention and consent safeguards have been designed and reviewed. Demo billing prices use illustrative inventory cost estimates and must be replaced with the facility's approved price list before use. VAT defaults to a configurable 13% rate with per-item applicability toggles; charging VAT requires facility PAN and VAT registration numbers. Confirm the current rate and medicine-specific exemptions with the facility's finance/tax adviser before issuing tax invoices.

## Release and deployment status

The intended release path is Nepal-first and web/PWA-first, with both operator-hosted and self-hosted deployments as goals. Neither is currently a live service. Production startup rejects unsafe configuration, disables identified patient-name/phone billing, and refuses snapshots containing those identifiers. Platform admins can onboard facilities, provision an initial admin using `cd server && npm run bootstrap:admin`, and facility admins can add local catalog medicines; a newly onboarded facility starts without demo medicines. Review [`PUBLISHING.md`](PUBLISHING.md) for deployment, privacy, localization, and pilot readiness requirements. Current UI, currency, sample content, and tax assumptions are Nepal-specific; this is not a globally localized or production-certified release.
