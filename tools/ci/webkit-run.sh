#!/usr/bin/env bash
# WebKit test loop (2026-12-24, R2), called by .github/workflows/webkit.yml; runnable offline for a test with fake scripts.
# Two lists: tools/ci/webkit.txt = MUST PASS, tools/ci/webkit-limits.txt = KNOWN RUNNER LIMITS (reported, never fail the job).
# Rules: a test without a file in $TESTS_DIR = ABSENT (never fails: main can be older than the list); a must-pass failure is run ONE more
# time alone (pass = FLAKY, reported; two failures = FAIL); limits tests run once. Exit 1 only when a must-pass test failed twice.
# Environment (all optional): INPUT_TESTS (names, all treated as must-pass), TESTS_DIR (tools/tests), PAGE (flavius-arena.html),
# WK_BOUND (400 s per run), WK_BUDGET (3600 s for the whole loop: a run that could not end inside it is not started), MUST_LIST (tools/ci/webkit.txt), LIMITS_LIST (tools/ci/webkit-limits.txt), WK_LOGDIR (/tmp),
# GITHUB_STEP_SUMMARY (a Markdown table is appended when set), NODE (node).
set +e   # bash -e killed the loop at the first failing test with no output (run 42224590088)
TESTS_DIR=${TESTS_DIR:-tools/tests}; PAGE=${PAGE:-flavius-arena.html}; WK_BOUND=${WK_BOUND:-400}
MUST_LIST=${MUST_LIST:-tools/ci/webkit.txt}; LIMITS_LIST=${LIMITS_LIST:-tools/ci/webkit-limits.txt}
WK_LOGDIR=${WK_LOGDIR:-/tmp}; NODE=${NODE:-node}; WK_BUDGET=${WK_BUDGET:-3600}; T0=$(date +%s)
# the whole loop has a budget: a hung runner must not hold the job for hours. No time left = a must-pass test FAILS (it was not proven), a limits test is NOT RUN.
room() { [ $(( $(date +%s) - T0 + WK_BOUND + 20 )) -le "$WK_BUDGET" ]; }
names() { sed -e 's/#.*//' "$1" 2>/dev/null | tr -s ' \t\r\n' '\n\n\n\n' | sed -e '/^$/d'; }   # strip # comments + blank lines, one name a line
if [ -n "$INPUT_TESTS" ]; then MUST=$(echo "$INPUT_TESTS" | tr -s ' \t\r\n' '\n\n\n\n' | sed -e '/^$/d'); LIMITS=""
else MUST=$(names "$MUST_LIST"); LIMITS=$(names "$LIMITS_LIST"); fi
echo "WebKit must-pass: $(echo $MUST)"; echo "WebKit limits: $(echo $LIMITS)"
ROWS=""; mp=0; mf=0; mx=0; ma=0; lp=0; lf=0; la=0; ln=0; rc=0
# one run of one test: sets E (exit), D (seconds), OK (1 = passed), LOG
run_once() {
  t=$1; tag=$2; LOG=$WK_LOGDIR/wk_$(basename "$t")$tag.log   # a name may be a path (tests="../ci/wkprobe")
  # setsid -w: the test (and the WebKit processes it starts) form their own process group/session and the exit code still comes back;
  # `timeout -k 20` sends KILL 20 s after TERM; the pkill lines then make sure no stuck WebKit helper outlives the test (this job runs tests one at a time)
  s=$(date +%s); setsid -w timeout -k 20 -s TERM "$WK_BOUND" "$NODE" "$TESTS_DIR/$t.js" "$PAGE" >"$LOG" 2>&1; E=$?
  if [ "$E" = 124 ] || [ "$E" = 137 ]; then echo "HUNG $t: killed at its $WK_BOUND s bound (exit $E)"; fi
  pkill -KILL -f "$TESTS_DIR/$t.js" 2>/dev/null; pkill -KILL -f 'WebKitWebProcess|WPEWebProcess|MiniBrowser' 2>/dev/null; D=$(( $(date +%s) - s ))
  if [ "$E" = 0 ] && ! grep -q 'ERRS \[[^]]' "$LOG"; then OK=1; else OK=0; fi
}
show_pass() { if grep -q "^REPORT" "$LOG"; then cat "$LOG"; else tail -3 "$LOG"; fi; }   # a report script (first line REPORT) is printed whole
for t in $MUST; do
  if [ ! -f "$TESTS_DIR/$t.js" ]; then ma=$((ma+1)); echo "== $t == ABSENT (no $TESTS_DIR/$t.js on this branch)"; ROWS="$ROWS| $t | must-pass | ABSENT | 0 |
"; continue; fi
  if ! room; then mf=$((mf+1)); rc=1; echo "== $t == FAIL (not run: the $WK_BUDGET s budget of this job is used up)"; ROWS="$ROWS| $t | must-pass | FAIL (no time left) | 0 |
"; continue; fi
  run_once "$t" ""
  if [ "$OK" = 1 ]; then mp=$((mp+1)); echo "== $t == PASS ${D}s"; show_pass; ROWS="$ROWS| $t | must-pass | PASS | $D |
"; continue; fi
  echo "== $t == FAIL (try 1) exit=$E ${D}s"; tail -40 "$LOG"; d1=$D
  if ! room; then mf=$((mf+1)); rc=1; echo "== $t == FAIL (no time left for the second try)"; ROWS="$ROWS| $t | must-pass | FAIL (one try, no time left) | $D |
"; continue; fi
  echo "-- $t: running it once more, alone"; run_once "$t" ".retry"; D=$((D+d1))
  if [ "$OK" = 1 ]; then mx=$((mx+1)); echo "== $t == FLAKY (failed, then passed alone) ${D}s"; show_pass; ROWS="$ROWS| $t | must-pass | FLAKY | $D |
"
  else mf=$((mf+1)); rc=1; echo "== $t == FAIL exit=$E ${D}s (twice)"; tail -40 "$LOG"; ROWS="$ROWS| $t | must-pass | FAIL | $D |
"; fi
done
for t in $LIMITS; do
  if [ ! -f "$TESTS_DIR/$t.js" ]; then la=$((la+1)); echo "== $t == ABSENT (limits list)"; ROWS="$ROWS| $t | limits | ABSENT | 0 |
"; continue; fi
  if ! room; then ln=$((ln+1)); echo "== $t == NOT RUN (limits list: the $WK_BUDGET s budget of this job is used up)"; ROWS="$ROWS| $t | limits | NOT RUN | 0 |
"; continue; fi
  run_once "$t" ""
  if [ "$OK" = 1 ]; then lp=$((lp+1)); echo "== $t == PASS (limits) ${D}s"; show_pass; ROWS="$ROWS| $t | limits | PASS | $D |
"
  else lf=$((lf+1)); echo "== $t == FAIL (limits, known runner limit, not failing the job) exit=$E ${D}s"; tail -40 "$LOG"; ROWS="$ROWS| $t | limits | FAIL | $D |
"; fi
done
SUM="WEBKIT SUMMARY must-pass: pass $mp · flaky $mx · fail $mf · absent $ma — limits: pass $lp · fail $lf · absent $la · not run $ln"
echo "$SUM"
if [ -n "$GITHUB_STEP_SUMMARY" ]; then { echo "### WebKit"; echo; echo "$SUM"; echo; echo "| test | list | result | seconds |"; echo "|---|---|---|---|"; printf '%s' "$ROWS"; } >>"$GITHUB_STEP_SUMMARY"; fi
exit $rc
