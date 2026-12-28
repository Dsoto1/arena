#!/usr/bin/env bash
# Offline smoke tests for the CloudShell helper. Run with bash tools/ci/deploy-branches.test.sh
set -euo pipefail
helper="$(cd "$(dirname "$0")/../deploy" && pwd)/flavius.sh"
lead=claude/flavius-game-improvements-yg8qx0
repo="$(cd "$(dirname "$0")/../.." && pwd)"
realdf=$(command -v df)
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
      if [[ ${RELEASE_CASE:-} == full ]]; then   # v25: a small but complete fake release (what cmd_gitrelease reads)
        mkdir -p "$HOME/.flavius-src/"{server/src,server/verify,site,tools/node,assets}
        echo a > "$HOME/.flavius-src/assets/a.webp"; echo b > "$HOME/.flavius-src/assets/b.jpg"
        echo 'Resources: {}' > "$HOME/.flavius-src/server/template.yaml"; echo ':' > "$HOME/.flavius-src/server/deploy.sh"
        echo 'exports.x=1' > "$HOME/.flavius-src/server/src/a.js"; echo '{}' > "$HOME/.flavius-src/server/src/a.json"; echo 'exports.v=1' > "$HOME/.flavius-src/server/verify/v.js"; echo 'exports.y=1' > "$HOME/.flavius-src/tools/node/n.js"
        echo '<html>site</html>' > "$HOME/.flavius-src/site/index.html"
        printf '%s\n' 'import os,sys' "os.makedirs('share',exist_ok=True)" "open('share/flavius-rule-arena-v%s.html'%sys.argv[1],'w').write('<html>small</html>')" > "$HOME/.flavius-src/tools/mkshare.py"
      fi
      # A newer helper in a named WIP must never replace the installed script.
      [[ "$2" != wip/* ]] || printf 'FSH_VER=9999\nexit 90\n' > "$HOME/.flavius-src/tools/deploy/flavius.sh"
      exit 0 ;;
    sparse-checkout|log|ls-tree) exit 0 ;;
  esac
  shift
done
exit 1
MOCK
# v25: df. FAKE_FREE_MB = free MB before the fetch; FAKE_FREE_AFTER_MB (when set) = free MB once ~/.flavius-src exists
cat >df <<MOCK
#!/usr/bin/env bash
[[ -z \${FAKE_DF_FAIL:-} ]] || exit 1
if [[ -n \${FAKE_FREE_MB:-} ]]; then
  n=\$FAKE_FREE_MB; [[ -z \${FAKE_FREE_AFTER_MB:-} || ! -d \$HOME/.flavius-src ]] || n=\$FAKE_FREE_AFTER_MB
  printf 'Filesystem 1M-blocks Used Available Capacity Mounted on\nfake 1000 100 %s 10%% /\n' "\$n"
else exec $realdf "\$@"; fi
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
  *'/play/version.json?x='*) [[ -z ${LIVE_V:-} ]] || echo "{\"v\":\"$LIVE_V\"}" ;;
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
chmod +x git aws curl df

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

# ---- v25: free space, the art uploaded from the checkout, the older-version warning
nclones() { wc -l < clones; }; nwrites() { wc -l < writes; }
c0=$(nclones); w0=$(nwrites)
# release: 400 MB free stops before any clone (message names 400 and 450)
if FAKE_FREE_MB=400 bash flavius.sh release > log 2>&1; then echo "release ran with 400 MB"; exit 1; fi
grep -q 'Only 400 MB free' log; grep -q 'needs about 450 MB' log
[[ $(nclones) = "$c0" && $(nwrites) = "$w0" && ! -d .flavius-src ]]
# beta: 300 MB stops before the clone, 360 MB gets through its dry run
if FAKE_FREE_MB=300 bash flavius.sh beta > log 2>&1; then echo "beta ran with 300 MB"; exit 1; fi
grep -q 'Only 300 MB free' log; grep -q 'needs about 360 MB' log; [[ $(nclones) = "$c0" ]]
FAKE_FREE_MB=360 bash flavius.sh beta > log 2>&1; grep -q 'Beta checks skipped' log; [[ $(nclones) = $((c0+1)) ]]
# clean never dies on low space, it only reports
FAKE_FREE_MB=100 bash flavius.sh clean > log 2>&1; grep -q 'free space in your home: 100 MB' log
# the full DRY=1 release against a small fake release (RELEASE_CASE=full). The server step is skipped by pre-seeding ~/.flavius.conf with the
# hash of the fake server files (srv_hash; its cat pipeline needs every glob to match, as in the real tree), so no further aws calls need to be mocked.
export RELEASE_CASE=full LIVE_V=1.17
fresh() { rm -rf .flavius-src .flavius-????; mkdir -p .flavius-src/{server/src,server/verify,tools/node}; cp page .flavius-src/flavius-arena.html
  echo 'Resources: {}' > .flavius-src/server/template.yaml; echo ':' > .flavius-src/server/deploy.sh; echo 'exports.x=1' > .flavius-src/server/src/a.js; echo '{}' > .flavius-src/server/src/a.json; echo 'exports.v=1' > .flavius-src/server/verify/v.js; echo 'exports.y=1' > .flavius-src/tools/node/n.js
  printf 'SERVER_HASH=%s\n' "$(cd .flavius-src && cat server/template.yaml server/deploy.sh server/src/*.js server/src/*.json server/verify/*.js tools/node/*.js flavius-arena.html 2>/dev/null | sha256sum | cut -c1-16)" > .flavius.conf; rm -rf .flavius-src; }
fresh
bash flavius.sh release > log 2>&1 || { cat log; exit 1; }
grep -q 'Dry run complete' log
grep -Fq "[dry] aws s3 sync $tmp/.flavius-src/assets s3://" log
if grep -Eq '\.flavius-[A-Za-z0-9]{4}/play/assets' log; then echo "art was staged again"; cat log; exit 1; fi
if grep -q 'Server (from the release)' log; then echo "server step was not skipped"; exit 1; fi
if grep -q 'OLDER than the live game' log; then echo "warned although live is the same version"; exit 1; fi
# after the fetch: 150 MB left is below the 200 MB the rest of a release needs; nothing is deployed
fresh
if FAKE_FREE_MB=620 FAKE_FREE_AFTER_MB=150 bash flavius.sh release > log 2>&1; then echo "release ran with 150 MB left"; exit 1; fi
grep -q 'Only 150 MB free after fetching v1.17' log
if grep -q 'Release plan' log || [[ $(nwrites) != "$w0" ]]; then echo "went on with 150 MB left"; exit 1; fi
# a df that cannot be read never blocks a release
fresh; FAKE_DF_FAIL=1 bash flavius.sh release > log 2>&1 || { cat log; exit 1; }
grep -q 'Dry run complete' log
# older than live: warns (red line + the way back); the same or a lower live version does not
fresh; LIVE_V=1.18 bash flavius.sh release > log 2>&1
grep -q 'OLDER than the live game (v1.18)' log; grep -q 'HIGHER number' log; grep -q 'Dry run complete' log
fresh; LIVE_V=1.18a bash flavius.sh release > log 2>&1; grep -q 'OLDER than the live game (v1.18a)' log
for same_or_lower in 1.17 1.16a 1.9; do
  fresh; LIVE_V=$same_or_lower bash flavius.sh release > log 2>&1
  if grep -q 'OLDER than' log; then echo "warned with live v$same_or_lower"; exit 1; fi
done
# not DRY: a wrong typed answer stops with nothing written; the right one still meets the Go? prompt, and "n" stops there
w0=$(nwrites)
fresh; if echo nope | DRY=0 LIVE_V=1.18 bash flavius.sh release > log 2>&1; then echo "wrong answer accepted"; exit 1; fi
grep -q 'OLDER than the live game' log; grep -q 'Stopped — nothing changed' log; [[ $(nwrites) = "$w0" ]]   # read -p prompts are not echoed when stdin is a pipe
fresh; if printf '1.17\nn\n' | DRY=0 LIVE_V=1.18 bash flavius.sh release > log 2>&1; then echo "Go? n accepted"; exit 1; fi
grep -q 'Stopped — nothing changed' log; [[ $(nwrites) = "$w0" ]]
rm -rf .flavius-src .flavius-???? .flavius.conf; unset RELEASE_CASE LIVE_V
# the constants cover the art in the repository: the clone holds assets/ without the fighters twice, and one fighter pack at a time on top
node "$repo/tools/fighter-packs.js"   # folder names, fingerprints, the list, 436, the ceilings per pack and in total
all=$(du --apparent-size -sm "$repo/assets" | cut -f1); fighters=$(du --apparent-size -sm "$repo/assets/fighters" | cut -f1); art=$((all-fighters+1))
pack=$(du --apparent-size -sm "$repo"/assets/fighters/* | sort -n | tail -1 | cut -f1)
nr=$(sed -n 's/^NEED_RELEASE_MB=\([0-9]*\).*/\1/p' "$helper"); nb=$(sed -n 's/^NEED_BETA_MB=\([0-9]*\).*/\1/p' "$helper"); na=$(sed -n 's/^NEED_AFTER_FETCH_MB=\([0-9]*\).*/\1/p' "$helper")
(( nr >= 2*art+200 )) || { echo "assets/ without the fighters is ${art} MB: NEED_RELEASE_MB=$nr in tools/deploy/flavius.sh must be at least $((2*art+200)). Raise it (and FSH_VER)."; exit 1; }
(( nb >= 2*art+2*pack+30 )) || { echo "assets/ without the fighters is ${art} MB, the largest pack ${pack} MB: NEED_BETA_MB=$nb in tools/deploy/flavius.sh must be at least $((2*art+2*pack+30)). Raise it (and FSH_VER)."; exit 1; }
(( na >= 2*pack+20 )) || { echo "The largest fighter pack is ${pack} MB: NEED_AFTER_FETCH_MB=$na must be at least $((2*pack+20))."; exit 1; }
# only game files ship: no galleries, recordings, sources or notes
stray=$(find "$repo/assets" -type f | grep -Ev '\.(webp|jpg|png|js|json|woff2|mp3|svg|ico)$' || true)
[[ -z "$stray" ]] || { echo "Not shipping files in assets/: $stray"; exit 1; }

if NO_HELPER=1 bash flavius.sh update > log 2>&1; then exit 1; fi
bash flavius.sh update > log
cmp "$helper" flavius.sh
REMOTE_VER=9999 bash flavius.sh update > log
grep -qx 'FSH_VER=9999' flavius.sh
url="https://api.github.com/repos/dsoto1/arena/contents/tools/deploy/flavius.sh?ref=$lead"
printf '%s\n' "$url" "$url" | diff -u - urls
echo "PASS: beta branch selection, dry run, HTTP and content checks, Brotli, release and rollback, free-space minimums, art uploaded from the checkout, older-than-live warning, art-size constants, pinned update and downgrade guard"
