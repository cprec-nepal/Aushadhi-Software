# Aushadhi — Release Notes

## v1.1.1 — 16 December 2026 ("Standard Operating Procedure")

Documentation release. The application's workflows are unchanged; this release adds the facility operating procedure and corrects documentation statements that did not match the app.

### Added
- **Standard Operating Procedure — `docs/SOP.md` and `docs/SOP.pdf`** (CPREC-AUS-SOP-001, version 1.0, effective 16 December 2026):
  - Document control, approval and revision pages; purpose, scope and operating modes; definitions.
  - Roles and permission matrix (owner / admin / pharmacist / store keeper / viewer, plus `platform_admin`) and segregation-of-duties rules.
  - Prerequisites, access and device setup; general operating rules.
  - **SOP-01 to SOP-18**: start of day, catalogue maintenance, receiving stock, issuing stock, adjustments and disposal, dispensing and billing checkout, daily billing reconciliation and reprints, requisitions, reports and exports, month-end stock count, offline/sync conflict recovery, user administration, platform administration, backup and handover, downtime/paper fallback, incident reporting, training and competency, document control.
  - Controls and KPIs, records and retention, and **20 known system limitations with compensating controls**.
  - **Annexes A–J**: start-of-day checks, goods received, adjustment authorisation, requisition dispatch register, month-end close, device register, incident report, message→action quick reference, competency record, formulas.
- `scripts/build-sop-pdf.py` — reproducible builder for `docs/SOP.pdf` (Python + `markdown` + `xhtml2pdf`; optional, not needed to run the app).
- `scripts/serve.js` serves `docs/*.pdf`; release ZIPs include the SOP and PDF.

### Fixed (documentation accuracy)
- CSV exports: documented as quoted UTF-8 with BOM, **not** neutralised against spreadsheet formula injection (previously overstated in README and manual).
- Sign-in rate limit corrected to **12 requests / 15 minutes / IP** (previously "five failed attempts" in the manual).
- Dashboard: **Needs attention** lists low-stock items then near-expiry batches; out-of-stock is counted on the tile and **Low stock** tab.
- Receipt heading: **Tax invoice** when a facility VAT registration number is saved, otherwise **Medicine bill / dispensing receipt**.
- **Unsynced records** tile documented as informational; use the top-bar sync state.
- Documented: expired batches cannot be written off with an in-app adjustment; requisition letters carry a fixed Bhaktapur District line; a completed bill cannot be voided/refunded/edited; platform-admin **Save** couples plan/expiry with the status toggle.

### Changed
- Version markers bumped to **1.1.1** (`VERSION`, `package.json`, footer strings in `index.html`).
- Service-worker cache bumped `aushadhi-shell-v11` → **`v12`** so returning browsers pick up the new shell.
- README, User Manual, Administrator Guide and Installation Guide link the SOP; in-app sidebar links the printable SOP.
- Release bundle rebuilt: `release/aushadhi-pwa-v1.1.1.zip` (24 files, includes `docs/SOP.md` and `docs/SOP.pdf`), `release/aushadhi-full-v1.1.1.zip` (52 files) and `release/SHA256SUMS.txt`.

### Compatibility
- No API or schema changes; existing browser and PostgreSQL data load unchanged.

---

## v1.1.0 — 16 December 2026 ("Complete package")

This release keeps the working app unchanged in behaviour and completes the distribution package: documentation, install automation, PWA icon set, CI and a reproducible release bundle.

### Fixed
- **Live startup crash:** restored the missing `#billingPrivacyText` element in `index.html` that caused `app.js` to abort during setup on the deployed GitHub Pages build (dead tables and buttons). The app now boots and renders on the live site. *(shipped earlier as commit `41c5588` / PR #6)*
- **Stale PWA cache:** `sw.js` cache bumped (`aushadhi-shell-v9` → `v10` → `v11` now) and page navigations switched to network-first with cache fallback so returning visitors receive new builds.

### Added
- **PWA icons:** `icon-192.png`, `icon-512.png` generated from the brand mark; wired into `manifest.webmanifest`, `index.html` (`rel="icon"`, `apple-touch-icon`) and the service-worker app shell; included in the API Docker image.
- **In-app manual link:** sidebar now links to the user manual and keeps the support email link.
- **Zero-dependency demo server:** `npm start` (`scripts/serve.js`) serves the app shell on `0.0.0.0:8000` (or `PORT`), allowing only the app-shell files and docs.
- **Automated browser smoke test:** `npm run smoke` (`scripts/smoke-check.js`) exercises 15 checks in jsdom — rendering, billing checkout, stock receipt, requisition, reports, persistence and zero console errors.
- **Secret generator:** `bash scripts/generate-secrets.sh` creates a strong PostgreSQL password, 48-byte JWT secret and a matching RSA-2048 offline key pair encoded for `.env` (mode 600, never committed).
- **Release bundle:** `bash scripts/package-release.sh` produces `release/aushadhi-pwa-v1.1.0.zip` (ready-to-host static bundle, 22 files), `aushadhi-full-v1.1.0.zip` (full source, 49 files) and `SHA256SUMS.txt`. The built bundle is committed under `release/` so it can be downloaded directly from the repository; the `v1.1.0` GitHub release/tag points at this version.
- **CI workflow:** `.github/workflows/ci.yml` runs syntax checks, API unit tests and the smoke test on pushes and pull requests.
- **License:** MIT (`LICENSE`), matching the "Open source" label in the UI.
- **Version markers:** `VERSION`, root `package.json`, footer text (`v1.1.0`) and PWA manifest/icons kept consistent.
- **Documentation set (`docs/`):**
  - `MANUAL.md` — complete user & operator manual (all screens, fields, rules, formulas, checklists, glossary)
  - `INSTALL.md` — static PWA hosting, Docker Compose and direct Node deployment, HTTPS reverse proxy, Google setup, updates/rollback, verification checklist
  - `ADMIN_GUIDE.md` — roles, onboarding, security model, sync/conflicts, SQL operations, backup/restore, Sheets mirror + Apps Script workbook, monitoring, incident playbook, retention
  - `API.md` — every route, payload, status code, error catalogue and cURL session
  - `PRIVACY_AND_SECURITY.md` — data inventory, minimisation, controls, known limitations, patient-data policy, hardening checklist, incident response
  - `TESTING.md` — automated tests, manual acceptance checklist, fixtures, CI
  - `TROUBLESHOOTING.md` — layered troubleshooting tables
  - `RELEASE_NOTES.md` — this file
- **README.md** refreshed with a documentation index and quick-start for both modes.

### Changed
- Root `package.json` added with scripts `start`, `serve`, `smoke`, `test`, `secrets`, `package` (MIT license, Node ≥ 22).
- Release archives committed in `release/` (`aushadhi-pwa-v1.1.0.zip`, `aushadhi-full-v1.1.0.zip`, `SHA256SUMS.txt`) — superseded and replaced by the v1.1.1 archives in the current tree.
- `server/Dockerfile` copies the new PNG icons into `/app/public`.
- Service-worker cache list includes the PNG icons.

### Compatibility
- No schema changes; existing PostgreSQL databases remain valid.
- Browser data format (`aushadhi.facility.v1`) unchanged; existing local data loads unchanged.
- API routes and payloads unchanged from the hardened pilot release.

### Known limitations (unchanged)
- Identified patient billing disabled in production; local storage unencrypted.
- Offline grants remain valid up to 30 days while disconnected.
- No email delivery (invites/resets), no payment gateway, no auto-merge conflict UI.
- Not certified for clinical, tax or regulatory use; see [../PUBLISHING.md](../PUBLISHING.md).

---

## Earlier history (from repository log)

| Date | Change |
|---|---|
| 2026-12-15 | PR #6: Fix live startup crash (`#billingPrivacyText`), network-first navigations, cache v10 |
| 2026-12-14 | Update CNAME → `aushadhi-software.cprecnepal.org.np` |
| 2026-12-13 | PR #5: Harden pilot release and facility onboarding |
| 2026-12-09 | PR #4: Harden Sheets reports for operational use |
| 2026-12-08 | PR #3: Administration controls and Apps Script report generation |
| 2026-12-08 | PR #2: Secure sync, billing, self-hosted PostgreSQL deployment stack, accounts API, Sheets mirror |
| 2026-12-08 | PR #1: Offline-first Aushadhi stock and billing app (initial prototype) |
