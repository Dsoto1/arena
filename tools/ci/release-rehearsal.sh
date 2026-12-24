#!/usr/bin/env bash
# Rehearsal of `bash flavius.sh release` with the REAL content of a commit (helper v25, 2026-12-24).
#   bash tools/ci/release-rehearsal.sh <commit or branch> [live version] [helper script]
# What is real: the sparse clone (this repository stands in for GitHub, same clone command and the same sparse set), the release checks,
# the plan, the standalone build and its zip, the staging folder — so the disk the helper needs is MEASURED, not estimated.
# What is faked: aws and curl (they only answer the helper's reads). DRY=1, so every upload is printed and none is made; the server
# step prints its deploy command and runs nothing. Nothing leaves this machine and nothing outside a temporary folder is written.
# Prints: the plan, every upload the release would make, and the peak size of the helper's home, checked against the helper's own
# free-space constants when it has them. The offline unit tests of the helper are tools/ci/deploy-branches.test.sh.
set -euo pipefail
commit="${1:?usage: bash tools/ci/release-rehearsal.sh <commit or branch> [live version] [helper script]}"
live="${2:-}"
repo="$(cd "$(dirname "$0")/../.." && pwd)"
helper="${3:-$repo/tools/deploy/flavius.sh}"
real_git=$(command -v git)
sha=$("$real_git" -C "$repo" rev-parse --verify -q "$commit^{commit}") || { echo "no such commit: $commit"; exit 2; }
ver=$("$real_git" -C "$repo" show "$sha:version.json" | sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p')
[[ "$ver" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]] || { echo "version.json of $commit holds no release number"; exit 2; }
tmp=$(mktemp -d)
sampler=""
trap '[ -z "$sampler" ] || kill "$sampler" 2>/dev/null || true; rm -rf -- "$tmp"' EXIT
home="$tmp/home"; mkdir -p "$home" "$tmp/bin"

# "GitHub": an empty repository that borrows this one's objects and holds the commit as release/v<its number>
"$real_git" init -q --bare "$tmp/remote.git"
"$real_git" -C "$repo" rev-parse --path-format=absolute --git-common-dir | sed 's|$|/objects|' > "$tmp/remote.git/objects/info/alternates"
"$real_git" -C "$tmp/remote.git" update-ref "refs/heads/release/v$ver" "$sha"
"$real_git" -C "$tmp/remote.git" config uploadpack.allowFilter true
"$real_git" -C "$tmp/remote.git" config uploadpack.allowAnySHA1InWant true

cat > "$tmp/bin/git" <<MOCK
#!/usr/bin/env bash
# the real git; only the address of GitHub is replaced
a=(); for x in "\$@"; do case "\$x" in https://github.com/*/*.git) x="file://$tmp/remote.git";; esac; a+=("\$x"); done
exec "$real_git" "\${a[@]}"
MOCK
cat > "$tmp/bin/curl" <<MOCK
#!/usr/bin/env bash
case "\$*" in
  *'/branches?per_page='*) echo '[{"name":"main"},{"name":"release/v1.16a"},{"name":"release/v1.17"},{"name":"release/v$ver"},{"name":"wip/other"}]' ;;
  *'/play/version.json?x='*) [ -z "$live" ] || echo '{"v":"$live"}' ;;
  *) exit 22 ;;
esac
MOCK
cat > "$tmp/bin/aws" <<'MOCK'
#!/usr/bin/env bash
echo "$*" >> "$HOME/aws-reads"
case "$1 $2" in
  'cloudfront list-distributions') echo REHEARSAL ;;
  'cloudformation describe-stacks') echo rehearsal-google-client ;;
  'service-quotas get-service-quota') echo 1000 ;;
  *) exit 1 ;;
esac
MOCK
chmod +x "$tmp/bin/"*
cp "$helper" "$home/flavius.sh"
fsh=$(sed -n 's/^FSH_VER=\([0-9]*\).*/\1/p' "$home/flavius.sh" | head -1)
# the server step is taken (as at a real release: the page is part of the server's hash); the alert address is asked once in real life
printf 'ALERT_EMAIL=rehearsal@example.invalid\n' > "$home/.flavius.conf"

# the size of the helper's home, sampled while it runs
( peak=0; while :; do n=$(du -sm "$home" 2>/dev/null | cut -f1); n=${n:-0}
    if [ "$n" -gt "$peak" ]; then peak=$n
      { echo "$peak"; for d in .flavius-src/.git .flavius-src/assets .flavius-src/share .flavius-src; do [ -e "$home/$d" ] && du -sm "$home/$d"; done; for d in "$home"/.flavius-????; do [ -d "$d" ] && du -sm "$d"; done; } > "$tmp/peak.tmp" 2>/dev/null
      mv "$tmp/peak.tmp" "$tmp/peak"; fi
    sleep 0.2; done ) >/dev/null 2>&1 &
sampler=$!

echo "== rehearsal: release v$ver (commit ${sha:0:8}) with helper version ${fsh:-?}${live:+ · the live game reads v$live}"
set +e
( cd "$home" && HOME="$home" TMPDIR="$tmp" PATH="$tmp/bin:$PATH" GH_TOKEN=offline-rehearsal-token DRY=1 bash ./flavius.sh release ) > "$tmp/out" 2>&1
rc=$?
set -e
sleep 0.5; kill "$sampler" 2>/dev/null || true; sampler=""
sed -e 's/\x1b\[[0-9;]*m//g' "$tmp/out" | cut -c1-240
echo "== exit code $rc"
echo "== uploads the release would make: $(grep -c '\[dry\]' "$tmp/out" || true)"
if [ -s "$tmp/peak" ]; then
  peak=$(head -1 "$tmp/peak")
  echo "== peak size of the helper's home: $peak MB — at that moment:"
  tail -n +2 "$tmp/peak" | sed -e "s|$home/||" -e 's/^/     /'   # .flavius-src includes its .git, assets and share lines
  need=$(sed -n 's/^NEED_RELEASE_MB=\([0-9]*\).*/\1/p' "$home/flavius.sh" | head -1)
  if [ -n "$need" ]; then
    if [ "$peak" -le "$need" ]; then echo "== the helper asks for $need MB free before a release: enough (peak $peak MB)"
    else echo "== FAIL: the helper asks for only $need MB free before a release, the peak was $peak MB"; rc=1; fi
  fi
fi
[ "$rc" = 0 ] && grep -q 'Dry run complete' "$tmp/out" && echo "REHEARSAL OK v$ver" || { echo "REHEARSAL FAILED v$ver"; exit 1; }
