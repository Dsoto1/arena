#!/bin/bash
# One special closing pose for the earlier Aulus recording. Leave the kit study treated.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
limbs=${LIMBS:-"$here/../limbs"}
: "${OUT:?Set OUT to the cast output directory}"
: "${RASTER:?Set RASTER to the compiled Roma rasterizer}"
work=$(mktemp -d "${TMPDIR:-/tmp}/roma-wound.XXXXXXXX")
cp "$limbs"/{direct.cjs,plans.js,poses.js,dodge.js,bash.js,bake.js} "$work/"
cp "$here/rig/wounds.js" "$work/masks.js"
sed 's/applyLimbMask(api,mask)/applyLimbMask(api,mask,2)/' "$limbs/injury.js" > "$work/injury.js"
ln -s "$RASTER" "$work/raster"
(cd "$work" && node direct.cjs 0-3-collapse)
PACK_ONLY=0-3 node "$limbs/pack.cjs" "$work" "$work/pages"
cp "$work/pages/0-3.webp" "$OUT/aulus-fresh2-3.webp"
sed 's|limbs/0-3.webp|cast/aulus-fresh2-3.webp|' "$work/pages/0-3.json" > "$OUT/aulus-fresh2-3.json"
echo "Rendered Aulus. Intermediate frames in $work"
