#!/usr/bin/env bash
# Offline smoke tests for the CloudShell helper. Run with bash tools/ci/deploy-branches.test.sh
set -euo pipefail
helper="$(cd "$(dirname "$0")/../deploy" && pwd)/flavius.sh"
lead=claude/flavius-game-improvements-yg8qx0
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
export HOME="$PWD" TMPDIR="$PWD" PATH="$PWD:$PATH" GH_TOKEN=offline DRY=1
unset FLAVIUS_SRC_OK FLAVIUS_BETA_OK
cp "$helper" flavius.sh
printf '<html>arena · v1.17 %s</html>\n' "$(printf 'arena%.0s' {1..100})" > page
echo '{"v":"1.17"}' > manifest
node -e 'const fs=require("fs");fs.writeFileSync("page.br",require("zlib").brotliCompressSync(fs.readFileSync("page")))'

# The helper runs in an empty home. Fake all three external clients, including reads under DRY=1.
cat >git <<'MOCK'
#!/usr/bin/env bash
set -eu
while (( $# )); do
  case "$1" in
    --branch)
      echo "$2" >> "$HOME/clones"
      [[ ${STOP_AT_CLONE:-} != 1 ]] || exit 1
      mkdir -p "$HOME/.flavius-src/"{tools/deploy,assets}
      [[ ${BETA_CASE:-} == missing_source ]] || cp "$HOME/page" "$HOME/.flavius-src/flavius-arena.html"
      cp "$HOME/manifest" "$HOME/.flavius-src/version.json"
      # A newer helper in a named WIP must never replace the installed script.
      [[ "$2" != wip/* ]] || printf 'FSH_VER=9999\nexit 90\n' > "$HOME/.flavius-src/tools/deploy/flavius.sh"
      exit 0 ;;
    sparse-checkout|log) exit 0 ;;
  esac
  shift
done
exit 1
MOCK
cat >aws <<'MOCK'
#!/usr/bin/env bash
case "$1 $2" in
  'cloudfront list-distributions') echo MOCK ;;
  'cloudfront get-distribution') echo beta.invalid ;;
  'cloudfront create-invalidation') echo MOCK ;;
  'cloudfront wait'|'s3 cp'|'s3 sync') echo "$1 $2" >> "$HOME/writes" ;;
  *) exit 1 ;;
esac
MOCK
cat >curl <<'MOCK'
#!/usr/bin/env bash
set -eu
case "$*" in
  *'/branches?per_page='*) echo '[{"name":"wip/new"},{"name":"release/v1.17"},{"name":"release/v1.16a"}]' ;;
  *'/contents/tools/deploy/flavius.sh?ref='*)
    [[ ${NO_HELPER:-} != 1 ]] || exit 22
    printf '%s\n' "$@" | grep '/contents/tools/deploy/flavius.sh?ref=' >> "$HOME/urls"
    printf 'FSH_VER=%s\n' "${REMOTE_VER:-1}" > "${!#}" ;;
  *'https://beta.invalid/play-beta/index.html?'*)
    echo index >> "$HOME/probes"
    case "${BETA_CASE:-}" in
      missing) echo 200; exit 0 ;;
      failed) cp "$HOME/page" "${!#}"; echo 200; exit 28 ;;
      wrong_code) cp "$HOME/page" "${!#}"; echo 403; exit 0 ;;
      stale) sed 's/arena/old build/2' "$HOME/page" > "${!#}" ;;
      brotli)
        [[ "$*" != *--compressed* ]] || exit 61
        cp "$HOME/page.br" "${!#}" ;;
      *) cp "$HOME/page" "${!#}" ;;
    esac
    echo 200 ;;
  *'https://beta.invalid/play-beta/version.json?'*)
    echo manifest >> "$HOME/probes"
    case "${BETA_CASE:-}" in
      stale_manifest) echo '{"v":"1.16"}' > "${!#}" ;;
      failed_manifest) exit 22 ;;
      *) cp "$HOME/manifest" "${!#}" ;;
    esac
    echo 200 ;;
  *) exit 1 ;;
esac
MOCK
chmod +x git aws curl

export FLAVIUS_RETRY_WAIT=0
bash flavius.sh beta > log
grep -q 'Beta checks skipped' log
if grep -q 'Beta ready' log || [[ -e probes || -e writes ]]; then exit 1; fi
DRY=0 BETA_CASE=brotli bash flavius.sh beta wip/preview > log
grep -q 'Beta ready' log
# helper v23 never lets curl decode: one raw fetch, decoded in node
printf '%s\n' index manifest | diff -u - probes
cmp "$helper" flavius.sh

# Stop each clone before checkout. A missing lead must fail without retrying another ref.
export STOP_AT_CLONE=1
if bash flavius.sh beta > log 2>&1; then exit 1; fi
if bash flavius.sh release > log 2>&1; then exit 1; fi
if bash flavius.sh release 1.16a > log 2>&1; then exit 1; fi
printf '%s\n' "$lead" wip/preview "$lead" release/v1.17 release/v1.16a | diff -u - clones

# Same version on the wrong page must fail. Even an exact body cannot rescue a failed request.
unset STOP_AT_CLONE
: > writes
for scenario in missing_source missing failed wrong_code stale stale_manifest failed_manifest; do
  if DRY=0 BETA_CASE="$scenario" bash flavius.sh beta > log 2>&1 || grep -q 'Beta ready' log; then
    echo "Beta accepted $scenario"; cat log; exit 1
  fi
  case "$scenario" in
    missing_source) [[ ! -s writes ]]; grep -q 'Beta needs both' log ;;
    stale) grep -q 'beta page does not match' log ;;
    stale_manifest) grep -q 'version.json does not match' log ;;
    failed_manifest) grep -q 'Could not fetch beta version.json' log ;;
    *) grep -q 'Could not fetch the beta page' log ;;
  esac
done
DRY=0 BETA_CASE=healthy bash flavius.sh beta > log
grep -q 'Beta ready' log

if NO_HELPER=1 bash flavius.sh update > log 2>&1; then exit 1; fi
bash flavius.sh update > log
cmp "$helper" flavius.sh
REMOTE_VER=9999 bash flavius.sh update > log
grep -qx 'FSH_VER=9999' flavius.sh
url="https://api.github.com/repos/dsoto1/arena/contents/tools/deploy/flavius.sh?ref=$lead"
printf '%s\n' "$url" "$url" | diff -u - urls
echo "PASS: beta branch selection, dry run, HTTP and content checks, Brotli, release and rollback, pinned update and downgrade guard"
