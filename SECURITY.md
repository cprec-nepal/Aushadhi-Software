# Security Policy

Aushadhi handles facility stock, billing and (optionally) limited patient references. We take security reports seriously.

## Supported versions

| Version | Status |
|---|---|
| 1.x (current `main`) | Supported — security fixes applied |

## Reporting a vulnerability

**Please do not open a public issue, discussion or pull request for a security problem.**

Email **<mailto:info@cprecnepal.org.np>** with the subject "Aushadhi security" and include:

- A description of the issue and the affected version/commit or URL
- Steps to reproduce (proof-of-concept where possible)
- Potential impact and any preconditions (e.g. requires an account)
- How you would like to be credited (optional)

Encrypt sensitive details if you can; otherwise share a minimal report first and we will arrange a secure channel. **Never include real patient data, facility credentials, `.env` contents or service keys in your report.**

What to expect:

- Acknowledgement within 3 working days
- An initial assessment and severity triage within 10 working days
- Updates until resolution, and credit in the release notes unless you prefer otherwise

We ask that you give us a reasonable window to fix the issue before public disclosure, and that you do not access, modify or exfiltrate data that is not yours, run high-volume or destructive tests, or use social engineering against staff.

## Scope

In scope:
- The web app (`index.html`, `app.js`, `auth.js`, `sw.js`), the Express API (`server/`), the Docker Compose template and helper scripts in this repository
- Authentication/authorisation bypass, token/offline-grant misuse, snapshot access across facilities, invitation flaws, role escalation, injection (XSS/SQLi), CSV/formula injection, Sheets payload leaks, misconfiguration in the supplied production guard

Out of scope for this repository:
- The third-party hosting account and custom domain management
- The Google Cloud project, OAuth tenant and spreadsheet permissions you create
- Physical device access or compromised browsers (local storage is documented as unencrypted)
- Denial of service through resource exhaustion on a self-hosted instance without a concrete flaw
- Known limitations documented in [docs/PRIVACY_AND_SECURITY.md](docs/PRIVACY_AND_SECURITY.md) and [PUBLISHING.md](PUBLISHING.md) (e.g. 30-day offline grant validity after blocking) — unless you find a way to exceed the documented behaviour

## Hardening notes for operators

- Follow [docs/INSTALL.md](docs/INSTALL.md) and the checklist in [docs/PRIVACY_AND_SECURITY.md](docs/PRIVACY_AND_SECURITY.md); the API refuses to start with unsafe production settings.
- Rotate `JWT_SECRET`, PostgreSQL passwords, offline RSA keys and Google service-account keys after any suspected exposure (see the incident playbook in [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md)).
- Report suspected compromise to <mailto:info@cprecnepal.org.np> promptly.
