# Aushadhi — Installation & Deployment Guide

Aushadhi has two deployment modes:

| Mode | What you get | What you need |
|---|---|---|
| **Static PWA (demo)** | Full stock, billing, requisition and reporting app stored on the device | Any HTTPS static host |
| **Self-hosted with API** | The same app plus secure accounts, roles, PostgreSQL storage, offline grants, licences and optional Google Sheets mirror | Docker Compose + PostgreSQL (or Node.js 22+ + PostgreSQL 14+) |

This guide covers both, from a laptop to a production pilot.

---

## 1. Requirements

### Static PWA
- A web server or static host that serves files over HTTPS (GitHub Pages, Cloudflare Pages, Netlify, Nginx, Apache, `python3 -m http.server`).
- No build tools, no runtime dependencies.

### API mode
- **Docker path:** Docker Engine 24+ with the Compose plugin.
- **Direct path:** Node.js 22+, PostgreSQL 14+.
- Optional: Google OAuth **Web client ID** for Google sign-in; Google service-account JSON + private spreadsheet for the Sheets mirror; an HTTPS reverse proxy (Caddy, Nginx, Traefik) and DNS.

---

## 2. Static PWA deployment (5 minutes)

```sh
git clone https://github.com/cprec-nepal/Aushadhi-Software.git
cd Aushadhi-Software
npm start                 # serves on http://localhost:8000 (0.0.0.0)
# or: python3 -m http.server 8000 --bind 0.0.0.0
```

Open the URL. Data is stored in the browser (`localStorage`); no server is needed.

### Publish to GitHub Pages
The repository is already configured for GitHub Pages on the `main` branch root with the `CNAME` custom domain `aushadhi-software.cprecnepal.org.np`. A prebuilt static bundle is available at `release/aushadhi-pwa-v1.1.0.zip` in the repository (rebuild with `npm run package`).

1. Push the app shell files (`index.html`, `app.js`, `auth.js`, `styles.css`, `auth.css`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `CNAME`) to `main` — or upload the `aushadhi-pwa-vX.Y.Z.zip` artifact from `npm run package` to your static host.
2. Settings → Pages → Source: **Deploy from a branch**, branch `main`, `/ (root)`. Save.
3. DNS: point the CNAME at the custom domain, and add the GitHub Pages verification record.
4. Turn on **Enforce HTTPS** (Settings → Pages) after the certificate is issued.
5. Wait for the Pages build (Settings → Pages shows "Your site is live"), then hard-reload to pick up the new service-worker cache version.

### Publish to any other host
Upload the same files (see `aushadhi-pwa-vX.Y.Z.zip` produced by `bash scripts/package-release.sh`). Requirements:
- HTTPS (service workers and install prompts require it).
- Serve `index.html` at `/` and keep the file names unchanged.
- Ensure `manifest.webmanifest` is served as `application/manifest+json` and `.js` as JavaScript.
- For a different domain, replace `CNAME` and update any links in `docs/`.

### Update an existing deployment
1. Copy the new files over the old ones.
2. `sw.js` carries a cache name (`aushadhi-shell-v11`); bump it whenever you change shell files so returning browsers drop the old cache.
3. Users may need one or two reloads; the service worker calls `skipWaiting()` and `clients.claim()`.

> `auth.js` calls `/api/config` on load. On a purely static host that returns 404; the app gracefully falls back to demo mode with no sign-in. **Do not** put an unrelated service on `/api/` on the same origin.

---

## 3. Self-hosted API deployment with Docker Compose

### 3.1 Prepare the server
- Ubuntu 22.04/24.04 or Debian 12 recommended, 1 vCPU, 1–2 GB RAM, 20 GB disk for a small pilot.
- Install Docker Engine and the Compose plugin.
- Point your DNS name (e.g. `aushadhi.example.org.np`) at the server.
- Have a TLS certificate strategy ready (Caddy is simplest; see 3.6).

### 3.2 Get the code and secrets

```sh
git clone https://github.com/cprec-nepal/Aushadhi-Software.git
cd Aushadhi-Software
cp .env.example .env
bash scripts/generate-secrets.sh        # writes secrets.generated.env with PG password, JWT secret and RSA keys
```

Open `secrets.generated.env` and copy the four generated values into `.env`:

- `POSTGRES_PASSWORD`
- `JWT_SECRET`
- `OFFLINE_PRIVATE_KEY`
- `OFFLINE_PUBLIC_KEY`

Then set the public URLs in `.env` (exact HTTPS origins, no trailing slash):

```ini
PUBLIC_APP_URL=https://aushadhi.example.org.np
CORS_ORIGINS=https://aushadhi.example.org.np
BIND_ADDRESS=127.0.0.1
PORT=3000
NODE_ENV=production
AUTH_REQUIRED=true
ALLOW_SELF_SIGNUP=false
PATIENT_IDENTIFIERS_ENABLED=false
OFFLINE_GRANT_DAYS=30
```

Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_SHEETS_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON` (see [ADMIN_GUIDE.md](ADMIN_GUIDE.md)).

Delete `secrets.generated.env` after copying and keep `.env` out of Git (it is ignored). Store the private key and JWT secret in your secret manager/vault.

> **What the startup guard enforces in production (`NODE_ENV=production`)** — the API refuses to start if any of these fail:
> - `JWT_SECRET` shorter than 32 bytes
> - `DATABASE_URL` missing
> - `AUTH_REQUIRED` not `true`
> - `ALLOW_SELF_SIGNUP=true`
> - `DATABASE_SSL` not `true` (exception: `DATABASE_SSL=false` with database host `db`, i.e. the private Compose network)
> - `DATABASE_SSL_REJECT_UNAUTHORIZED=false`
> - `PUBLIC_APP_URL` not HTTPS
> - `CORS_ORIGINS` containing non-HTTPS or non-exact origins, or missing the `PUBLIC_APP_URL` origin
> - `OFFLINE_PRIVATE_KEY` / `OFFLINE_PUBLIC_KEY` missing, invalid, non-RSA, or not a matching pair
> - only one of `GOOGLE_SHEETS_ID` / `GOOGLE_SERVICE_ACCOUNT_JSON` set
> - `PATIENT_IDENTIFIERS_ENABLED=true`

### 3.3 Start the stack

```sh
docker compose up --build -d
docker compose ps              # db should be healthy; api running
docker compose logs -f api     # "Aushadhi schema is ready." then "Aushadhi API listening on 0.0.0.0:3000"
```

The `api` container runs `node src/migrate.js && node src/server.js`: it applies `server/schema.sql` (idempotent) and starts the server. PostgreSQL stays on a private Compose network; the API port binds to `127.0.0.1` by default so only a local reverse proxy can reach it.

Verify locally:

```sh
curl -s http://127.0.0.1:3000/api/health
# {"service":"aushadhi-api","status":"ok","database":"ok","sheets":false,"time":"..."}
curl -s http://127.0.0.1:3000/api/config
```

### 3.4 Create the first platform administrator

This is a one-time interactive command (passwords are typed without echo and never stored in a file):

```sh
docker compose exec api npm run bootstrap:admin
# Platform administrator email: admin@example.org.np
# Administrator display name: Platform Admin
# Password (minimum 12 characters):
# Confirm password:
```

It refuses if a platform admin already exists or the email is taken. Alternatively, promote an existing account in a secure SQL session:

```sql
UPDATE users SET system_role='platform_admin' WHERE email='verified-admin@example.org.np';
```

### 3.5 Sign in and onboard

1. Open `https://aushadhi.example.org.np/` and sign in with the platform admin account.
2. Because a platform admin with no facility lands in **Administration → Platform administration**, use **Onboard a facility**: name, district, owner email.
   - Existing account → owner membership assigned immediately.
   - New email → a 7-day owner invitation link is shown; copy it and share securely.
3. The facility owner opens the invite link (`https://…/#invite=<token>`), creates a password (or joins with Google if configured) and signs in.
4. The owner invites staff from **Administration → Invite staff**.
5. Check `/api/health` for `"database":"ok"` and, if configured, `"sheets":true`.

### 3.6 HTTPS reverse proxy (required)

Caddy example (`/etc/caddy/Caddyfile`) — automatic TLS:

```caddyfile
aushadhi.example.org.np {
    encode gzip
    reverse_proxy 127.0.0.1:3000
}
```

Nginx example:

```nginx
server {
    listen 443 ssl http2;
    server_name aushadhi.example.org.np;
    ssl_certificate     /etc/letsencrypt/live/aushadhi.example.org.np/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/aushadhi.example.org.np/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The API runs with Express `trust proxy = 1` in production so rate limiting sees the real client IP through one proxy hop. Keep `BIND_ADDRESS=127.0.0.1` so the API is not exposed directly.

### 3.7 Keep it running and updated

```sh
docker compose pull && docker compose up --build -d   # dependencies/base image per your change process
docker compose logs --tail=100 api
docker compose down          # stop (volumes and data are preserved)
```

Back up the `aushadhi_pgdata` volume and `.env` secrets regularly (see [ADMIN_GUIDE.md](ADMIN_GUIDE.md#backup-and-restore)).

---

## 4. Running the API directly (without Docker)

Requires Node.js 22+ and PostgreSQL 14+.

```sh
# 1. Database
createdb aushadhi
export DATABASE_URL=postgres://aushadhi:strongpassword@localhost:5432/aushadhi

# 2. Configure
cp server/.env.example server/.env
# edit server/.env: NODE_ENV, PORT, DATABASE_URL, DATABASE_SSL, JWT_SECRET, OFFLINE_PRIVATE_KEY, OFFLINE_PUBLIC_KEY,
# AUTH_REQUIRED=true, ALLOW_SELF_SIGNUP=false, CORS_ORIGINS, PUBLIC_APP_URL

# 3. Install, migrate, bootstrap, start
cd server
npm ci --omit=dev
npm run db:migrate
npm run bootstrap:admin
npm start
```

The API serves the static app from `STATIC_ROOT` (defaults to the repository root). Requests to `/server/*` return 404. Run it behind the same HTTPS proxy as above. For local development, set `NODE_ENV=development`, `PUBLIC_APP_URL=http://localhost:3000`, `CORS_ORIGINS=http://localhost:3000`, and optionally `ALLOW_SELF_SIGNUP=true`; never use those settings in production.

### Using a managed PostgreSQL service
Set `DATABASE_SSL=true` and keep certificate verification on (`DATABASE_SSL_REJECT_UNAUTHORIZED` unset or `true`). Do not disable TLS verification in production. Restrict networking to the API host and use a dedicated database user.

---

## 5. Google integrations (optional)

### Google Sign-In
1. Google Cloud Console → APIs & Services → OAuth consent screen (External, add your domain, publish if needed).
2. Credentials → Create OAuth client ID → **Web application**; add authorised JavaScript origins `https://aushadhi.example.org.np`.
3. Set `GOOGLE_CLIENT_ID` in `.env` and restart. The sign-in gate now shows **Continue with Google**.
4. Existing email/password accounts link to Google on first Google sign-in with the same verified email. New Google accounts need an invitation.

### Google Sheets reporting mirror
1. Create a Google Cloud service account and download its JSON key.
2. Create a **private** Google spreadsheet and share it (Editor) with the service-account email.
3. Set in `.env` (single-line JSON): `GOOGLE_SHEETS_ID=...` and `GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'`.
4. Restart. Every committed snapshot revision is queued in `sheet_outbox` and appended to an `AushadhiSync` tab in chunks (`mirror_key`, `facility_id`, `facility_name`, `revision`, `created_at`, `chunk`, `payload_json`). Patient names/phones and free-text movement fields are stripped from new payloads.
5. Check **Administration → Google Sheets mirror** for pending/mirrored counts and errors.

To build the reporting workbook tabs (`Dashboard`, `Facility Register`, `Medicine Stock`, `Batch Register`, `Transactions`, `Requisitions`, `Bills`, `Read Me`), paste `Code.gs` into **Extensions → Apps Script** of that spreadsheet and run **Aushadhi Reports → Generate / refresh report tabs**. Details in [ADMIN_GUIDE.md](ADMIN_GUIDE.md#7-google-sheets-mirror-and-report-workbook).

---

## 6. Updating and rolling back

- **Static host:** replace files, bump the `CACHE` name in `sw.js` if the shell changed, redeploy.
- **Docker:** `git pull && docker compose up --build -d`. Migrations are idempotent (`CREATE TABLE IF NOT EXISTS`, guarded constraint update).
- **Rollback:** keep the previous image tag or Git commit. Schema changes are additive; a code rollback does not require a database restore unless you also need old data.
- **Key rotation:** rotating `OFFLINE_PRIVATE_KEY`/`OFFLINE_PUBLIC_KEY` invalidates offline grants at their next online verification. Rotate `JWT_SECRET` to force all online sessions to sign in again. Issue new grants by having users sign in online.
- **Before any update:** take a database backup and test the restore in a non-production copy.

---

## 7. Verification checklist after deployment

- [ ] `https://<domain>/` loads with the Aushadhi title and 20 tracer items (demo) or the sign-in gate (API mode)
- [ ] `https://<domain>/api/health` returns `status: ok`, `database: ok` (API mode)
- [ ] `https://<domain>/api/config` shows `authRequired: true`, `selfSignup: false` (API mode)
- [ ] Service worker registers in DevTools (Application → Service Workers) and the app loads offline
- [ ] Sign in works for email/password and (if configured) Google; invitation link works and expires after 7 days
- [ ] Facility onboarding creates a facility on a 30-day trial
- [ ] Snapshot save increments the revision; a second browser/device gets a 409 conflict rather than overwriting
- [ ] Restricted HTTPS response headers are present (`helmet` defaults; CSP is intentionally disabled for the inline scripts)
- [ ] `cd server && npm test` passes on the deployed commit
- [ ] `npm run smoke` passes (development machine or CI)
- [ ] Admin → Sheets mirror shows `Configured` and pending drains (if configured)

---

## 8. What is not included

- No hosted service, DNS, OAuth tenant, database or Google Sheet is provisioned by this repository.
- No email delivery for invitations, password resets or verification; no subscription/payment gateway; no full IAM console; no encrypted browser storage; no conflict-merge UI; no clinical/tax/regulatory certification.
- See [../PUBLISHING.md](../PUBLISHING.md) for the full readiness list before a real facility goes live.
