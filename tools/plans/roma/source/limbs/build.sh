#!/usr/bin/env bash
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)
export T=$(cd "$1/tools/plans/poser/aulus" && pwd)
mkdir -p "$2"
cd "$2"
node "$scripts/make-render.cjs"
g++ -std=c++17 -march=native -O3 render.cpp -o raster
node "$scripts/direct.cjs" "${3:-}"
node "$scripts/check.cjs" "${3:-}"
