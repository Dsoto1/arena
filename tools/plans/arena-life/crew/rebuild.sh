#!/bin/bash
# Requires Node + Playwright Chromium, g++, zlib, Python 3 + Pillow and local
# copies of the named historical commits. Updates the three crew sheets and rectangle table.
set -eu -o pipefail
d=$(cd "$(dirname "$0")" && pwd)
cd "$d/../../../.."
tmp=${1:-$(mktemp -d)}
mkdir -p "$tmp/atelier" "$tmp/studies"
git archive 35522d40f4bb61c9ef0827fd9330d970f79cf1c8 src/board/311-v100anim.js tools/plans/poser/aulus assets/three93.js assets/tok93.js | tar -x -C "$tmp/atelier"
git archive a417c1a559522d42654dd65857d8d5f44f013ac6 tools/plans/soldier/mesh.js tools/plans/soldier/portrait.js tools/plans/soldier/lorica.js tools/plans/soldier/raster.cpp tools/plans/cast2b/rig.js | tar -x -C "$tmp/studies"
git archive 800a24704506311ba07b15eac2e0ce6fcc1d35ed tools/plans/cast-five/atelier.js | tar -x -C "$tmp/studies"
g++ -std=c++17 -O3 -fopenmp -I "$tmp/studies/tools/plans/soldier" "$d/render.cpp" -lz -o "$tmp/render"
[ "${2:-}" != prepare ] || exit 0
for role in slave charun guard; do node "$d/bake.cjs" "$tmp" "$role"; done
python3 "$d/pack.py" "$tmp"
