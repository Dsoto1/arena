#!/bin/sh
# Run from the game root on the art branch. No upload or integration.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
studio=${1:?Pass the Aulus studio directory at 35522d4}
tmp=${2:?Pass an empty scratch directory}
test -f "$studio/build-human.js" && test -f flavius-arena.html || exit 1
mkdir -p "$tmp" "$here/public/type"
tmp=$(cd "$tmp" && pwd)
test ! -e "$tmp/proof" || exit 1
soldier="$here/../soldier"
if [ ! -e "$soldier/detail/index.json" ] || [ ! -e "$soldier/proof/ultra.json" ] || [ ! -e "$soldier/references/index.json" ]; then
  sh "$soldier/make-study.sh" "$studio" "$tmp/soldier"
elif [ ! -f "$tmp/soldier/inspect/index.json" ]; then
  mkdir -p "$tmp/soldier"
  g++ -std=c++17 -O3 -fopenmp "$soldier/raster.cpp" -lz -o "$tmp/soldier/raster"
  node "$soldier/bake.js" "$studio" "$tmp/soldier/raster" "$tmp/soldier/inspect" detail
fi
g++ -std=c++17 -O3 -fopenmp "$here/proof.cpp" -lz -o "$tmp/proof"
for id in tullia don; do
  node "$here/bake.cjs" "$studio" "$tmp" "$id" all
  node "$here/bake.cjs" "$studio" "$tmp" "$id" detail
done
node "$here/ensemble.cjs" "$studio" "$tmp"
node "$here/floor.cjs" "$tmp/plates"
for plate in close home; do
  convert "$tmp/plates/$plate.png" -quality 88 "$here/public/$plate.webp"
done
cp "$tmp/plates/meta.json" "$here/public/"
cp "$soldier/fonts/"*.woff2 "$soldier/fonts/"*LICENSE.txt "$here/public/type/"
python3 "$here/pack.py" "$tmp" "$soldier"
cp "$here/index.html" "$here/cast.css" "$here/cast.js" "$here/public/"
node "$here/check-rig.cjs" "$tmp"
