# Contributing to Aushadhi

Thank you for helping improve Aushadhi. This project is maintained by CPREC Nepal for public health facilities in Nepal. Contributions of bug fixes, documentation, translations and well-scoped features are welcome.

## Ground rules

- Be respectful and constructive; follow the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/) behaviour expectations.
- **Never commit real facility or patient data**, passwords, tokens, `.env` files, service-account JSON or `secrets.generated.env`.
- Security issues go through [SECURITY.md](SECURITY.md), not public issues.
- Keep changes small and reviewable; one concern per pull request.

## Development setup

Requirements: Node.js 22+, Git. PostgreSQL 14+ and Docker are needed only for API work.

```sh
git clone https://github.com/cprec-nepal/Aushadhi-Software.git
cd Aushadhi-Software
npm start                                  # static demo at http://localhost:8000
npm install --no-save jsdom && npm run smoke
cd server && npm ci && npm test
```

The app shell (`index.html`, `app.js`, `auth.js`, `styles.css`, `auth.css`, `sw.js`) has **no build step and no framework** — keep it that way unless there is a strong reason, and never introduce CDN dependencies (the app must work offline and under a strict self-hosted policy).

## Making a change

1. Open or find an issue describing the problem/feature (for small fixes, a clear PR description is fine).
2. Create a topic branch from `main` (maintainers may work from feature branches; the deployed site is built from `main`).
3. Follow existing code style:
   - Modern browsers, ES2020 syntax, no semicolon-free tricks beyond the existing style.
   - Escape all user text with the existing `escapeHTML` / `textContent` helpers; never build HTML from unescaped values.
   - Use the existing modal/toast/select components; keep ARIA labels and keyboard behaviour.
   - Business rules live in the pure calculation helpers (`usableStock`, `fefoAllocate`, `billingAmounts`, `suggestionFor`, `medicineStatus`, …) in `app.js` — reuse them rather than duplicating formulas.
4. If you change shell files, bump `CACHE` in `sw.js` and update `docs/RELEASE_NOTES.md`/`CHANGELOG.md` as appropriate.
5. If you change UI text or behaviour, update the matching section of `docs/MANUAL.md` (it documents every screen and field) and the smoke test if the flow is covered.
6. If you change the API, update `docs/API.md`, `server/test/` and the startup validation if new production settings are introduced.
7. Run the checks:

   ```sh
   node --check app.js && node --check auth.js && node --check sw.js
   npm run smoke
   cd server && npm test
   ```

8. Open a pull request against `main` describing what changed, why, how it was tested, and any user-visible impact. Screenshots are welcome for UI changes.

## Commit messages

Use short imperative subject lines with an optional scope, e.g. `billing: fix VAT validation when PAN is blank`. Reference issues where relevant.

## Adding medicines or changing defaults

The sample tracer list, prices and 13% VAT default are illustrative. Do not add real facility commercial data to the repository; facility catalogues belong in the app (per-facility workspace), not in seed fixtures.

## Documentation contributions

Documentation lives in `docs/` and the root README. Keep links relative and valid; run a quick link check before submitting (all relative `.md` targets should exist).

## Release process (maintainers)

1. Update `VERSION`, `package.json`, footer strings in `index.html`, `sw.js` `CACHE`, `CHANGELOG.md` and `docs/RELEASE_NOTES.md`.
2. Run all checks.
3. `bash scripts/package-release.sh` → `release/aushadhi-pwa-v<version>.zip`, `release/aushadhi-full-v<version>.zip`, `release/SHA256SUMS.txt`. Commit the `release/` folder so the bundle stays downloadable from the repository.
4. Merge the pull request to `main`; verify the live site loads the new shell (check the service worker cache name).
5. Tag the release `v<version>` and publish a GitHub release (attach the ZIPs and `SHA256SUMS.txt` if your tooling allows uploads; otherwise link to the `release/` folder on `main`).

## Questions

Contact <mailto:info@cprecnepal.org.np> or open a discussion/issue on GitHub.
