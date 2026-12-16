# Aushadhi — Standard Operating Procedure (SOP)

**Facility medicine stock, batch/expiry control, dispensing billing, requisition and reporting**

| Document control | |
|---|---|
| **Document title** | Standard Operating Procedure for operating Aushadhi in a health facility |
| **Document ID** | CPREC-AUS-SOP-001 |
| **Version / revision** | 1.0 |
| **Effective date** | 16 December 2026 |
| **Next scheduled review** | 16 December 2027, or earlier on a material change to Aushadhi |
| **Document owner** | CPREC Nepal — Aushadhi product team |
| **Applies to** | All facilities, store keepers, pharmacists, billing staff, facility owners/admins and platform administrators using Aushadhi |
| **App version covered** | Aushadhi 1.1.1 (service-worker cache `aushadhi-shell-v12`) |
| **Classification** | Internal — facility operating document |
| **Support contact** | <mailto:info@cprecnepal.org.np> |

| Approval | Name | Role | Signature | Date |
|---|---|---|---|---|
| Prepared by | | CPREC Nepal (Aushadhi team) | | |
| Reviewed by | | Facility In-Charge | | |
| Approved by | | Facility / implementing organisation management | | |

**Revision history**

| Version | Date | Author | Summary of change |
|---|---|---|---|
| 1.0 | 16 Dec 2026 | CPREC Nepal | First controlled issue. Aligned to Aushadhi v1.1.1. |

> **Read this first.** Aushadhi is a pilot-stage inventory and dispensing record system. It does **not** replace clinical judgement, prescribing controls, the facility's statutory stock registers, tax advice or government reporting obligations. This SOP describes how to operate the software correctly and the controls staff must apply around it. Use the self-hosted **accounts mode** (HTTPS + PostgreSQL) for real records; the static **demo mode** is for training and demonstration only. See [PUBLISHING.md](../PUBLISHING.md) and [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) before entering real facility data.

**Related documents:** [User & Operator Manual](MANUAL.md) (screen-by-screen reference) · [Administrator Guide](ADMIN_GUIDE.md) · [Installation Guide](INSTALL.md) · [Privacy & Security Notes](PRIVACY_AND_SECURITY.md) · [Troubleshooting](TROUBLESHOOTING.md) · [Testing Guide](TESTING.md) · [API Reference](API.md) · [Release Notes](RELEASE_NOTES.md). A printable copy of this SOP is maintained at `docs/SOP.pdf`.

---

## Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Definitions and abbreviations](#3-definitions-and-abbreviations)
4. [Roles, responsibilities and authority](#4-roles-responsibilities-and-authority)
5. [Prerequisites, access and device setup](#5-prerequisites-access-and-device-setup)
6. [General operating rules](#6-general-operating-rules)
7. [Standard procedures](#7-standard-procedures)
    - [SOP-01 Start of day](#sop-01-start-of-day-and-opening-the-workspace)
    - [SOP-02 Medicine catalogue maintenance](#sop-02-medicine-catalogue-maintenance)
    - [SOP-03 Receiving stock](#sop-03-receiving-stock)
    - [SOP-04 Issuing stock (non-billing)](#sop-04-issuing-stock-non-billing)
    - [SOP-05 Stock adjustments and disposal](#sop-05-stock-adjustments-and-disposal)
    - [SOP-06 Dispensing and billing checkout](#sop-06-dispensing-and-billing-checkout)
    - [SOP-07 Daily billing reconciliation and reprints](#sop-07-daily-billing-reconciliation-and-reprints)
    - [SOP-08 Requisitions to the district store](#sop-08-requisitions-to-the-district-store)
    - [SOP-09 Reports, exports and monthly return](#sop-09-reports-exports-and-monthly-return)
    - [SOP-10 Month-end stock count and close](#sop-10-month-end-stock-count-and-close)
    - [SOP-11 Working offline, reconnection and sync conflicts](#sop-11-working-offline-reconnection-and-sync-conflicts)
    - [SOP-12 User and access administration](#sop-12-user-and-access-administration)
    - [SOP-13 Platform administration (operator)](#sop-13-platform-administration-operator)
    - [SOP-14 Backup, device handover and decommissioning](#sop-14-backup-device-handover-and-decommissioning)
    - [SOP-15 Downtime, paper fallback and recovery](#sop-15-downtime-paper-fallback-and-recovery)
    - [SOP-16 Incident reporting and investigation](#sop-16-incident-reporting-and-investigation)
    - [SOP-17 Training and competency](#sop-17-training-and-competency)
    - [SOP-18 Document control and review](#sop-18-document-control-and-review)
8. [Controls, monitoring and key performance indicators](#8-controls-monitoring-and-key-performance-indicators)
9. [Records and retention](#9-records-and-retention)
10. [Known system limitations and compensating controls](#10-known-system-limitations-and-compensating-controls)
11. [References](#11-references)
12. [Annexes — working forms and checklists](#12-annexes-working-forms-and-checklists)

---

## 1. Purpose

This SOP defines the mandatory working method for recording and controlling facility medicine stock, dispensing, billing, district-store requisitions and reporting in Aushadhi. It exists to ensure that:

- every receipt, issue, adjustment, dispensing bill and requisition is recorded **completely, accurately and on the day it happens**;
- stock on hand is always the sum of recorded batches, and expired stock is never dispensed or billed;
- billing calculations (discount, VAT, totals), receipts and payment records are correct and traceable;
- requisitions and monthly reports are prepared from the live stock record and submitted on time;
- access to records is controlled, personal data is protected, and losses, errors and incidents are reported and corrected properly;
- staff, supervisors and the platform operator have a single, auditable procedure to follow and to audit against.

---

## 2. Scope

### 2.1 In scope

| Area | Covered |
|---|---|
| Stock register | Medicine catalogue, batches, expiry dates, manufacturers, receipts, issues, positive/negative adjustments, stock status |
| Dispensing / billing | Medicine bills, rate and MRP control, discount, VAT, PAN/VAT details, payment method, receipt printing, recent bills, bills CSV export |
| Requisitions | Suggested replenishment, draft requisition, printable district-store request letter, requisition CSV export |
| Reports | Monthly stock consumption, expiry and batch register, requisition draft, transaction register, bills export |
| Access and sync | Sign-in, invitations, facility memberships (owner, admin, pharmacist, storekeeper, viewer), offline grants, snapshot sync, sync conflicts |
| Administration | Facility onboarding, licence plan/expiry, blocking/restoring users and facilities, Google Sheets mirror status (operator) |
| Data custody | Local browser storage, server snapshots, exports, device handover, backups |

### 2.2 Out of scope

- Clinical decisions, prescribing, diagnosis, patient records, immunisation records, or a controlled-substance register.
- National tax, procurement, accounting or statutory reporting advice. VAT treatment, MRP and price lists must be confirmed by the facility's authorised finance/tax adviser and management.
- Hosting, DNS, TLS certificates, database administration, backups and monitoring of the API server — these are operator duties described in [INSTALL.md](INSTALL.md) and [ADMIN_GUIDE.md](ADMIN_GUIDE.md).
- Provisioning of facilities, users or Google accounts by CPREC Nepal, unless separately contracted.

### 2.3 Operating modes

| Mode | What it is | Permitted use |
|---|---|---|
| **Accounts mode** (production) | App served by the Aushadhi API with HTTPS, PostgreSQL, named user accounts, roles, licences, offline grants and optional Google Sheets mirror | **Required** for real stock, billing and reporting records |
| **Demo mode** (static PWA) | App shell hosted as static files; all data in the browser's `localStorage`; four sample facilities and 20 tracer medicines; no sign-in | Training, demonstration, testing only — **never** for real records |

> A facility going live must have an accounts-mode deployment (operator-hosted or self-hosted), its own facility record created from **Administration → Onboard a facility**, and staff accounts created from invitations. See [INSTALL.md](INSTALL.md) and SOP-13.

---

## 3. Definitions and abbreviations

| Term | Definition |
|---|---|
| **Aushadhi** | The offline-first medicine stock, billing and reporting application described in this SOP |
| **Facility** | The health post, urban health centre, hospital pharmacy or store whose stock is managed |
| **Catalogue / catalog** | The list of medicines approved for the facility (name, form, code, unit, composition, minimum stock, monthly use, CP, MRP) |
| **Batch** | A quantity of a medicine with a specific batch number, expiry date and manufacturer |
| **Usable stock** | Quantity in batches whose expiry date is **today or later**. Expired batches are excluded from usable stock, issues, billing and requisition suggestions |
| **On hand** | In the app, the usable quantity shown for an item; the physical stock may also include expired stock kept separately |
| **CP** | Cost price per unit recorded for the item (NPR) |
| **MRP** | Maximum retail price per unit (NPR). The billing rate cannot exceed it |
| **FEFO** | First Expired, First Out — the rule the app uses to take stock from usable batches in expiry-date order |
| **Minimum level** | The minimum stock quantity configured for an item; below it the item shows **Low stock** |
| **Monthly use estimate** | The expected monthly consumption configured for an item; used only for requisition suggestions |
| **Low stock** | Usable stock greater than zero but below the minimum level |
| **Out of stock** | Usable stock equal to zero |
| **Near expiry** | A batch with quantity greater than zero expiring today or within the next 90 days |
| **Receipt** | Stock received into the facility (adds a batch or tops up an existing batch) |
| **Issue** | Stock given out to a ward, department, outreach or programme (not sold) |
| **Adjustment** | A positive (stock found / returned / count gain) or negative (loss, damage, count loss, correction) change that is not a supplier receipt or an issue |
| **Requisition** | A written request to the district store for replenishment, generated from suggested quantities |
| **Bill** | A completed dispensing checkout with items, rates, discount, VAT, payment and receipt |
| **PAN / VAT** | Permanent Account Number / VAT registration number of the facility, printed on receipts and required when VAT is charged |
| **Facility snapshot** | The complete JSON record of one facility's catalogue, stock, transactions, requisitions, bills and tax settings (stored in PostgreSQL in accounts mode) |
| **Offline grant** | A signed token saved in the browser that allows a permitted user to keep working in one facility while disconnected, until the grant expires |
| **Sync conflict** | A save rejected because another device changed the facility record first (HTTP 409). Local data is kept; nothing is overwritten |
| **Facility roles** | `owner`, `admin`, `pharmacist`, `storekeeper`, `viewer` |
| **Platform administrator** | Operator-level account (`platform_admin`) that onboards facilities, manages licences and blocks accounts |
| **CPREC Nepal** | The organisation maintaining Aushadhi and providing support |
| **FIC** | Facility In-Charge (the accountable officer for the facility) |

---

## 4. Roles, responsibilities and authority

### 4.1 Application roles and permissions

| Capability | owner | admin | pharmacist | storekeeper | viewer |
|---|---|---|---|---|---|
| View the facility workspace | Yes | Yes | Yes | Yes | Yes |
| Record receipts, issues, adjustments, billing, requisitions | Yes | Yes | Yes | Yes | No |
| Save facility snapshot to the server (`PUT /snapshot`) | Yes | Yes | Yes | Yes | No |
| Work offline with an offline grant | Yes | Yes | Yes | Yes | No |
| Open **Administration** (members, invitations) | Yes | Yes | No | No | No |
| Change roles / block members (not owner) | Yes | Yes | No | No | No |
| Platform administration (onboarding, licences, user blocking) | Only if system role is `platform_admin` | No | No | No | No |

Notes:

- The **owner** membership cannot be changed or blocked from the app; ownership transfer is an operator database action.
- **Administration** is visible only when signed in online; it is hidden in offline sessions.
- A **viewer** can read the workspace but any save attempt is refused by the server (`Your facility role cannot perform this action.`).
- A blocked account or membership, a blocked facility, or an expired licence is refused on the next online request. A disconnected device with a valid offline grant can continue until that grant expires (up to 30 days).

### 4.2 Operational responsibilities

| Activity | Store Keeper (SK) | Pharmacist (PH) | Facility In-Charge (FIC) | Facility Admin (FA) | Platform Admin (PA) | CPREC Support (CS) |
|---|---|---|---|---|---|---|
| Maintain device register and browser profile update | R | | A | I | | |
| Enter catalogue items and approved prices | R | C | A | | | C |
| Receive and record stock (SOP-03) | R | C | A | | | |
| Issue stock to wards/programmes (SOP-04) | R | C | A | | | |
| Authorise and post adjustments (SOP-05) | R | C | **A** | I | | I |
| Dispense and bill at the counter (SOP-06) | R | R | A | | | |
| Daily billing reconciliation (SOP-07) | R | C | A | | | |
| Prepare requisitions and dispatch (SOP-08) | R | C | A | I | | |
| Run reports and submit monthly return (SOP-09) | R | C | A | | | |
| Monthly stock count and close (SOP-10) | R | R | **A** | I | | C |
| Offline use and sync conflict handling (SOP-11) | R | R | A | C | | C |
| Create users, roles, block leavers (SOP-12) | | | A | R | I | |
| Onboard facility, set licence, block accounts (SOP-13) | | | C | | **R/A** | C |
| Backup, device handover, decommission (SOP-14) | R | | A | C | | |
| Incident reporting (SOP-16) | R | R | A | C | R | C |
| Training and competency (SOP-17) | R | R | A | R | | C |

**R** = Responsible (does the work) · **A** = Accountable (owns the outcome, approves) · **C** = Consulted · **I** = Informed.

### 4.3 Segregation-of-duties rules

1. The person who counts physical stock must not be the only person who approves the resulting adjustment. **Two people** verify the month-end count; the FIC approves.
2. Negative adjustments and any adjustment above the facility threshold (suggested: **more than 10 units**, or any quantity of a tracer/controlled item) require **prior written approval** of the FIC using Annex C.
3. Billing staff must not approve their own discounts above the facility's approved discount policy (Annex C style approval on the bill record/receipt copy).
4. Only the FIC or FA creates or blocks user accounts. The platform administrator manages facilities and licences. A platform administrator must not use the FIC's account for routine facility entry.
5. Each person uses their own named account; shared logins are prohibited.

---

## 5. Prerequisites, access and device setup

### 5.1 Device and browser requirements

- A modern browser (current Chrome, Edge, Firefox or Safari) with JavaScript and local storage enabled; a desktop/laptop or tablet is recommended for stock entry, with a screen at least 360 px wide for phones.
- Continuous electricity or a charged battery for the working session; a working printer (or PDF print to file) for receipts and requisition letters; pop-ups and downloads allowed for the Aushadhi site.
- The Aushadhi URL over **HTTPS** (provided by the operator; the reference demo is <https://aushadhi-software.cprecnepal.org.np/>). Do not use `file://` or an unsecured origin.
- For accounts mode: one primary device per facility is recommended. Do not edit the same facility simultaneously on two devices — conflicts are surfaced, not merged (SOP-11).

### 5.2 Access provisioning (accounts mode)

1. The platform administrator creates the facility from **Administration → Onboard a facility** (facility name, district, owner email). A 30-day trial licence is created (SOP-13).
2. If the owner email has no account, a **7-day owner invitation link** is displayed once. The owner opens the link, enters the matching email, their name and a password of **at least 12 characters**, and joins as owner.
3. The owner signs in, then in **Administration → Invite staff** creates invitations for each staff member with the appropriate role.
4. Each invited staff member opens the link on their own device and sets their own password. The email must match the invitation.
5. Invitation links are single-use, expire after 7 days, and must be shared only through an approved secure channel. The app does not send email.

### 5.3 Sign-in and enabling offline use

1. Open the Aushadhi URL. The sign-in gate appears when authentication is required.
2. Enter email and password and press **Sign in**, or **Continue with Google** if the operator has enabled Google sign-in.
3. Keep **Enable this device for up to 30 days offline** ticked (default) if the device may be used without internet. This stores a signed offline grant for each facility to which you have a writing role while its licence is valid.
4. Select your facility in **YOUR FACILITY** before recording anything.

> Authentication attempts are limited to **12 requests per 15 minutes per IP**. If you see `Too many sign-in attempts. Try again later.`, wait 15 minutes. Sessions expire after 15 minutes online; the offline grant keeps an offline session working until the date shown in the top bar.

### 5.4 Installing as an app (PWA)

- Chrome/Edge desktop: use the install icon in the address bar or menu → **Install Aushadhi**. Android Chrome: menu → **Add to Home screen / Install app**. Safari: **Add to Dock** / **Add to Home Screen**.
- Installing is optional but recommended for the facility's primary device. After installation launch from the app icon. The app shell loads offline once visited online; the data remains in the browser profile.

### 5.5 Facility configuration before first use

Before the first live receipt or bill, the FIC must confirm:

- [ ] Facility name shown in **YOUR FACILITY** matches the official facility name.
- [ ] Catalogue contains **only** facility-approved medicines with correct form, unit, composition, item code, minimum stock, monthly use estimate, CP and MRP from the approved price list. (A newly onboarded facility starts empty.)
- [ ] **PAN number** and **VAT registration number** entered under **Billing & checkout → Facility tax details** (required when charging VAT) and the **VAT rate** confirmed with the facility's finance adviser. (A new facility starts at 0%.)
- [ ] Billing rate/discount policy approved.
- [ ] Device register (Annex F) completed and the device secured (screen lock, disk encryption).

---

## 6. General operating rules

1. **Record at the time of the event.** Every receipt, issue, adjustment and bill must be entered on the same working day it occurs.
2. **One movement, one record.** Never use a receipt to record an issue, or billing to correct stock. Use the movement type that matches the real event.
3. **Never edit or delete history.** The app keeps an append-only transaction register and an append-only bill list. Mistakes are corrected only with a new adjustment or the documented procedure; browser storage or database values must never be edited by staff.
4. **Issue and bill in FEFO order.** The app selects batches automatically in expiry order. Do not override by creating manual issues for expired stock — expired batches cannot be issued.
5. **No expired stock at the counter.** Check the expiry date on the pack before dispensing; the app excludes expired batches from usable stock, billing and suggestions, but physical packs must also be checked.
6. **Protect patient privacy.** Default to **Anonymous patient**; use **Patient reference only** when a facility reference is needed. Do not enter patient names, phone numbers or other identifiers unless the deployment has explicitly approved identified billing and a privacy review is on record. Never type patient identifiers into Reference, Issued to, or Notes fields.
7. **Check the totals before taking payment.** Verify quantity, rate (never above MRP), discount, VAT, PAN/VAT details and payment method, and check the printed receipt before handing it over.
8. **Export and file records.** Required reports and the bills export must be downloaded and stored in the facility's approved records location (SOP-09, SOP-10).
9. **Watch the sync state.** In accounts mode confirm the top bar shows sync success (`Synced · revision N`) and no **Sync pending** or conflict message before leaving the device.
10. **Report incidents immediately.** Lost devices, suspected misuse, data errors, sync conflicts, stock discrepancies and system faults are reported the same day (SOP-16).

---

## 7. Standard procedures

Each procedure states its trigger, owner, steps, checks and records. Menu names, button labels and messages are quoted exactly as they appear in the app.

### SOP-01 Start of day and opening the workspace

| | |
|---|---|
| **Trigger / frequency** | Every working day before any entry |
| **Responsible** | Store Keeper (or the day's primary operator) |
| **Accountable** | Facility In-Charge |
| **Inputs** | Charged device, HTTPS connection (or valid offline grant), printer | 

**Steps**

1. Open the Aushadhi URL or the installed app. Sign in if the gate is shown (section 5.3).
2. Confirm **YOUR FACILITY** shows the correct facility.
3. Check the top bar: connection indicator, last-saved text and sync state. In accounts mode, after the first save confirm `Synced · revision N`; if **Sync pending** appears, follow SOP-11.
4. Read the Overview alert banner (`N items need your attention`), then review the four tiles: **Total medicine items**, **Items running low** (includes out-of-stock), **Near expiry (within 90 days)**, **Stock value on hand**. Read the **Needs attention** panel: it lists up to four low-stock items first, then near-expiry batches (`LOW STOCK`, `EXPIRING`); out-of-stock items are counted in the **Items running low** tile but do not appear in this list.
5. Open **Medicine stock** via **Review alerts** or the navigation menu. Review the **Low stock** tab (low + out-of-stock) and the **Near expiry** tab.
6. Check the **Next expiry** column for any expired or `SOON` (within 90 days) batches and the **Out of stock** tile. Plan receipts, redistribution or disposal per facility policy.
7. Check physical conditions: printer paper, receipt book/drawer opening balance, cash float, internet/UPS.
8. Complete the start-of-day section of **Annex A**.

**Checks / evidence:** correct facility selected; alert count reviewed; start-of-day checklist signed.

---

### SOP-02 Medicine catalogue maintenance

| | |
|---|---|
| **Trigger / frequency** | New approved medicine; approved price revision; quarterly review of minimum levels and monthly use estimates |
| **Responsible** | Store Keeper |
| **Accountable** | Facility In-Charge (approves the catalogue values) |
| **Inputs** | Approved formulary/price list, item details, min/max stock policy | 

**Steps — add a medicine**

1. Open **Medicine stock → ＋ Add medicine**.
2. Enter the following fields exactly from the approved formulary:

   | Field | Rule |
   |---|---|
   | Medicine name | Required, up to 120 characters |
   | Item code | Required, unique in the facility; stored in UPPER CASE (e.g. `PAR-500`) |
   | Form / strength | Required (e.g. `500 mg tablet`) |
   | Unit | Required (Tablet, Capsule, Sachet, Ampoule, Vial, Bottle, Tube, Piece) |
   | Composition | Optional; defaults to `Composition not recorded` |
   | Minimum stock | Whole number ≥ 0 — drives **Low stock** alerts and requisition suggestions |
   | Monthly use estimate | Whole number ≥ 0 — drives requisition suggestions |
   | Cost price (NPR) | Number ≥ 0 — the recorded CP |
   | MRP (NPR) | Number ≥ 0 — the ceiling for the billing rate |

3. Press **Save medicine**. The medicine appears in the list with **zero stock** and status **Out of stock** until a receipt is recorded (SOP-03).
4. Confirm the success toast (`<name> added to the facility catalog. Record a receipt to add stock.`).
5. If `That item code is already used in this facility.` appears, search the list for the existing code — do not create a near-duplicate. If required fields or numbers are invalid, the message `Complete the required fields using valid non-negative numbers.` is shown; correct the form.

**Steps — change the MRP**

1. In **Medicine stock**, edit the **MRP** column value and press Enter or click away (the same field exists in **Billing & checkout → Choose medicines**).
2. A valid value is saved immediately and applied to open cart lines; if a cart rate is above the new MRP it is lowered to the new MRP.
3. An invalid value is rejected with the toast `Enter a valid MRP of zero or more.` and reverts.
4. Record the approved price revision (date, source, old/new MRP) in the facility price-revision register.

**Reviewing min level and monthly use:** these fields cannot be edited after an item is saved in this release. Review them at data entry carefully; request corrections from CPREC support where wrong, and use the approved formula when setting them.

**Restrictions (see section 10):** medicines cannot be renamed, recoded or deleted in the app. If an item was created wrongly, stop using it, record any remaining stock adjustments to zero, and escalate the correction to support rather than entering duplicate codes.

**Records:** approved formulary/price list; catalogue values; price-revision register.

---

### SOP-03 Receiving stock

| | |
|---|---|
| **Trigger / frequency** | Each delivery from the district store, supplier or donation — same day |
| **Responsible** | Store Keeper |
| **Accountable** | Facility In-Charge |
| **Inputs** | Delivery note (DN) / invoice, purchase or issue order, physical packs | 

**Physical receiving**

1. Compare the consignment with the DN/order: supplier, items, quantity (convert packs to unit of issue if needed), batch number, expiry date and manufacturer printed on each pack.
2. Inspect seals, packaging, labels, cold-chain indicators where applicable and expiry. **Reject** expired, short, damaged or wrongly labelled packs; annotate the DN with the discrepancy and inform the supplier; obtain replacement where appropriate.
3. Record **only accepted stock** in Aushadhi. Do not enter rejected goods.

**Recording the receipt**

4. Open the movement dialog: **Overview → ＋ Record stock received**, **Medicine stock → ＋ Record stock received**, the `+` quick-flow button on the item row, or **Transactions → ＋ New transaction**. Confirm the dialog title is **Record stock received**.
5. Complete the fields:

   | Field | Instruction |
   |---|---|
   | Medicine | Search and select the approved item |
   | Movement type | **Stock received** |
   | Quantity | Whole number of units received (not packs) |
   | Batch number | Copy exactly from the pack label |
   | Expiry date | Copy from the pack; must be **today or later**. If only month/year is printed, use the last day of that month |
   | Company / manufacturer | Manufacturer as printed; pre-filled when the item has a single recorded company; type over if needed |
   | Reference / delivery note | DN or invoice number |
   | Notes | Optional (e.g. programme, supplier remarks) |

6. Press **Save transaction**. The toast `Stock received recorded · <medicine>` appears and the dialog closes.
7. Verify: **On hand** increased; the batch appears in the expiry/batch report (SOP-09); the movement appears in **Transactions** with direction In; the printed DN is stamped "entered in Aushadhi", dated and initialled.

**Validation messages and actions**

| Message | Cause | Action |
|---|---|---|
| `Enter a valid medicine and quantity greater than zero.` | Item not selected or quantity not a positive whole number | Correct the form |
| `Batch number, expiry date and company / manufacturer are required for a receipt or positive adjustment.` | Missing batch/expiry/company | Complete from the pack |
| `This batch is already expired. Expired stock cannot be received into available inventory.` | Expiry before today | Check the pack; if truly expired, reject the consignment — do not alter the date to bypass the check |
| `That batch number already exists with a different expiry date.` | Same batch code, different expiry | Re-check the pack and the existing record. If the supplier reused a batch code with a genuinely different expiry, do not change the expiry to force entry: contact the FIC/support for a documented exception |
| `That batch is already linked to a different company / manufacturer.` | Same batch code, different manufacturer | Re-check the pack; resolve as above |

**Same-day error:** if a receipt was entered with a wrong quantity, correct it the same day with an **adjustment** (SOP-05) referencing the DN — never delete or edit the transaction.

**Records:** DN/invoice stamped and signed; Aushadhi receipt transaction; batch record; goods-received checklist (Annex B).

---

### SOP-04 Issuing stock (non-billing)

| | |
|---|---|
| **Trigger / frequency** | Ward, department, outreach, programme or other internal transfer — at the time of issue |
| **Responsible** | Store Keeper (recipient signs the issue voucher) |
| **Accountable** | Facility In-Charge |
| **Inputs** | Approved requisition / issue voucher from the receiving unit | 

**Steps**

1. Confirm the request is authorised and the receiving unit, purpose, item and quantity are written on the issue voucher.
2. Open the movement dialog from **Transactions → ＋ New transaction** or the `−` quick-flow button on the item row. Confirm the dialog title is **Record stock issued**.
3. Select the **Medicine**; the preview shows its form, usable stock, composition and companies. Press **Fill available** only when issuing **all** usable stock.
4. Enter **Quantity** (whole number, not more than usable stock) and **Movement type = Stock issued**.
5. Complete **Issued to / purpose** (required by this SOP even though the form marks it optional) and **Reference / delivery note** (requisition or voucher number). Notes optional.
6. Press **Save transaction**. Verify the toast `Stock issued recorded · <medicine>`, the batch numbers in the **Batch** column of the transaction (these are the FEFO batches used) and the new **On hand**.
7. The recipient checks the quantity and signs the issue voucher; the voucher is filed.

**Rules**

- The app allocates usable batches automatically in expiry order (FEFO). Expired batches are never used. If `Only N usable <unit>s available. Expired batches cannot be issued.` appears, reduce the quantity to the usable stock shown, or stop and investigate physical stock; do not enter a receipt to "make stock usable".
- Do **not** use an issue for anything that is sold or charged. Every patient sale goes through **Billing & checkout** (SOP-06), which records the issue automatically.
- Do not manually issue items already dispensed through billing — that would double-deduct stock.

**Records:** signed issue voucher; Aushadhi issue transaction; bin card/stock ledger entry.

---

### SOP-05 Stock adjustments and disposal

| | |
|---|---|
| **Trigger / frequency** | Stock count variance, loss, damage, expiry disposal, found stock, ward return or data-entry correction — as soon as identified |
| **Responsible** | Store Keeper (posts the adjustment after approval) |
| **Accountable** | Facility In-Charge (approves before posting; threshold in section 4.3) |
| **Inputs** | Approved **Annex C** adjustment authorisation, evidence (count sheet, damage report, disposal certificate, return voucher) | 

**Rules**

- Adjustments are exceptional. Investigate and document the reason before posting.
- The adjustment is posted as a **new transaction**; the existing record is never edited.
- Approval must be obtained **before** posting when the adjustment is negative, or exceeds the facility threshold, or affects a tracer/controlled item.

**Steps — positive adjustment (stock gain / return)**

1. Open the movement dialog and choose **Positive adjustment** (dialog title **Record positive adjustment**).
2. Select the medicine, **Quantity**, **Batch number**, **Expiry date**, **Company / manufacturer** (all batch fields required), **Reference** (e.g. `ADJ-2026-004`) and **Notes** (reason, approval reference).
3. Post with **Save transaction**. Existing batch (same number, expiry and company) is topped up; otherwise a new batch is created at the item's CP.
4. Do not post a positive adjustment with a past expiry date — the stock would be immediately unusable. Report mislabelled stock per facility protocol.

**Steps — negative adjustment (loss / damage / count loss / correction)**

1. Obtain **Annex C** approval.
2. Open the movement dialog and choose **Negative adjustment** (dialog title **Record negative adjustment**).
3. Select the medicine, enter **Quantity** (not more than usable stock), **Reference** (`ADJ-2026-...`) and **Notes** (reason, physical batch damaged if different from the batch the app allocates, approval reference).
4. Post. The app removes the quantity from **usable** batches in FEFO order and records an adjustment with direction Out; the **Batch** column shows the batch(es) actually reduced.
5. Verify the transaction and the new **On hand**.

**Expired stock — important limitation**

- Negative adjustments take stock only from **usable** (non-expired) batches. The app therefore **cannot write off an already-expired batch**. Expired batches remain visible in the batch/expiry report and are excluded from usable stock, billing and suggestions.
- Procedure: physically segregate expired stock in a locked "Expired / quarantine" area; record it in the facility's **expired-stock disposal register** (item, batch, expiry, quantity, disposal method, authority); obtain the FIC's disposal approval; arrange disposal per facility/regulatory procedure. Request the electronic write-off through CPREC support (operator action). Never create a fake issue, receipt or billing entry for expired stock.
- Stock value on hand shown on the Overview includes quantities in expired batches; subtract expired-stock value when valuing usable stock.

**Records:** Annex C; adjustment transaction(s); disposal register and certificate; count sheets.

---

### SOP-06 Dispensing and billing checkout

| | |
|---|---|
| **Trigger / frequency** | Every sale / chargeable dispensing at the counter |
| **Responsible** | Dispensing staff / Store Keeper |
| **Accountable** | Facility In-Charge |
| **Inputs** | Prescription or request per facility procedure, approved price list, facility PAN/VAT details, printer | 

**Before the first bill of the day** (and whenever changed): confirm **Facility tax details** (PAN number, VAT registration number) and the **VAT rate** in **Billing & checkout** are correct. The VAT rate is saved per facility. The default 13% in sample data is a demonstration value, not tax advice.

**Step 1 — Choose medicines**

1. Open **Billing & checkout**. Search by name, form, code or composition.
2. The catalog lists every catalog medicine. Items with zero usable stock show `0 <unit> available` and their **＋ Add** button is disabled.
3. Confirm the **MRP** shown is the approved price; edit inline if the approved price changed (SOP-02).
4. Press **＋ Add** for each item. Repeated presses add one unit each, up to available stock. The **Current bill** header shows total units in the cart (`Cart quantity is already at the available stock limit.` if exceeded).

**Step 2 — Review the cart**

| Column | Action |
|---|---|
| Qty | Editable; automatically limited between 1 and usable stock. Entering a lower/higher value is corrected in the field |
| CP / MRP | Reference values (read-only) |
| Rate | Selling rate per unit; defaults to MRP. Must be between NPR 0 and MRP. A higher value is capped and the toast `Selling rate cannot exceed the medicine MRP.` appears |
| VAT | Per-item checkbox — untick only for items confirmed VAT-exempt by the facility's tax adviser |
| Ex VAT | Quantity × rate (line total) |
| × | Removes the line; **Clear all** empties the cart |

**Step 3 — Patient / customer**

Select the **Checkout type** according to the approved facility privacy policy:

| Type | What to enter | Notes |
|---|---|---|
| **Anonymous patient** (default) | Nothing | Safest; no patient data stored |
| **Patient reference only** | Patient reference (required) — a facility token/reference, **not a name** | Use the facility's reference scheme |
| **Patient details** | Patient name (required), phone (optional) | Only available when identified billing is enabled for the deployment. It is disabled in production by default and must not be enabled without an approved privacy review. Do not use in training or on shared devices unless approved |

If `Identified billing is disabled for this deployment until secure patient-data storage is configured.` appears, choose anonymous or reference-only.

**Step 4 — Discount, VAT and payment**

1. **Discount** — choose **Percent (%)** or **Fixed amount (NPR)** and enter the value. Percent is limited to 100%; a fixed amount is limited to the subtotal.
2. **VAT rate** — confirm the percentage for this bill (0–100). This value is saved as the facility's VAT rate.
3. **Payment method** — choose **Cash**, **Mobile payment**, **Card** or **Credit / other**.

The totals update live using the facility's approved tax method:

```
subtotal             = Σ (qty × rate), each line rounded to 2 decimals
discount             = percent: subtotal × min(value, 100) / 100
                       fixed:   min(value, subtotal)
taxable subtotal     = Σ (qty × rate) for VAT-applicable lines only
taxable after disc.  = taxable subtotal − discount × taxable subtotal / subtotal   (not below 0)
VAT                  = taxable after discount × VAT rate / 100
total                = subtotal − discount + VAT
```

**Step 5 — Complete checkout**

1. Press **Complete checkout →**. The app checks, in order:
    - the cart is not empty (`Add at least one medicine before checkout.`);
    - each line quantity is between 1 and usable stock (`<item>: requested quantity exceeds available usable stock. Update the cart and try again.`);
    - each rate is between 0 and MRP (`<item>: the billing rate must be between NPR 0 and its MRP (...).`);
    - reference-only checkout has a reference (`Enter a patient reference or token, or choose anonymous checkout.`); identified checkout has a name and is enabled;
    - when VAT is greater than zero, facility PAN and VAT numbers exist (`Enter facility PAN and VAT registration numbers before charging VAT, or uncheck VAT for exempt items / set the rate to zero.`).
2. On success the app posts the on-screen confirmation toast `BILL-<year>-<nnnn> checkout complete · NPR <total>` and **opens the receipt in a new tab and the print dialog**. If pop-ups are blocked, allow pop-ups and press the print button (⎙) on the bill row in **Recent bills**.
3. Check the printed document:
    - Heading **Aushadhi · <facility name>**; document type **Tax invoice** when the bill carries a facility VAT registration number, otherwise **Medicine bill / dispensing receipt**;
    - Bill number, date, patient/reference line, PAN and VAT numbers;
    - Each item: name/form/composition, quantity and unit, MRP, rate, VAT (`13%` or `Exempt`), line total ex VAT;
    - Totals: Subtotal, Discount, Taxable amount after discount, VAT, Total, Payment;
    - Footer "Thank you · Please retain this receipt."
4. Sign/stamp the receipt if the facility procedure requires it and hand the original to the payer. File the duplicate/record.
5. The checkout has deducted stock in FEFO order and created one issue transaction per line with the bill number as reference (`Patient checkout · BILL-…`). Do not create further manual issues for these items.

**After checkout — corrections**

- There is **no void, refund or edit function** for a completed bill in this release. Never try to reverse a bill by creating a fake opposite billing entry or by editing stored data.
- If a bill is wrong (wrong item, quantity, rate or payment), stop, follow the facility's finance procedure: mark the original receipt "CANCELLED / corrected", issue a manual credit note or corrected receipt per finance policy, restore any physically returned stock with a **Positive adjustment** referencing the bill number and approved by the FIC (SOP-05), and record the event in the incident log (Annex G). Report billing-pattern issues to CPREC support.
- If the receipt did not print, use the print button (⎙) on the bill in **Recent bills**; the bill remains saved.

**Records:** printed receipt (tax invoice or medicine bill); bill record in **Recent bills**; issue transactions; daily reconciliation (SOP-07).

---

### SOP-07 Daily billing reconciliation and reprints

| | |
|---|---|
| **Trigger / frequency** | End of each billing day |
| **Responsible** | Billing staff; verified by Store Keeper |
| **Accountable** | Facility In-Charge |
| **Inputs** | Cash drawer count, mobile/card settlement slips, **Recent bills** | 

**Steps**

1. Open **Billing & checkout → Recent bills** and confirm the day's bills are listed (latest 30 are shown on screen).
2. Press **↓ Export bills** to download `aushadhi-bills-YYYY-MM-DD.csv` (all bills). Open it in a spreadsheet.
3. Filter to today's bills. Total **Total NPR** for each **Payment method**: Cash, Mobile payment, Card, Credit / other.
4. Count the cash drawer and compare with the Cash total (less the opening float). Compare mobile/card settlements with settlement slips. List any **Credit / other** bills in the debtor register.
5. Investigate any difference immediately: missing receipt, wrong payment method, change not given, unrecorded sale. Correct payment-method mistakes only via the facility finance procedure and document them.
6. Sign the reconciliation sheet; file it with the bills export.
7. Confirm no receipts failed to print; reprint any missing receipt from **Recent bills** (⎙).

**Records:** bills CSV export; daily cash/mobile reconciliation sheet; debtor register entry for credit.

---

### SOP-08 Requisitions to the district store

| | |
|---|---|
| **Trigger / frequency** | Monthly, or whenever stock falls below minimum / before a supply cycle |
| **Responsible** | Store Keeper |
| **Accountable** | Facility In-Charge (signs the letter) |
| **Inputs** | Live stock position, minimum levels and monthly use estimates in the catalogue | 

**Understanding the suggestions**

For each item the app calculates:

```
suggested quantity = max(0, ceil( max(minimum stock × 2, monthly use × 2) − usable stock ))
```

Only items with a positive suggestion are listed, largest first. Usable stock excludes expired batches. Suggestions are planning aids — review and edit every quantity before sending.

**Steps**

1. Open **Requisitions**. The **Suggested replenishment** panel lists each needed item with on hand, minimum and an editable request quantity (default = suggestion). If the panel shows `No replenishment needed right now...`, there is nothing to request from the suggestions; do not invent entries (see limitation below).
2. Check each quantity against actual consumption since the last supply, outstanding deliveries and storage capacity; type the **requested quantity** (0 removes the item from the request).
3. Press **Review request →**. If every quantity is 0 the toast `Enter a quantity for at least one medicine.` appears and nothing is created.
4. The app creates a **Draft** requisition numbered `REQ-<year>-<nnn>` (e.g. `REQ-2026-001`) with a snapshot of each item (name, code, form, composition, unit, stock at request, requested quantity) and opens the **printable request letter**.
5. Before printing/signing, verify on the letter: facility name, requisition number, date, the addressee block (`The Store In-Charge`, district line), subject, the item table (S.N., medicine/composition, form, stock on hand, quantity requested), and the signature blocks.
    - **Pilot limitation:** the district line on the letter is pre-set to **Bhaktapur District**. For any other district, correct the line on the printed letter or attach a covering note before signing.
6. Print the letter; the Store Keeper signs and the **Facility In-Charge** signs, stamps and dates it. Dispatch to the district store; record the dispatch date and any acknowledgement in **Annex D**.
7. File the signed copy. In **Request history**, each requisition offers two buttons: print the letter again and export `req-<year>-<nnn>.csv`.
8. Requisitions remain in status **Draft** in this release (there is no "submitted" status to set). Track the actual dispatch and receipt status in Annex D; the sidebar dot disappears only when the request list is empty, so do not rely on it as a dispatch status indicator.
9. **Items not in the suggestion list** (new items, urgent needs, items where catalogue minimum/monthly use data is missing) cannot be added to a requisition in the app in this release. Handle these with a separate facility/district letter and record it in Annex D; request a catalogue/support correction so the item appears in future suggestions.

**Records:** signed requisition letter; requisition CSV (optional); Annex D dispatch register; district acknowledgements.

---

### SOP-09 Reports, exports and monthly return

| | |
|---|---|
| **Trigger / frequency** | Monthly (last working day or first working day of the next month); weekly for the batch register; on demand |
| **Responsible** | Store Keeper |
| **Accountable** | Facility In-Charge |
| **Inputs** | Live Aushadhi data for the facility | 

**Available reports** (open **Reports & exports**, press **Generate report →** on the card)

| Report | File name | Contents |
|---|---|---|
| **Stock consumption report** (monthly return) | `aushadhi-monthly-stock-<date>.csv` | Facility, item code, medicine, form, composition, company / manufacturer, CP, MRP, closing usable stock, receipts this month, issues this month, minimum level, unit |
| **Expiry & batch report** | `aushadhi-batch-expiry-<date>.csv` | Facility, item code, medicine, form, composition, batch, company / manufacturer, quantity, unit, expiry date, status (Expired / Near expiry / In date), estimated value |
| **Requisition draft** | `aushadhi-requisition-suggestions-<date>.csv` | Facility, item code, medicine, form, composition, company / manufacturer, stock on hand, minimum, suggested quantity, unit |
| **Transaction register** | `aushadhi-transactions-<date>.csv` | Date, time, item code, medicine, form, composition, movement, direction, quantity, unit, batch, company / manufacturer, reference, issued to / purpose, notes, recorded by |
| **Bills export** (in **Billing & checkout**) | `aushadhi-bills-<date>.csv` | Bill no., facility, date, patient type, patient reference, patient name, phone, facility PAN, facility VAT registration, items (CP/MRP/billed rate), subtotal, discount, taxable base, VAT rate, VAT amount, total, payment method |
| Saved requisition | `req-<year>-<nnn>.csv` | Requisition no., facility, date, item code, medicine, form, composition, current stock, stock unit, quantity requested, request unit, supply point |

**How to run**

1. Confirm the correct facility is selected and, in accounts mode, that the top bar shows sync success.
2. Press **Generate report →** for each report you need; wait for the toast `<filename> downloaded` before closing or navigating.
3. Locate the downloads folder; do not rename the date part (it is the run date).
4. Save all exports for the month into the facility's controlled records folder with the naming convention `YYYY-MM_<facility>_<report>.csv` (see section 9).
5. Open and check the files: the files are UTF-8 CSV with a BOM, every cell double-quoted. Open with **Data → From Text/CSV (UTF-8)** if your spreadsheet shows garbled characters.
6. Do not hand-edit exported CSV values; if data is wrong, correct it in Aushadhi by the proper procedure and re-export.

**Weekly batch review:** run the expiry & batch report; identify `Expired` batches (segregate, SOP-05) and `Near expiry` batches (within 90 days: prioritise use, arrange redistribution/return to district store); record actions in the facility's expiry register.

**Monthly return:** run the stock consumption report, verify **Receipts this month** and **Issues this month** against the transaction register export, sign, and submit through the district/health-office channel. Note the limitation in section 10: the monthly sums compare the month number only (not the year) — check the transaction register for any prior-year activity in the same month when verifying, and archive reports each month.

**Records:** CSV exports; signed monthly return; batch review notes; expiry register.

---

### SOP-10 Month-end stock count and close

| | |
|---|---|
| **Trigger / frequency** | Last working day / agreed cut-off of each month |
| **Responsible** | Store Keeper + a second counter (Pharmacist or another staff member) |
| **Accountable** | Facility In-Charge |
| **Inputs** | Printed/written count sheets, scales/pack counts, system reports | 

**Steps**

1. **Cut-off:** agree the cut-off time for the month. Record any movements after cut-off in the next month; the app timestamps entries as they are entered, so enter cut-off deliveries/issues before the cut-off.
2. **Export** all five reports for the closing month (SOP-09): monthly stock, expiry & batch, requisition draft, transaction register, bills.
3. **Physical count** — two people count every catalogue item and every batch (including expired/quarantine stock kept separately), recording item code, batch, expiry, quantity and unit on the count sheet. Count packs and convert to units consistently.
4. **Compare** each item's counted quantity with the system **On hand** (usable) in **Medicine stock**, and the batch quantities with the expiry & batch report.
5. **Investigate** every variance: unrecorded receipt/issue/bill, wrong quantity entry, expired stock not segregated, spillage/breakage, theft. Record findings on Annex E.
6. **Adjust** only justified variances using SOP-05: negative adjustment for shortages (approved by FIC, Annex C); positive adjustment for surpluses; reference `COUNT-YYYY-MM` and notes "Month-end count adjustment". For expired stock, complete the disposal register and operator write-off request instead.
7. **Expiry review:** list batches expiring in the next 90 days and actions agreed (use first, redistribute, return); list expired stock disposed or pending disposal.
8. **Billing/reconciliation check:** confirm daily reconciliations complete for the month; total bills by payment method from the bills export and compare with deposits/settlement records.
9. **Re-run** the monthly stock and batch reports after any adjustments; label them as the final month reports; sign them (Store Keeper + FIC) and attach to the monthly return.
10. **Sync check** (accounts mode): confirm `Synced · revision N` and no pending/conflict state on the primary device; resolve per SOP-11 before closing.
11. **File** all exports, signed reports, count sheets, adjustment approvals and this checklist (Annex E) in the facility records folder. At financial year-end, also archive the twelve monthly sets together in the approved off-device location.

**Records:** signed monthly stock report; count sheets; Annex C and E; expired-stock disposal register; bills export and reconciliation; archive index.

---

### SOP-11 Working offline, reconnection and sync conflicts

| | |
|---|---|
| **Trigger / frequency** | Any period without internet or server access; on every reconnection |
| **Responsible** | Primary device operator |
| **Accountable** | Facility In-Charge |
| **Inputs** | Valid offline grant (accounts mode), battery, SOP | 

**Before going offline**

1. Sign in while online at least once with **Enable this device for up to 30 days offline** ticked, so an offline grant is stored for the facility. Grants are issued only to owner, admin, pharmacist and storekeeper roles and only while the licence is valid; **viewers cannot work offline**.
2. Confirm the facility is loaded and sync is current (`Synced · revision N`).

**While offline**

3. The top bar and sidebar card show **Working offline** / **Offline mode**. The app shell continues to load (PWA cache) and all edits are saved on the device.
4. Continue SOP-03 to SOP-06 normally. The facility selector is locked to the offline facility; **Administration** is unavailable offline; the offline session shows its validity date (`Offline · access until <date>`).
5. Offline changes are held in the browser (`aushadhi.pending.v1`) until they can be uploaded.

**Reconnection**

6. When the internet returns while you are in an offline session, the sign-in gate appears with *You are back online. Sign in to validate your account and sync local records.* Sign in again online.
7. After sign-in the app pulls the server snapshot; if the server revision equals the revision your offline edits were based on, your pending changes upload automatically and the top bar shows `Synced · revision N`.
8. If the top bar shows **Sync pending** for longer than a few seconds, check the connection and the health of the service; the pending record is retained and retried. Do not clear browser data.
9. If the message `Sync paused: Snapshot conflict; pull the latest revision before retrying...` (toast) or the offline-conflict message *Server data changed while this device was offline. Local edits were kept on this device and were not uploaded.* appears, go to **Sync conflict recovery** below.

**Prevention rules**

- One primary device per facility. Do not edit the same facility concurrently on two devices, two browser profiles or two tabs.
- Sign in online and let sync complete before switching facilities or using another device.
- After any period offline, reconnect and verify sync success before further editing.

**Sync conflict recovery (controlled procedure)**

A conflict means another device saved a newer revision while this device had pending edits. Nothing was overwritten; the local copy is shown and its pending record remains on this device.

1. **Stop editing** the facility on this device. Do not sign out, clear site data or alter browser storage yet.
2. **Export** the local reports to a clearly named folder (e.g. `CONFLICT-<facility>-<date>`): monthly stock, expiry & batch, requisition draft, transaction register and bills (SOP-09). These capture this device's local state.
3. Inform the FIC and contact CPREC support / the platform administrator. Record the event on Annex G. Identify which device holds the authoritative latest data.
4. **Reconcile:** compare the exported local CSVs with the other device/server state (Medicine stock, Transactions, Bills). List the differences: receipts, issues, adjustments, bills, requisitions missing on either side.
5. **Clear the stale local pending record (trained operator/support only):** in this browser open Developer Tools → Application → Local Storage for the Aushadhi origin and delete the entry for this facility in `aushadhi.pending.v1` (or the key if only one facility), keeping the exported CSVs as evidence. Reload the page while online and sign in; the server snapshot (the other device's data) is loaded.
6. **Re-enter the missing local corrections on one authoritative device only**, in chronological order where possible, using the proper movement types and references such as `RECON-<date>`; for bills, re-check stock and totals first. Reconcile stock to physical count.
7. Verify the final state synchronises (`Synced · revision N`), re-export the reports, attach them to Annex G, and have the FIC sign off the reconciliation.

> In this release the app shows the local pending copy while a conflict exists and provides no on-screen "discard local / accept server" button; step 5 requires a trained operator and must never be done before exporting the local CSVs.

**Records:** export folder; Annex G; reconciliation sign-off; final synced reports.

---

### SOP-12 User and access administration

| | |
|---|---|
| **Trigger / frequency** | New staff, role change, transfer/leaver, monthly access review |
| **Responsible** | Facility owner / Facility Admin |
| **Accountable** | Facility In-Charge (owner) |
| **Inputs** | Approved access request, staff email addresses, role matrix (section 4.1) | 

**Granting access (facility owner or admin, online)**

1. Sign in with your own owner/admin account and select the facility.
2. Open **Administration → Invite staff**. Enter the staff **email** and choose **Role** (Store keeper, Pharmacist, Viewer or Facility admin; default Store keeper) and press **Create invitation**.
3. Copy the generated invitation link (**Copy invite link**) and send it to the staff member through an approved secure channel. Links are single-use, valid **7 days**, and are bound to that email address. The app does not send email.
4. The staff member opens the link in their own browser, confirms the matching email, enters their name and a password of at least 12 characters, and joins the facility.
5. If `An account already exists. Assign it through the members endpoint.` appears, the email already has an Aushadhi account. In this release there is no screen to add an existing account to another facility; ask the platform administrator/CPREC support to add the membership (API `POST /api/facilities/:facilityId/members`) or use a different approach approved by the FIC.

**Changing a role or blocking access**

6. In **Administration → Facility members**, use the **Role** selector for a member (Admin, Pharmacist, Store keeper, Viewer) — the change is saved immediately (`Facility access updated.`). The **Owner** row shows a fixed Owner label and cannot be changed in the app.
7. Press **Block** to suspend a member's access to this facility (confirm the prompt) and **Restore** to re-enable it. A blocked member is refused on their next online request; a disconnected device may keep working until its offline grant expires (up to 30 days). For immediate effect on a suspected misuse, ask the platform administrator to block the account and rotate signing secrets (SOP-16).
8. **Leavers:** block the membership and the account on the last working day; recover the device; follow handover (SOP-14); review offline grants on the device by signing out/clearing site data.
9. **Sign out** (↪ button) clears the access token, offline grants and saved sign-in details on that browser. It does not erase the facility data stored in the browser — for handover always clear site data as well (SOP-14).

**Access review (monthly)**

10. The owner/admin reviews **Facility members** and the platform administrator reviews **Platform users** and **Licensed facilities**: confirm every account is current, roles are least-privilege, leavers are blocked, and inactive accounts are removed from the facility (block). Record the review in the Annex F access-review table.

**Password and account recovery:** there is no self-service password reset or change screen in this release. A signed-in user can change their password through the authenticated API (`POST /api/auth/password` with current and new password) or ask the platform administrator for a controlled re-provisioning. Never share passwords or set a password on someone else's behalf.

**Records:** invitation log (email, role, date, expiry); access review record; leaver checklist.

---

### SOP-13 Platform administration (operator)

| | |
|---|---|
| **Trigger / frequency** | New facility; licence renewal/change; account block/restore; periodic monitoring |
| **Responsible** | Platform administrator |
| **Accountable** | Service operator management |
| **Inputs** | Approved onboarding request (facility name, district, owner email), licence decision | 

**Onboarding a facility**

1. Sign in with the platform administrator account. The **Administration** page shows the platform panels.
2. In **Onboard a facility**, enter **Facility / organization name** (2–120 characters), **District** (up to 120 characters) and the **Owner email**, then press **Create facility**.
3. The facility is created on the **trial** plan with a **30-day licence**, starting **empty** (no medicines, VAT rate 0).
4. Result handling:
    - If the owner email already has an active account: `Owner already had an account. They must sign in again to access the new facility.` No link is issued.
    - Otherwise a **7-day owner invitation link** is shown. Press **Copy owner invite** and share it securely. The app does not email it.
    - A blocked owner email is refused.
5. The new owner signs in, invites staff (SOP-12), and builds the catalogue and tax settings (SOP-02, section 5.5). Confirm the onboarding checklist with the facility before go-live.

**Licence plan and expiry**

6. In **Licensed facilities**, each row shows facility, district, **Plan** (Trial / Standard / Premium), **Licence expires** date, member count, status and the **Save / Block** (or **Save / Restore**) button.
    - **Caution — coupled control:** pressing that button sends the plan and expiry **and toggles the facility's access**. If the facility is active, a confirm box asks *Block this facility and suspend its online access?* — cancel if you only wanted to save the licence. If you confirm, the facility is blocked.
    - To change plan or expiry **without** toggling access, use the admin API `PATCH /api/admin/facilities/:facilityId` with only `plan` and/or `licenseExpiresAt` (see [API.md](API.md)), or restore the facility immediately after saving and inform the facility.
7. An expired licence or blocked facility is refused on every online request (`This facility licence has expired. Contact Aushadhi support.`); offline grants expire no later than the licence expiry. Renew before expiry. Record licence decisions in the operator register.

**Account blocking**

8. In **Platform users**, search by email or name. Each row shows user, system role (`user` or `platform_admin`), facility count, status and **Block account** / **Restore account**. Blocking is confirmed by a prompt and applies across all facilities. Your own account shows **Current account** and cannot be blocked.
9. A blocked account's signed-in browser receives `Your account or facility access is blocked. Contact your administrator.`; its stored offline grants and pending unsynced changes are cleared on that device. Inform the user's FIC and record the action.

**Google Sheets mirror and monitoring**

10. The **Google Sheets mirror** panel shows **Configured / Not configured**, pending and mirrored counts and the latest error; press **Check status** to refresh. The mirror is a privacy-minimised reporting copy, **not a backup**. If pending grows or an error persists, refer to [ADMIN_GUIDE.md](ADMIN_GUIDE.md) and [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
11. Operator routines not in the app: daily `/api/health` monitoring, nightly encrypted PostgreSQL backup and periodic restore drill, certificate renewal, dependency updates, Sheets status review — see [ADMIN_GUIDE.md](ADMIN_GUIDE.md).

**Records:** onboarding requests; facility and licence register; account block log; backup and monitoring logs.

---

### SOP-14 Backup, device handover and decommissioning

| | |
|---|---|
| **Trigger / frequency** | Daily/periodic exports; every change of device user or device; disposal |
| **Responsible** | Store Keeper (exports); device custodian |
| **Accountable** | Facility In-Charge (accounts mode: service operator for server backups) |
| **Inputs** | Device register (Annex F), controlled records folder | 

**Where data lives**

| Storage | Content | Who controls |
|---|---|---|
| Browser `localStorage` / `sessionStorage` | Facility workspace cache, pending uploads, offline grants, revocations, session token | Device user (unencrypted browser storage) |
| PostgreSQL (accounts mode) | Authoritative facility snapshots, users, memberships, invitations, Sheets outbox | Service operator |
| CSV exports and printouts | Reports, bills, requisitions, receipts | Facility records custodian |
| Google Sheets mirror (optional) | Privacy-minimised reporting copy | Facility/operator (private spreadsheet) |

**Backup rules**

1. **Demo mode:** the browser copy is the only copy. Clear site data or lose the device and the data is gone. Export all reports at least weekly and before any browser maintenance.
2. **Accounts mode:** the server snapshot is authoritative and is backed up by the service operator (encrypted PostgreSQL backups, restore drills). The browser copy and Google Sheets are not backups. Facility staff still export reports for official returns and their own records.
3. At least monthly (and before any upgrade/maintenance), export the five reports into the facility's controlled folder; keep one copy off the device (approved network/cloud/encrypted media).

**Device handover checklist**

1. Confirm sync success and export the five reports (accounts mode) or all reports (demo) to the controlled folder.
2. In accounts mode press **Sign out** (↪). In demo mode skip to step 4.
3. Have the next user sign in with **their own account** (never share credentials).
4. Clear stored site data for the Aushadhi origin in browser settings (accounts mode only after confirming the server has the data): remove local facility data, offline grants, pending records and cached files. In demo mode this is mandatory before handover.
5. Remove the installed app icon if the device changes primary user, sign out of the browser profile, and check screen lock and full-disk encryption.
6. Update the **device register** (Annex F): date, from/to user, data exported (location), data cleared, signatures.

**Decommissioning a device or facility**

1. Export final reports and, for facility closure, ask the operator for a full data export (snapshot JSON / PostgreSQL backup) and agree retention.
2. Sign out, clear site data, uninstall the PWA, revoke/block accounts, and for facility closure have the operator remove the facility and revoke service-account access to the spreadsheet.
3. Record disposal of storage media and deletion of exports per the retention schedule.

**Records:** export archive index; device register with handover signatures; operator backup and restore logs.

---

### SOP-15 Downtime, paper fallback and recovery

| | |
|---|---|
| **Trigger / frequency** | App cannot open, host/server unavailable, device failure, printer failure, or no connectivity without a valid offline grant |
| **Responsible** | Store Keeper on duty |
| **Accountable** | Facility In-Charge |
| **Inputs** | Paper stock register, manual receipt/bill book, pen | 

1. **Prefer offline mode:** if the device has power and a valid offline grant, keep using Aushadhi offline (SOP-11). Only fall back to paper if the app cannot be used.
2. **Paper fallback:** record every receipt, issue and sale manually on the facility's paper stock register and manual bill/receipt form: date and time, item, batch, expiry, quantity, unit, supplier/recipient or patient type (no patient identifiers unless approved), unit price, discount, VAT, total, payment method, and a sequential manual number prefixed `MAN-` (e.g. `MAN-2026-014`). Follow the facility's policy for issuing manual receipts and collecting payment.
3. **Inform** the FIC and note the downtime start/end on Annex G.
4. **Recovery:** when Aushadhi is available again, enter every paper transaction in chronological order using the correct movement type (receipt, issue, adjustment, billing). Put the paper document number in **Reference** and the **actual transaction date/time** in **Notes**, because the app timestamps records at entry time. For bills, use the normal checkout and write the manual serial/reference on the receipt copy.
5. Reconcile stock and cash against the paper records; have the FIC sign the reconciliation and attach the paper slips.
6. Confirm sync success, then resume normal operation. Report recurring downtime and its cause to CPREC support.

**Records:** manual register and manual receipts; recovery reconciliation signed by FIC; Annex G.

---

### SOP-16 Incident reporting and investigation

| | |
|---|---|
| **Trigger / frequency** | Any incident: lost/stolen device, suspected unauthorised access, wrong or missing data, sync conflict/data loss, expired or damaged stock discovered, billing error, privacy concern, system outage |
| **Responsible** | Any staff member who notices the incident |
| **Accountable** | Facility In-Charge (facility incidents); service operator (platform/security incidents) |
| **Inputs** | Annex G incident form; screenshots; exported reports | 

**Immediate actions**

1. **Contain:** stop using the affected account/device/facility if misuse or loss is suspected; keep the device powered on and disconnected only if advised by support; do not delete data or browser storage.
2. **Preserve evidence:** record what happened, when, who, which facility, what data is involved; export reports; take screenshots of error messages (not of patient data unless required).
3. **Notify the same day:** inform the FIC; the FIC informs the platform administrator and CPREC Nepal (<mailto:info@cprecnepal.org.np>). Do not include patient identifiers, passwords or tokens in messages. Security vulnerabilities are reported privately per [SECURITY.md](../SECURITY.md).
4. **Platform actions** (platform administrator): block the account/facility; rotate signing secrets or keys if credential compromise is suspected (forces online sessions to sign in again and invalidates offline grants at their next verification); review memberships and recent snapshots; restore a verified backup if data was corrupted.
5. **Correct the records** using the proper procedure (adjustment, credit note, reconciliation); never edit storage or database rows directly.
6. **Investigate and close:** determine root cause, corrective and preventive actions, responsible person and due date. The FIC signs closure on Annex G within the target period (suggested: 30 days). Report privacy incidents to the facility's privacy contact/regulator if required by the applicable rules.
7. **Notify affected people** where required by facility policy or law.

**Common incidents and first response**

| Incident | First response |
|---|---|
| Lost or stolen device | Block the user account and membership immediately; change any shared passwords; accept that an offline grant on the device may remain valid until it expires (up to 30 days; reduce `OFFLINE_GRANT_DAYS` for stricter control); record on Annex G; assess whether patient data was on the device (production should not contain identifiers) |
| Suspected account misuse | Block the account; rotate `JWT_SECRET` (operator) to end all online sessions; rotate offline RSA keys if grants may be misused; review transaction register and bills for unexplained entries; document |
| Wrong stock entry | Post a correcting adjustment (SOP-05) with reference; record the event if it affected a report or was material |
| Wrong bill / refund issue | Follow SOP-06 corrections; manual credit note; FIC approval; record |
| Browser data cleared in demo mode | Restore from the latest CSV exports; record the gap; from then on export regularly and move to accounts mode |
| Sync conflict | Follow SOP-11 conflict recovery |
| Deleted facility/failed migration | Operator restores the latest verified backup (ADMIN_GUIDE); record downtime and data gap |
| Expired stock found on the shelf | Remove to quarantine immediately; check batch register; disposal procedure (SOP-05); investigate why it expired |
| Suspected privacy breach (patient identifiers in the wrong place) | Stop further exposure; limit access; record; notify FIC and privacy contact; the operator can review snapshots (production rejects identified snapshots) |

**Records:** Annex G with evidence attachments; CAPA status; operator incident log.

---

### SOP-17 Training and competency

| | |
|---|---|
| **Trigger / frequency** | Before first live use; on induction; annually; after a material change or incident |
| **Responsible** | Facility In-Charge / Facility Admin |
| **Accountable** | Facility In-Charge |
| **Inputs** | This SOP, [MANUAL.md](MANUAL.md), demo environment | 

1. Every user reads this SOP and the relevant sections of the [User & Operator Manual](MANUAL.md) before being given a production account.
2. Practical training is done in **demo mode** or a training facility — never by practising on real records. Cover: start of day, catalogue entry, receipt, issue, adjustment, billing with discount/VAT, receipt reprint, requisition, the four reports, offline behaviour, conflict handling, incident reporting.
3. A competent trainer observes each trainee complete the tasks with the checks in Annex I; the trainee and trainer sign the competency record.
4. Additional training is required when the app version changes workflows, when a new role is assigned, or after a material incident.
5. The Facility Admin records training dates and refreshers; CPREC Nepal may review training records during support visits.

**Records:** Annex I training/competency records; attendance register.

---

### SOP-18 Document control and review

| | |
|---|---|
| **Owner** | CPREC Nepal — Aushadhi product team |
| **Review cycle** | Annually (by the next scheduled review date), and whenever Aushadhi releases a change affecting procedures, or after a serious incident |
| **Approver** | Facility / implementing organisation management (and CPREC Nepal for the master document) | 

1. The master SOP lives in the repository at `docs/SOP.md`; the printable copy is `docs/SOP.pdf`. The live repository version is authoritative; printed copies must show the version, effective date and document ID.
2. Proposed changes are raised with the document owner (<mailto:info@cprecnepal.org.np> or GitHub issue). Accepted changes are recorded in the revision history table and the version is incremented.
3. The Facility In-Charge ensures all staff are informed of changes and that superseded printed copies are withdrawn.
4. The next review date and the revision history are shown on the first page.

---

## 8. Controls, monitoring and key performance indicators

### 8.1 Key controls

| Control | Owner | Frequency | Evidence |
|---|---|---|---|
| Correct facility selected before entry | Store Keeper | Every entry | Start-of-day check (Annex A) |
| Same-day entry of receipts, issues, adjustments and bills | Store Keeper | Daily | Transaction register; recent activity |
| Expiry check of every pack at receipt and before dispensing | Store Keeper | Every transaction | DN stamp; batch report; incident log |
| FEFO batch allocation and no manual override | System / Store Keeper | Every issue | Transaction **Batch** column |
| MRP ceiling and approved rate/discount/VAT | Billing staff | Every bill | Receipt; bills export |
| PAN/VAT present when VAT charged | System | Every VAT bill | Receipt heading; bills export |
| Adjustment approval and two-person count | FIC / count team | Every adjustment / month-end | Annex C and E |
| Daily cash/mobile reconciliation | Billing staff | Daily | Reconciliation sheet + bills export |
| Offline/sync state verified; no unresolved conflict | Store Keeper | Daily / on reconnect | Top-bar sync text; Annex G |
| Backup/export and restore drill | Store Keeper / operator | Monthly / daily | Records folder; operator logs |
| Access review and leaver blocking | FIC / operator | Monthly / same day | Annex F; block log |
| Incident reporting and CAPA | FIC | As occurs / 30 days | Annex G |
| Training before access | FIC | Before go-live / annual | Annex I |

### 8.2 Suggested KPIs and targets (facility management sets final targets)

| KPI | How measured | Suggested target |
|---|---|---|
| Stock-out days for tracer medicines | Days an item shows **Out of stock** in the start-of-day check | 0 days/month |
| Items below minimum reviewed | **Low stock** tab reviewed daily; replenishment requested | 100% reviewed; request within 2 working days |
| Near-expiry batches reviewed | Batch report review weekly | 100% reviewed; no unplanned expiry write-offs |
| Same-day recording | Receipts/issues/adjustments entered on transaction date | ≥ 98% |
| Billing integrity | Receipts issued for all sales; daily cash variance | 100% receipts; zero unexplained variance |
| Sync health | Days ending with **Sync pending** or unresolved conflict | 0 unresolved at day close |
| Monthly report timeliness | Signed monthly stock report submitted by due date | 100% on time |
| Count accuracy | Month-end variance for tracer items | Zero unexplained variance; all variances investigated |
| Access hygiene | Monthly access review completed; leavers blocked same day | 100% |
| Incidents | Incidents logged within 24 hours; CAPA closed | 100% logged; CAPA closed within 30 days |

---

## 9. Records and retention

Retain records in the facility's approved records location for the period required by the applicable public-health/public-finance records rules and the facility's retention schedule (at least the current fiscal year plus the required retention period). Do not destroy records under investigation or legal hold.

| Record | Where kept | Owner | Notes |
|---|---|---|---|
| Facility snapshot (current revision) | PostgreSQL (accounts mode) | Service operator | Browser copy is not a record of backup |
| Daily transaction register | Aushadhi; monthly CSV export | Store Keeper | `aushadhi-transactions-*.csv`; archive monthly |
| Monthly stock consumption report | Signed CSV/print | Store Keeper / FIC | Attach to monthly return |
| Expiry and batch register | Aushadhi; periodic CSV export | Store Keeper | Weekly/monthly review notes |
| Bills and receipts | Aushadhi (bills history), printed receipts, monthly bills CSV | Billing staff / finance | Restrict access (may contain patient fields if identified billing enabled) |
| Requisitions and dispatch register | Aushadhi history, signed letters, Annex D | Store Keeper / FIC | Retain acknowledgements |
| Adjustment approvals and count sheets | Annex C/E files | FIC | Attach supporting evidence/disposal certificates |
| Expired-stock disposal register | Facility register + operator write-off request | FIC / Store Keeper | Disposal certificates |
| Device register and handover records | Annex F | FIC / Facility Admin | Keep current |
| Access review and invitation log | Annex F / Admin screen | Facility Admin / FIC | Monthly reviews |
| Training and competency records | Annex I | FIC | Before access and annually |
| Incident reports and CAPA | Annex G | FIC / operator | Security incidents via private channel |
| Operator backups and restore drill logs | Operator systems | Service operator | Encrypted, off-site, tested |
| Controlled SOP copies | `docs/SOP.md`, `docs/SOP.pdf`, printed copy | CPREC Nepal / FIC | Version-controlled |

---

## 10. Known system limitations and compensating controls

The following limitations exist in Aushadhi 1.1.1. Staff must apply the compensating controls stated until a future release changes them.

| # | Limitation | Compensating control |
|---|---|---|
| 1 | **Expired batches cannot be written off in the app.** Negative adjustments draw only from usable (non-expired) batches; expired quantities remain in the batch report and in the stock-value calculation | Segregate expired stock physically; maintain the disposal register and certificate; request operator data write-off; exclude expired value when valuing stock |
| 2 | **No edit/delete for catalogue items** (name, code, unit, min stock, monthly use, CP); only MRP is editable inline | Verify data at entry; four-eyes review of new catalogue entries; escalate corrections to support instead of creating duplicates |
| 3 | **No void/refund/edit for completed bills** and no credit-note function | Follow the facility finance correction procedure (manual credit note, cancelled receipt, positive adjustment for returned stock), FIC approval, incident log |
| 4 | **No screen to add an existing account to another facility, no password self-service screen, no ownership transfer** | Operator uses the documented API/database actions (ADMIN_GUIDE); staff request help from the platform administrator |
| 5 | **Platform admin licence button is coupled with access toggle** (`Save / Block`): confirming the block prompt blocks the facility; cancelling discards plan/expiry edits | Use the admin API for plan/expiry-only changes or restore immediately and verify facility access; platform admin training |
| 6 | **Requisition letter district line is fixed to "Bhaktapur District"** | Verify and correct the printed letter or attach a covering note for other districts; report to support |
| 7 | **Items not in the suggestion list cannot be added to a requisition** (urgent/new items with no positive suggestion) | Use a separate facility/district letter and record it in Annex D; correct catalogue minimum/monthly-use data via support |
| 8 | **Requisitions have no "submitted" status** (remain Draft) | Track dispatch/receipt in Annex D; sidebar dot is not a dispatch indicator |
| 9 | **Monthly stock report "Receipts/Issues this month" matches by month number only (year not compared)** | When validating, use the transaction register; archive monthly reports; note this when reconciling across years |
| 10 | **"Unsynced records" tile is informational only** — new movements carry a not-synced flag that the client does not clear after upload | Use the top-bar sync state (`Synced · revision N` / **Sync pending**) as the authoritative indicator |
| 11 | **Sync conflicts are not auto-merged; the app keeps showing the local pending copy; no on-screen "accept server" button** | Follow SOP-11 conflict recovery: export local CSVs first, then trained operator clears the stale pending entry and reloads to pull the server copy; reconcile and sign off |
| 12 | **Blocking is not immediate on disconnected devices** (offline grant valid up to 30 days; licence expiry caps grants) | Reduce `OFFLINE_GRANT_DAYS` if the facility needs faster revocation; block and rotate secrets; recover devices; facility accepts this risk in writing |
| 13 | **Browser storage is not encrypted**; sign-out does not erase the facility copy in the browser | Managed devices with screen lock and disk encryption; clear site data on handover; never store identifiers not approved; do not lose custody of the device |
| 14 | **CSV files are quoted but not neutralised against spreadsheet formula injection** (values starting with `=` `+` `-` `@` are exported as-is) | Do not type formulas into text fields; open exports only from trusted facility data; sanitise/trim text fields before opening in a spreadsheet if in doubt |
| 15 | **No day-end/Z-report or cash summary screen; only the bills export** | Daily reconciliation using the bills CSV (SOP-07) |
| 16 | **No email/SMS** for invitations, resets or alerts; no payment gateway or licence billing | Distribute invitation links through secure channels; operator invoices licences manually |
| 17 | **Monthly identified billing is disabled in production; production rejects snapshots with patient name/phone** | Use anonymous or reference-only checkout; identified billing only after an approved privacy review and separate configuration |
| 18 | **Google Sheets mirror is privacy-minimised but not a backup and may hold legacy rows with extra fields** | Treat as reporting convenience only; keep the spreadsheet private; review/clear historical rows; rely on PostgreSQL backups |
| 19 | **No date/time override for back-dated entries** (records carry entry time) | For downtime recovery put the real date/time and paper reference in Notes (SOP-15) |
| 20 | **Uncontrolled demo mode** (static site; data only in the browser; four sample facilities with sample prices) | Demo mode is for training only; never enter real stock, price or patient data in demo mode |

---

## 11. References

- [User & Operator Manual](MANUAL.md) — every screen, field and message in the app.
- [Administrator Guide](ADMIN_GUIDE.md) — roles, onboarding, security model, sync reconciliation, SQL operations, backup/restore, Google Sheets mirror and Apps Script workbook, monitoring, incident playbook, retention.
- [Installation & Deployment Guide](INSTALL.md) — static hosting, Docker Compose stack, direct Node/PostgreSQL installation, HTTPS proxy, secrets, updates and rollback, verification checklist.
- [API Reference](API.md) — endpoints, payloads, claims, status codes and error messages.
- [Privacy & Security Notes](PRIVACY_AND_SECURITY.md) — data inventory, minimisation, controls, limitations, hardening checklist.
- [Testing Guide](TESTING.md) — automated tests and manual acceptance checklist.
- [Troubleshooting](TROUBLESHOOTING.md) — symptom/cause/fix tables.
- [Release Notes](RELEASE_NOTES.md) and [CHANGELOG](../CHANGELOG.md) — version history.
- [Publishing & Readiness](../PUBLISHING.md) — requirements before a real facility goes live.
- [Security Policy](../SECURITY.md) — private vulnerability reporting.

---

## 12. Annexes — working forms and checklists

Print, complete, sign and file the applicable annexes with the monthly records. Tick boxes: ☐.

### Annex A — Start-of-day and weekly checks

| Date | Facility | Operator | Signature |
|---|---|---|---|
| | | | |

**Daily (before first entry)**

- ☐ Correct facility selected — facility name: ______________________
- ☐ Online/sync state checked (accounts mode: after first save, `Synced · revision N`); offline grant valid if offline: ✗/☐
- ☐ Alert banner reviewed; **Items running low** and **Near expiry** counts noted; **Needs attention** panel read
- ☐ Medicine stock: **Low stock** tab, **Near expiry** tab and **Out of stock** tile reviewed; actions noted below
- ☐ Expired/`SOON` batches identified; expired stock segregated
- ☐ Printer, receipt paper, cash float counted: NPR ______________
- ☐ Any incident or sync issue recorded on Annex G? Yes ☐ No ☐

**Weekly (with SOP-09)**

- ☐ Expiry & batch report exported and reviewed; batches within 90 days actioned
- ☐ Transaction register spot-checked against paper vouchers
- ☐ Cash/mobile reconciliations complete for the week
- ☐ Sync status checked; no unresolved conflict

**Notes / actions**

| Item | Action | By | Due | Done |
|---|---|---|---|---|
| | | | | |

---

### Annex B — Goods received verification checklist (attach to each delivery)

| Field | Entry |
|---|---|
| Date / time received | |
| Supplier / district store | |
| Delivery note / invoice no. | |
| Purchase/issue order reference | |
| Vehicle/transporter (if applicable) | |
| Received by | |
| Checked by (second person recommended) | |

| Check | Yes | No | Remarks |
|---|---|---|---|
| Items match delivery note and order (name, strength, form, unit) | ☐ | ☐ | |
| Quantity counted and converted to units correctly | ☐ | ☐ | |
| Batch number read from each pack and matches delivery note | ☐ | ☐ | |
| Expiry date read from each pack; none expired | ☐ | ☐ | |
| Manufacturer matches delivery note | ☐ | ☐ | |
| Packaging, seals and labels intact | ☐ | ☐ | |
| Cold-chain indicator / storage condition acceptable (if applicable) | ☐ | ☐ | |
| Discrepancies noted on delivery note and supplier informed | ☐ | ☐ | |
| Accepted stock entered in Aushadhi same day (receipt) | ☐ | ☐ | |
| Delivery note stamped "entered in Aushadhi", dated, initialled | ☐ | ☐ | |
| Rejected goods kept separate, not entered in Aushadhi | ☐ | ☐ | |

Signature (Store Keeper): ____________________ Date: ____________

---

### Annex C — Stock adjustment authorisation and record

**Part 1 — Request**

| Field | Entry |
|---|---|
| Adjustment reference (e.g. ADJ-2026-001) | |
| Date / time of physical event | |
| Facility / store | |
| Requested by | |
| Medicine (name, code) | |
| Batch number(s) affected | |
| Direction (Positive / Negative) | |
| Quantity (units) | |
| Reason (count variance / damage / loss / expiry disposal / return / data correction) | |
| Evidence attached (count sheet / damage report / return voucher / disposal certificate) | |
| Is this a tracer/controlled item or above threshold? | Yes ☐ No ☐ |

**Part 2 — Approval (Facility In-Charge)**

| Decision | Name | Signature | Date / time |
|---|---|---|---|
| Approved ☐  Rejected ☐ | | | |

**Part 3 — Posting and verification**

| Field | Entry |
|---|---|
| Posted in Aushadhi by | |
| Date / time posted | |
| Transaction reference used | |
| Transaction verified in register (batch/quantity/direction) | Yes ☐ No ☐ — verified by: ____________ |
| For expired batches: disposal register entry no. / write-off request date | |

---

### Annex D — Requisition dispatch register

Record every requisition sent to the district store, including urgent/paper requests not generated from the app.

| Req. no. | Date prepared | Period covered | Items / total qty | Printed letter checked (facility, district line, quantities) | Signed by SK & FIC (date) | Dispatched date / mode / ref | District acknowledgement / supply note no. | Items received / date | Pending / remarks |
|---|---|---|---|---|---|---|---|---|---|
| | | | | ☐ | | | | | |
| | | | | ☐ | | | | | |
| | | | | ☐ | | | | | |

**Dispatch checklist (each requisition)**

- ☐ Suggestions reviewed and quantities edited against consumption and stock
- ☐ Request saved; letter printed; facility name, requisition number, date and **district line** verified/corrected
- ☐ Table verified: item names/forms, stock on hand, requested quantities; no expired stock assumed
- ☐ Signed by Store Keeper and Facility In-Charge (signature + stamp)
- ☐ Copy filed; CSV exported if required (`req-<year>-<nnn>.csv`)
- ☐ Dispatch recorded above; acknowledgement followed up

---

### Annex E — Month-end stock count and close checklist

| Month / year | Facility | Cut-off date/time | Prepared by | Reviewed/approved by (FIC) |
|---|---|---|---|---|
| | | | | |

**A. Preparation**

- ☐ Follow-up of previous month's open items complete
- ☐ Five reports exported at cut-off and saved in the month folder: monthly stock ☐, expiry & batch ☐, requisition draft ☐, transactions ☐, bills ☐
- ☐ Bills reconciliations complete for the month; deposits/settlements checked

**B. Physical count**

- ☐ Count team of two appointed: ____________________ and ____________________
- ☐ All catalogue items counted; batch, expiry, quantity recorded on count sheets
- ☐ Expired/quarantine stock counted separately and checked against disposal register
- ☐ Count sheets signed by both counters

**C. Reconciliation**

- ☐ System **On hand** compared with counted quantity for every item
- ☐ Batch-level comparison with expiry & batch report
- ☐ Variances investigated and explained (list below or on separate sheet)
- ☐ Approved adjustments posted (Annex C attached): count ____, value NPR ______
- ☐ Approved disposal / operator write-off requests raised for expired stock

**D. Expiry and stock actions**

- ☐ Batches expiring within 90 days listed; actions agreed (use first / redistribute / return)
- ☐ Minimum levels, monthly use and catalogue gaps reviewed; corrections requested via support where needed
- ☐ Low-stock items for next month identified

**E. Reporting and close**

- ☐ Final monthly stock report re-run after adjustments; receipts/issues checked against transaction register (note year filter limitation)
- ☐ Signed monthly stock report attached; monthly return submitted on time (date: __________)
- ☐ Requisitions and acknowledgements filed (Annex D)
- ☐ Sync verified (accounts mode): `Synced · revision N`; no pending/conflict
- ☐ Records folder archived and backup copy kept off-device
- ☐ Month-end close signed by Store Keeper: ____________  FIC: ____________  Date: ________

**Variance summary**

| Item | Batch (if relevant) | System qty | Counted qty | Difference | Reason | Adjustment ref. |
|---|---|---|---|---|---|---|
| | | | | | | |

---

### Annex F — Device register, handover and access review

**F.1 Device register**

| Device ID / asset | Facility | Location | Browser & OS | Primary user(s) | PWA installed (date) | Screen lock / disk encryption | Last export/backup (date, location) | Last security update | Status (in use / retired) |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |
| | | | | | | | | | |

**F.2 Handover / decommission**

| Field | Entry |
|---|---|
| Device ID | |
| Date | |
| From (user) | |
| To (user) | |
| Reason (handover / repair / retirement) | |
| Reports exported (location) | |
| Accounts mode: signed out and site data cleared | Yes ☐ No ☐ N/A ☐ |
| Demo mode: site data cleared | Yes ☐ No ☐ N/A ☐ |
| App uninstalled (if applicable) | Yes ☐ No ☐ |
| Profile/browser signed out | Yes ☐ No ☐ |
| Screen lock / disk encryption confirmed | Yes ☐ No ☐ |
| Access revoked / leaver blocked | Yes ☐ No ☐ N/A ☐ |
| Signatures: outgoing / incoming / authorised by | |

**F.3 Monthly access review**

| Review month | Facility | Reviewed by | Date | Members reviewed | Changes made (role/block/restore) | Invitations pending / expired | Action required |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

---

### Annex G — Incident report and corrective action

| Field | Entry |
|---|---|
| Incident ID | |
| Date / time of incident | |
| Date / time reported | |
| Reported by | |
| Facility / device / account affected | |
| Category (lost/stolen device; unauthorised access; wrong stock entry; wrong bill; sync conflict; data loss; expired stock; outage; privacy; other) | |
| Description of what happened | |
| Data involved (no patient identifiers in this form unless necessary; handle securely) | |
| Immediate actions taken (contain / preserve / notify) | |

**Investigation**

| Field | Entry |
|---|---|
| Root cause | |
| Immediate corrective action | |
| Preventive action (CAPA) to avoid recurrence | |
| Responsible person / due date | |
| Platform/operator actions (block, key rotation, restore, etc.) | |
| Privacy/regulatory notification required? | Yes ☐ No ☐ — details: |
| Resolution date | |
| Closed by (FIC / operator) and signature | |

**Attachments:** screenshots ☐ · exported reports ☐ · reconciliation ☐ · count sheet ☐ · repair/restore log ☐ · other: __________

---

### Annex H — Quick reference: messages, causes and actions

| Message / symptom (as shown) | Cause | Action |
|---|---|---|
| `Enter a valid medicine and quantity greater than zero.` | No medicine selected or bad quantity | Select the medicine; enter a whole number > 0 |
| `Batch number, expiry date and company / manufacturer are required for a receipt or positive adjustment.` | Missing batch details | Complete from the pack |
| `This batch is already expired. Expired stock cannot be received into available inventory.` | Receipt expiry before today | Check the pack; reject expired stock; do not alter the expiry to bypass |
| `That batch number already exists with a different expiry date.` | Reused batch code | Verify the pack; if genuinely different, escalate per SOP-03 |
| `That batch is already linked to a different company / manufacturer.` | Reused batch code | Verify the pack; escalate per SOP-03 |
| `Only N usable <unit>s available. Expired batches cannot be issued.` | Quantity exceeds usable stock | Reduce to usable stock shown or investigate physical stock |
| `That item code is already used in this facility.` | Duplicate item code | Search the catalogue; do not duplicate |
| `Complete the required fields using valid non-negative numbers.` | Missing/invalid catalogue field | Complete all fields correctly |
| `Enter a valid MRP of zero or more.` | Invalid MRP | Enter a number ≥ 0; value reverts |
| `This medicine is out of usable stock.` | Add item with zero usable stock | Receive stock (SOP-03) first |
| `Cart quantity is already at the available stock limit.` | Repeated Add at max | Leave quantity as available stock |
| `<item>: requested quantity exceeds available usable stock. Update the cart and try again.` | Cart quantity above stock | Lower the quantity |
| `<item>: the billing rate must be between NPR 0 and its MRP ...` | Rate above MRP | Lower the rate or update MRP per approved price |
| `Selling rate cannot exceed the medicine MRP.` | Typed rate above MRP | Value is capped; check the approved price |
| `Enter a patient reference or token, or choose anonymous checkout.` | Reference-only without reference | Enter reference or choose anonymous |
| `Identified billing is disabled for this deployment until secure patient-data storage is configured.` | Patient details not enabled | Use anonymous or reference-only |
| `Enter facility PAN and VAT registration numbers before charging VAT, or uncheck VAT for exempt items / set the rate to zero.` | VAT > 0 without PAN/VAT | Enter tax details or correct VAT settings per adviser |
| `Add at least one medicine before checkout.` | Empty cart | Add at least one item |
| `Enter a quantity for at least one medicine.` | Requisition all quantities 0 | Enter a quantity or cancel |
| `No replenishment needed right now. Your tracer stock is above its suggested coverage level.` | No item has a positive suggested quantity | No requisition needed (urgent/non-suggested items: paper letter, SOP-08) |
| `Allow pop-ups to print this receipt.` / `Allow pop-ups to print or save the requisition letter.` | Print window blocked | Allow pop-ups for the site and retry; or use the print/CSV buttons in history |
| `Too many sign-in attempts. Try again later.` | 12 auth requests / 15 min / IP exceeded | Wait 15 minutes |
| `Email or password is incorrect, or the account is blocked.` | Bad credentials or blocked account | Verify password; check account status with administrator |
| `Online session expired. Sign in again to synchronize.` | 15-minute access token expired | Sign in again online |
| `Your account or facility access is blocked. Contact your administrator.` | Account/membership/facility blocked or licence expired | Contact facility or platform administrator |
| `Sync paused: Snapshot conflict; pull the latest revision before retrying...` | Another device saved a newer revision | Follow SOP-11 conflict recovery |
| Top bar `Sync pending` | Upload failed / offline | Check connection and retry; data retained; SOP-11 |
| `Could not save on this device. Check available storage.` | Browser storage full/blocked | Free storage or switch browser/device; export data first |
| `The facility owner cannot be changed here. Contact platform support for ownership transfer.` | Attempt to change owner role | Ownership transfer is an operator action |
| `This facility licence has expired. Contact Aushadhi support.` | Licence expiry | Platform administrator renews the licence |
| `Invite is invalid, expired, already used, or for a different email.` | Invitation problem | Request a new invitation from the facility admin |
| `This email already has an account. Ask an administrator to assign the facility membership.` | Invitation for existing account | Operator adds membership via API (SOP-12) |
| `An account with that email already exists.` | Registration duplicate | Sign in or use invitation flow |
| Blank page / tables empty after an update | Old service-worker cache or broken deployment | Reload twice; DevTools → Application → Service Workers → Update; report if it persists; run `npm run smoke` (operator) |

---

### Annex I — SOP / training competency record

| Field | Entry |
|---|---|
| Facility | |
| Staff member name | |
| Role (owner / admin / pharmacist / storekeeper / viewer) | |
| Account email | |
| Training date(s) | |
| Trainer name / role | |
| SOP version read and understood (v1.0, 16 Dec 2026) | Yes ☐ |

**Practical competency (observed)** — tick each when performed correctly without prompting:

- ☐ Sign in (or use offline grant), confirm correct facility, read dashboard alerts
- ☐ Add a catalogue medicine with approved values; attempt duplicate code and correct it
- ☐ Record a receipt with batch, expiry and manufacturer; explain expiry rule
- ☐ Record an issue; explain FEFO and usable stock; demonstrate `Fill available`
- ☐ Record positive and negative adjustments; state approval and expired-stock rules
- ☐ Build a bill with an item, discount and VAT; demonstrate rate/MRP and PAN/VAT checks
- ☐ Complete checkout, verify printed receipt (tax invoice vs medicine bill), reprint a bill
- ☐ Export and check all four reports plus the bills export
- ☐ Create a requisition, verify/print the letter, export the requisition CSV
- ☐ Explain offline mode, reconnect sign-in, and the first steps on a sync conflict
- ☐ State the incident reporting and handover procedures

**Declaration:** I have read and understood SOP CPREC-AUS-SOP-001 v1.0 and I will follow it.

Trainee signature: ____________________ Date: __________  Trainer signature: ____________________ Date: __________

Facility In-Charge confirmation: ____________________ Date: __________

---

### Annex J — Formulas and status rules used by the app (reference)

| Quantity | Rule |
|---|---|
| Usable stock | Σ quantity of batches with expiry date ≥ today |
| Batch total | Σ quantity of all batches including expired |
| Stock status | Out of stock if usable = 0; Low stock if 0 < usable < minimum level; otherwise Adequate |
| Near expiry | Batch quantity > 0 and expiry today or within 90 days |
| Stock value on hand (Overview) | Σ (all batch quantity × item CP), including expired batches |
| Issue / billing allocation | FEFO over usable batches sorted by expiry date |
| Requisition suggestion | `max(0, ceil( max(minimum stock × 2, monthly use × 2) − usable stock ))` |
| Received this month / Issued this month (Transactions page) | Movement totals of that type in the current calendar month (month and year) |
| Monthly stock report receipts/issues | Movements of that type whose month number equals the current month (year not compared) |
| Bill subtotal | Σ round2(quantity × rate) |
| Discount | Percent: subtotal × min(value, 100) / 100; Fixed: min(value, subtotal) |
| Taxable amount after discount | max(0, taxable subtotal − discount × taxable subtotal / subtotal) |
| VAT | round2(taxable amount after discount × VAT rate / 100) |
| Bill total | round2(max(0, subtotal − discount + VAT)) |
| Money rounding | Two decimal places, half-up on cents; displayed as `NPR` with two decimals; stock value rounded to whole rupees |
| Dates / time | Dates displayed in `en-GB` short format; receipts show date and time |

**End of SOP — CPREC-AUS-SOP-001 v1.0**
