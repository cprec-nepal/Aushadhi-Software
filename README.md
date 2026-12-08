# Aushadhi — medicine stock prototype

An offline-first, browser-based prototype for facility medicine stock, batch/expiry tracking, requisitions and reporting, based on the attached CPREC Nepal application brief.

## Run locally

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

The first launch includes illustrative sample facility stock and movement records for demonstration. This repository is a front-end prototype: it does not include authenticated user accounts, encrypted device storage, a remote database, cross-device synchronization, a live barcode scanner, or a configured national LMIS/DHIS2 export mapping. Those are deployment and integration requirements before operational use; the sample data should be replaced with verified facility records.

Identified billing mode is optional and stores the entered patient name and phone in unencrypted browser storage. It does not collect diagnoses or clinical notes, but it extends the proposal's original no-patient-level-data scope. Do not enter real patient details until authentication, encryption, access control, retention and consent safeguards have been designed and reviewed. Demo billing prices use illustrative inventory cost estimates and must be replaced with the facility's approved price list before use. VAT defaults to a configurable 13% rate with per-item applicability toggles; charging VAT requires facility PAN and VAT registration numbers. Confirm the current rate and medicine-specific exemptions with the facility's finance/tax adviser before issuing tax invoices.
