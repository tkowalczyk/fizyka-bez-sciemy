#!/bin/bash
# Renders the share card (assets/og.png) and app icons from tools/og.html and assets/icon.svg.
# Needs the local static server on $PORT (default 8765), Google Chrome and ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BASE="http://localhost:${PORT:-8765}"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
# headless Chrome won't go below ~500 px wide, so icons render at 1024 and get downscaled
shot() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$TMP/p" \
  --window-size="$2" --virtual-time-budget=8000 --screenshot="$3" "$1" >/dev/null 2>&1; }
shot "$BASE/tools/og.html" 1200,630 assets/og.png && echo assets/og.png
shot "$BASE/assets/icon.svg" 1024,1024 "$TMP/icon.png"
for s in 180 192 512; do magick "$TMP/icon.png" -resize "${s}x${s}" "assets/icon-$s.png" && echo "assets/icon-$s.png"; done
