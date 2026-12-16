# Aushadhi — Testing Guide

Aushadhi has three layers of checks: a zero-dependency browser smoke test, API unit tests, and manual acceptance checks.

---

## 1. Automated checks

### Prerequisites
- Node.js 22+ (tested with 22.22)
- No database required for unit or smoke tests

### Run everything

```sh
# 1) Server/API unit tests (7 tests)
cd server && npm ci && npm test && cd ..

# 2) Browser smoke test (jsdom; installs on demand)
npm install --no-save jsdom
npm run smoke
```

Expected results: `# pass 7` / `# fail 0`, and `Smoke summary: 15/15 checks passed`.

### What the API unit tests cover (`server/test/`)

| Test | File |
|---|---|
| Production startup validation accepts a secure baseline and rejects unsafe settings (AUTH_REQUIRED false, HTTP origin, self-signup, patient identifiers) | `auth.test.js` |
| Production snapshot validation blocks patient name/phone while permitting references | `auth.test.js` |
| Offline grant is facility-scoped, role-scoped, RS256-signed and expires in ≤ 30 days | `auth.test.js` |
| Sheets mirror strips patient identifiers and free-text transaction fields | `auth.test.js` |
| Online access token carries only currently assigned active facility IDs | `auth.test.js` |
| Apps Script mirror reader reassembles the latest complete snapshot and ignores retry duplicates | `sheets-script.test.js` |
| Bills report produces one non-identifying row per bill | `sheets-script.test.js` |

### What the browser smoke test covers (`scripts/smoke-check.js`)

Loads `index.html` with `auth.js` and `app.js` in jsdom (demo mode, no network) and asserts:

1. Title loads; no auth gate in demo mode
2. Dashboard metrics (20 items) and 4 chart bars render
3. Attention list populated; inventory table has 20 rows; transactions table populated; billing catalog has 20 items
4. Patient privacy notice is wired (`#billingPrivacyText` — the regression that broke the live site)
5. Adding an item to the billing cart works
6. Anonymous checkout at 0% VAT succeeds and records a bill; VAT with missing PAN/VAT is blocked
7. Stock receipt through the dialog saves and closes
8. Requisition creation records a draft
9. All four CSV report buttons run without error
10. Data persists to `localStorage`
11. No console errors or warnings

Exit code is non-zero if any check fails — suitable for CI (see `.github/workflows/ci.yml`).

### Static checks

```sh
node --check app.js && node --check auth.js && node --check sw.js
node --check server/src/server.js && node --check server/src/migrate.js && node --check server/src/bootstrap.js
```

---

## 2. Manual acceptance checklist

Use a desktop browser and a phone on the demo (or a staging API deployment). Do each item once; tick as complete.

### Demo / PWA
- [ ] First load shows 20 tracer medicines, 3 low, 2 near expiry (2 batches), stock value estimate
- [ ] Search and filter on Medicine stock (tabs, search, sort A–Z/Z–A)
- [ ] Inline MRP edit in the stock table saves; invalid input reverts with a toast
- [ ] Add medicine (validation for duplicate item code, blanks, negatives)
- [ ] Receive stock: batch + expiry + company required; expired date rejected; duplicate batch with different expiry rejected
- [ ] Issue stock: FEFO batch allocation in transaction record; over-issue rejected
- [ ] Positive and negative adjustments recorded in transactions
- [ ] Requisition: suggestions, edit quantities, create request, letter opens and prints, CSV export from history
- [ ] Billing: add/remove items, qty cap at usable stock, rate ≤ MRP, percent and fixed discount, per-item VAT toggle, VAT rate change
- [ ] VAT > 0 without PAN/VAT blocked; with PAN/VAT prints "Tax invoice"
- [ ] Anonymous, reference-only and identified checkout (identified only when enabled); receipt opens; history row and reprint work
- [ ] All four report CSVs open in a spreadsheet with correct columns and BOM
- [ ] Switch facility: each workspace is independent; returning keeps data
- [ ] Offline: after first load, disable network, reload — app shell still loads and edits save
- [ ] Install prompt / Add to Home screen works over HTTPS; icons display (192/512)
- [ ] Service worker update: bump `CACHE` in `sw.js`, redeploy, reload twice and confirm new assets are served

### Accounts / API mode (staging)
- [ ] `/api/health` ok; `/api/config` shows `authRequired: true`
- [ ] Sign-in gate appears; wrong password and 13th attempt rate-limit message
- [ ] Bootstrap admin once; second run refused
- [ ] Onboard facility → owner invitation link → accept invite → owner signs in
- [ ] Invite staff (each role) → accept → role-appropriate UI; viewer cannot save snapshot (403)
- [ ] Snapshot save increments revision; reload restores from server
- [ ] Two browsers on same facility: second save gets a 409 and "Sync paused" notification; no silent overwrite
- [ ] Block a member → their next online request is rejected; restore works
- [ ] Block a facility / expire licence → API rejects access with licence message
- [ ] Platform admin: users search, block/unblock, facility plan/expiry edit, Sheets status
- [ ] Offline grant: sign in online, go offline, reload → workspace opens; grant shows expiry; after expiry → sign-in required
- [ ] Identified checkout disabled in production; snapshot with patient fields rejected (400)
- [ ] Google sign-in (if configured): button appears; invited Google account can enrol; non-invited refused
- [ ] Sheets mirror (if configured): `AushadhiSync` rows appear, chunks reassemble, pending drains; `Code.gs` refresh builds report tabs
- [ ] Backup and restore: `pg_dump`, restore into a fresh DB, verify data

### Accessibility / usability spot checks
- [ ] Keyboard-only: reach nav, open searchable selects (type, arrows, Enter), modal (Esc closes), forms submit
- [ ] Screen reader labels on inputs/buttons (aria-label present on dynamic controls)
- [ ] Readable on a 360 px-wide phone; sidebar menu toggles with ☰
- [ ] Toast messages announce via `aria-live`

---

## 3. Test data and fixtures

- Demo seed: 20 tracer medicines (`seedMedicines` in `app.js`), 6 seeded transactions, 2 near-expiry batches (ORS 42 days, Gentamicin 76 days), 3 low-stock items (Oxytocin, Magnesium sulphate, Amlodipine).
- Unit tests build fixtures inline (`validProductionConfig`, synthetic snapshot rows).
- To reset demo data: DevTools → Application → Clear site data (or `localStorage.removeItem('aushadhi.facility.v1')`).

---

## 4. Continuous integration

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests:

- Node syntax checks for all JS files
- `cd server && npm ci && npm test`
- Smoke test with jsdom installed ad hoc

If you fork the repository, keep the workflow enabled to catch regressions like the missing `#billingPrivacyText` element before deployment.

---

## 5. Reporting issues

Include: steps to reproduce, browser/OS, whether you are in demo or API mode, the failing check, and console/network output. Never include passwords, tokens or patient data — see <https://github.com/cprec-nepal/Aushadhi-Software/issues> or <mailto:info@cprecnepal.org.np>.
