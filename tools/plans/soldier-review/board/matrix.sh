#!/bin/sh
# The whole gesture matrix, one browser at a time, one config a process (about a minute each). Resumable: a finished config is skipped.
#   sh matrix.sh <out dir> [page]        WK_EXE=<…/pw_run.sh> for a WebKit outside Playwright's folder
# Another measurement can cut in with:  flock <out dir>/browser.lock <command>
out=$1; page=${2:-flavius-arena.html}; here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$out"
run() { # path screen detail count
  f="$out/$1-$2-$3-$4.json"; [ -s "$f" ] && return 0
  [ "$1" = webkit ] && export PW_BROWSER=webkit || unset PW_BROWSER
  flock "$out/browser.lock" env PATHX=$1 SCREEN=$2 DETAIL=$3 COUNTS=$4 RUNS=3 OUT="$f" timeout -k 5 280 node "$here/frames.js" "$page" > "$out/$1-$2-$3-$4.log" 2>&1 || echo "FAILED $1 $2 $3 $4 ($?)"
  sleep 2
}
for detail in enhanced classic; do for path in safari webkit own; do for screen in phone ipad retina big; do for n in 2n 4n 8n; do run $path $screen $detail $n; done; done; done; done
echo MATRIX_DONE
