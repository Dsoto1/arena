#!/bin/sh
# Run from the root of the isolated Soldier checkout with an empty scratch folder.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
studio=${1:?Path to the Aulus studio at 35522d4}
tmp=${2:?Empty scratch directory for intermediates}
mkdir -p "$tmp" "$here/fonts"
tmp=$(cd "$tmp" && pwd)
test -d "$studio" && test -f "$studio/build-human.js"
test -f tools/perf95/serve.js
test -f flavius-arena.html
test ! -e "$tmp/render" && test ! -e "$tmp/inspect" || exit 1
for weight in 400 500 700; do
  git show HEAD:tools/plans/mock98/fonts/AlegreyaSans-"$weight"-normal.woff2 >"$here/fonts/alegreya-sans-latin-$weight-normal.woff2"
done
git show HEAD:tools/plans/mock98/fonts/MarcellusSC-400-normal.woff2 >"$here/fonts/marcellus-sc-latin-400-normal.woff2"
cp assets/cls_soldier.webp "$here/card.webp"
sh "$here/extract.sh" assets "$here/thumbs"
node "$here/capture.cjs" "$tmp"
convert "$tmp/near.png" -quality 88 "$here/sand.webp"
convert "$tmp/home.png" -quality 88 "$here/home.webp"
node "$here/references.js"
g++ -std=c++17 -O3 -fopenmp "$here/raster.cpp" -lz -o "$tmp/raster"
node "$here/bake.js" "$studio" "$tmp/raster" "$tmp/render"
python3 "$here/pack.py" "$tmp/render" "$here/art" --scale 1 --compact
node "$here/handoff.cjs" "$tmp/render/sockets.json"
python3 "$here/print-proof.py"
node "$here/bake.js" "$studio" "$tmp/raster" "$tmp/inspect" detail
python3 "$here/pack.py" "$tmp/inspect" "$here/detail" --scale 1
