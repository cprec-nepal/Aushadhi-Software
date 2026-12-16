# Changelog

All notable changes to Aushadhi are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/) (`VERSION` file). Detailed release notes live in [docs/RELEASE_NOTES.md](docs/RELEASE_NOTES.md).

## [1.1.1] — 2026-12-16

### Added
- **Standard Operating Procedure** — `docs/SOP.md` and its printable copy `docs/SOP.pdf` (CPREC-AUS-SOP-001 v1.0): document control, roles and segregation of duties, 18 procedures (SOP-01…SOP-18), controls and KPIs, records and retention, 20 known limitations with compensating controls, and Annex forms A–J.
- `scripts/build-sop-pdf.py` — optional Markdown-to-PDF builder for `docs/SOP.pdf` (Python + xhtml2pdf; not needed to run the app).
- `scripts/serve.js` now serves `docs/*.pdf` alongside `docs/*.md`; the release ZIPs include the SOP and PDF.

### Changed
- **Documentation accuracy fixes** after a line-by-line audit against `app.js` and `server/src/server.js`: CSV exports are described as quoted UTF-8 with BOM and explicitly not formula-neutralised; the sign-in rate limit is 12 requests / 15 minutes / IP; the "Needs attention" panel lists low-stock items and near-expiry batches (out-of-stock is counted on the tile/tab only); the printed heading is a Tax invoice when a facility VAT number is saved; the "Unsynced records" tile is informational; expired batches cannot be written off in-app; requisition district line is fixed to Bhaktapur District in this release; no bill void/refund/edit; platform-admin **Save** couples plan/expiry with the status toggle.
- Version markers bumped to 1.1.1 (`VERSION`, `package.json`, footer strings); service-worker cache `aushadhi-shell-v11` → `v12`.
- README, User Manual, Administrator Guide and Installation Guide link the SOP; release notes list the new package contents.

## [1.1.0] — 2026-12-16

### Fixed
- Restored the missing `#billingPrivacyText` element in `index.html` that crashed `app.js` during startup on the live build (dead dashboard, empty tables). (Also shipped in PR #6.)
- Service worker cache bumped (`aushadhi-shell-v9` → `v10` → `v11`); navigations use network-first with cache fallback so updated shells reach returning visitors.

### Added
- PWA icon set `icon-192.png`, `icon-512.png` wired into `manifest.webmanifest`, `index.html` and the offline shell; added to the Docker image.
- In-app sidebar link to the user manual.
- `scripts/serve.js` — zero-dependency static demo server (`npm start`, `0.0.0.0:8000`, allow-listed shell/docs only).
- `scripts/smoke-check.js` — 15-check jsdom browser smoke test (`npm run smoke`).
- `scripts/generate-secrets.sh` — PostgreSQL password, JWT secret and RSA-2048 offline key pair generator (mode 600 output).
- `scripts/package-release.sh` — builds PWA and full-source ZIP bundles with SHA-256 checksums.
- `.github/workflows/ci.yml` — syntax checks, API unit tests and browser smoke test.
- `LICENSE` (MIT, © 2026 CPREC Nepal), `VERSION`, root `package.json` with npm scripts.
- Documentation package in `docs/`: User Manual, Installation Guide, Administrator Guide, API Reference, Privacy & Security Notes, Testing Guide, Troubleshooting, Release Notes; root `README.md` documentation index, plus `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`.

### Changed
- Footer version strings updated to v1.1.0; `manifest.webmanifest` rewritten for PNG icons with maskable purposes.
- `.gitignore` excludes `release/`, `secrets.generated.env` and `*.env`.
- `server/Dockerfile` copies the PNG icons into `/app/public`.

### Compatibility
- No API or database schema changes. Existing browser data and PostgreSQL snapshots load unchanged.

## [1.0.0] — 2026-12-15

### Fixed
- Live startup crash (`#billingPrivacyText`), network-first navigations, service-worker cache v10 (PR #6).

### Added
- Custom domain `aushadhi-software.cprecnepal.org.np` (CNAME).
- Hardened pilot release: facility onboarding, account blocking, licence expiry, role checks, 15-minute access tokens, offline grants, 409 snapshot conflicts, privacy-minimised Sheets mirror, production startup guard (PR #5).
- Google Sheets reporting hardening (PR #4); administration controls and Apps Script workbook generation (PR #3); self-hosted PostgreSQL deployment stack, accounts API and offline-first PWA stock/billing app (PR #1, #2).

[1.1.1]: https://github.com/cprec-nepal/Aushadhi-Software/compare/7374f81...HEAD
[1.1.0]: https://github.com/cprec-nepal/Aushadhi-Software/compare/35f148a...7374f81
[1.0.0]: https://github.com/cprec-nepal/Aushadhi-Software/commit/35f148a
