# Aushadhi — User & Operator Manual

**Version 1.1.1 · CPREC Nepal**
Live demo: <https://aushadhi-software.cprecnepal.org.np/>

Aushadhi is an offline-first medicine stock, batch/expiry, requisition, billing and reporting application for public health facilities (health posts, urban health centres, hospital pharmacies). It runs entirely in the browser as an installable Progressive Web App (PWA), and can optionally synchronise with a self-hosted PostgreSQL API that adds secure accounts, roles, licences and a Google Sheets reporting mirror.

> **Pilot status.** Aushadhi is a pilot-stage inventory and dispensing prototype, not a certified clinical, tax or regulatory system. Read [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) and [../PUBLISHING.md](../PUBLISHING.md) before entering real facility data.

> **Operating procedure.** For the mandatory day-to-day procedure (roles, checklists, controls, limitations and annex forms) see the [Standard Operating Procedure](SOP.md) — printable copy: [SOP.pdf](SOP.pdf).

---

## Table of contents

1. [Quick start](#1-quick-start)
2. [Installing as an app (PWA)](#2-installing-as-an-app-pwa)
3. [Understanding the workspace](#3-understanding-the-workspace)
4. [Overview dashboard](#4-overview-dashboard)
5. [Medicine stock register](#5-medicine-stock-register)
6. [Recording stock movements](#6-recording-stock-movements)
7. [Transactions register](#7-transactions-register)
8. [Requisitions (district store requests)](#8-requisitions-district-store-requests)
9. [Billing & checkout](#9-billing--checkout)
10. [Reports & CSV exports](#10-reports--csv-exports)
11. [Administration (online accounts mode)](#11-administration-online-accounts-mode)
12. [Working offline and synchronisation](#12-working-offline-and-synchronisation)
13. [Data storage, backup and device handover](#13-data-storage-backup-and-device-handover)
14. [Calculation rules used by the app](#14-calculation-rules-used-by-the-app)
15. [Setup checklist for a new facility](#15-setup-checklist-for-a-new-facility)
16. [Troubleshooting](#16-troubleshooting)
17. [Glossary](#17-glossary)

---

## 1. Quick start

### Run the demo on your computer

```sh
# Option A — bundled zero-dependency server (Node.js 22+)
npm start                                 # http://localhost:8000

# Option B — any static file server
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000`. No build step or internet connection is required. The demo starts with four sample facilities (Thimi Health Post is active) and 20 tracer medicines with illustrative stock, batches and movements.

### Open the hosted demo

Visit <https://aushadhi-software.cprecnepal.org.np/> — the same static app shell, served over HTTPS.

### Run with secure accounts and a database

Use the Docker Compose stack described in [INSTALL.md](INSTALL.md). That mode adds the sign-in screen, facility memberships, PostgreSQL snapshots, offline grants and the optional Google Sheets mirror.

### First five minutes in the demo

1. **Overview** shows 20 tracer items, 3 items running low, near-expiry batches and estimated stock value.
2. Click **＋ Record stock received** (or the `+` button on any stock row) to record a receipt.
3. Open **Medicine stock → ＋ Add medicine** to add a facility-specific item to the catalog.
4. Open **Requisitions → Review request** to generate a replenishment letter.
5. Open **Reports & exports** to download CSV reports.

---

## 2. Installing as an app (PWA)

Aushadhi is a standard installable PWA. The service worker (`sw.js`) caches the app shell so it opens without a network connection.

| Browser | How to install |
|---|---|
| Chrome / Edge (desktop) | Click the install icon (⊕ / monitor icon) in the address bar, or menu → **Install Aushadhi** |
| Chrome (Android) | Menu → **Add to Home screen / Install app** |
| Safari (macOS 14+) | File → **Add to Dock**; on iOS Share → **Add to Home Screen** |
| Firefox | Install via the address-bar shortcut when offered, or simply bookmark |

Notes:

- After installing, launch from the app icon; the app updates itself in the background when online.
- Data lives in the browser profile on that device. Installing the app on a second device does **not** copy data unless you run the accounts/API mode (section 11).
- Offline caching requires an HTTPS origin (or `localhost`). It does not work from `file://`.

---

## 3. Understanding the workspace

### Layout

- **Left sidebar** — facility picker, navigation, connection status card, user manual and support links, user profile and sign-out (hidden in demo mode).
- **Top bar** — current page breadcrumb, sync state and last-saved time, alerts button, user avatar.
- **Main area** — the active page.

### Navigation

| Page | Purpose |
|---|---|
| **Overview** | Dashboard metrics, stock-status chart, priority alerts, recent activity |
| **Medicine stock** | Facility catalog and batch-level stock register |
| **Transactions** | Audit trail of receipts, issues and adjustments |
| **Billing & checkout** | Dispensing cart, discounts, VAT, receipts and bill history |
| **Requisitions** | Suggested replenishment and district-store request letters |
| **Administration** | Visible only when signed in online as facility owner/admin or platform admin |
| **Reports & exports** | CSV downloads for monthly returns, batches, requisitions and transactions |

### Facility picker

The **YOUR FACILITY** selector switches the workspace between facilities. Each facility has its own independent medicines, stock, transactions, requisitions, bills and tax profile, saved on this device.

In demo mode the picker lists the four sample facilities. In accounts mode it lists only the facilities your signed-in account is a member of (section 11).

### Saving

Every change is saved immediately to browser `localStorage`; the footer shows **All changes saved on this device** and the top bar shows **Saved just now**. There is no separate "Save" button.

### Select dropdowns

Every select (facility, medicine, movement type, checkout type, roles, plans) is enhanced into a searchable list: click to open, type to filter, use ↑/↓ and Enter or click an option. The native select still works for keyboard and form submission.

---

## 4. Overview dashboard

| Card | Meaning |
|---|---|
| **Total medicine items** | Number of catalog items for the facility |
| **Items running low** | Items whose usable stock is below the minimum level, plus stockouts |
| **Near expiry (within 90 days)** | Items with at least one non-expired batch expiring in the next 90 days; the sub-label counts batches |
| **Stock value on hand** | Σ (all batch quantities × recorded cost price) — an estimate based on CP |

- **Stock status chart** — bar chart of percentage of items that are adequate, low, out of stock, or near expiry (counted against total items).
- **Needs attention** — up to 4 prioritised alerts: **low-stock items first, then near-expiry batches** (`LOW STOCK`, `EXPIRING`). Out-of-stock items are counted in the **Items running low** tile and the **Low stock** tab but are not listed in this panel.
- **Recent activity** — the five latest stock movements.
- **Alert banner** — summarises how many items need review; **Review alerts** jumps to the stock register; the `×` dismisses the banner for the session.
- **＋ Record stock received** — opens the stock-movement dialog in receipt mode.

Status rules:

- **Out of stock** — usable quantity is 0.
- **Low stock** — usable quantity is below the minimum level.
- **Adequate** — at or above the minimum level.
- **Near expiry** — a batch with quantity > 0 expiring today or within 90 days.
- **Usable stock** — only batches whose expiry date is today or later. Expired batches are excluded from usable quantity, suggestions and billing, and remain visible in the batch/expiry report.

---

## 5. Medicine stock register

### Summary tiles and tabs

- **Items tracked**, **Running low**, **Near expiry**, **Out of stock**.
- Tabs: **All medicines**, **Low stock** (low + out), **Near expiry**.
- Search box filters by name, form and item code. The sort button toggles A–Z / Z–A.

### Table columns

| Column | Notes |
|---|---|
| **Medicine, composition & company** | Name, form/strength, composition, company summary from active batches, item code |
| **On hand** | Usable quantity (non-expired batches) in the item's unit |
| **Min. level** | Configured minimum stock |
| **CP** | Recorded cost price (NPR) |
| **MRP** | Editable inline — saved immediately, updates billing and the catalog |
| **Status** | Adequate / Low stock / Out of stock |
| **Next expiry** | Earliest expiry among batches with stock; `SOON` tag when within 90 days |
| **Last movement** | Date of the most recent movement |
| **Quick flow** | `+` opens the dialog as *Receipt*; `−` opens it as *Issue* for that medicine |

### Adding a medicine to the catalog

Click **＋ Add medicine** and complete the form. Fields marked with the information note:

| Field | Requirement |
|---|---|
| Medicine name | Required |
| Item code | Required, unique in the facility (stored upper-case, e.g. `PAR-500`) |
| Form / strength | Required (e.g. `500 mg tablet`) |
| Unit | Required (Tablet, Capsule, Sachet, Ampoule, Vial, Bottle, Tube, Piece…) |
| Composition | Optional; defaults to `Composition not recorded` |
| Minimum stock | Non-negative number; drives low-stock alerts and requisition suggestions |
| Monthly use estimate | Non-negative number; drives requisition suggestions |
| Cost price (CP, NPR) | Non-negative number |
| MRP (NPR) | Non-negative number; selling rate cannot exceed it |

A newly added medicine starts with **zero stock**. Record a receipt to add batches. Items added in accounts mode are also stored in the facility snapshot.

### Editing MRP

Change the value in the **MRP** column and press Enter or click away. Invalid values revert with a toast. Changing MRP updates open billing cart lines so a selling rate never exceeds MRP.

---

## 6. Recording stock movements

Open the movement dialog from **Overview → Record stock received**, **Medicine stock → Record stock received**, the quick-flow `+`/`−` buttons, or **Transactions → New transaction**.

### Movement types

| Type | Effect | Required fields |
|---|---|---|
| **Stock received** (receipt) | Adds a batch (or tops up an existing batch) | Medicine, quantity, batch number, expiry date (today or later), company / manufacturer |
| **Stock issued** (issue) | Removes quantity from usable batches in FEFO order | Medicine, quantity ≤ usable stock; optional recipient and reference |
| **Positive adjustment** | Adds stock to a batch without a supplier receipt | Batch number, expiry, company / manufacturer |
| **Negative adjustment** | Removes stock for loss, damage or correction | Medicine, quantity ≤ usable stock |

### Rules the app enforces

- **Receipt expiry** — an already-expired batch cannot be received (`This batch is already expired`).
- **Batch identity** — a batch number already on the item must match its expiry date and manufacturer. Mismatched expiry or manufacturer is rejected.
- **FEFO issues** — *First Expired, First Out*: usable batches are consumed in expiry order; the transaction records the batch numbers and quantities used.
- **Availability** — an issue or negative adjustment larger than usable stock is rejected (`Only N usable … available. Expired batches cannot be issued.`).
- **Expired stock** — expired batches are excluded from usable stock and **cannot be removed with a negative adjustment** in this release; segregate them physically and record disposal in the facility disposal register (see [SOP.md](SOP.md), SOP-05). They remain visible in the batch/expiry report and in the stock-value estimate.
- **Company auto-fill** — when an item has exactly one recorded manufacturer, the Company field pre-fills for receipts; type over it to override.
- **Medicine preview** — shows form, usable stock, composition, recorded companies, and a **Fill available** button for issues.

### Transaction fields saved

Every movement stores: id, medicine, type (receipt/issue/adjustment plus direction for negative adjustments), quantity, batch(es), company, reference/delivery note, issued to/purpose, notes, recorded by, timestamp and sync flag.

The audit trail is append-only in the UI: movements cannot be edited or deleted; correct mistakes with a positive or negative adjustment.

---

## 7. Transactions register

- **Received this month** / **Issued this month** — unit totals for the current calendar month.
- **Total movements** — all recorded movements.
- **Unsynced records** — informational counter of movements recorded on this device with the initial not-synced flag. The flag is not cleared after upload (including in demo mode), so treat it as a local entry count; in accounts mode use the top-bar sync state (`Synced · revision N` / **Sync pending**) as the authoritative indicator.
- Tabs: **All activity**, **Receipts**, **Issues**, **Adjustments**.
- Search across medicine name/form, batch, reference and recipient.
- Sort toggles newest-first / oldest-first.
- **↓ Export CSV** downloads the full register (columns: Date, Time, Item code, Medicine, Form, Composition, Movement, Direction, Quantity, Unit, Batch, Company / manufacturer, Reference, Issued to / purpose, Notes, Recorded by).

---

## 8. Requisitions (district store requests)

### How suggestions are computed

For every item:

```
suggested = max(0, ceil(max(minStock × 2, monthlyUse × 2) − usableQty))
```

Only items with a positive suggestion are listed, sorted by largest suggestion first. Each row shows the medicine, on-hand quantity, minimum level, an editable requested quantity and the unit.

> Suggestions are planning aids. Review and edit quantities before sending them to the district store.

### Creating a request

1. Adjust any suggested quantities in the list.
2. Click **Review request**. An empty quantity for every item shows a toast asking for at least one quantity.
3. The app saves a **Draft** requisition:

   - Number: `REQ-<year>-<sequential 3-digit number>` (e.g. `REQ-2026-001`)
   - Snapshot of each item's name, code, form, composition, unit, stock at request and requested quantity
   - Facility name and district (the district line on the letter is pre-set to **Bhaktapur District** in this release — correct it on the printed letter for other districts)
4. A print-ready **requisition letter** opens in a new tab and opens the print dialog. If pop-ups are blocked, allow pop-ups for the site.

### Request history

Each saved request shows its number, timestamp, item count and status. Two action buttons:

- **⎙ Print letter** — regenerates the printable district-store letter.
- **↓ Export CSV** — downloads the request as CSV (`req-2026-001.csv`).

The sidebar shows a dot next to *Requisitions* while any draft exists. Use **Create requisition** in the page heading to jump back to the suggestion list.

> Letters are not emailed. Print or save as PDF and deliver through your district's normal channel. Requisitions stay in **Draft** status (there is no submitted/received state), and only items with a positive suggestion can be included in a request.

---

## 9. Billing & checkout

Billing creates a medicine bill, applies an optional discount and VAT, dispenses stock (FEFO) and produces a printable receipt.

### Step 1 — Choose medicines

The catalog lists all medicines with available stock and composition. For each item:

- **CP** — recorded cost price (read-only).
- **MRP** — editable; saved immediately.
- **＋ Add** — adds one unit to the cart. Disabled when usable stock is zero.

Search filters by name, form, code or composition. Total units in the cart show in the **Current bill** header.

### Step 2 — Review the cart

| Column | Meaning |
|---|---|
| Medicine | Name and form |
| Qty | Editable; capped at usable stock |
| CP / MRP | Reference prices |
| Rate | Selling rate per unit; defaults to MRP and cannot exceed it |
| VAT | Per-item checkbox — uncheck for VAT-exempt items |
| Ex VAT | Line total = quantity × rate |
| × | Remove the line |

**Clear all** empties the cart.

### Step 3 — Patient / customer

| Checkout type | Fields | Notes |
|---|---|---|
| **Anonymous patient** (default) | None | No patient data stored |
| **Patient reference only** | Patient reference (required) | Use a facility token/reference, not a name |
| **Patient details** | Patient name (required), phone (optional) | Stores personal data in local browser storage. Disabled in production/online mode until encrypted storage is reviewed; unavailable in accounts mode when `patientIdentifiersEnabled` is false |

Identify patient billing may be disabled depending on deployment privacy settings (the billing privacy notice updates to reflect the active mode).

### Step 4 — Facility tax details

- **PAN number** and **VAT registration number** are saved per facility.
- Both are **required when VAT is greater than zero**. If missing, checkout is blocked with clear guidance.
- When a **VAT registration number** is saved for the facility, the printed receipt is headed **Tax invoice**; without one it prints as a **Medicine bill / dispensing receipt**.
- Confirm the applicable VAT rate and medicine exemptions with the facility's finance/tax adviser. The default 13% is a demo default, not approved tax advice.

### Step 5 — Discount, VAT and payment

- **Discount** — percent (%) or fixed NPR; clamped to the subtotal.
- **VAT rate** — editable percentage (default 13, range 0–100). Saved per facility.
- **Payment method** — Cash, Mobile payment, Card, Credit / other.

Totals update live:

```
subtotal              = Σ (qty × rate)
discount              = percent or fixed (≤ subtotal; fixed capped at subtotal)
taxableSubtotal       = Σ (qty × rate) for VAT-applicable lines
taxableAfterDiscount  = taxableSubtotal − discount × (taxableSubtotal / subtotal)
vat                   = round(taxableAfterDiscount × vatRate / 100)
total                 = subtotal − discount + vat
```

### Step 6 — Complete checkout

Checks performed:

1. Cart is not empty.
2. Each line's quantity is between 1 and usable stock.
3. Each rate is between 0 and the item's MRP.
4. Reference required for reference-only checkout; name required for identified checkout (when enabled).
5. PAN and VAT numbers present when VAT > 0.

On success the app:

- Deducts stock FEFO across usable batches and records an `issue` transaction per line (reference = bill number, recipient = `Patient checkout · <bill>`).
- Saves a bill numbered `BILL-<year>-<4-digit sequence>` with items, CP/MRP, rate, VAT applicability, batch allocation, totals, payment method, PAN/VAT and timestamp.
- Clears the cart, resets patient type to anonymous, and opens a **print-ready receipt** in a new tab (with automatic print dialog). Allow pop-ups if blocked.

### Recent bills

The history table lists the latest 30 bills: bill number, date/time, patient name/reference/anonymous, total units, discount, VAT, total, payment method and a **⎙** print button. **↓ Export bills** downloads all bills as CSV (includes patient fields columns; ensure your export policy matches your privacy rules).

> A completed bill cannot be voided, refunded or edited in this release. For a wrong bill follow the facility finance correction procedure (cancelled receipt note, manual credit note) and record any returned stock as a positive adjustment — see [SOP.md](SOP.md), SOP-06.

---

## 10. Reports & CSV exports

All reports download UTF-8 CSV files with a BOM so they open cleanly in Excel and LibreOffice. File names include the date.

| Report | File | Columns |
|---|---|---|
| **Stock consumption / monthly stock** | `aushadhi-monthly-stock-YYYY-MM-DD.csv` | Facility, Item code, Medicine, Form, Composition, Company / manufacturer, CP NPR, MRP NPR, Closing usable stock, Receipts this month, Issues this month, Minimum level, Unit |
| **Expiry & batch register** | `aushadhi-batch-expiry-YYYY-MM-DD.csv` | Facility, Item code, Medicine, Form, Composition, Batch, Company / manufacturer, Quantity, Unit, Expiry date, Status (Expired / Near expiry / In date), Estimated value |
| **Requisition draft** | `aushadhi-requisition-suggestions-YYYY-MM-DD.csv` | Facility, Item code, Medicine, Form, Composition, Company / manufacturer, Stock on hand, Minimum, Suggested quantity, Unit |
| **Transaction register** | `aushadhi-transactions-YYYY-MM-DD.csv` | Date, Time, Item code, Medicine, Form, Composition, Movement, Direction, Quantity, Unit, Batch, Company / manufacturer, Reference, Issued to / purpose, Notes, Recorded by |

Exports are generated from the data currently loaded on the device. Wait for the "downloaded" toast before closing the page. CSV files are UTF-8 with BOM; values are surrounded by double quotes with embedded quotes doubled. They are **not** neutralised against spreadsheet formula injection — treat exports as trusted facility data and open them with care.

---

## 11. Administration (online accounts mode)

Administration is only available when the app is served by the API (`/api/health` responds) and you are signed in online. It is hidden for offline sessions and for roles without rights.

### Signing in

On first load the app asks `/api/config`. When authentication is required, a sign-in gate appears:

- **Email + password** (minimum 12 characters). Sign-in and the other `/api/auth/*` write routes are rate-limited to **12 requests per 15 minutes per IP** (`Too many sign-in attempts. Try again later.`).
- **Continue with Google** — shown when the server has `GOOGLE_CLIENT_ID` configured.
- **Invitation links** (`…/#invite=<token>`) switch to "Accept facility invitation" and create the account and membership in one step. Links are valid for 7 days.
- **Enable this device for up to 30 days offline** — stores a signed offline grant for each accessible facility on this device.

Self-registration ("Create a new facility account") appears only when `ALLOW_SELF_SIGNUP=true` (intended for controlled bootstrap only; disabled in production by the configuration guard).

### Facility members (owner / admin)

- **Role** — change between Admin, Pharmacist, Store keeper, Viewer. Owner is shown as a fixed label (ownership transfer is not available in the UI).
- **Block / Restore** — suspends or restores that person's membership in the current facility.
- **Invite staff** — enter email and role; a 7-day invitation link is generated. Share it through an approved secure channel (the app does not send email).
- The table shows name, email, role, status (`active`/`blocked`) and access controls for the selected facility.

### Platform administration (`platform_admin` system role)

- **Onboard a facility** — facility name, district and owner email. The facility starts on a 30-day trial. If the email already has an account, ownership is assigned immediately; otherwise an owner invitation link is generated (valid 7 days).
- **Platform users** — search by email/name; view role, facility count, status; block or restore an account across all facilities. You cannot block your own platform-admin account.
- **Licensed facilities** — view district, plan (trial/standard/premium), licence expiry, member count and status; edit plan and expiry date, and block/restore the facility. **Note:** the row **Save** button submits plan, expiry **and a status toggle** together (it blocks an active facility after a confirmation prompt) — to change plan or expiry without touching access, use `PATCH /api/admin/facilities/:facilityId` with only `plan`/`licenseExpiresAt` (see [API.md](API.md)) or restore the facility immediately.
- **Google Sheets mirror** — shows whether the mirror is configured and queue counts (pending / mirrored) plus the latest error, with a **Check status** refresh button.

> Blocking takes effect on the account's or facility's next online request. A device that stays offline keeps working until its signed offline grant expires (maximum 30 days by default).

---

## 12. Working offline and synchronisation

### Demo / static mode (no API)

- All data is stored in this browser's `localStorage`.
- The service worker pre-caches the app shell (`index.html`, `app.js`, `auth.js`, `styles.css`, `auth.css`, `manifest.webmanifest`, icons) and serves navigations network-first with a cached fallback, so the app still opens after going offline.
- The connection card and top-bar indicator show online/offline status. **Check connection** reports whether a network connection is available.

### Accounts mode (API)

- **Online session** — a 15-minute access token is kept in `sessionStorage`; the app re-validates `/api/auth/me` on reload and silently requires sign-in when it expires.
- **Offline grant** — at sign-in each accessible facility receives an RS256-signed JWT (audience `aushadhi-offline`) whose lifetime is capped by `OFFLINE_GRANT_DAYS` (1–30) and by the facility licence expiry. The browser verifies it locally using the public key from `/api/config`.
- **Snapshot pull** — on sign-in or facility change the app pulls `GET /api/facilities/:id/snapshot` and loads the server payload.
- **Snapshot push** — changes are debounced (~0.8 s) and sent with `If-Match: <baseRevision>`. The server accepts only if the revision matches and returns the next revision.
- **Conflicts** — if the server revision changed (another device saved), the server returns HTTP 409. The app keeps the local copy, shows a "Sync paused" toast and does **not** overwrite the server. Reconcile manually (export CSV, compare, adjust) before retrying.
- **Offline edits** — stored in `aushadhi.pending.v1` and uploaded only when the base revision still matches on reconnect.
- **Online detection** — when the device reconnects while in an offline session, the app asks you to sign in again to validate the account and sync.

### Practical guidance

- Sign in once on each facility device while online so the offline grant is cached.
- Avoid editing the same facility from two devices at the same time; conflicts are surfaced, not auto-merged.
- If a "blocked" or "licence expired" message appears, stop using that device and contact the facility administrator.

---

## 13. Data storage, backup and device handover

### Where data lives

| Key | Storage | Content |
|---|---|---|
| `aushadhi.facility.v1` | localStorage | All facility workspaces (medicines, batches, transactions, requisitions, bills, tax profile) |
| `aushadhi.auth-config.v1` | localStorage | Cached `/api/config` response |
| `aushadhi.auth-meta.v1` | localStorage | Last signed-in email/display name and preferred facility |
| `aushadhi.offline-grants.v1` | localStorage | Signed offline grants per facility |
| `aushadhi.revisions.v1` | localStorage | Last known server revision per facility |
| `aushadhi.pending.v1` | localStorage | Unsynced local snapshot payloads |
| `aushadhi.access.v1` | sessionStorage | Short-lived online access token and expiry |

In accounts mode the server also stores the authoritative snapshot in PostgreSQL (`facility_snapshots`) and a mirror outbox in `sheet_outbox`.

### Backup

- **Demo mode** — nothing leaves the device. Before clearing browser data, upgrading the device, or changing hands, export the reports you need (monthly stock, batches, transactions, bills, requisitions) and keep the CSVs in your facility's approved records location.
- **Accounts mode** — ask the platform operator for a PostgreSQL backup/restore procedure. The Google Sheets mirror is a reporting convenience, not a backup.
- **Browser data deletion** (clearing site data, "Clear browsing data", uninstalling the browser, some private-mode windows) permanently removes local facility data. Treat the device profile as the only copy in demo mode.

### Device handover checklist

1. Export required CSVs.
2. In accounts mode, use **Sign out** which clears the stored session, offline grants and auth metadata; in demo mode, clear site data in browser settings.
3. Sign out of the user profile or wipe the browser profile.
4. Check screen lock and disk encryption are enabled before the next user.

### Privacy limits

- Local storage is **not encrypted** and is readable by anyone using that browser profile. Do not store real patient names or phone numbers unless your deployment has approved encrypted storage and device controls.
- Production accounts mode disables identified patient fields and rejects snapshots containing them.
- Identified checkout in demo mode stores name and phone in plain localStorage.

---

## 14. Calculation rules used by the app

| Quantity | Rule |
|---|---|
| Usable stock | Σ quantity of batches with expiry ≥ today |
| Batch total | Σ quantity of all batches including expired |
| Stock status | out if usable = 0; low if usable < minimum; otherwise adequate |
| Near expiry | batch quantity > 0 and expiry ≤ today + 90 days (and not expired) |
| Stock value | Σ all batch quantity × item CP |
| Issue allocation | FEFO over non-expired batches sorted by expiry date |
| Requisition suggestion | max(0, ceil(max(minStock × 2, monthlyUse × 2) − usable)) |
| Monthly received/issued | movements of that type in the current calendar month |
| Bill subtotal | Σ round2(qty × rate) |
| Discount | percent: subtotal × min(value,100)/100; fixed: min(value, subtotal) |
| Taxable base after discount | taxableSubtotal − discount × taxableSubtotal / subtotal (floored at 0) |
| VAT | round2(taxableAfterDiscount × vatRate / 100) |
| Bill total | round2(max(0, subtotal − discount + vat)) |
| Money rounding | two decimals, half-up on cents |

Currency is shown as `NPR` with two decimals (`en-NP` formatting). Dates use `en-GB` short format.

---

## 15. Setup checklist for a new facility

Use this checklist when starting a real facility (accounts mode recommended):

1. **Decide deployment** — operator-hosted or self-hosted (see [INSTALL.md](INSTALL.md)); confirm who owns the domain, database, keys and backups.
2. **Provision secrets and infrastructure** — run `bash scripts/generate-secrets.sh`, set `.env`, start the Compose stack behind HTTPS, apply the schema, run `npm run bootstrap:admin` on a protected terminal.
3. **Onboard the facility** — sign in as platform admin → **Administration → Onboard a facility** (30-day trial) and create the owner invitation.
4. **Owner signs in** → invite staff with the right roles (storekeeper, pharmacist, viewer, admin).
5. **Build the facility catalog** — remove/replace demo items (a newly onboarded facility starts empty); add every medicine with correct form, unit, minimum stock, monthly use, CP and MRP from the approved price list.
6. **Set tax details** — enter facility PAN and VAT registration if you will charge VAT; confirm the VAT rate and item exemptions with the finance adviser.
7. **Import opening stock** — record receipts batch-by-batch with batch number, expiry date and manufacturer. Verify the stock value and low-stock alerts against your opening balance sheet.
8. **Test the workflows** — receive, issue, adjustment, requisition letter, a sample bill with discount/VAT, and every CSV report.
9. **Set up reporting** — if approved, configure the Google Sheets mirror and the Apps Script workbook (see [ADMIN_GUIDE.md](ADMIN_GUIDE.md)).
10. **Train staff** — use this manual, test on demo data first, and agree on what to do on sync conflicts and device loss.
11. **Go-live sign-off** — record who approved the pilot, the data-handling rules, and the support contact.

---

## 16. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Page loads but tables are empty and buttons do nothing | JavaScript error (e.g. missing element in a customised `index.html`) | Open browser console; restore a known-good `index.html`/`app.js` pair; run `npm run smoke` |
| "Offline cache unavailable" in console | Service worker cannot register (non-HTTPS origin or `file://`) | Serve over HTTPS or `localhost`; demo from `python3 -m http.server` |
| App still shows an old version after an update | Old service worker cache | Reload twice, or DevTools → Application → Service Workers → Update/Skip waiting / Clear storage |
| Print receipt or requisition did not open | Pop-up blocked | Allow pop-ups for the site and click again |
| Checkout blocked: "Enter facility PAN and VAT registration numbers…" | VAT > 0 but PAN/VAT blank | Fill facility tax details, or set VAT to 0, or uncheck VAT for exempt items |
| Checkout blocked: rate exceeds MRP | Selling rate > MRP | Lower the rate to ≤ MRP, or update the item MRP first |
| Receipt rejected: "batch is already expired" | Expiry date before today | Correct the expiry date; expired stock cannot be received |
| Receipt rejected: "batch number already exists with a different expiry date" | Batch number reused with different expiry | Use the original expiry or a new batch number |
| Issue rejected: "Only N usable … available" | Quantity exceeds non-expired stock | Reduce quantity; check the expiry & batch report for expired stock |
| Requisition has 0 items | No item is below its suggested coverage | Lower minimum/monthly use, or this is expected when stock is healthy |
| "Sync paused: … remote records changed" | Another device saved a newer revision | Export/compare data; reconcile; reload the facility |
| "Your account or facility access is blocked" | Account/membership blocked or licence expired | Contact facility or platform administrator |
| Sign-in "Too many sign-in attempts" | Rate limit (12 per 15 min per IP) | Wait 15 minutes |
| "Session expired" | 15-minute access token expired | Sign in again (offline grant keeps working offline) |
| Added medicine missing after reload | Browser data cleared or different profile/device | Restore from CSVs or re-enter; use accounts mode for shared data |
| CSV shows odd characters in Excel | BOM/UTF-8 handling | Files include a BOM; open via Data → From Text/CSV with UTF-8 if needed |

Developer diagnostics: open DevTools → Console for runtime errors; Application → Local Storage to inspect keys in section 13; Network to inspect `/api/*` calls.

---

## 17. Glossary

| Term | Meaning |
|---|---|
| **Aushadhi** | Nepali for "medicine" — the app name |
| **Batch** | A lot of stock with a batch number, expiry date and manufacturer |
| **CP** | Cost price — the recorded unit cost from the facility |
| **MRP** | Maximum retail price — the ceiling for a selling rate |
| **FEFO** | First Expired, First Out — issue order by earliest expiry |
| **Usable stock** | Quantity in non-expired batches |
| **Near expiry** | Batch expiring within 90 days |
| **Tracer list** | The 20 essential-medicine demo items shipped for training |
| **Requisition** | A formal request to the district store for replenishment |
| **Snapshot** | The full facility workspace payload synced to the API |
| **Offline grant** | Signed JWT allowing offline access to one facility until expiry |
| **Outbox** | Server queue of snapshots waiting to be mirrored to Google Sheets |
| **PWA** | Progressive Web App — installable, offline-capable web app |
| **CPREC Nepal** | Community Practice and Research Education Centre — project owner |

---

*End of manual. Related documents: [INSTALL.md](INSTALL.md) · [ADMIN_GUIDE.md](ADMIN_GUIDE.md) · [API.md](API.md) · [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) · [TESTING.md](TESTING.md) · [TROUBLESHOOTING.md](TROUBLESHOOTING.md) · [RELEASE_NOTES.md](RELEASE_NOTES.md)*
