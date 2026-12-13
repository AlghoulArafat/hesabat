#!/bin/bash
# Assemble the web (PWA) build into ../dist from the app sources + the web layer.
#
#   cd web && ./build-web.sh
#
# Output: ../dist/ ready to publish (relative paths, no build step on the server).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$(cd "$HERE/.." && pwd)"
DIST="$BASE/dist"

rm -rf "$DIST"
mkdir -p "$DIST"
# the app itself, untouched
cp "$BASE/app/assets/app.css" "$BASE/app/assets/core.js" "$BASE/app/assets/views.js" \
   "$BASE/app/assets/actions.js" "$BASE/app/assets/reports.js" "$BASE/app/assets/xlsx.js" "$DIST/"
# the web layer
cp "$HERE/index.html" "$HERE/native-web.js" "$HERE/pdf-web.js" "$HERE/sw.js" "$HERE/manifest.webmanifest" \
   "$HERE/README.md" "$DIST/"
cp -r "$HERE/icons" "$DIST/icons"
[ -d "$HERE/_dev" ] && cp -r "$HERE/_dev" "$DIST/_dev"
echo "web build written to $DIST"
ls -1 "$DIST"
