#!/usr/bin/env bash
# Rehearsal of `bash flavius.sh beta` with the REAL content of a commit against a pretend bucket (helper v27, fighter packs, 28 Dec 2026).
#   bash tools/ci/pack-rehearsal.sh <commit> [an earlier commit to roll back to]
# Real: the partial clone (this repository stands in for GitHub), every file, the pack checks, the page compression, the disk the helper needs.
# Pretend: aws keeps the "bucket" in a temporary folder; curl reads the "site" from it. Nothing leaves this machine.
# Proves: every pack is sent once with a year of browser cache; a second beta sends none; a damaged or interrupted pack is sent again and the
# page stays as it was meanwhile; nothing is written outside play-beta/; the way back to an earlier commit works.
set -euo pipefail
commit="${1:?usage: bash tools/ci/pack-rehearsal.sh <commit> [earlier commit]}"; back="${2:-}"
repo="$(cd "$(dirname "$0")/../.." && pwd)"; real_git=$(command -v git)
sha=$("$real_git" -C "$repo" rev-parse --verify -q "$commit^{commit}") || { echo "no such commit: $commit"; exit 2; }
lead=claude/flavius-game-improvements-yg8qx0
tmp=$(mktemp -d); sampler=""
trap '[ -z "$sampler" ] || kill "$sampler" 2>/dev/null || true; rm -rf -- "$tmp"' EXIT
home="$tmp/home"; mkdir -p "$home" "$tmp/bin" "$tmp/bucket/play"; echo '{}' > "$tmp/bucket/play/online.json"
"$real_git" init -q --bare "$tmp/remote.git"
"$real_git" -C "$repo" rev-parse --path-format=absolute --git-common-dir | sed 's|$|/objects|' > "$tmp/remote.git/objects/info/alternates"
"$real_git" -C "$tmp/remote.git" update-ref "refs/heads/$lead" "$sha"
"$real_git" -C "$tmp/remote.git" config uploadpack.allowFilter true
"$real_git" -C "$tmp/remote.git" config uploadpack.allowAnySHA1InWant true
[ ! -f "$("$real_git" -C "$repo" rev-parse --path-format=absolute --git-common-dir)/shallow" ] || cp "$("$real_git" -C "$repo" rev-parse --path-format=absolute --git-common-dir)/shallow" "$tmp/remote.git/shallow"
cat > "$tmp/bin/git" <<MOCK
#!/usr/bin/env bash
a=(); for x in "\$@"; do case "\$x" in https://github.com/*/*.git) x="file://$tmp/remote.git";; esac; a+=("\$x"); done
exec "$real_git" "\${a[@]}"
MOCK
cat > "$tmp/bin/aws" <<'MOCK'
#!/usr/bin/env python3
import fnmatch, json, os, shutil, sys
from pathlib import Path
root = Path(os.environ['BUCKET_DIR']); a = sys.argv[1:]; head = root.parent / 'headers.json'
def opt(k): return a[a.index(k)+1] if k in a else None
def at(u): return root / u.split('/', 3)[3]
def note(paths):
    h = json.loads(head.read_text()) if head.exists() else {}
    for p in paths: h[str(p.relative_to(root))] = opt('--cache-control') or ''
    head.write_text(json.dumps(h))
cmd = ' '.join(a[:2])
if cmd == 's3 sync':
    src, dst = Path(a[2]), at(a[3]); files = [f for f in src.rglob('*') if f.is_file()]
    def takes(f):  # as the real tool: the last filter that matches wins
        yes = True
        for k, v in zip(a, a[1:]):
            if k in ('--exclude', '--include') and fnmatch.fnmatch(str(f.relative_to(src)), v): yes = k == '--include'
        t = dst / f.relative_to(src)
        return yes and not (t.is_file() and t.stat().st_mtime >= f.stat().st_mtime and t.stat().st_size == f.stat().st_size)
    files = [f for f in files if takes(f)]
    fail = os.environ.get('FAIL_PACK'); broken = fail and f'/{fail}-' in a[3]
    if broken: files = files[:20]
    for f in files:
        t = dst / f.relative_to(src); t.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(f, t)
    note([dst / f.relative_to(src) for f in files])
    with open(root.parent / 'synced', 'a') as o: o.write(a[3] + '\n')
    sys.exit(1 if broken else 0)
elif cmd == 's3 cp':
    s, d = a[2], a[3]
    if d == '-':
        if not at(s).is_file(): sys.exit(1)
        sys.stdout.write(at(s).read_text())
    else:
        t = at(d); t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(sys.stdin.buffer.read() if s == '-' else (at(s) if s.startswith('s3://') else Path(s)).read_bytes()); note([t])
elif cmd == 's3api list-objects-v2':
    pre = opt('--prefix'); print(json.dumps([[str(f.relative_to(root)), f.stat().st_size] for f in root.rglob('*') if f.is_file() and str(f.relative_to(root)).startswith(pre)] or None))
elif cmd == 'cloudfront list-distributions': print('REHEARSAL')
elif cmd == 'cloudfront get-distribution': print('beta.invalid')
elif cmd == 'cloudfront create-invalidation': print('INV')
elif cmd == 'cloudfront wait': pass
else: sys.exit('unexpected aws ' + cmd)
MOCK
cat > "$tmp/bin/curl" <<'MOCK'
#!/usr/bin/env python3
import json, os, sys
from pathlib import Path
root = Path(os.environ['BUCKET_DIR']); a = sys.argv[1:]
url = next(x for x in a if x.startswith('https://')); path = url.split('?')[0].split('/', 3)[3]; f = root / path
out = a[a.index('-o')+1] if '-o' in a else None; w = a[a.index('-w')+1] if '-w' in a else ''
if not url.startswith('https://beta.invalid/'): sys.exit(22)
if '-sI' in a: print('HTTP/2 %d\r\ncache-control: %s\r' % (200 if f.is_file() else 403, json.loads((root.parent/'headers.json').read_text()).get(path, ''))); sys.exit()
ok = f.is_file()
if '-D' in a:
    kind = {'.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'}.get(f.suffix, 'text/html')
    print('HTTP/2 200\r\nContent-Type: %s\r' % kind + ('\nContent-Encoding: br\r' if f.suffix in ('.js', '.json') and not os.environ.get('PLAIN') else ''))
if out: Path(out).write_bytes(f.read_bytes() if ok else b'no')
sys.stdout.write(w.replace('%{http_code}', '200' if ok else '403').replace('%{url_effective}', url))
MOCK
chmod +x "$tmp/bin/"*; cp "$repo/tools/deploy/flavius.sh" "$home/flavius.sh"
( peak=0; while :; do n=$(du -sm "$home" 2>/dev/null | cut -f1); [ "${n:-0}" -le "$peak" ] || { peak=$n; echo "$peak" > "$tmp/peak"; }; sleep 0.2; done ) >/dev/null 2>&1 & sampler=$!
beta(){ : > "$tmp/synced"; ( cd "$home" && HOME="$home" TMPDIR="$tmp" PATH="$tmp/bin:$PATH" BUCKET_DIR="$tmp/bucket" GH_TOKEN=offline FLAVIUS_RETRY_WAIT=0 DRY=0 bash ./flavius.sh beta "$@" ) > "$tmp/out" 2>&1; }
fail(){ echo "✗ $*"; sed 's/\x1b\[[0-9;]*m//g' "$tmp/out" | tail -30; exit 1; }
page(){ sha256sum < "$tmp/bucket/play-beta/index.html"; }
n=$("$real_git" -C "$repo" show "$sha:tools/deploy/fighter-packs.json" | grep -c '"sha256"')
FAIL_PACK=thraex beta && fail "a failed upload was not noticed"
[ ! -e "$tmp/bucket/play-beta/index.html" ] || fail "the page went out before its fighters"
beta || fail "the first beta failed"
grep -q 'Beta ready' "$tmp/out" && grep -q 'Cache-Control: immutable' "$tmp/out" || fail "the first beta was not checked"
# The list grows independently of the fighter packs. Both messages can
# show the same count, so require the changed-art message specifically.
"$real_git" -C "$repo" show "$sha:tools/deploy/art-check.txt" > "$tmp/art-check.txt"
for file in props468-01.webp glykon468-01.webp arenosus468-01.webp fallen468-01.webp; do
  grep -Fxq "$file" "$tmp/art-check.txt" || fail "the release art list omits $file"
done
art_count=$(awk 'NF{n++}END{print n+0}' "$tmp/art-check.txt")
grep -Fq "new and changed art arrives as published ($art_count files checked)" "$tmp/out" &&
  grep -Fq 'scripts and data arrive compressed (br)' "$tmp/out" || fail "the changed art was not checked"
python3 - "$tmp/headers.json" <<'PY' || fail "a script or data file went out without no-cache, or a picture with it"
import json, sys
h = {k: v for k, v in json.load(open(sys.argv[1])).items() if k.startswith('play-beta/assets/') and '/fighters/' not in k}
sys.exit(any((v == 'no-cache') != k.endswith(('.js', '.json')) for k, v in h.items()) or not h)
PY
grep -Eq "fighter packs: [1-9][0-9]* sent, [0-9]+ already" "$tmp/out" || fail "no packs sent"
[ "$(find "$tmp/bucket/play-beta/assets/fighters" -name .pack | wc -l)" = "$n" ] || fail "not every pack is marked complete"
"$real_git" -C "$repo" ls-tree -r -l "$sha" assets | awk '{s+=$4;k++}END{print k,s}' > "$tmp/want"
find "$tmp/bucket/play-beta/assets" -type f ! -name .pack -printf '%s\n' | awk '{s+=$1;k++}END{print k,s}' | cmp - "$tmp/want" || fail "the bucket does not hold exactly the art of the commit"
[ "$(find "$tmp/bucket" -type f ! -path '*/play-beta/*')" = "$tmp/bucket/play/online.json" ] || fail "something was written outside play-beta/"
kill "$sampler" 2>/dev/null || true; sampler=""; peak=$(cat "$tmp/peak"); need=$(sed -n 's/^NEED_BETA_MB=\([0-9]*\).*/\1/p' "$home/flavius.sh")
[ "$peak" -le "$need" ] || fail "the helper asks for $need MB, it needed $peak MB"
now=$(page)
beta || fail "the second beta failed"
grep -q "fighter packs: 0 sent, $n already there" "$tmp/out" || fail "unchanged packs were sent again"
rm "$(find "$tmp/bucket/play-beta/assets/fighters" -name '*-idle.webp' | head -1)"
beta || fail "the beta after a lost file failed"
grep -q "fighter packs: 1 sent" "$tmp/out" || fail "a pack with a lost file was not sent again"
if [ -n "$back" ]; then back=$("$real_git" -C "$repo" rev-parse "$back^{commit}")
  beta "$back" || fail "the way back to $back failed"
  [ "$(page)" != "$now" ] && grep -q 'Beta ready' "$tmp/out" || fail "the way back did not change the page"
  beta || fail "forward again failed"; [ "$(page)" = "$now" ] && grep -q "fighter packs: 0 sent" "$tmp/out" || fail "forward again sent packs"
  echo "   and back to ${back:0:8} and forward again without sending a pack"; fi
echo "PASS: ${sha:0:8} beta with $n fighter packs, $(tr ' ' '/' < "$tmp/want") files/bytes of art, peak $peak MB of the $need MB the helper asks for"
