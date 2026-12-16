# Aushadhi — Facility medicine stock, billing & reporting

**Version 1.1.1 · CPREC Nepal · MIT License**

Live demo (PWA): <https://aushadhi-software.cprecnepal.org.np/>

Aushadhi is an offline-first, installable Progressive Web App for public health facilities (health posts, urban health centres, hospital pharmacies): essential-medicine stock register, batch/expiry tracking, FEFO issue and receipt flows, district-store requisitions, billing with discounts/VAT and printable receipts, CSV reporting, and an optional self-hosted PostgreSQL API with secure accounts, roles, licences, offline grants and a privacy-minimised Google Sheets reporting mirror.

> Pilot-stage prototype. Not certified for clinical, tax or regulatory use — read [PUBLISHING.md](PUBLISHING.md) and [docs/PRIVACY_AND_SECURITY.md](docs/PRIVACY_AND_SECURITY.md) before real facility data.

---

## Documentation

| Document | Audience | Contents |
|---|---|---|
| [Standard Operating Procedure](docs/SOP.md) · [PDF](docs/SOP.pdf) | Facility In-Charge, store keepers, pharmacists, operators | Controlled operating procedure (CPREC-AUS-SOP-001): roles, SOP-01…SOP-18, controls and KPIs, records and retention, known limitations with compensating controls, printable Annex forms A–J |
| [User & Operator Manual](docs/MANUAL.md) | Facility staff, store keepers, pharmacists | Every screen and field, movement rules, billing/VAT math, reports, PWA install, offline/sync behaviour, backup & handover, calculations, setup checklist, troubleshooting, glossary |
| [Installation & Deployment Guide](docs/INSTALL.md) | IT / implementers | Static PWA hosting (GitHub Pages, Nginx…), Docker Compose stack, direct Node + PostgreSQL, secrets, HTTPS reverse proxy, Google OAuth + Sheets, updates/rollback, verification checklist |
| [Administrator Guide](docs/ADMIN_GUIDE.md) | Platform operators, facility owners/admins | Roles and permissions, onboarding & invitations, security model, sync/conflict reconciliation, SQL operations, backup/restore, Sheets mirror & Apps Script workbook, monitoring, incident playbook, retention |
| [API Reference](docs/API.md) | Developers, integrators | All 21 routes, payloads, session/offline-grant claims, status codes, error catalogue, cURL examples |
| [Privacy & Security Notes](docs/PRIVACY_AND_SECURITY.md) | Operators, reviewers | Data inventory, minimisation, controls, limitations, patient-data handling policy, hardening checklist, incident response |
| [Testing Guide](docs/TESTING.md) | QA, developers | Automated tests, manual acceptance checklist, CI |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Support | Layered problem/fix tables for browser, business rules, API and server |
| [Release Notes](docs/RELEASE_NOTES.md) | Everyone | v1.1.1 package contents and project history |
| [Publishing & Readiness](PUBLISHING.md) | Decision-makers | Release direction, required reviews before live use, known gaps |
| [Server README](server/README.md) | Operators/developers | API setup detail, offline/privacy caveats, Apps Script instructions |

---

## Quick start

### Demo / static PWA (no server dependency)

```sh
npm start                       # Node 22+, bundled zero-dependency server → http://localhost:8000
# or simply:
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000`. No build step, no external runtime dependency. The app is installable as a PWA; the app shell is cached for offline use and facility data is saved in browser `localStorage`. Four sample facilities and 20 tracer medicines with illustrative stock are included on first launch.

### Full stack with accounts, PostgreSQL and optional Sheets mirror

```sh
git clone https://github.com/cprec-nepal/Aushadhi-Software.git && cd Aushadhi-Software
cp .env.example .env
bash scripts/generate-secrets.sh     # generates PG password, JWT secret, RSA offline keys
# copy the four generated values into .env, set PUBLIC_APP_URL/CORS_ORIGINS to your HTTPS domain
docker compose up --build -d
docker compose exec api npm run bootstrap:admin   # interactive, once
```

Full instructions: [docs/INSTALL.md](docs/INSTALL.md) · API detail: [server/README.md](server/README.md).

### Using the hosted demo

Open <https://aushadhi-software.cprecnepal.org.np/>. To publish your own copy, upload the files to any HTTPS static host, or use the ready-made bundles in this repository's [`release/`](release/) folder: `aushadhi-pwa-v1.1.1.zip` (ready-to-host static PWA), `aushadhi-full-v1.1.1.zip` (full source) and `SHA256SUMS.txt`. Rebuild them any time with `npm run package`.

---

## Included workflows

- **Facility-scoped local workspaces** with a 20-item essential-medicine tracer list; switching facility keeps independent data.
- **Stock register** with minimum-level and 90-day near-expiry alerts, status filtering, search, A–Z sorting, inline MRP editing, quick `+`/`−` receipt/issue controls and batch/company visibility.
- **Searchable, keyboard-accessible filtering** on every select dropdown (facility, medicine, movement type, roles, plans).
- **Medicine catalog management:** add facility-approved medicines (name, code, form, unit, composition, minimum stock, monthly use, CP, MRP); newly added items start at zero stock.
- **Stock movements:** receipts (batch, expiry, manufacturer — expired receipts rejected), issues (FEFO across usable batches, over-issue rejected), positive and negative adjustments, with an append-only transaction audit trail.
- **Requisitions:** suggestions from `max(minStock×2, monthlyUse×2) − usable`, editable quantities, saved draft snapshot, print-ready district-store request letter and CSV export from history.
- **Billing & checkout:** recorded CP, editable MRP with capped selling rates, percent/fixed discounts, per-item VAT applicability, facility PAN/VAT (required when VAT > 0), payment methods, anonymous/reference/identified patient modes (identified disabled in production), FEFO stock deduction, automatic print-ready receipt (tax invoice when VAT details present) and bill history.
- **Reports & exports:** monthly stock consumption, batch/expiry register, requisition suggestions, transaction register, bills — quoted UTF-8 CSV with BOM (text values are not neutralised against spreadsheet formulas; see the manual).
- **Offline & PWA:** service-worker app-shell cache (v12) with network-first navigations, installable icons (192/512 PNG + SVG), manifest, offline persistence and connection indicators.
- **Accounts & sync (API mode):** email/password and Google sign-in, invitation links, facility memberships with owner/admin/pharmacist/storekeeper/viewer roles, 15-minute access tokens re-checked against PostgreSQL on every request, RS256 signed offline grants (≤ 30 days), optimistic snapshot revisions with 409 conflict surfacing (no silent overwrite), platform-admin onboarding/licences/user blocking, and a retrying outbox mirroring privacy-minimised snapshots to Google Sheets (`AushadhiSync`), plus the `Code.gs` Apps Script workbook generator.
- **Production guard:** startup fails closed on weak/missing signing configuration, missing PostgreSQL, disabled auth, self-signup, non-HTTPS origins, mismatched offline keys, unsafe DB TLS, partial Sheets config or patient identifiers enabled.

---

## Project layout

```
index.html, app.js, auth.js, styles.css, auth.css   PWA app shell (no build step)
sw.js, manifest.webmanifest, icon.svg, icon-192.png, icon-512.png   PWA assets
LICENSE, VERSION, package.json                      MIT license, version, npm scripts
CNAME                                               GitHub Pages custom domain
scripts/                                            serve.js, smoke-check.js, generate-secrets.sh, package-release.sh, build-sop-pdf.py
docs/                                               manuals and guides (see Documentation table)
server/                                             Express + PostgreSQL API, schema, Dockerfile, tests
docker-compose.yml, .env.example                    self-hosted stack template
Code.gs                                             Google Apps Script report workbook generator
PUBLISHING.md, README.md                            readiness requirements and overview
.github/workflows/ci.yml                            syntax + unit + smoke checks
```

### npm scripts (repository root)

| Script | Purpose |
|---|---|
| `npm start` / `npm run serve` | Serve the static PWA demo on `0.0.0.0:8000` (or `PORT`/`[port]` argument) |
| `npm run smoke` | Run the 15-check jsdom browser smoke test (`npm install --no-save jsdom` first; the script hints if missing) |
| `npm test` | Run API unit tests (`cd server && npm test`, requires `cd server && npm ci` once) |
| `npm run secrets` | Generate `.env` secrets and an RSA-2048 offline key pair into `secrets.generated.env` (mode 600) |
| `npm run package` | Build `release/aushadhi-pwa-v<version>.zip`, `aushadhi-full-v<version>.zip` and `SHA256SUMS.txt` (committed in `release/` for download) |

---

## Security, offline and privacy caveats (summary)

PostgreSQL is the transactional source of truth in API mode; browser `localStorage` is unencrypted and tamperable. Offline grants remain valid on disconnected devices for up to 30 days after a block — an explicit acceptance decision for each facility. Online edits upload only when the server revision still matches; conflicts are surfaced, never last-write-wins merged. Patient name/phone checkout is disabled in production and rejected in snapshots; newly mirrored Sheets payloads omit patient fields, tax IDs and free-text transaction fields (older rows may need review). Demo prices, VAT defaults (13%) and the tracer list are illustrative and must be replaced with verified facility values. Email delivery for invitations/resets, payment/licence billing, encrypted IndexedDB storage, conflict-merge UI and a full IAM console are not included. See [docs/PRIVACY_AND_SECURITY.md](docs/PRIVACY_AND_SECURITY.md) and [PUBLISHING.md](PUBLISHING.md).

## License

[MIT](LICENSE) © 2026 CPREC Nepal.
