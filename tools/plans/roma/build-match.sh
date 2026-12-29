#!/usr/bin/env bash
# Recreate the on-demand worker and first bout from the trusted local game page.
set -euo pipefail
cd "$(dirname "$0")"
root=$(cd ../../.. && pwd)
tmp=$(mktemp -d)
trap 'rm -f "$tmp/featured.json" "$tmp/engine.bin"; rmdir "$tmp"' EXIT
node source/build-engine.cjs "$root/flavius-arena.html" source/engine.js "$tmp/engine.bin"
node source/engine.js "$root" 6 32 3 | node source/featured.cjs > "$tmp/featured.json"
node -e 'const game=require(process.argv[1]); if(game.hash!=="h2286806110"||game.events.length!==37)throw Error("Review engine and match hashes before changing the study")' "$tmp/featured.json"
mv "$tmp/featured.json" featured.json
mv "$tmp/engine.bin" engine.bin
