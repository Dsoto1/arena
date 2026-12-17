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

# The helper runs in an empty home. Fake all three external clients, including reads under DRY=1.
cat >git <<'MOCK'
#!/usr/bin/env bash
set -eu
while (( $# )); do
  case "$1" in
    --branch)
      echo "$2" >> "$HOME/clones"
      [[ ${STOP_AT_CLONE:-} != 1 ]] || exit 1
      mkdir -p "$HOME/.flavius-src/tools/deploy"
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
  *'https://beta.invalid/play-beta/index.html'*) echo 200 ;;
  *) exit 1 ;;
esac
MOCK
chmod +x git aws curl

bash flavius.sh beta > log
grep -q 'Beta ready' log
bash flavius.sh beta wip/preview > log
grep -q 'Beta ready' log
cmp "$helper" flavius.sh

# Stop each clone before checkout. A missing lead must fail without retrying another ref.
export STOP_AT_CLONE=1
if bash flavius.sh beta > log 2>&1; then exit 1; fi
if bash flavius.sh release > log 2>&1; then exit 1; fi
if bash flavius.sh release 1.16a > log 2>&1; then exit 1; fi
printf '%s\n' "$lead" wip/preview "$lead" release/v1.17 release/v1.16a | diff -u - clones

if NO_HELPER=1 bash flavius.sh update > log 2>&1; then exit 1; fi
bash flavius.sh update > log
cmp "$helper" flavius.sh
REMOTE_VER=9999 bash flavius.sh update > log
grep -qx 'FSH_VER=9999' flavius.sh
url="https://api.github.com/repos/dsoto1/arena/contents/tools/deploy/flavius.sh?ref=$lead"
printf '%s\n' "$url" "$url" | diff -u - urls
echo "PASS: default and explicit beta, missing branch, release and rollback, pinned update and downgrade guard"
