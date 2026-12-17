#!/usr/bin/env bash
# Exercise server/deploy.sh and the package it hands to CloudFormation, entirely offline.
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
tmp=$(mktemp -d "$root/.server-package.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
cd "$tmp"
mkdir -p bin server/src server/verify tools/node
cp "$root"/server/{deploy.sh,template.yaml} server/
cp "$root"/server/src/{store,onlcore}.js server/src/
cp "$root"/server/verify/{index,verify}.js server/verify/
cp "$root"/tools/node/{dom,page,mkbundle}.js tools/node/
cp "$root"/version.json .

# Private PATH and empty environment. Even a missing stub cannot reach the real CLI.
for cmd in cp grep tr node rm; do ln -s "$(command -v "$cmd")" "bin/$cmd"; done
cat > bin/aws <<'MOCK'
#!/bin/sh
set -eu
echo "$1 $2" >> "$HOME/calls"
case "$1 $2" in
  'lambda get-function-concurrency') echo None ;;
  'lambda get-account-settings') echo 103 ;;
  'sts get-caller-identity') echo test ;;
  'cloudformation describe-stacks')
    case "$*" in *Outputs*) echo outputs; exit 0 ;; esac
    case "$STATE" in
      denied) echo "AccessDenied" >&2; exit 1 ;;
      missing) echo "An error occurred (ValidationError) when calling the DescribeStacks operation: Stack with id flavius-arena does not exist" >&2; exit 1 ;;
      *) echo "$STATE" ;;
    esac ;;
  's3api head-bucket') ;;
  'cloudformation package')
    grep -q '^ *Code: \./verify *$' template.yaml
    cp -R verify "$HOME/package" ;;
  'cloudformation deploy') echo "$*" > "$HOME/args" ;;
  *) exit 1 ;;
esac
MOCK
chmod +x bin/aws
deploy(){
  (cd server && env -i HOME="$tmp" PATH="$tmp/bin" STATE="${2:-UPDATE_COMPLETE}" VERIFY_MODE="$1" /bin/sh deploy.sh fixture@example.invalid) > log 2>&1
}
blocked(){
  : > calls
  if deploy "$2" || [[ -s calls ]]; then
    cat log calls
    echo "Expected $1 to stop before AWS calls" >&2
    exit 1
  fi
  grep -qi 'Ranked' log || { cat log; exit 1; }
}

# A server-only upload must stop, even in rollback mode or with old generated files.
echo stale > server/verify/rules.js
blocked 'missing page' log
grep -qx stale server/verify/rules.js
cp "$root"/flavius-arena.html .
mv bin/node bin/hidden-node
blocked 'missing Node' off
mv bin/hidden-node bin/node
mv tools/node/mkbundle.js tools/node/saved.js
blocked 'missing bundler' enforce
mv tools/node/saved.js tools/node/mkbundle.js
# A complete ZIP can omit version.json. A stale rules file for another script
# with the exact same release label must still be rejected.
mv version.json saved.json
deploy log || { cat log; exit 1; }
grep -q 'RankedCheck=log' args
mv package prior-package
mv tools/node/mkbundle.js tools/node/saved.js
echo "module.exports = {...require('./saved.js'), bundle(){}};" > tools/node/mkbundle.js
mv flavius-arena.html saved.html
sed '/^<script>$/a // changed script' saved.html > flavius-arena.html
blocked 'stale rules' log
mv tools/node/saved.js tools/node/mkbundle.js
echo '{"v":"0.00"}' > version.json
blocked 'version mismatch' enforce
mv saved.json version.json
echo '<html>truncated' > flavius-arena.html
blocked 'broken page' enforce
sed '/^<script>$/a const = broken' saved.html > flavius-arena.html
blocked 'invalid game script' enforce
mv saved.html flavius-arena.html

for status in denied None DELETE_IN_PROGRESS ROLLBACK_COMPLETE UPDATE_ROLLBACK_FAILED; do
  : > calls
  if deploy enforce "$status" || grep -Eq '^s3|^cloudformation (package|deploy|delete-stack|continue-update-rollback)' calls; then
    echo "Deployment proceeded with stack status $status"
    cat log calls
    exit 1
  fi
  grep -q 'cloudformation describe-stacks' calls
done
deploy enforce missing || { cat log; exit 1; }
grep -q 'GoogleClientSecret=none' args
mv package first-deploy
deploy enforce || { cat log; exit 1; }
grep -q 'RankedCheck=enforce' args
for src in store onlcore; do cmp "server/src/$src.js" "package/$src.js"; done
node - "$root/tools/replay/golden/online-mock.json.gz" <<'NODE'
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const {bundle} = require('./tools/node/mkbundle.js');

// Label changes alone must preserve the match protocol's script hash.
for (const v of ['1.17', '1.17a']) {
  fs.writeFileSync('sample.html', 'arena · v'+v+'\n<script>\n1\n</script>');
  const meta = bundle('sample.html', 'sample');
  assert.equal(meta.v, v);
  assert.equal(meta.build, crypto.createHash('sha256').update('1\n').digest('hex').slice(0,12));
}

// Match the browser's main-script hash, independently of the bundler.
const html = fs.readFileSync('flavius-arena.html', 'utf8');
const code = html.slice(html.indexOf('\n<script>\n') + '\n<script>\n'.length, html.lastIndexOf('</script>'));
const build = crypto.createHash('sha256').update(code).digest('hex').slice(0,12);
const rules = require('./package/index.js').rules();
const meta = require('./package/rules.json');
assert.ok(rules && rules.page.code === code);
assert.equal(meta.bytes, fs.statSync('./package/rules.js').size);
assert.equal(meta.v, require('./version.json').v);
assert.equal(rules.v, meta.v);
assert.equal(rules.build, build);
assert.equal(meta.build, build);

// Same recording and CPU handoffs as server/test/verify.test.js, from the isolated Lambda package.
const match = JSON.parse(zlib.gunzipSync(fs.readFileSync(process.argv[2])));
const inputs = match.inputs;
let seq = inputs[inputs.length-1].seq;
for (const seat of [0,1]) inputs.push({k:'abandon', seat, rule:'cpu', from:'server', seq:++seq});
require('./package/verify.js').replayMatch(rules, {open:match.open, inputs, t0:Date.parse(match.at)}).then(r => {
  assert.ok(r.done, r.why);
  assert.equal(r.inDiff, null);
  assert.equal(r.table.length, 4);
  assert.ok(r.table.some(row => row.won));
  console.log('Ranked package v'+rules.v+' ('+build+') passed offline replay in '+r.turns+' turns, '+r.h);
}).catch(err => { console.error(err); process.exitCode = 1; });
NODE
