# Aushadhi — API Reference

Base URL: the same origin that serves the app (e.g. `https://aushadhi.example.org.np`). All request and response bodies are JSON (`Content-Type: application/json`, 1 MB limit). Authentication uses `Authorization: Bearer <accessToken>` unless noted. Errors are `{ "error": "message" }` with an appropriate HTTP status.

---

## Conventions

| Header | Used by | Meaning |
|---|---|---|
| `Authorization: Bearer <jwt>` | authenticated routes | 15-minute HS256 access token from `/api/auth/login`, `/register`, `/accept-invite`, `/google` |
| `If-Match: <revision>` (or body `expectedRevision`) | `PUT /snapshot` | Optimistic concurrency — must equal the current snapshot revision |

Access token claims: `sub` (user id), `email`, `role` (`platform_admin` / `user`), `facilities` (array of active facility ids), `type: "access"`, `iss: "aushadhi-api"`, `aud: "aushadhi-app"`, `exp` 15 min.

Offline grant claims: `sub`, `email`, `facility`, `role`, `license`, `type: "offline-grant"`, `iss: "aushadhi-api"`, `aud: "aushadhi-offline"`, `exp` ≤ 30 days. Signed RS256 with the offline private key (HS256 fallback only when no RSA key is configured in development).

Common status codes: `400` validation, `401` unauthenticated / expired, `403` blocked, missing role, expired licence, `404` not found, `409` conflict / duplicate, `429` rate limited, `503` not configured (no database or JWT secret).

---

## Public routes

### `GET /api/config`
Non-secret browser configuration.

```json
{
  "authRequired": true,
  "selfSignup": false,
  "patientIdentifiersEnabled": false,
  "googleClientId": "",
  "offlinePublicKey": "-----BEGIN PUBLIC KEY-----\n..."
}
```

`patientIdentifiersEnabled` is always `false` in production.

### `GET /api/health`
```json
{ "service": "aushadhi-api", "status": "ok", "database": "ok", "sheets": false, "time": "2026-12-16T02:00:00.000Z" }
```
`database` is `ok`, `error` (HTTP 503, status `degraded`) or `unconfigured`. `sheets` is true when both Sheets settings are present.

---

## Authentication

All `/api/auth/*` write routes share a rate limit of **12 requests / 15 minutes / IP**.

### `POST /api/auth/register`
Only when `ALLOW_SELF_SIGNUP=true` (rejected in production). Creates a user, a trial facility (30 days) and an `owner` membership.

Request: `{ "email", "displayName", "password" (≥12), "facilityName", "district" }`
Response `201`: session object (below). `403` if self-signup is disabled; `409` duplicate email.

### `POST /api/auth/accept-invite`
Request: `{ "inviteToken", "email", "displayName", "password" }`
Creates the account and membership for a valid unexpired invitation for that email. `400` invalid/expired/used/mismatched email; `409` email already has an account.
Response `201`: session object.

### `POST /api/auth/login`
Request: `{ "email", "password" }`
`401` on wrong credentials, blocked account, or missing password. Updates `last_login_at`.
Response `200`: session object.

### `POST /api/auth/google`
Requires `GOOGLE_CLIENT_ID` (else `503`). Request: `{ "credential": "<Google ID token>" }`.
Verifies the ID token with the configured client ID; requires a verified email. An unknown Google account is accepted only when it has a pending invitation; existing password accounts are linked by email.
Response `200`: session object.

#### Session object
```json
{
  "accessToken": "eyJ...",
  "expiresIn": 900,
  "user": { "id": "uuid", "email": "user@example.org", "displayName": "Name", "systemRole": "user" },
  "facilities": [ { "id": "uuid", "name": "Facility", "district": "District", "role": "storekeeper", "plan": "trial", "licenseExpiresAt": "2027-01-15T..." } ],
  "offlineGrants": [ { "facilityId": "uuid", "facilityName": "Facility", "role": "storekeeper", "grant": "eyJ...", "expiresAt": "2027-01-15T..." } ],
  "offlineDays": 30
}
```
Offline grants are issued only for active facilities with a valid licence and roles `owner`, `admin`, `pharmacist`, `storekeeper`; their lifetime is capped by `OFFLINE_GRANT_DAYS` and the licence expiry.

### `GET /api/auth/me` 🔒
Returns `{ "user": { "id", "email", "displayName", "systemRole" }, "facilities": [ …active memberships… ] }`.

### `POST /api/auth/password` 🔒
Request: `{ "currentPassword", "newPassword" (≥12) }` → `{ "ok": true }`. `401` if the current password is wrong.

### `POST /api/auth/offline-verify`
Request: `{ "grant": "<offline JWT>" }` → `{ "valid": true, "sub", "facility", "role", "expiresAt" }` or `401 { "valid": false, "error": "…" }`. Rate limited.

---

## Facility routes

The caller must hold an active membership (`owner`, `admin`, `pharmacist`, `storekeeper`, `viewer`) in the facility, the facility must be active, and its licence must not have expired — otherwise `403`.

### `GET /api/facilities/:facilityId/snapshot` 🔒
Any membership role. With no saved snapshot: `{ "revision": 0, "payload": null, "updatedAt": null }`. Otherwise:
```json
{ "revision": 12, "payload": { "version": 1, "facility": "…", "medicines": [], "transactions": [], "requisitions": [], "bills": [], "billingProfile": { "vatRate": 13 } }, "updatedAt": "2026-12-16T…Z" }
```

### `PUT /api/facilities/:facilityId/snapshot` 🔒
Roles: `owner`, `admin`, `pharmacist`, `storekeeper`.
Request body: `{ "payload": { … }, "expectedRevision": 12 }` with `If-Match: 12` (header takes precedence).
- `payload` must be a JSON object under 700 KB.
- In production, bills containing patient name/phone are rejected (`400`).
- Checks the revision inside a transaction with `SELECT … FOR UPDATE`; a mismatch returns `409 { "error", "revision": <current> }`.
- On success writes revision `n+1` to `facility_snapshots`, inserts a `sheet_outbox` row and returns `{ "revision": 13, "updatedAt": "…" }`.

### `GET /api/facilities/:facilityId/members` 🔒
Roles: `owner`, `admin`. Returns `{ "members": [ { "id", "email", "display_name", "role", "status", "created_at" } ] }`.

### `POST /api/facilities/:facilityId/invitations` 🔒
Roles: `owner`, `admin`. Request: `{ "email", "role": "admin"|"pharmacist"|"storekeeper"|"viewer" }`.
- `400` invalid email/role; `409` email already has an account (use the members endpoint).
- Creates a 7-day single-use invitation and returns either `{ "inviteUrl": "https://…/#invite=<token>", "email", "role", "expiresInDays": 7 }` when `PUBLIC_APP_URL` is set, or `{ "inviteToken", "setupRequired", … }` when it is not.

### `POST /api/facilities/:facilityId/members` 🔒
Roles: `owner`, `admin`. Request: `{ "email", "role" }`. Adds an existing **active** account to the facility (upserts role/status). `404` if no active account exists for the email.

### `PATCH /api/facilities/:facilityId/members/:userId` 🔒
Roles: `owner`, `admin`. Request: `{ "status"?: "active"|"blocked", "role"?: "admin"|"pharmacist"|"storekeeper"|"viewer" }`.
- `400` invalid values; `403` if the target is the facility owner (`The facility owner cannot be changed here`); `404` membership not found. Returns `{ "ok": true }`.

---

## Administration routes (platform administrator) 🔒

All require `users.system_role = 'platform_admin'` (`403 Platform administrator role required.` otherwise).

### `GET /api/admin/users?q=<search>`
Returns up to 200 users: `{ "users": [ { "id", "email", "display_name", "status", "system_role", "created_at", "last_login_at", "facility_count" } ] }`. `q` filters case-insensitively on email/display name.

### `PATCH /api/admin/users/:userId`
Request: `{ "status": "active"|"blocked" }`. Cannot block your own account (`400`). Returns `{ "id", "status" }`.

### `GET /api/admin/facilities`
Up to 200 facilities with `{ "id", "name", "district", "status", "plan", "license_expires_at", "created_at", "member_count" }`.

### `POST /api/admin/facilities`
Request: `{ "name", "district", "ownerEmail" }` → `201`.
- Creates a facility on `trial`, `license_expires_at = NOW() + 30 days`.
- If the owner email has an active account: owner membership is created → `{ "facility": {…}, "ownerAssigned": true, "ownerEmail" }`.
- Otherwise creates a 7-day owner invitation → `{ "facility": {…}, "ownerAssigned": false, "ownerEmail", "expiresInDays": 7, "inviteUrl": "https://…/#invite=<token>" }` (or `inviteToken` + `setupRequired` when `PUBLIC_APP_URL` is unset).
- `409` if the owner email belongs to a blocked account.

### `PATCH /api/admin/facilities/:facilityId`
Request (any subset): `{ "status"?: "active"|"blocked", "plan"?: "trial"|"standard"|"premium", "licenseExpiresAt"?: "YYYY-MM-DD"|null }` → updated facility row. `404` if not found.

### `GET /api/admin/sheets-status`
```json
{ "configured": true, "pending": 0, "delivered": 42, "last_error": null }
```

---

## Error messages you will see

| Status | Example `error` | Cause |
|---|---|---|
| 400 | `A JSON facility snapshot under 700 KB is required.` | Missing/oversized/non-object payload |
| 400 | `Patient name and phone storage are disabled in production. Use anonymous or reference-only checkout.` | Identified bill in production snapshot |
| 400 | `Expected revision is required in If-Match or expectedRevision.` | Non-integer/negative revision |
| 400 | `Invite token, matching email, name, and a password of at least 12 characters are required.` | accept-invite validation |
| 401 | `Email or password is incorrect, or the account is blocked.` | login |
| 401 | `Session expired. Sign in again while online.` | expired access token |
| 403 | `Your facility role cannot perform this action.` | role not allowed |
| 403 | `This facility licence has expired. Contact Aushadhi support.` | expired licence |
| 403 | `No active access to this facility.` | no active membership |
| 403 | `This account is blocked or unavailable.` | blocked user |
| 409 | `Snapshot conflict; pull the latest revision before retrying.` | revision mismatch |
| 409 | `An account with that email already exists.` | register |
| 429 | `Too many sign-in attempts. Try again later.` | rate limit |
| 503 | `API is not configured. Set DATABASE_URL and run npm run db:migrate.` | no database |
| 503 | `Auth is not configured. Set JWT_SECRET.` | no JWT secret |

---

## Example session (cURL)

```sh
API=https://aushadhi.example.org.np

curl -s $API/api/health

TOKEN=$(curl -s -X POST $API/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"owner@example.org.np","password":"<password>"}' | node -pe 'JSON.parse(fs.readFileSync(0)).accessToken')

curl -s $API/api/auth/me -H "Authorization: Bearer $TOKEN"

FAC=<facility-id>
curl -s $API/api/facilities/$FAC/snapshot -H "Authorization: Bearer $TOKEN"

curl -s -X PUT $API/api/facilities/$FAC/snapshot \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -H 'If-Match: 0' \
  -d '{"payload":{"version":1,"facility":"Example","medicines":[],"transactions":[],"requisitions":[],"bills":[],"billingProfile":{"vatRate":13}},"expectedRevision":0}'
```

---

## Static assets & service worker

- `GET /` → `index.html`; `GET /app.js`, `/auth.js`, `/styles.css`, `/auth.css`, `/sw.js`, `/manifest.webmanifest`, `/icon*.svg|png` → app shell.
- `/server/*` always `404`.
- The service worker passes `/api/*` straight to the network (never cached).

See [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) for what the snapshot and Sheets payloads contain.
