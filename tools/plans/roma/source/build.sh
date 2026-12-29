#!/usr/bin/env bash
# Usage: bash build.sh /path/to/flavius/source /path/to/empty/build [check]
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)
export T=$(cd "$1/tools/plans/poser/aulus" && pwd)
mkdir -p "$2"
cd "$2"
if [[ ${3:-} == check ]]; then
   node "$scripts/direct.cjs" check
   exit
fi
node "$scripts/make-render.cjs"
g++ -std=c++17 -O3 render.cpp -o raster
node "$scripts/direct.cjs" all
node "$scripts/pack.cjs"
