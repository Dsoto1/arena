#!/bin/bash
# Offline only. T, P, C point at the three source studios in rig/README.md.
# Run with a fresh output directory. A completed JSON sheet is a checkpoint.
set -euo pipefail
cd "$(dirname "$0")"
: "${T:?Set T to the Aulus studio}"
: "${P:?Set P to the cast2b plans directory}"
: "${C:?Set C to the cast-five studio}"
export LIMBS=$(cd ../limbs && pwd)
mkdir -p "${1:?Provide the destination for cast art}"
export OUT=$(cd "$1" && pwd)
work=$(mktemp -d "${TMPDIR:-/tmp}/roma-render.XXXXXXXX")
(cd "$work" && node "$LIMBS/make-render.cjs" && g++ -std=c++17 -O3 -march=native render.cpp -o raster)
export RASTER="$work/raster"
sh native/build.sh "$work"
for id in decimus tullia don varinius thraex cato trajan damnatio; do
  node session.cjs "$id"
done
node session.cjs thraex guardless '{"guard":false,"order":[4],"side":0}'
node rig/manager.cjs ../../cast/manager.json
bash legacy.sh
cp ../../cast/zora-walk-1.webp "$OUT/"
echo "The five recordings are in ../../cast. Intermediate renderer at $work."
