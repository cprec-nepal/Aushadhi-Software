# Pharmacy and hospital release readiness

## Current release status

Release direction: **Nepal first, web/PWA first**, with a shared-hosted service and a self-hosted option both desired. The interface and tax examples remain Nepal-specific; this is not a globally localized release. Aushadhi is a **pilot-stage inventory and dispensing prototype**, not yet an approved commercial or clinical system. The repository contains a production configuration guard and a self-hostable deployment scaffold, but no hosted service, production data store, Google OAuth tenant, support desk, or independently reviewed deployment has been provisioned. Passing automated tests does not certify the product for patient care, tax compliance, or regulatory use.

The intended scope is medicine stock, batch/expiry tracking, issue/receipt records, requisitions, and optional checkout records. It is not an electronic health record, prescribing system, diagnostic tool, or controlled-drug register. Each deployment must confirm whether its workflows and records are suitable for its facility and applicable rules.

## Intended service models and web/PWA publication

- **Shared-hosted:** the service operator provisions and secures the HTTPS domain, API, database, backups, monitoring, key management, support, incident response, and facility onboarding. Tenant isolation and data-processing terms must be reviewed before multiple organizations use one service.
- **Self-hosted:** the facility or its contracted IT provider owns the domain, HTTPS proxy, host/container upgrades, database, backups and restore tests, credentials, monitoring, user support, and incident response. The provided Compose stack is a starting point, not a managed appliance or support service.
- **Web/PWA:** publish the static app shell from an HTTPS origin, verify the manifest/icons and service-worker cache/update behavior in supported browsers, and route API requests through the same origin to the API. Test installation, updates, offline expiry, and reconnect/sync on representative managed devices. A PWA does not bypass browser storage limits or offline security risks.

Both service models are intended directions, not existing hosted offerings. Global rollout beyond Nepal requires country-by-country language, currency/number/date formatting, tax and medicine catalog configuration, privacy/data residency review, and operational support; these are not implemented as a global localization framework.

## Security protections added

- Production startup now rejects missing/weak signing configuration, absent PostgreSQL, disabled authentication, public self-signup, non-HTTPS origins, mismatched offline keys, and unsafe database TLS settings.
- The Docker Compose app port binds to localhost by default so a maintained HTTPS reverse proxy can sit in front of it; PostgreSQL stays on a private Compose network.
- The initial platform administrator is provisioned through a one-time interactive command; passwords are entered without terminal echo.
- Platform admins can onboard facilities with a 30-day trial and a facility-owner assignment or invitation.
- Identified patient name/phone checkout is disabled in production. New Sheets mirror payloads omit patient fields, tax IDs, and free-text stock-movement fields. Older rows may still contain such data and must be reviewed before the workbook is shared.
- The reporting workbook refresh fails closed on invalid/empty inputs and serializes concurrent refreshes.

These controls reduce risk; they do not replace a security assessment or operational controls.

## Required before a real facility goes live

1. **Choose the service operator and deployment model.** Identify who owns the domain, cloud account, PostgreSQL instance, encryption keys, backups, monitoring, incident response, and facility support. Never put production credentials in Git or chat.
2. **Complete local regulatory and contractual review.** Have qualified Nepal-based advisers and participating facilities approve privacy notices, data-controller/processor responsibilities, consent or other lawful basis where needed, retention/deletion, incident reporting, tax treatment, procurement, and hosting/data-location requirements.
3. **Run a security review.** Independently review the API and browser storage, test tenant isolation and role enforcement, session revocation, offline grants, invitation handling, dependency updates, HTTPS/CORS, headers, logs, backup access, and restore procedures. Fix findings before real operational data.
4. **Agree on facility operations.** Validate the tracer medicine list, units, formulary, opening balances, suppliers, approved cost/MRP and discounts, VAT setup, batch/expiry procedures, stock adjustments, user responsibilities, and reconciliation reports with each facility. Sample prices and tax defaults are not approved values.
5. **Prove recovery and continuity.** Automate encrypted off-site database backups, monitor backup success, perform a documented restore drill, plan key rotation and incident communication, and test offline expiry/reconnection behavior on managed devices.
6. **Establish support and service expectations.** Name an operator and escalation contact, define maintenance windows and availability targets, train staff, define onboarding/offboarding, and document how facilities export and recover their data.
7. **Run a controlled pilot.** Use test data first, then obtain explicit facility sign-off for a limited production pilot. Monitor sync errors, stock reconciliation, data access, and support tickets before wider rollout.

## Deployment sequence

1. Prepare a dedicated HTTPS domain and managed PostgreSQL service with verified TLS, restricted networking, backups, and monitoring.
2. Create a private Google spreadsheet only if the facility has approved the privacy-minimized reporting mirror; share it with the server service account only. Review and clear any historical `AushadhiSync` rows before adding other viewers.
3. Set production environment variables in the hosting provider's secret manager. Use `NODE_ENV=production`, `AUTH_REQUIRED=true`, `ALLOW_SELF_SIGNUP=false`, valid matching RSA offline keys, an HTTPS `PUBLIC_APP_URL`, and exact HTTPS `CORS_ORIGINS`. Configure `DATABASE_SSL=true` for remote PostgreSQL. Production startup will fail closed if these conditions are not met.
4. Apply the schema migration, then run `npm run bootstrap:admin` from a protected interactive terminal. Sign in and create facilities from Administration; share owner invite links through an approved channel.
5. Import and verify each facility's actual opening stock and approved price list. Remove illustrative sample data; do not enter real patient identifiers. Exercise role, license-expiry, offline, backup/restore, and reporting workflows in staging before enabling the pilot.

## Known product gaps

- No hosting provider/account, DNS, OAuth client, database, Google Sheet, support workflow, backups, or monitoring has been configured by this repository.
- There is no integrated subscription/payment gateway, automated license billing/renewal, email/SMS delivery, password-reset delivery, or service-level dashboard.
- Browser facility data and billing history remain in browser storage; production blocks patient name/phone entry, but this is not encrypted local storage. Use managed devices and do not store real patient identifiers until a separately reviewed, encrypted design is implemented.
- Offline grants can remain valid for up to 30 days after a block while a device is disconnected. This revocation delay requires explicit facility acceptance.
- Google Sheets is a limited, privacy-minimized reporting mirror, not a backup or transactional store; volume limits and Google quotas apply.
- The product has not been independently audited, accessibility-tested with facility staff, load-tested, clinically validated, localized for all required languages, or reviewed for tax/regulatory fit.
