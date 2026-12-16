# Aushadhi — Release Notes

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
- Release archives committed in `release/` (`aushadhi-pwa-v1.1.0.zip`, `aushadhi-full-v1.1.0.zip`, `SHA256SUMS.txt`).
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
