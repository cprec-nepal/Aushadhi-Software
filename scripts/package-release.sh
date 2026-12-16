#!/usr/bin/env bash
# Builds a ready-to-host release ZIP:
#  - aushadhi-pwa-vX.Y.Z.zip : static app shell for any HTTPS host (GitHub Pages, Nginx, etc.)
#  - aushadhi-full-vX.Y.Z.zip: full source package (PWA + server + docs) for self-hosting
# Usage: bash scripts/package-release.sh [output-dir]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/release}"
VERSION="$(tr -d '[:space:]' < "$ROOT/VERSION")"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

mkdir -p "$OUT" "$STAGE/pwa" "$STAGE/full"

# 1. Static PWA bundle (only the browser app; no server or env files)
cp "$ROOT/index.html" "$ROOT/app.js" "$ROOT/auth.js" "$ROOT/styles.css" "$ROOT/auth.css" \
   "$ROOT/sw.js" "$ROOT/manifest.webmanifest" "$ROOT/icon.svg" "$ROOT/icon-192.png" "$ROOT/icon-512.png" \
   "$ROOT/LICENSE" "$ROOT/CNAME" "$ROOT/README.md" "$STAGE/pwa/"
mkdir -p "$STAGE/pwa/docs"
cp "$ROOT"/docs/*.md "$ROOT"/docs/*.pdf "$STAGE/pwa/docs/" 2>/dev/null || true
cat > "$STAGE/pwa/DEPLOY.txt" <<'TXT'
Aushadhi static PWA bundle
==========================
Upload the files in this folder to any HTTPS static host. The app has no build step.
- GitHub Pages: place these files at the repo root of the Pages branch.
- Nginx/Apache: serve this folder as the document root over HTTPS.
The CNAME file is pre-set to aushadhi-software.cprecnepal.org.np; remove or edit it for a different domain.
Read docs/SOP.md (or docs/SOP.pdf) for the operating procedure, docs/MANUAL.md for operator instructions and docs/ADMIN_GUIDE.md for API/accounts setup.
TXT
( cd "$STAGE/pwa" && zip -qr "$OUT/aushadhi-pwa-v${VERSION}.zip" . )

# 2. Full source package
cp -r "$ROOT/." "$STAGE/full/"
rm -rf "$STAGE/full/.git" "$STAGE/full/node_modules" "$STAGE/full/server/node_modules" "$STAGE/full/release" "$STAGE/full/.env" "$STAGE/full/server/.env"
( cd "$STAGE/full" && zip -qr "$OUT/aushadhi-full-v${VERSION}.zip" . )

( cd "$OUT" && sha256sum "aushadhi-pwa-v${VERSION}.zip" "aushadhi-full-v${VERSION}.zip" > SHA256SUMS.txt )
echo "Release artifacts written to $OUT:"
ls -lh "$OUT"
