# Aushadhi — Troubleshooting

A quick-reference companion to the troubleshooting table in [MANUAL.md](MANUAL.md#16-troubleshooting), organised by layer. Open your browser's developer console (F12) first — most issues print a clear message there.

---

## 1. Browser app

| Symptom | Likely cause | Fix |
|---|---|---|
| Page loads but tables are empty, buttons dead | JavaScript exception during setup (e.g. missing element after editing `index.html`) | Check console; restore a matching `index.html`/`app.js`; run `npm run smoke` |
| Blank white page after deploy | HTML/JS mismatch or host served the wrong file | Hard reload (Ctrl/Cmd+Shift+R); verify `/` returns `index.html`; check MIME type for `.js` |
| Old version still shown | Service worker serving cached shell | Reload twice; DevTools → Application → Service Workers → Update / Clear storage; ensure `CACHE` in `sw.js` was bumped |
| "Offline cache unavailable" | Non-HTTPS origin or `file://` | Serve over HTTPS or `http://localhost` |
| App doesn't install as PWA | Missing icon/manifest or non-HTTPS | Verify `manifest.webmanifest` loads, icons 192/512 return 200, site is HTTPS |
| Print receipt/letter doesn't open | Pop-up blocked | Allow pop-ups for the site; print buttons open a new tab |
| Downloads blocked / no CSV | Browser download permission or pop-up blocking | Allow downloads; check toast message |
| Toast "Could not save on this device. Check available storage." | localStorage full or disabled (private mode) | Free space; avoid private browsing; export reports and use accounts mode |
| Data disappeared | Browser site data cleared, different profile/device or private window | Restore from CSV exports; use accounts mode; always export before clearing data |
| Dropdown doesn't open | Custom searchable select not initialised | Reload; verify `enhanceSelect` ran with no earlier JS error |
| Facade facility picker empty (accounts mode) | Account has no active membership or all licences expired | Contact facility admin; check memberships/licence |

---

## 2. Business rule errors in the UI

| Message | Meaning | What to do |
|---|---|---|
| `Batch number, expiry date and company / manufacturer are required…` | Receipt/positive adjustment missing fields | Fill all three |
| `This batch is already expired…` | Receipt expiry date is before today | Correct the date; expired stock cannot be received |
| `That batch number already exists with a different expiry date.` | Reusing a batch code with different expiry | Use the original expiry or a new batch number |
| `That batch is already linked to a different company / manufacturer.` | Reusing batch code with different manufacturer | Fix the company or batch |
| `Only N usable … available. Expired batches cannot be issued.` | Issue/negative adjustment exceeds usable stock | Reduce quantity; check expiry report |
| `That item code is already used in this facility.` | Duplicate item code in Add medicine | Use a unique code |
| `Complete the required fields using valid non-negative numbers.` | Add medicine validation | Fill required fields with ≥ 0 numbers |
| `Enter a valid MRP of zero or more.` | Invalid inline MRP | Enter a number ≥ 0 |
| `Enter a patient reference or token…` | Reference-only checkout without reference | Enter a reference or choose anonymous |
| `Identified billing is disabled for this deployment…` | Production/accounts mode blocks patient details | Use anonymous or reference checkout |
| `Enter facility PAN and VAT registration numbers before charging VAT…` | VAT > 0 but PAN/VAT blank | Fill PAN/VAT in Facility tax details, or set VAT 0 / uncheck VAT per item |
| `Enter at least one medicine before checkout.` | Empty cart | Add medicines |
| `…requested quantity exceeds available usable stock…` | Cart qty > usable stock | Lower the quantity |
| `…the billing rate must be between NPR 0 and its MRP…` | Rate above MRP | Lower rate or update MRP |
| `Enter a quantity for at least one medicine.` | Requisition with all quantities 0 | Enter at least one quantity |

---

## 3. Accounts / API mode

| Symptom | Cause | Fix |
|---|---|---|
| Sign-in gate says "Sign in with your facility account…" but login fails | Wrong credentials or account blocked | Verify email/password; platform admin can check status; wait if rate-limited |
| `Email or password is incorrect, or the account is blocked.` | Bad credentials or `users.status='blocked'` | Correct password; unblock in Platform users |
| `Too many sign-in attempts. Try again later.` | Rate limit (12 / 15 min / IP) | Wait 15 minutes; check `trust proxy` behind your proxy |
| `Your account has no active facility membership.` | No active memberships | Owner/platform admin adds membership; check facility/licence status |
| `This facility licence has expired. Contact Aushadhi support.` | `license_expires_at` passed | Platform admin updates plan/expiry in Licensed facilities |
| `Your account or facility access is blocked.` | User/membership/facility blocked or licence expired | Restore access or contact admin |
| `Online session expired. Sign in again to synchronize.` | 15-minute access token expired | Sign in again; offline grant still allows offline work until expiry |
| `Invite is invalid, expired, already used, or for a different email.` | Invitation link problem | Request a new invitation from facility admin |
| `This email already has an account. Ask an administrator to assign the facility membership.` | Invitation for an existing user | Admin adds existing account via members endpoint |
| `This Google account is not enrolled…` | Google sign-in without invitation/account | Owner invites the email first |
| `Google sign-in is not configured.` | `GOOGLE_CLIENT_ID` not set | Set it and restart |
| `Sync paused: Snapshot conflict; pull the latest revision before retrying.` | Revision mismatch (another device saved) | Reconcile per [ADMIN_GUIDE.md](ADMIN_GUIDE.md#5-sync-conflicts-and-reconciliation) |
| `Sync pending` in top bar | Network/server error; change queued in `aushadhi.pending.v1` | Check network and `/api/health`; retry when server is healthy |
| Console CORS error | Origin not in `CORS_ORIGINS` | Add exact HTTPS origin and restart API |
| 503 `API is not configured…` | `DATABASE_URL` missing on server | Set it and restart |
| 503 `Auth is not configured…` | `JWT_SECRET` missing | Set it and restart |

---

## 4. Server / deployment

| Symptom | Cause | Fix |
|---|---|---|
| API exits at startup with `Production configuration rejected: …` | Startup guard failed | Read the listed items (JWT length, HTTPS origin, CORS exactness, RSA key pair match, DATABASE_SSL, self-signup, patient identifiers, sheets pair) and correct `.env` |
| `Startup failed: …` / exits immediately | Cannot reach PostgreSQL | Check `docker compose ps`, DB health, `DATABASE_URL`, credentials |
| `docker compose up` fails on missing env var | Required `.env` values unset (`${VAR:?…}`) | Complete `.env` from `.env.example` and `scripts/generate-secrets.sh` |
| Health returns `database: error` (503) | DB unreachable or wrong TLS settings | Check `DATABASE_SSL`; for remote DB set `true`; for Compose keep host `db` and `DATABASE_SSL=false` |
| Google sign-in button hidden | `GOOGLE_CLIENT_ID` empty or config not reloaded | Set env, restart, hard reload; check authorised JS origin |
| Sheets `Not configured` | Missing `GOOGLE_SHEETS_ID` or `GOOGLE_SERVICE_ACCOUNT_JSON` | Set both and restart |
| Sheets pending grows / `last_error` | Spreadsheet not shared with service account, wrong ID, quota | Share spreadsheet as Editor with the service-account email; verify ID; check quota; fix and wait 5 s |
| `lock_release failed` / `A report refresh is already running` (Apps Script) | Another refresh in progress or stale lock | Wait and retry; refresh after mirror drains |
| `AushadhiSync was not found` in Apps Script | Mirror never wrote or tab renamed | Confirm mirror configured and a snapshot saved; re-run |
| `No complete facility snapshots were found` | Only incomplete chunks present | Ensure at least one complete revision has been mirrored |
| `502/504` from proxy | API down or wrong upstream | `docker compose ps`, proxy config `proxy_pass http://127.0.0.1:3000`, check logs |
| TLS certificate errors | Proxy/TLS issue | Caddy/Let's Encrypt logs; DNS points to host; port 80/443 open |
| Custom domain shows old content after deploy | CDN/Pages cache | Wait for CDN TTL (GitHub Pages ~10 min) or purge cache |
| `403 Resource not accessible` from GitHub CLI for Pages settings | Token scope | Enable "Enforce HTTPS" manually in repo Settings → Pages |

---

## 5. Resetting safely

- **Demo data (single browser):** export CSVs you need, then clear site data for the origin. A fresh load recreates the sample data.
- **Facility in accounts mode:** snapshots are authoritative on the server; clearing the browser only removes local copies (and pending unsynced edits — export first).
- **Platform admin bootstrap:** one-time only; if lost, promote another account via SQL (`UPDATE users SET system_role='platform_admin' …`) in a protected session.
- **Database reset (destructive):** export a backup, remove the `aushadhi_pgdata` volume or drop/recreate the database, run migrations and bootstrap again. Never do this on a live facility without sign-off.

## 6. Getting help

Collect: mode (demo/API), steps to reproduce, browser/OS, console and network output, `docker compose logs --tail=200 api` for server issues (redact secrets). Contact <mailto:info@cprecnepal.org.np> or open an issue at <https://github.com/cprec-nepal/Aushadhi-Software/issues>. Never share passwords, tokens, `.env` contents or patient data.
