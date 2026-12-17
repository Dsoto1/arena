#!/usr/bin/env bash
# Exercise the real status and release commands in an empty home with no live clients.
set -euo pipefail
helper="$(cd "$(dirname "$0")/../deploy" && pwd)/flavius.sh"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
cp "$helper" flavius.sh
cat > aws <<'MOCK'
#!/usr/bin/env bash
set -eu
[[ "$CASE" != offline ]] || exit 1
if [[ "$CASE" == incomplete ]]; then echo "AWS invoked before package validation" >> "$HOME/unexpected"; exit 1; fi
case "$*" in
  'service-quotas get-service-quota '*) echo 1000 ;;
  *GoogleClientId*) echo mock ;;
  *SwitchLogs*) ;;
  's3api get-bucket-tagging '*) echo '[{"Key":"AppName","Value":"FlaviusRule"}]' ;;
  'cloudfront get-distribution '*) echo mock ;;
  'cloudfront tag-resource '*|'cloudfront list-tags-for-resource '*) ;;
  'cloudfront list-distributions '*) echo DIST ;;
  'cloudfront create-invalidation '*) echo INV ;;
  'cloudfront wait '*) ;;
  's3 cp '*'/play/version.json '*) if [[ "$CASE" == interrupted ]]; then exit 130; fi ;;
  's3 cp '*|'s3 sync '*) ;;
  *StackStatus*) echo UPDATE_COMPLETE ;;
  *PhysicalResourceId*) echo arena ;;
  *RankedCheck*) echo enforce ;;
  *UserPoolId*) echo POOL ;;
  *Configuration.LastModified*) echo 2026-12-17T11:15:00Z ;;
  'lambda get-function-concurrency '*'-verify '*) echo 3 ;;
  'lambda get-function-concurrency '*)
    case "$CASE" in closed) echo 0 ;; unknown) exit 1 ;; *) echo None ;; esac ;;
  'cognito-idp '*) echo test.apps.googleusercontent.com ;;
  'ce list-cost-allocation-tags '*) echo Active ;;
  'sts get-caller-identity '*) echo ACCOUNT ;;
  'budgets describe-budget '*) echo '10 2' ;;
  *) echo "Unexpected AWS command $1 $2" >> "$HOME/unexpected"; exit 1 ;;
esac
MOCK
cat > curl <<'MOCK'
#!/usr/bin/env bash
set -eu
[[ "$CASE" != offline ]] || exit 1
version=1.17a
if [[ "$CASE" == stale ]]; then version=1.17; fi
case "$*" in
  *'/play/version.json?'*) printf '{"v":"%s"}\n' "$version" ;;
  *'/play/?'*)
    if [[ "$CASE" == missing ]]; then exit 28; fi
    if [[ "$CASE" == mismatch ]]; then version=1.17; fi
    echo "<html>arena · v$version C.VER=9</html>" > "${!#}" ;;
  *'/play/index.html?'*) echo '200 2100000 br' ;;
  *'/play/online.json?'*) echo '{"ws":"wss://service.invalid","auth":"https://login.toshiroplay.com","client":"local"}' ;;
  *'/oauth2/authorize?'*) echo 302 ;;
  *'service.invalid?ver=9'*) echo 401 ;;
  *'/styles.css?'*) echo 'look of the digital arena' ;;
  *'/privacy') if [[ "$CASE" == warning ]]; then echo 404; else echo 200; fi ;;
  *) echo "Unexpected curl call" >> "$HOME/unexpected"; exit 1 ;;
esac
MOCK
cat > git <<'MOCK'
#!/usr/bin/env bash
[[ "$*" == *'rev-parse --abbrev-ref HEAD' ]] || exit 1
echo release/v1.17a
MOCK
chmod +x aws curl git

check(){
  local scenario=$1 command=$2 expected=$3 message=$4 rc=0
  env -i HOME="$PWD" TMPDIR="$PWD" PATH="$PWD:$PATH" GH_TOKEN=offline FLAVIUS_SRC_OK=1 CASE="$scenario" \
    bash flavius.sh "$command" "${@:5}" <<< y >log 2>&1 || rc=$?
  if [[ $rc != "$expected" ]] || ! grep -Fq "$message" log ||
     { [[ $rc != 0 ]] && grep -Eq 'All green|Release v.* done' log; } || [[ -s unexpected ]]; then
    echo "$command ($scenario) returned $rc, expected $expected with '$message'" >&2
    cat log >&2
    if [[ -s unexpected ]]; then cat unexpected >&2; fi
    exit 1
  fi
}

check clean status 0 'All green'
check offline status 1 'to fix now'
check warning status 0 'worth a look'
check closed status 1 'CLOSED'
check unknown status 1 'arena open?'
check missing status 1 'game version'
check mismatch status 1 'game version'

# Simulate a fetched release after a helper update. An unchanged server skips deployment.
src="$PWD/.flavius-src"
mkdir -p "$src"/{.git,assets,tools/node,server/src,server/verify}
touch "$src"/{tools/node/test.js,server/template.yaml,server/deploy.sh,server/src/test.js,server/src/test.json,server/verify/test.js}
echo '<html>arena · v1.17a</html>' > "$src/flavius-arena.html"
echo '{"v":"1.17a"}' > "$src/version.json"
echo "SERVER_HASH=$(sha256sum "$src/flavius-arena.html" | cut -c1-16)" > .flavius.conf
cat > "$src/tools/mkshare.py" <<'MOCK'
from pathlib import Path
Path("share").mkdir(exist_ok=True)
Path("share/flavius-rule-arena-v1.17a.html").write_text("offline")
MOCK
check interrupted release 130 'Game update'
check closed release 1 'CLOSED'
check stale release 1 'expected v1.17a but the site serves v1.17'
check clean release 0 'Release v1.17a done'

# The upload-zip fallback must propagate failed checks too.
mkdir play
cp "$src/flavius-arena.html" play/index.html
cp "$src/version.json" play/
zip -q flavius-site-update-v1.17a.zip play/*
check stale release 1 'expected v1.17a but the site serves v1.17'

# A named rollback cannot silently use a local bundle or publish a loose privacy page.
zip -q flavius-site-update-v1.17a.zip play/*
touch privacy.html flavius-server-test.zip flavius-site-vtest.zip
check clean release 1 'Release mismatch' 1.16a
check clean release 0 'Release v1.17a done' 1.17a
for file in privacy.html flavius-server-test.zip flavius-site-vtest.zip flavius-site-update-v1.17a.zip; do
  [[ -f "$file" ]] || { echo "Unexpected upload consumed $file"; exit 1; }
done
# A partial package must fail before any service calls, even with an old build in HOME.
mkdir -p server/verify package/server/{src,verify} package/tools/node
echo stale > server/verify/rules.js
echo stale > flavius-arena.html
echo 'GH_TOKEN=keep-this-fixture' >> .flavius.conf
echo 'ALERT_EMAIL=offline@example.invalid' >> .flavius.conf
for f in package/server/{template.yaml,src/store.js,src/onlcore.js,verify/index.js,verify/verify.js} package/tools/node/{dom,page,mkbundle}.js; do
  echo fixture > "$f"
done
cat > package/server/deploy.sh <<'MOCK'
set -eu
test "$1" = offline@example.invalid
test ! -f verify/rules.js
test "$(cat ../flavius-arena.html)" = fresh
echo "$PWD" > "$HOME/staged"
if [ "$CASE" = failed ]; then exit 42; fi
MOCK
(cd package && zip -qr ../partial.zip server tools)
check incomplete server 1 'missing flavius-arena.html' partial.zip
echo fresh > package/flavius-arena.html
(cd package && zip -qr ../complete.zip server tools flavius-arena.html)
check failed server 42 'Google secret' complete.zip
[[ -s staged && ! -d "$(cat staged)" ]]
check clean server 0 'All green' complete.zip
[[ ! -d "$(cat staged)" && $(cat flavius-arena.html) == stale && $(cat server/verify/rules.js) == stale ]]
grep -qx 'GH_TOKEN=keep-this-fixture' .flavius.conf
[[ $(stat -c %a .flavius.conf) == 600 ]]
if grep -q '^SERVER_HASH=[0-9a-f]' .flavius.conf; then echo "Stale server hash"; exit 1; fi
echo "PASS: status, warnings, failed probes, interrupted release, stale game, recovery, ZIP staging and pinned rollback"
