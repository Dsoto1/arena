#!/bin/bash
# flavius.sh — one helper for every Flavius Rule deployment, run in AWS CloudShell (us-east-1).
#
#   bash flavius.sh betaurl                                 prints the beta address again (no deploy)
#   bash flavius.sh release [1.02]                          EVERYTHING, straight from GitHub (no uploads): the newest release branch
#                                                           release/vX.YY on the repo (or the version named; one OLDER than the live game makes browsers that ran the newer one refuse to save — the script warns and asks) → server (only when it changed) → game →
#                                                           download → status. The GitHub token is asked once (hidden), kept in
#                                                           ~/.flavius.conf. A named release ignores all local uploads, including privacy.html.
#                                                           With no version, uploaded zips take priority:
#                                                           server zip → game zip → site zip → privacy.html (each only if present) → status
#   bash flavius.sh game   flavius-site-update-v0.80.zip   the game: play/assets (if any) → play/index.html → play/version.json
#   bash flavius.sh download flavius-download-v0.88.zip    the standalone download: play/flavius-rule-arena.zip
#   (release finds every zip above by its name, updates this script from the game zip, and files used zips in ~/flavius-done)
#   bash flavius.sh site   flavius-site-v0.78.zip          the whole website (never touches play/ or FlaviusSiteMedia/)
#   bash flavius.sh page   privacy.html                    one file at the site root (or: page file.css some/folder/file.css)
#   bash flavius.sh server flavius-server-8.zip            complete server zip with server/, tools/node/ and flavius-arena.html
#                                                           from the same build. Extracted into a new directory for each invocation.
#   bash flavius.sh online online.json                     play/online.json (the game's server settings)
#   bash flavius.sh signin                                 points the game's sign-in at the shared ToshiroPlay address (login.toshiroplay.com,
#                                                           play/online.json "auth") and checks that it answers for Flavius
#                                                           (`login` is retired: the sign-in address now belongs to ToshiroPlay)
#   bash flavius.sh beta [branch]                          the integration branch by default, or the branch you name → a PRIVATE test copy
#                                                           with its own saves. Only the integration branch can update this script during beta.
#   bash flavius.sh update                                 this script itself, from the integration branch on GitHub
#   bash flavius.sh status                                 live game, server, sign-in and site checks. Red checks fail status and release.
#   bash flavius.sh budget                                 v1.14: the budget counts ONLY Flavius: tags the site bucket + CloudFront AppName=FlaviusRule (the
#                                                           server's resources carry it from the stack) and turns the tag on for billing (also
#                                                           runs after every server deploy; billing sees a new tag within ~24 h — run it again then)
#   bash flavius.sh audit                                  v1.14a: READ-ONLY. Lists the flavius-arena-Table-* tables (which one the stack owns) and the FR-Site
#                                                           resources (rule onceWeek, SNS FR-Updates, CodeConnections, FR-Git-role); changes nothing
#   bash flavius.sh droptable                              v1.15: a guarded ONE-OFF clean-up of what audit found: the leftover table (only if not in
#                                                           the stack AND empty), SNS FR-Updates (only if silent 30 days), GitHub CodeConnections no pipeline
#                                                           uses, IAM FR-Git-role (only if unused 30 days), v1.15 also its leftover *-Git-FR-pipeline policy (only if attached to nothing) — each shown, removed only after you type y
#   bash flavius.sh reopen                                 v1.15: reopens the online arena after the budget switch closed it (the switch reopens it
#                                                           by itself on the 1st at 00:05 UTC; this is the same call by hand), then shows whether it is open
#   bash flavius.sh quota                                  the account's Lambda limit (the Ranked check needs room for 3 replays): asks AWS once, prints where it stands
#
# v1.16a: the game page (play/index.html, play-beta/index.html) is ~10.6 MB — over CloudFront's 10 000 000-byte automatic-compression limit, so it was
# served uncompressed. put_page compresses it HERE (Brotli q11 via node's zlib, ~25 s; gzip -9 fallback) and uploads it with Content-Encoding.
# Everything is uploaded with Cache-Control: no-cache and CloudFront is cleared for exactly the changed paths.
# Nothing is ever deleted from the bucket. DRY=1 bash flavius.sh … prints the commands instead of running them.
# Your alert e-mail is asked once and kept in ~/.flavius.conf (never in this file).
set -euo pipefail
# v28: scripts and data in assets/ go out with Cache-Control: no-cache (their names stay, so a browser must ask for a newer one); after a beta or a
#      release the files in tools/deploy/art-check.txt are asked for as a browser does: same bytes, type and compression.
# v27: fighter packs. Every fighter's art is a folder named after its content (tools/fighter-packs.js). They are fetched, checked and sent ONE at a
#      time, only those the bucket does not hold yet, with a year of browser cache; then asked for again through CloudFront. beta <commit> = roll back.
# v26: allow for the three printed fighters and their empty-hand pages.
# v25: free-space figures measured (release 520 MB, beta 350 MB, 200 MB left after the fetch); the art is uploaded from the checkout, no third copy;
#      a second space check right after the fetch; an older-than-live release prints a warning and asks for the version number typed.
# this script's own version: a release only swaps in its copy when that copy is NEWER (a rollback never brings back an old script)
FSH_VER=28
# Keep beta and update on the team's integration branch even when audit notes or a work in progress were pushed more recently.
INTEGRATION_BRANCH="claude/flavius-game-improvements-yg8qx0"
BUCKET="flaviusrule.com"
STACK="flavius-arena"
REGION="us-east-1"
# v25/v27: a partial clone holds the art twice (git objects + checkout). Since v27 the clone leaves the fighters out (assets/ without them = 89 MiB)
# and each fighter pack is fetched and removed on its own (largest 52 MiB), so the room needed no longer grows with the roster. After the fetch a
# release still writes about 166 MB (the download 64, its zip twice 78, the page 9, the server package about 15). Rule of thumb, in MiB:
# release = 2 x art + 200, beta = 2 x art + 2 x largest pack + 30. tools/ci/deploy-branches.test.sh fails when the art outgrows these numbers.
NEED_RELEASE_MB=450
NEED_BETA_MB=360
NEED_AFTER_FETCH_MB=200
# v1.14a (2026-10-28): no AWS identifiers live in this public file. They are looked up when a command needs them (never at start-up, so
# `bash flavius.sh` with no arguments and `betaurl`-style commands do not fail for unrelated reasons) and cached for the run.
_DIST=""; _POOL=""; _GID=""
# the CloudFront distribution whose alias is the site's domain
dist_id(){ if [ -z "$_DIST" ]; then _DIST=$(aws cloudfront list-distributions --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, '$BUCKET')].Id | [0]" --output text 2>/dev/null || true); fi
  case "$_DIST" in ""|None|null) _DIST=""; die "No CloudFront distribution with the alias $BUCKET was found (check the AWS region/account and permissions).";; esac; printf '%s' "$_DIST"; }
# the user pool of the stack (Since 2026-10-27 the pool, now "toshiro-players", is shared with ToshiroPlay). Reporting callers (status) get an
# empty answer instead of a stop.
pool_id(){ if [ -z "$_POOL" ]; then _POOL=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue | [0]" --output text 2>/dev/null || true)
    case "$_POOL" in None|null) _POOL="";; esac; fi; printf '%s' "$_POOL"; }
# the stack's CURRENT Google client parameter. Its Google sign-in, sign-in address and name are set in the AWS console by ToshiroPlay, NOT by
# this stack: a server deploy passes this value back unchanged, so it never changes the stack's Cognito resources (an update to them would
# undo ToshiroPlay's settings).
google_id(){ if [ -z "$_GID" ]; then _GID=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Parameters[?ParameterKey=='GoogleClientId'].ParameterValue | [0]" --output text 2>/dev/null || true)
    case "$_GID" in None|null) _GID="";; esac; fi; printf '%s' "$_GID"; }
# the hosted sign-in address the game uses (play/online.json "auth"), shared with ToshiroPlay since 2026-10-27
SIGNIN="https://login.toshiroplay.com"
SITE="https://flaviusrule.com"
CONF="$HOME/.flavius.conf"
export AWS_DEFAULT_REGION="$REGION"
# never page AWS output: CloudShell's pager waited at a ":" prompt after the server deploy, so the game/site steps never ran
export AWS_PAGER=""

say(){ printf '\n\033[1;33m== %s\033[0m\n' "$*"; }
ok(){ printf '\033[1;32m✓ %s\033[0m\n' "$*"; }
die(){ printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
run(){ if [ "${DRY:-}" = 1 ]; then printf '   [dry] %s\n' "$*"; else "$@"; fi; }
need_zip(){ [ -n "${1:-}" ] || die "Which zip? e.g.  bash flavius.sh $CMD the-file.zip"; [ -f "$1" ] || die "No file named $1 here. Upload it first (Actions → Upload file), then run this again from your home folder."; }
ctype(){ case "${1,,}" in
  *.html) echo "text/html; charset=utf-8";; *.css) echo "text/css";; *.js) echo "text/javascript";; *.json) echo "application/json";;
  *.png) echo "image/png";; *.jpg|*.jpeg) echo "image/jpeg";; *.webp) echo "image/webp";; *.svg) echo "image/svg+xml";; *.gif) echo "image/gif";;
  *.ico) echo "image/x-icon";; *.pdf) echo "application/pdf";; *.zip) echo "application/zip";; *.mp4) echo "video/mp4";; *.txt) echo "text/plain; charset=utf-8";;
  *) echo "application/octet-stream";; esac; }
put(){ # put <local file> <key in the bucket>
  run aws s3 cp "$1" "s3://$BUCKET/$2" --cache-control no-cache --content-type "$(ctype "$2")" --only-show-errors; ok "uploaded /$2"; }
mb(){ awk -v b="$1" 'BEGIN{printf "%.1f", b/1000000}'; }
put_page(){ # put_page <local html> <key in the bucket> — Brotli (or gzip) + Content-Encoding; CloudFront only auto-compresses objects under 10 MB
  local f="$1" key="$2" t enc="" n o
  if [ "${DRY:-}" = 1 ]; then printf '   [dry] compress %s (Brotli q11) → aws s3 cp … s3://%s/%s --content-encoding br\n' "$f" "$BUCKET" "$key"; return 0; fi
  t=$(mktemp "$HOME/.flavius-page-XXXX"); o=$(wc -c < "$f" | tr -d ' ')
  say "compressing the page (Brotli)…"
  if command -v node >/dev/null 2>&1 && node -e 'const z=require("zlib"),fs=require("fs");const b=fs.readFileSync(process.argv[1]);fs.writeFileSync(process.argv[2],z.brotliCompressSync(b,{params:{[z.constants.BROTLI_PARAM_QUALITY]:11,[z.constants.BROTLI_PARAM_LGWIN]:24,[z.constants.BROTLI_PARAM_SIZE_HINT]:b.length}}))' "$f" "$t.br" 2>/dev/null; then
    n=$(wc -c < "$t.br" | tr -d ' '); if [ "$n" -gt 0 ] && [ "$n" -lt "$o" ]; then enc=br; t="$t.br"; fi; fi
  if [ -z "$enc" ]; then rm -f "$t.br"; printf '   Brotli not possible here — trying gzip\n'
    if gzip -9 -c "$f" > "$t.gz" 2>/dev/null; then n=$(wc -c < "$t.gz" | tr -d ' '); if [ "$n" -gt 0 ] && [ "$n" -lt "$o" ]; then enc=gzip; t="$t.gz"; fi; fi; fi
  if [ -z "$enc" ]; then rm -f "$t" "$t.gz"; printf '\033[1;33m! could not compress the page — uploading it plain (CloudFront will not compress it over 10 MB)\033[0m\n'; put "$f" "$key"; return 0; fi
  aws s3 cp "$t" "s3://$BUCKET/$key" --cache-control no-cache --content-type "$(ctype "$key")" --content-encoding "$enc" --only-show-errors || { rm -f "$t"; die "uploading /$key failed"; }
  rm -f "$t" "${t%.*}"; ok "uploaded /$key — $(mb "$o") MB → $(mb "$n") MB ($enc)"; }
clear_cdn(){ # clear_cdn <path> [<path> …] — and wait until CloudFront is done
  say "Clearing CloudFront: $*"
  local dist; dist=$(dist_id)
  if [ "${DRY:-}" = 1 ]; then printf '   [dry] aws cloudfront create-invalidation --distribution-id %s --paths %s\n' "$dist" "$*"; return; fi
  local id; id=$(aws cloudfront create-invalidation --distribution-id "$dist" --paths "$@" --query Invalidation.Id --output text)
  printf '   waiting (usually under a minute)…\n'; aws cloudfront wait invalidation-completed --distribution-id "$dist" --id "$id" && ok "CloudFront cleared"; }
unpack(){ # unpack <zip> → prints the folder
  local d; d=$(mktemp -d "$HOME/.flavius-XXXX") || return 1
  unzip -oq "$1" -d "$d" || { rm -rf -- "$d"; die "Could not unpack $1."; }
  echo "$d"; }

cmd_game(){ need_zip "${1:-}"; local d; d=$(unpack "$1"); game_dir "$d/play"; rm -rf "$d"; }
# the standalone download built HERE from a game zip (v0.91: the download zip outgrew 30 MiB — the game zip carries tools/mkshare.py)
dl_from_game(){ local d v; d=$(unpack "$1"); [ -f "$d/tools/mkshare.py" ] || { rm -rf "$d"; die "That game zip has no tools/mkshare.py — upload the download zip instead."; }
  v=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['v'])" "$d/play/version.json") || die "no version.json in the game zip"
  say "The standalone download v$v (built here from the game zip)"
  mkdir -p "$d/b/tools"; cp "$d/play/index.html" "$d/b/flavius-arena.html"; cp -r "$d/play/assets" "$d/b/assets"; cp "$d/tools/mkshare.py" "$d/b/tools/"
  (cd "$d/b" && python3 tools/mkshare.py "$v" | tail -1 && cd share && zip -q -9 flavius-rule-arena.zip "flavius-rule-arena-v$v.html") || die "building the download failed"
  put "$d/b/share/flavius-rule-arena.zip" "play/flavius-rule-arena.zip"; clear_cdn "/play/flavius-rule-arena.zip"; rm -rf "$d"; }
art_sync(){ # art_sync <assets folder> <play|play-beta> — scripts and data first: they keep their names, so the browser must check for a newer one
  run aws s3 sync "$1" "s3://$BUCKET/$2/assets/" --exclude "*" --include "*.js" --include "*.json" --exclude "fighters/*" --cache-control no-cache --only-show-errors
  run aws s3 sync "$1" "s3://$BUCKET/$2/assets/" --only-show-errors; }
UPLOADED_VERSION=""
game_dir(){ local p="$1" art="${2:-$1/assets}"   # v25: art = the folder to upload (the release passes its checkout, no staging copy)
  [ -f "$p/index.html" ] && [ -f "$p/version.json" ] || die "That zip has no play/index.html + play/version.json — is it a game update?"
  local v; v=$(sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p' "$p/version.json")
  [[ "$v" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]] || die "Invalid game version in version.json"
  say "Game update v$v"
  if [ -d "$art" ]; then say "New art first (old files are kept)"; art_sync "$art" play; ok "play/assets synced"; fi
  put_page "$p/index.html" "play/index.html"
  [ -f "$p/flavius-rule-arena.zip" ] && put "$p/flavius-rule-arena.zip" "play/flavius-rule-arena.zip"
  [ -f "$p/arena_shot.webp" ] && put "$p/arena_shot.webp" "play/arena_shot.webp"   # the advert shot on play.html, retaken every release
  put "$p/version.json" "play/version.json"
  UPLOADED_VERSION="$v"
  [ -f "$p/online.json" ] && printf '   (play/online.json in the zip was NOT uploaded — use: bash flavius.sh online …)\n'
  local cl=("/play/" "/play/index.html" "/play/version.json" "/play/flavius-rule-arena.zip" "/play/arena_shot.webp")
  [ -d "$art" ] && cl+=("/play/assets/*")   # art that kept its name (arena.jpg, lang_*.js, card backs) must not be served from the old cache
  clear_cdn "${cl[@]}"
  [ "${DRY:-}" = 1 ] || { local live; live=$(curl -s "$SITE/play/version.json?x=$RANDOM" | sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p'); [ "$live" = "$v" ] && ok "live: v$live" || printf '   live version reads "%s" — give it a minute and run: bash flavius.sh status\n' "$live"; }; }

cmd_download(){ need_zip "${1:-}"; local d; d=$(unpack "$1"); local f="$d/play/flavius-rule-arena.zip"
  [ -f "$f" ] || die "That zip has no play/flavius-rule-arena.zip — is it the download zip?"
  say "The download (standalone game)"; put "$f" "play/flavius-rule-arena.zip"; clear_cdn "/play/flavius-rule-arena.zip"; rm -rf "$d"; }

cmd_site(){ need_zip "${1:-}"; local d; d=$(unpack "$1"); [ -f "$d/index.html" ] || die "That zip has no index.html at its top — is it the full site zip?"
  say "Website (adds and replaces only; play/ and FlaviusSiteMedia/ are left alone)"
  run aws s3 sync "$d/" "s3://$BUCKET/" --exclude "README*" --exclude "play/*" --exclude "FlaviusSiteMedia/*" --cache-control no-cache --only-show-errors
  ok "site synced"; clear_cdn "/*"; rm -rf "$d"; }

cmd_page(){ local f="${1:-}"; [ -n "$f" ] && [ -f "$f" ] || die "Which file? e.g.  bash flavius.sh page privacy.html"
  local key="${2:-$(basename "$f")}"; key="${key#/}"; say "One file → /$key"; put "$f" "$key"
  local paths=("/$key"); case "$key" in *.html) paths+=("/${key%.html}");; esac; clear_cdn "${paths[@]}"; }

cmd_online(){ local f="${1:-}"; [ -n "$f" ] && [ -f "$f" ] || die "Which file? e.g.  bash flavius.sh online online.json"
  python3 -c "import json,sys;j=json.load(open(sys.argv[1]));assert j.get('ws','').startswith('wss://'),'no ws'" "$f" 2>/dev/null || die "$f is not a valid online.json (needs a wss:// \"ws\")"
  say "Online settings → /play/online.json"; cat "$f"; echo; put "$f" "play/online.json"; clear_cdn "/play/online.json"; }

# An old $HOME/server, page or verifier bundle must never complete a partial ZIP.
# Keep the CloudShell home for credentials. Only the extracted source is temporary.
cmd_server()(
  need_zip "${1:-}"
  local stage file email
  stage=$(unpack "$1")
  trap 'rm -rf -- "$stage"' EXIT
  for file in server/deploy.sh server/template.yaml server/src/{store,onlcore}.js server/verify/{index,verify}.js \
              flavius-arena.html tools/node/{dom,page,mkbundle}.js; do
    [ -s "$stage/$file" ] || die "Server zip is missing $file. Package the server, game page and tools/node together."
  done
  command -v node >/dev/null || die "Node is required to build the Ranked verifier."
  [ -f "$CONF" ] && . "$CONF"
  email="${ALERT_EMAIL:-}"
  if [ -z "$email" ]; then
    read -r -p "Budget alert e-mail (asked once, kept in ~/.flavius.conf): " email
    email=$(printf '%s' "$email" | tr -d '\r\n\t ')
    conf_set ALERT_EMAIL "$email"
  fi
  # After a manual server deployment the last Git release hash no longer proves which server is live.
  if [ "${DRY:-}" != 1 ] && [ -n "${SERVER_HASH:-}" ]; then conf_set SERVER_HASH ""; fi
  say "Server: $1"
  server_dir "$stage/server" "$email"
  [ "${DRY:-}" = 1 ] || [ "$CMD" = release ] || cmd_status
)
server_dir(){ local sd="$1" email="$2"
  # the Google secret stays in the server once set: only asked when you want to change it (NEW_SECRET=1 bash flavius.sh …)
  local sec=""; if [ "${NEW_SECRET:-}" = 1 ]; then printf 'Paste the NEW Google client SECRET (nothing shows), then Enter: '; read -r -s sec; echo; sec=$(printf '%s' "$sec" | tr -d '\r\n\t ')
    [ ${#sec} -ge 20 ] || die "That secret is ${#sec} characters — expected about 35. Run again."; ok "new secret read (${#sec} characters)"
  else ok "Google secret: keeping the one the server already has (NEW_SECRET=1 to change it)"; fi
  lambda_quota || true
  # v1.14 fix (2026-10-28): the stack's own sign-in address (login.flaviusrule.com) is GONE — deleted in the console when ToshiroPlay took the
  # shared pool (2026-10-27). ~/.flavius.conf still held LOGIN_DOMAIN/LOGIN_STAGE=live from the retired `login`, so the v1.14 deploy kept the
  # stack's CustomAuthPoolDomain/AuthAlias and failed reading the deleted domain. Always none now (the stack drops the cert + DNS record; the
  # Retained Cognito domain is only forgotten), and the old keys leave the conf.
  if [ -f "$CONF" ] && grep -q '^LOGIN_\(DOMAIN\|STAGE\)=' "$CONF"; then grep -v '^LOGIN_\(DOMAIN\|STAGE\)=' "$CONF" > "$CONF.tmp" || true; mv "$CONF.tmp" "$CONF"; ok "forgot the retired sign-in address settings (login.flaviusrule.com)"; fi
  # v1.14a: keep the stack's existing Google client (looked up, never typed here); never deploy without it
  local gid; gid=$(google_id)
  [ -n "$gid" ] || die "Could not read the stack $STACK's GoogleClientId parameter (is the stack there? first deploys are not done by this script). Not deploying: it would change the shared sign-in."
  # v1.14a: hand the switch's log group (made by Lambda, never expires) over to the stack, which now keeps it 7 days (template SwitchLogs)
  if [ "${DRY:-}" != 1 ] && ! aws cloudformation describe-stack-resource --stack-name "$STACK" --logical-resource-id SwitchLogs >/dev/null 2>&1; then
    local lg; lg=$(aws logs describe-log-groups --log-group-name-prefix /aws/lambda/flavius-arena-switch --query "logGroups[?logGroupName=='/aws/lambda/flavius-arena-switch'].logGroupName" --output text 2>/dev/null || true)
    if [ "$lg" = "/aws/lambda/flavius-arena-switch" ]; then
      run aws logs delete-log-group --log-group-name /aws/lambda/flavius-arena-switch || die "Could not delete the old switch log group /aws/lambda/flavius-arena-switch — the deploy would fail with 'already exists'. Nothing deployed."
      ok "old switch log group removed (never expired) — the stack now keeps it 7 days"
    fi
  fi
  [ "${DRY:-}" = 1 ] || cd "$sd"; AUTH_DOMAIN=none AUTH_STAGE=cert GOOGLE_ID="$gid" GOOGLE_SECRET="$sec" run sh deploy.sh "$email"
  unset sec; ok "server deployed"; cost_tags || true; }

# v1.14 (his 7a, 2026-10-28): the budget (template Budget, CostFilters user:AppName$FlaviusRule since v1.14b) counts ONLY Flavius. The stack tags its own resources
# (Lambdas, table, logs, API, topic); this tags the site's bucket + CloudFront (not in the stack) and turns the key on as a cost allocation tag.
# The shared Cognito pool is never tagged (ToshiroPlay owns its settings). Billing only lists a tag key some hours after a resource first
# carries it, and counts it from then on; until it is on, the budget sees $0 and the switch cannot close the arena.
TAGK="AppName"; TAGV="FlaviusRule"
# v1.14b (his 1a, 2026-10-29): the Control Center's AppName=FlaviusRule REPLACES app=flavius; the old key is taken off the bucket + CloudFront
OLDK="app"
cost_tags(){ local cur arn st
  cur=$(aws s3api get-bucket-tagging --bucket "$BUCKET" --query TagSet --output json 2>/dev/null || echo '[]')
  if printf '%s' "$cur" | python3 -c "import json,sys;t=json.load(sys.stdin);sys.exit(0 if any(x['Key']=='$TAGK' and x['Value']=='$TAGV' for x in t) and not any(x['Key']=='$OLDK' for x in t) else 1)"; then ok "site bucket tagged $TAGK=$TAGV"
  else local ts; ts=$(printf '%s' "$cur" | python3 -c "import json,sys;t=[x for x in json.load(sys.stdin) if x['Key'] not in ('$TAGK','$OLDK')];t.append({'Key':'$TAGK','Value':'$TAGV'});print(json.dumps({'TagSet':t}))")
    if run aws s3api put-bucket-tagging --bucket "$BUCKET" --tagging "$ts"; then ok "site bucket tagged $TAGK=$TAGV (its other tags kept)"; else printf '\033[1;33m! the site bucket could not be tagged (permissions?) — its cost stays outside the budget\033[0m\n'; fi; fi
  arn=$(aws cloudfront get-distribution --id "$(dist_id)" --query Distribution.ARN --output text 2>/dev/null || true)
  if [ -n "$arn" ] && [ "$arn" != None ] && run aws cloudfront tag-resource --resource "$arn" --tags "Items=[{Key=$TAGK,Value=$TAGV}]" 2>/dev/null; then ok "CloudFront tagged $TAGK=$TAGV"
  else printf '\033[1;33m! CloudFront could not be tagged — its cost stays outside the budget\033[0m\n'; fi
  if [ -n "$arn" ] && [ "$arn" != None ] && aws cloudfront list-tags-for-resource --resource "$arn" --query "Tags.Items[?Key=='$OLDK'].Key" --output text 2>/dev/null | grep -q .; then
    run aws cloudfront untag-resource --resource "$arn" --tag-keys "Items=$OLDK" && ok "CloudFront: old tag $OLDK removed"; fi
  st=$(aws ce list-cost-allocation-tags --tag-keys "$TAGK" --query 'CostAllocationTags[0].Status' --output text 2>/dev/null || echo None)
  case "$st" in
    Active) ok "billing counts the tag $TAGK — the budget sees only Flavius";;
    Inactive) if run aws ce update-cost-allocation-tags-status --cost-allocation-tags-status "TagKey=$TAGK,Status=Active" --query 'Errors' --output text 2>/dev/null | grep -q .; then
        printf '\033[1;33m! billing refused to turn the tag on — send Claude this line\033[0m\n'
      else ok "turned the tag $TAGK on for billing — the budget sees only Flavius from now on"; fi;;
    *) printf '\033[1;33m! billing has not seen the tag %s yet (it takes up to 24 h after tagging). Until then the budget counts $0 for Flavius.\n  Tomorrow, run:  bash flavius.sh budget\033[0m\n' "$TAGK";;
  esac; return 0; }

# v1.12 (R5a): the account's Lambda concurrency limit (Service Quotas L-B99A9384). A new AWS account has 10 at once — too few for the Ranked
# check's own 3 (AWS keeps 100 unreserved). Asks AWS ONCE for 1000 (the usual default) and prints where the request stands; an open request is
# never sent again, a denied one is reported (not re-sent). Run before every server deploy and by `bash flavius.sh quota`.
LQ_CODE="L-B99A9384"; LQ_WANT=1000
lambda_quota(){ local cur st dv
  cur=$(aws service-quotas get-service-quota --service-code lambda --quota-code "$LQ_CODE" --query 'Quota.Value' --output text 2>/dev/null | cut -d. -f1 || true)
  case "$cur" in ''|None|*[!0-9]*) cur=$(aws lambda get-account-settings --query AccountLimit.ConcurrentExecutions --output text 2>/dev/null || true);; esac
  case "$cur" in ''|None|*[!0-9]*) printf '\033[1;33m! Lambda limit: could not read it (the Ranked check works anyway, without its own 3)\033[0m\n'; return 0;; esac
  if [ "$cur" -ge 103 ]; then ok "Lambda limit: $cur at once (room for the Ranked check's 3)"; return 0; fi
  read -r st dv < <(aws service-quotas list-requested-service-quota-change-history-by-quota --service-code lambda --quota-code "$LQ_CODE" \
    --query 'reverse(sort_by(RequestedQuotas,&Created))[0].[Status,DesiredValue]' --output text 2>/dev/null || echo "None None")
  case "${st:-None}" in
    PENDING|CASE_OPENED) ok "Lambda limit: $cur now — AWS is reviewing the raise to ${dv%%.*} ($st; usually hours, AWS e-mails you). Nothing to do.";;
    DENIED|NOT_APPROVED) printf '\033[1;33m! Lambda limit: %s — AWS turned the raise down (%s). The Ranked check still works, sharing the pool. Send Claude this line.\033[0m\n' "$cur" "$st";;
    APPROVED|CASE_CLOSED) printf '\033[1;33m! Lambda limit: %s — AWS closed the request (%s) but the limit has not moved yet. Run bash flavius.sh quota again later.\033[0m\n' "$cur" "$st";;
    *) if [ "${DRY:-}" = 1 ]; then printf '   [dry] aws service-quotas request-service-quota-increase --service-code lambda --quota-code %s --desired-value %s\n' "$LQ_CODE" "$LQ_WANT"; return 0; fi
       if aws service-quotas request-service-quota-increase --service-code lambda --quota-code "$LQ_CODE" --desired-value "$LQ_WANT" --query 'RequestedQuota.Status' --output text >/dev/null 2>&1; then
         ok "Lambda limit: $cur now — asked AWS for $LQ_WANT (for the Ranked check's 3 replays at once; AWS e-mails you when it is done, no click needed)"
       else printf '\033[1;33m! Lambda limit: %s — the raise could not be asked for (permissions?). The Ranked check works anyway, sharing the pool.\033[0m\n' "$cur"; fi;;
  esac; return 0; }
# the own sign-in address: run once → certificate; run again 15+ minutes later → the address goes live and the game switches to it
conf_set(){ (umask 077; touch "$CONF" "$CONF.tmp"); chmod 600 "$CONF.tmp"; grep -v "^$1=" "$CONF" > "$CONF.tmp" || true; printf '%s=%q\n' "$1" "$2" >> "$CONF.tmp"; mv "$CONF.tmp" "$CONF"; }
# the sign-in address (2026-10-27): ToshiroPlay moved the shared pool's own address from login.flaviusrule.com to login.toshiroplay.com.
# Flavius's app client is unchanged; only play/online.json's "auth" moves. `login` (which built login.flaviusrule.com) is retired.
signin_probe(){ # signin_probe <auth> <client> → the hosted page's answer for Flavius's client + callback (302 = it accepts them)
  curl -s -m 15 -o /dev/null -w '%{http_code}' "$1/oauth2/authorize?identity_provider=Google&response_type=code&client_id=$2&scope=openid+email+profile&redirect_uri=$(printf '%s' "$SITE/play/" | sed 's#:#%3A#; s#/#%2F#g')" || true; }
cmd_signin(){ local oj client code
  oj=$(curl -s -m 10 "$SITE/play/online.json?x=$RANDOM"); [ -n "$oj" ] || die "Could not read play/online.json"
  client=$(printf '%s' "$oj" | python3 -c "import json,sys;print(json.load(sys.stdin).get('client',''))") || die "play/online.json is not valid JSON"
  [ -n "$client" ] || die "play/online.json has no \"client\" — send this to Claude."
  say "Checking $SIGNIN for the Flavius app client"
  code=$(signin_probe "$SIGNIN" "$client")
  case "$code" in 302) ok "$SIGNIN accepts Flavius's client and $SITE/play/";; *) die "$SIGNIN answers $code (expected 302) — nothing changed. Send this line to Claude.";; esac
  printf '%s' "$oj" | python3 -c "import json,sys;j=json.load(sys.stdin);j['auth']=sys.argv[1];json.dump(j,open('online-signin.json','w'),separators=(',',':'))" "$SIGNIN" || die "play/online.json is not valid JSON"
  cmd_online online-signin.json; rm -f online-signin.json
  ok "Done. Sign in once on $SITE/play/ (Online → Sign in with Google): it should come back to /play/ signed in."; }
cmd_login(){ say "login is retired: the sign-in address now belongs to ToshiroPlay (login.toshiroplay.com)"; cmd_signin; }

G(){ printf '  \033[1;32m●\033[0m %-16s %s\n' "$1" "$2"; }   # fine
Y(){ printf '  \033[1;33m●\033[0m %-16s %s\n' "$1" "$2"; YN=$((YN+1)); }   # worth a look
R(){ printf '  \033[1;31m●\033[0m %-16s %s\n' "$1" "$2"; RN=$((RN+1)); }   # needs attention now
K(){ printf '  \033[2m○ %-16s %s\033[0m\n' "$1" "$2"; }   # v1.15: skipped (not a fault, not counted)
page_text()( # page_text <url> [required HTTP status] — emit the decompressed bytes only after a complete transfer
  # v23: never let curl decode. CloudShell's curl has no Brotli and its exit code for the precompressed page differs
  # by build (61 or 23), which made a good beta upload end in "Could not fetch the beta page". Fetch the raw bytes,
  # decode in node (Brotli, gzip or plain), try 3 times, and say why on stderr.
  local t code rc i
  t=$(mktemp "$HOME/.flavius-pt-XXXX") || { echo "   page_text: no temp file in $HOME (disk full? bash flavius.sh clean)" >&2; return 1; }
  trap 'rm -f -- "$t"' EXIT
  for i in 1 2 3; do
    rc=0; code=$(curl -s -m 90 -L --max-redirs 3 -H 'Accept-Encoding: br, gzip' -w '%{http_code}' "$1" -o "$t") || rc=$?
    if [ "$rc" = 0 ] && [ -s "$t" ] && [ "$code" = "${2:-$code}" ] && [ "${code:0:1}" != 4 ] && [ "${code:0:1}" != 5 ]; then
      node -e 'const z=require("zlib"),b=require("fs").readFileSync(process.argv[1]);let r=b;try{r=z.brotliDecompressSync(b)}catch(e){try{r=z.gunzipSync(b)}catch(f){}}process.stdout.write(r)' "$t" && return 0
      echo "   page_text: could not decode the answer (try $i)" >&2
    else echo "   page_text: curl exit $rc, HTTP ${code:-none} (try $i) ${1%%\?*}" >&2; fi
    [ "$i" = 3 ] || sleep "${FLAVIUS_RETRY_WAIT:-5}"
  done
  return 1
)
# Run every probe even if one fails. Keep the relaxed shell options inside this
# subshell so the caller still stops on failed uploads and on a red summary.
cmd_status()(
  set +e +o pipefail
  say "What is live   (green = fine · yellow = worth a look · red = fix now)"
  local YN=0 RN=0 closed=0
  # the game page and its version
  local vj v page pver; vj=$(curl -fs -m 10 "$SITE/play/version.json?x=$RANDOM") || vj=""
  v=$(printf '%s' "$vj" | sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p')
  page=$(page_text "$SITE/play/?x=$RANDOM"); pver=$(printf '%s' "$page" | grep -oE 'arena · v[0-9.]+[a-z]?' | head -1 | sed 's/.*v//')
  if ! [[ "$v" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]]; then R "game version" "play/version.json is missing or unreadable"
  elif [ -z "$pver" ]; then R "game version" "could not read the version on the game page"
  elif [ "$pver" != "$v" ]; then R "game version" "version.json says v$v but the page is v$pver (upload both, version.json last)"
  elif [ -n "$UPLOADED_VERSION" ] && [ "$v" != "$UPLOADED_VERSION" ]; then R "game version" "expected v$UPLOADED_VERSION but the site serves v$v"
  else G "game version" "v$v"; fi
  # v1.16a: is the page really compressed on the wire? (CloudFront's own compression stops at 10 MB; flavius.sh uploads it Brotli since FSH_VER 20)
  local pw pwc pws pwe; pw=$(curl -sS -m 90 -L -H 'Accept-Encoding: br, gzip' -o /dev/null -w '%{http_code} %{size_download} %header{content-encoding}' "$SITE/play/index.html?x=$RANDOM" 2>/dev/null || true)
  read -r pwc pws pwe <<< "$pw"; pws=${pws:-0}
  case "$pws" in *[!0-9]*) pws=0;; esac
  if [ "$pwc" != 200 ] || [ "$pws" -eq 0 ]; then R "page on the wire" "game page unavailable (HTTP $pwc, $pws bytes)"
  elif { [ "$pwe" = br ] || [ "$pwe" = gzip ]; } && [ "$pws" -lt 5000000 ]; then G "page on the wire" "$(mb "$pws") MB ($pwe)"
  else Y "page on the wire" "${pwc:-?}: $(mb "$pws") MB, encoding '${pwe:-none}' — run: bash flavius.sh release"; fi
  # online.json → the server address and the sign-in address the page uses
  local oj ws auth; oj=$(curl -s -m 10 "$SITE/play/online.json?x=$RANDOM" || true)
  ws=$(printf '%s' "$oj" | sed -n 's/.*"ws" *: *"\([^"]*\)".*/\1/p'); auth=$(printf '%s' "$oj" | sed -n 's/.*"auth" *: *"\([^"]*\)".*/\1/p')
  [ -n "$ws" ] && G "online.json" "server ${ws#wss://}" || R "online.json" "missing or unreadable — the game falls back to the offline preview"
  # the stack
  local st; st=$(aws cloudformation describe-stacks --stack-name "$STACK" --query 'Stacks[0].StackStatus' --output text 2>/dev/null || echo "?")
  case "$st" in
    UPDATE_ROLLBACK_COMPLETE) Y "server stack" "$st — the last update failed and was undone; the server before it is running";;
    *ROLLBACK*|*FAILED*|"?"|None|"") R "server stack" "$st";;
    *IN_PROGRESS*) Y "server stack" "$st — a deploy is running";;
    *) G "server stack" "$st";; esac
  # the sign-in address (shared with ToshiroPlay since 2026-10-27): online.json must use it, and it must accept Flavius's client + callback
  local client sc; client=$(printf '%s' "$oj" | sed -n 's/.*"client" *: *"\([^"]*\)".*/\1/p')
  if [ "$auth" != "$SIGNIN" ]; then R "sign-in address" "online.json uses ${auth:-nothing} — run: bash flavius.sh signin"
  else sc=$(signin_probe "$auth" "$client"); [ "$sc" = 302 ] && G "sign-in address" "${auth#https://} (accepts Flavius)" || R "sign-in address" "${auth#https://} answers $sc for Flavius's client (expected 302)"; fi
  # the arena Lambda: when it was updated, and whether the budget switch closed it
  local fn; fn=$(aws cloudformation describe-stack-resources --stack-name "$STACK" --logical-resource-id Fn --query 'StackResources[0].PhysicalResourceId' --output text 2>/dev/null || true)
  if [ -n "$fn" ] && [ "$fn" != "None" ]; then
    local updated cc
    updated=$(aws lambda get-function --function-name "$fn" --query Configuration.LastModified --output text 2>/dev/null) || updated=""
    if [[ "$updated" == *T* ]]; then G "server updated" "$(printf '%s' "$updated" | cut -c1-16 | tr T ' ') UTC"
    else Y "server updated" "could not read the update time"; fi
    cc=$(aws lambda get-function-concurrency --function-name "$fn" --query ReservedConcurrentExecutions --output text 2>/dev/null) || cc=""
    # A successful 'None' means unreserved. An AWS error cannot establish that the arena is open.
    if [ "$cc" = 0 ]; then closed=1; R "arena open?" "CLOSED by the budget switch — reopen: bash flavius.sh reopen"
    elif [[ "$cc" == None || "$cc" =~ ^[1-9][0-9]*$ ]]; then G "arena open?" "open"
    else R "arena open?" "could not read the arena's concurrency"; fi
    # v1.12 the Ranked check: its mode and its own 3 replays (reserved concurrency; a new account's limit cannot hold them yet)
    local rc vc; rc=$(aws cloudformation describe-stacks --stack-name "$STACK" --query "Stacks[0].Parameters[?ParameterKey=='RankedCheck'].ParameterValue" --output text 2>/dev/null || true)
    vc=$(aws lambda get-function-concurrency --function-name flavius-arena-verify --query ReservedConcurrentExecutions --output text 2>/dev/null || echo None)
    if [ "$closed" = 1 ]; then K "ranked check" "skipped: arena closed (mode ${rc:-?})"; else
    case "$rc" in enforce) [ "$vc" = "3" ] && G "ranked check" "enforce · 3 replays at once" || Y "ranked check" "enforce · no reserved 3 yet (the account's Lambda limit — bash flavius.sh quota)";;
      log|off) Y "ranked check" "$rc — results by agreement only (VERIFY_MODE=enforce on the next server deploy turns it back on)";; *) Y "ranked check" "not on this server yet";; esac; fi
  else R "server updated" "the arena function was not found"; fi
  # page and server speak the same protocol? (the server answers 401 = 'sign in' when the version is right, 426 when it is not)
  local pv code; pv=$(printf '%s' "$page" | grep -oE 'C\.VER=[0-9]+' | tail -1 | cut -d= -f2); [ -n "$pv" ] || pv=$(printf '%s' "$page" | grep -o 'const VER=[0-9]*' | head -1 | cut -d= -f2)  # 111-onlcore raises its protocol with C.VER (v1.0: 8); older pages only have the first const VER
  if [ "$closed" = 1 ]; then K "versions match" "skipped: arena closed"
  elif [ -n "$ws" ] && [ -n "$pv" ]; then code=$(curl -s -m 10 -o /dev/null -w '%{http_code}' -H 'Connection: Upgrade' -H 'Upgrade: websocket' -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: Zmxhdml1c3J1bGVfX3Rlc3Q=' "https://${ws#wss://}?ver=$pv" || true)
    case "$code" in 401|403|101) G "versions match" "page protocol $pv is accepted by the server";; 426) R "versions match" "the server refuses the page's protocol $pv — deploy the matching server zip";; *) Y "versions match" "could not tell (answer $code)";; esac; fi
  # Google sign-in settings inside Cognito
  local pool cid; pool=$(pool_id); cid='?'; [ -z "$pool" ] || cid=$(aws cognito-idp describe-identity-provider --user-pool-id "$pool" --provider-name Google --query IdentityProvider.ProviderDetails.client_id --output text 2>/dev/null || echo '?')
  # set by ToshiroPlay in the console since 2026-10-27 (its "ToshiroPlay" Google client): only check that one is there
  case "$cid" in *.apps.googleusercontent.com) G "google client" "set (ToshiroPlay's, shared)";; *) R "google client" "Cognito has no Google client (\"$cid\") — Google sign-in will fail";; esac
  # v1.14: does the budget count only Flavius? (the tag must be on for billing)
  local ts2; ts2=$(aws ce list-cost-allocation-tags --tag-keys "$TAGK" --query 'CostAllocationTags[0].Status' --output text 2>/dev/null || echo None)
  [ "$ts2" = Active ] && G "budget counts" "Flavius only (tag $TAGK=$TAGV)" || Y "budget counts" "nothing yet: the tag $TAGK is not on for billing — run: bash flavius.sh budget"
  # this month's spend against the budget
  local acct lim spent; acct=$(aws sts get-caller-identity --query Account --output text 2>/dev/null || true)
  if [ -n "$acct" ]; then read -r lim spent < <(aws budgets describe-budget --account-id "$acct" --budget-name flavius-arena-budget --query 'Budget.[BudgetLimit.Amount,CalculatedSpend.ActualSpend.Amount]' --output text 2>/dev/null || echo "")
    if [ -n "${lim:-}" ] && [ -n "${spent:-}" ]; then local pct; pct=$(awk -v a="$spent" -v b="$lim" 'BEGIN{printf "%d", (b>0?a*100/b:0)}')
      if [ "$pct" -ge 100 ]; then R "this month" "\$$spent of \$$lim (${pct}%) — the arena closes at 100%"; elif [ "$pct" -ge 75 ]; then Y "this month" "\$$spent of \$$lim (${pct}%)"; else G "this month" "\$$spent of \$$lim (${pct}%)"; fi
    else Y "this month" "budget not readable"; fi; fi
  # the website
  local css; css=$(curl -s -m 10 "$SITE/styles.css?x=$RANDOM" | head -c 80 || true)
  case "$css" in *"look of the digital arena"*) G "site styles" "the arena look";; "") R "site styles" "styles.css not served";; *) Y "site styles" "an older styles.css is live — bash flavius.sh site <full site zip>";; esac
  local pc; pc=$(curl -s -m 10 -o /dev/null -w '%{http_code}' "$SITE/privacy" || true)
  [ "$pc" = "200" ] && G "privacy page" "/privacy" || Y "privacy page" "/privacy answers $pc (Google's consent screen links to it)"
  echo
  if [ "$RN" -gt 0 ]; then printf '\033[1;31m%s to fix now\033[0m\n' "$RN"; return 1
  elif [ "$YN" -gt 0 ]; then printf '\033[1;33m%s worth a look\033[0m\n' "$YN"
  else printf '\033[1;32mAll green\033[0m\n'; fi
)

# ---- releases straight from GitHub (his pick 2026-10-06: no more uploading zips) ----
REPO="dsoto1/arena"; SRC="$HOME/.flavius-src"
gh_token(){ [ -f "$CONF" ] && . "$CONF"; if [ -z "${GH_TOKEN:-}" ]; then
    printf 'GitHub token (read-only, this repo only; asked once, kept in ~/.flavius.conf — nothing shows): '; read -r -s GH_TOKEN; echo; GH_TOKEN=$(printf '%s' "$GH_TOKEN" | tr -d '\r\n\t ')
    [ ${#GH_TOKEN} -ge 20 ] || die "That token is ${#GH_TOKEN} characters — expected 40 or more. Run again."; conf_set GH_TOKEN "$GH_TOKEN"; chmod 600 "$CONF"; ok "token kept"; fi; }
gh_api(){ curl -fsS -m 20 -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$REPO/$1"; }
# Only numbered release branches are eligible. A named rollback can be fetched
# directly, even when the branch no longer fits on GitHub's first list page.
gh_pick(){
  local want="${1:-}" list last
  if [ -n "$want" ]; then
    [[ "$want" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]] || die "Use a release number such as 1.17 or 1.17a."
    echo "release/v$want $want"
    return
  fi
  list=$(gh_api "branches?per_page=100" | python3 -c "import json,sys;[print(x['name']) for x in json.load(sys.stdin)]") || die "Could not read the release branches from GitHub."
  # A letter release (1.08a) sorts after 1.08 and before 1.09.
  last=$(printf '%s\n' "$list" | sed -nE 's|^release/v([0-9]+\.[0-9]+[a-z]?)$|\1|p' | sort -t. -k1,1n -k2,2n -k2,2 | tail -1)
  [ -n "$last" ] || die "No numbered release found. No files were uploaded."
  echo "release/v$last $last"
}
# the server's code — and, since v1.01, the rules its Ranked verifier replays with (the page + tools/node, bundled by deploy.sh): a release that
# changes the game redeploys the stack so the verifier always holds the build the players run (matches on another build are only skipped)
srv_hash(){ (cd "$1" && cat server/template.yaml server/deploy.sh server/src/*.js server/src/*.json server/verify/*.js tools/node/*.js flavius-arena.html 2>/dev/null | sha256sum | cut -c1-16); }
# room for a release in CloudShell's 1 GB home: old clones/temp dirs, filed zips beyond the newest 3, npm caches
room_mb(){ df -Pm "$HOME" 2>/dev/null | awk 'NR==2{print $4}' || true; }   # empty when df cannot be read: the checks then pass
# v25: free_space <need_mb> <what>: no need (or 0) = only report, never die (clean is the remedy)
free_space(){ local need="${1:-0}" what="${2:-}"; rm -rf "$HOME/.npm/_cacache" "$HOME/.cache/pip" "$HOME/server/node_modules" 2>/dev/null || true
  # A fresh CloudShell has no filed zips. An unmatched glob would fail the pipeline before beta could clone.
  if compgen -G "$HOME/flavius-done/*.zip" >/dev/null; then
    ls -t "$HOME"/flavius-done/*.zip 2>/dev/null | tail -n +4 | xargs -r rm -f
  fi
  local av; av=$(room_mb); ok "free space in your home: ${av:-?} MB"
  [ "$need" -eq 0 ] || [ "${av:-999999}" -ge "$need" ] || die "Only ${av} MB free in your home ($what needs about $need MB). Run: bash flavius.sh clean — then see what is big: du -sh ~/* ~/.[!.]* | sort -h | tail"; }
# v25: true when version $1 is strictly older than $2 (the order gh_pick uses: 1.17 < 1.18 < 1.18a < 1.19)
ver_older(){ [ "$1" != "$2" ] && [ "$(printf '%s\n%s\n' "$1" "$2" | sort -t. -k1,1n -k2,2n -k2,2 | head -1)" = "$1" ]; }
fsh_ver(){ [ -f "$1" ] || { echo 0; return 0; }; sed -n 's/^FSH_VER=\([0-9]*\).*/\1/p' "$1" | head -1; }
# swap in the release's flavius.sh only when it is newer than this one
fsh_newer(){ local a b; a=$(fsh_ver "$1"); b=$(fsh_ver "$0"); [ "${a:-0}" -gt "${b:-0}" ]; }
cmd_clean(){ rm -rf "$SRC" "$HOME"/.flavius-????; free_space 0; }
release_status(){
  if [ "${DRY:-}" = 1 ]; then say "Dry run complete. Live checks skipped."; return 0; fi
  cmd_status || die "Uploads finished but live checks failed. Review the errors above and recheck with bash flavius.sh status."
}
cmd_gitrelease(){ local want="${1:-}"; gh_token
  local br v; if [ -n "${FLAVIUS_SRC_OK:-}" ] && [ -d "$SRC/.git" ]; then [ ! -d "$SRC/assets/fighters" ] || src_folders "$SRC" server site tools/deploy tools/node || die "git sparse checkout failed"   # an older helper cloned the fighters too
    br=$(git -C "$SRC" rev-parse --abbrev-ref HEAD); v=$(sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p' "$SRC/version.json")
  else say "Looking for the release on GitHub"; local pk; pk=$(gh_pick "$want") || exit 1; read -r br v <<< "$pk"; [ -n "$br" ] || die "No release found on GitHub."; ok "v$v on $br"
    say "Fetching v$v (only what a release needs: the page, the art, the server and the site)"; rm -rf "$SRC" "$HOME"/.flavius-????; free_space "$NEED_RELEASE_MB" "a release"
    # CloudShell's home is 1 GB and the repo's tools/plans (screenshots) alone is ~700 MB: a partial, sparse clone takes only the
    # page, version.json, assets/, server/, site/ and tools/ (its files + tools/deploy + tools/node: the verifier's rules bundler) — nothing else is ever downloaded
    git -c "$(gh_auth)" clone -q --depth 1 --filter=blob:none --sparse --branch "$br" "https://github.com/$REPO.git" "$SRC" || die "git clone failed"
    src_folders "$SRC" server site tools/deploy tools/node || die "git sparse checkout failed (disk full? run: bash flavius.sh clean)"
    ok "fetched $(git -C "$SRC" log -1 --format='%h · %cd' --date=format:'%Y-%m-%d %H:%M')"
  fi
  # Check the release file and branch together, including after a helper restart.
  local packaged
  packaged=$(sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p' "$SRC/version.json")
  [[ "$v" =~ ^[0-9]+\.[0-9]+[a-z]?$ && "$br" = "release/v$v" && "$packaged" = "$v" && ( -z "$want" || "$want" = "$v" ) ]] ||
    die "Release mismatch. Git branch $br carries v$packaged. No files were uploaded."
  if fsh_newer "$SRC/tools/deploy/flavius.sh"; then cp "$SRC/tools/deploy/flavius.sh" "$0"; ok "flavius.sh updated from the release — continuing with the new one"; FLAVIUS_SRC_OK=1 exec bash "$0" release "$want"; fi
  local av2; av2=$(room_mb)   # v25: what is left after the fetch must still hold the download, its zip and the server package
  [ "${av2:-999999}" -ge "$NEED_AFTER_FETCH_MB" ] || die "Only ${av2} MB free after fetching v$v (the rest of a release needs about $NEED_AFTER_FETCH_MB MB). Nothing was deployed. See what is big: du -sh ~/* ~/.[!.]* | sort -h | tail"
  [ -f "$CONF" ] && . "$CONF"; local sh; sh=$(srv_hash "$SRC"); local live; live=$(curl -s -m 10 "$SITE/play/version.json?x=$RANDOM" | sed -n 's/.*"v" *: *"\([^"]*\)".*/\1/p')
  local dosrv=0; [ "$sh" != "${SERVER_HASH:-}" ] && dosrv=1
  say "Release plan (from GitHub, $br)"; echo "  1 server   : $([ $dosrv = 1 ] && echo "deploy — its code or the game's rules changed since the last server deploy from here (the Ranked verifier replays with this build)" || echo 'unchanged — skipped')"
  echo "  2 game     : v$v   (live now: v${live:-?})"; echo "  3 download : the standalone v$v (built here)"; echo "  4 site     : the pages in site/ (only when they changed)"
  if [[ "$live" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]] && ver_older "$v" "$live"; then   # v25
    printf '\033[1;31m  ! v%s is OLDER than the live game (v%s).\033[0m\n' "$v" "$live"
    echo "    Browsers that have run v$live open v$v but refuse to SAVE on it: the game protects saves made by a newer version."
    echo "    The way back is the older game released under a HIGHER number (the fall-back build), not this command."
    if [ "${DRY:-}" != 1 ]; then local sure; read -r -p "    Type $v to release it anyway: " sure; [ "$sure" = "$v" ] || die "Stopped — nothing changed."; fi
  fi
  if [ "${DRY:-}" != 1 ]; then read -r -p "Go? [y/N] " ok; case "$ok" in y|Y|yes) ;; *) die "Stopped — nothing changed.";; esac; fi
  if [ $dosrv = 1 ]; then local email="${ALERT_EMAIL:-}"
    if [ -z "$email" ]; then read -r -p "Budget alert e-mail (asked once, kept in ~/.flavius.conf): " email; email=$(printf '%s' "$email" | tr -d '\r\n\t '); conf_set ALERT_EMAIL "$email"; fi
    say "Server (from the release)"; server_dir "$SRC/server" "$email"; [ "${DRY:-}" = 1 ] || conf_set SERVER_HASH "$sh"; cd "$HOME"; say "Server done — now the game, the download and the site"; fi
  local P; P=$(mktemp -d "$HOME/.flavius-XXXX"); mkdir -p "$P/play"; cp "$SRC/flavius-arena.html" "$P/play/index.html"; cp "$SRC/version.json" "$P/play/"
  [ -f "$SRC/tools/deploy/arena_shot.webp" ] && cp "$SRC/tools/deploy/arena_shot.webp" "$P/play/"   # v25: the art is uploaded from $SRC/assets, no staging copy
  say "The standalone download (built here from the release)"; (cd "$SRC" && python3 tools/mkshare.py "$v" | tail -1 && rm -f share/flavius-rule-arena.zip && cd share && zip -q -9 flavius-rule-arena.zip "flavius-rule-arena-v$v.html") || die "building the download failed"
  cp "$SRC/share/flavius-rule-arena.zip" "$P/play/flavius-rule-arena.zip"
  packs_sync play; packs_check "$SITE/play"   # the art is there, and arrives, before the page that asks for it
  game_dir "$P/play" "$SRC/assets"; rm -rf "$P" "$SRC/share"; site_git "$SRC/site"; release_status
  [ "${DRY:-}" != 1 ] || return 0
  say "Release v$v done: server $([ $dosrv = 1 ] && echo deployed || echo unchanged) · game ✓ · download ✓ · site ✓"; }
# the public site pages from the release's site/ folder (in git since 2026-10-11) — only when they changed since the last site deploy from here
site_hash(){ (cd "$1" && find . -type f -not -name 'README*' -print0 | sort -z | xargs -0 cat | sha256sum | cut -c1-16); }
site_git(){ local d="$1"; [ -f "$d/index.html" ] || return 0; [ -f "$CONF" ] && . "$CONF"; local h; h=$(site_hash "$d")
  [ "$h" = "${SITE_HASH:-}" ] && { ok "site pages unchanged — skipped"; return 0; }
  say "Website pages (from the release; play/ and FlaviusSiteMedia/ are left alone)"
  run aws s3 sync "$d/" "s3://$BUCKET/" --exclude "README*" --exclude "REMOVED.txt" --exclude "play/*" --exclude "FlaviusSiteMedia/*" --cache-control no-cache --only-show-errors
  local f; if [ -f "$d/REMOVED.txt" ]; then while IFS= read -r f; do f="${f#/}"; case "$f" in ""|play/*|FlaviusSiteMedia/*|*..*) continue;; esac
    run aws s3 rm "s3://$BUCKET/$f" --only-show-errors || true; done < "$d/REMOVED.txt"; fi
  ok "site synced"; clear_cdn "/*"; [ "${DRY:-}" = 1 ] || conf_set SITE_HASH "$h"; }

# ---- fighter packs (v27) — assets/fighters/<fighter>-<fingerprint>/, listed in tools/deploy/fighter-packs.json. A folder never changes once it is
# published: new art = a new folder. So a pack is sent once, may stay in browsers for a year, and the page of a rollback still finds its own art.
gh_auth(){ printf 'http.extraHeader=Authorization: Basic %s' "$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"; }
# src_folders <clone> <folder>…: the files at the top, tools/*, assets/ without the fighters, and the folders named
src_folders(){ local d="$1" p=(); shift; for f in "$@"; do p+=("/$f/"); done
  git -C "$d" -c "$(gh_auth)" sparse-checkout set --no-cone '/*' '!/*/' '/tools/*' '!/tools/*/' '/assets/' '!/assets/fighters/' "${p[@]}" || return 1
  # a build from before the packs list has its fighters in shared folders: take them the old way
  if [ ! -f "$d/tools/deploy/fighter-packs.json" ] && [ -n "$(git -C "$d" ls-tree HEAD assets/fighters 2>/dev/null)" ]; then
    git -C "$d" -c "$(gh_auth)" sparse-checkout set --no-cone '/*' '!/*/' '/tools/*' '!/tools/*/' '/assets/' "${p[@]}" || return 1; fi; }
packs_list(){ python3 - "$SRC/tools/deploy/fighter-packs.json" <<'PY'
import json, re, sys
for name, p in json.load(open(sys.argv[1])).items():
    probes = p['probes']
    if not (re.fullmatch(r'[a-z][a-z0-9]*(-[0-9a-f]{8})?', name) and re.fullmatch(r'[0-9a-f]{64}', p['sha256']) and 0 < p['files'] and 0 < p['bytes']
            and probes and all(re.fullmatch(r'([a-z0-9]+/)?[a-z0-9-]+\.(json|webp)', f) and re.fullmatch(r'[0-9a-f]{64}', h) for f, h in probes)):
        sys.exit('bad entry ' + name)
    print(name, p['sha256'], p['files'], p['bytes'], *(x for pair in probes for x in pair))
PY
}
# "<files> <bytes>" the bucket holds under a pack's folder (without its .pack mark)
pack_held(){ aws s3api list-objects-v2 --bucket "$BUCKET" --prefix "$1/" --query 'Contents[].[Key,Size]' --output json |
  python3 -c 'import json,sys;a=[s for k,s in (json.load(sys.stdin) or []) if not k.endswith("/.pack")];print(len(a),sum(a))'; }
packs_sync(){ # packs_sync <play|play-beta> — before the page that needs them
  [ -f "$SRC/tools/deploy/fighter-packs.json" ] || return 0
  local rows commit name sum files bytes rest key d av sent=0 kept=0
  rows=$(packs_list) || die "tools/deploy/fighter-packs.json is unreadable."
  commit=$(git -C "$SRC" rev-parse HEAD) || die "No commit in $SRC."
  say "Fighter packs → $1/assets/fighters/ (only the ones that are not there yet)"
  while read -r name sum files bytes rest <&3; do key="$1/assets/fighters/$name"
    if [ "${DRY:-}" = 1 ]; then printf '   [dry] fighter pack %s (%s files, %s MB) → s3://%s/%s/ unless it is there\n' "$name" "$files" "$(mb "$bytes")" "$BUCKET" "$key"; continue; fi
    # the mark is written last, so a pack that was interrupted is sent again
    if [ "$(aws s3 cp "s3://$BUCKET/$key/.pack" - 2>/dev/null || true)" = "$sum" ] && [ "$(pack_held "$key" || true)" = "$files $bytes" ]; then kept=$((kept+1)); continue; fi
    av=$(room_mb); [ "${av:-999999}" -ge $((bytes*2/1048576+20)) ] || die "Only ${av} MB free: not enough to fetch the fighter pack $name. The page was not changed. Run: bash flavius.sh clean"
    d=$(mktemp -d "$HOME/.flavius-XXXX")
    { git init -q "$d" && git -C "$d" remote add origin "https://github.com/$REPO.git" && git -C "$d" sparse-checkout set --no-cone "/assets/fighters/$name/" &&
      git -C "$d" -c "$(gh_auth)" fetch -q --depth 1 --filter=blob:none origin "$commit" && git -C "$d" -c "$(gh_auth)" checkout -q FETCH_HEAD; } ||
      { rm -rf "$d"; die "Could not fetch the fighter pack $name. The page was not changed: run the same command again."; }
    node "$SRC/tools/fighter-packs.js" --verify "$d/assets/fighters/$name" "$sum" || { rm -rf "$d"; die "The fighter pack $name is damaged. The page was not changed."; }
    aws s3 sync "$d/assets/fighters/$name" "s3://$BUCKET/$key" --cache-control "public,max-age=31536000,immutable" --only-show-errors || { rm -rf "$d"; die "Uploading the fighter pack $name failed. The page was not changed: run the same command again."; }
    rm -rf "$d"
    [ "$(pack_held "$key")" = "$files $bytes" ] || die "The bucket does not hold the whole fighter pack $name. The page was not changed: run the same command again."
    printf '%s' "$sum" | aws s3 cp - "s3://$BUCKET/$key/.pack" --cache-control no-cache --content-type text/plain --only-show-errors || die "Could not mark the fighter pack $name as complete."
    sent=$((sent+1)); ok "$name — $files files, $(mb "$bytes") MB"
  done 3<<< "$rows"
  [ "${DRY:-}" = 1 ] || ok "fighter packs: $sent sent, $kept already there"; }
packs_check(){ # packs_check <address of the game's folder> — two small files of every pack, as a browser gets them
  [ -f "$SRC/tools/deploy/fighter-packs.json" ] || return 0
  [ "${DRY:-}" != 1 ] || return 0
  local rows name sum files bytes f1 h1 f2 h2 u n=0 cold=0 f h
  rows=$(packs_list) || die "tools/deploy/fighter-packs.json is unreadable."
  while read -r name sum files bytes f1 h1 f2 h2 <&3; do u="$1/assets/fighters/$name"
    for f in "$f1 $h1" "$f2 $h2"; do h=${f#* }; f=${f% *}; [ -n "$f" ] || continue
      [ "$(page_text "$u/$f" 200 | sha256sum | cut -c1-64)" = "$h" ] || die "The fighter art $name/$f does not arrive as published ($u/$f)."
      n=$((n+1)); done
    curl -sI -m 20 "$u/$f1" | tr -d '\r' | grep -iq '^cache-control:.*immutable' || cold=$((cold+1))
  done 3<<< "$rows"
  ok "fighter art arrives as published ($n files checked)"
  [ "$cold" = 0 ] && ok "browsers may keep it (Cache-Control: immutable)" || printf '\033[1;33m   %s packs arrive without the year of browser cache: they still work, players download them again more often\033[0m\n' "$cold"; }

art_check(){ # art_check <address of the game's folder> — the files of art-check.txt as a browser gets them: same bytes, right type, compressed text
  local list="$SRC/tools/deploy/art-check.txt" f head type enc n=0 plain="" sent=""
  [ -f "$list" ] || return 0
  [ "${DRY:-}" != 1 ] || return 0
  while read -r f <&3; do [ -n "$f" ] || continue
    [ "$(page_text "$1/assets/$f" 200 | sha256sum)" = "$(sha256sum < "$SRC/assets/$f")" ] || die "assets/$f does not arrive as published ($1/assets/$f)."
    head=$(curl -s -m 60 -H 'Accept-Encoding: br, gzip' -D - -o /dev/null "$1/assets/$f" | tr -d '\r' | tr '[:upper:]' '[:lower:]') || head=""
    type=$(sed -n 's/^content-type: *\([^;]*\).*/\1/p' <<< "$head" | tail -1); enc=$(sed -n 's/^content-encoding: *//p' <<< "$head" | tail -1)
    case "$f:$type" in *.webp:image/webp|*.json:application/json|*.js:*javascript) ;; *) die "assets/$f arrives as \"$type\": browsers would refuse it.";; esac
    case "$f" in *.js|*.json) if [ -n "$enc" ]; then sent="$enc"; else plain="$plain $f"; fi;; esac
    n=$((n+1))
  done 3< "$list"
  ok "new and changed art arrives as published ($n files checked)"
  if [ -z "$plain" ]; then ok "scripts and data arrive compressed ($sent)"; else printf '\033[1;33m   arrive uncompressed (they work, but load more slowly):%s\033[0m\n' "$plain"; fi; }

# ---- update: only this script, from the integration branch (never older than the one running)
cmd_update(){ gh_token; local t; t=$(mktemp)
  curl -fsS -m 20 -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github.raw" "https://api.github.com/repos/$REPO/contents/tools/deploy/flavius.sh?ref=$INTEGRATION_BRANCH" -o "$t" || { rm -f "$t"; die "Could not download flavius.sh from $INTEGRATION_BRANCH."; }
  # a new file (mv), never written over the running one: bash reads this script while it runs
  if fsh_newer "$t"; then local v; v=$(fsh_ver "$t"); chmod +x "$t"; mv -f "$t" "$0"; ok "flavius.sh updated to version $v (from $INTEGRATION_BRANCH)"; exit 0; else ok "flavius.sh is already the newest (version $(fsh_ver "$0"))"; rm -f "$t"; fi; }

# ---- beta: the work in progress on its OWN address (CloudFront's own domain = another origin → its own saves, never the players')
cmd_beta(){ gh_token; local br="${1:-$INTEGRATION_BRANCH}"
  ok "beta from $br"; rm -rf "$SRC" "$HOME"/.flavius-????; free_space "$NEED_BETA_MB" "a beta"
  if [[ "$br" =~ ^[0-9a-f]{40}$ ]]; then   # v27: an exact commit = the beta of that day again
    { git init -q "$SRC" && git -C "$SRC" remote add origin "https://github.com/$REPO.git" && git -C "$SRC" sparse-checkout set --no-cone '/*' '!/*/' &&
      git -C "$SRC" -c "$(gh_auth)" fetch -q --depth 1 --filter=blob:none origin "$br" && git -C "$SRC" -c "$(gh_auth)" checkout -q FETCH_HEAD; } || die "Could not fetch the commit $br"
  else git -c "$(gh_auth)" clone -q --depth 1 --filter=blob:none --sparse --branch "$br" "https://github.com/$REPO.git" "$SRC" || die "git clone failed"; fi
  src_folders "$SRC" tools/deploy || die "git sparse checkout failed (disk full? run: bash flavius.sh clean)"
  ok "fetched $(git -C "$SRC" log -1 --format='%h · %cd' --date=format:'%Y-%m-%d %H:%M')"
  if [ "$br" = "$INTEGRATION_BRANCH" ] && [ -z "${FLAVIUS_BETA_OK:-}" ] && fsh_newer "$SRC/tools/deploy/flavius.sh"; then cp "$SRC/tools/deploy/flavius.sh" "$0"; ok "flavius.sh updated — continuing with the new one"; FLAVIUS_BETA_OK=1 exec bash "$0" beta "$br"; fi
  local page_hash manifest_hash v
  [ -s "$SRC/flavius-arena.html" ] && [ -s "$SRC/version.json" ] || die "Beta needs both flavius-arena.html and version.json."
  v=$(python3 -c 'import json,sys;print(json.load(sys.stdin)["v"])' < "$SRC/version.json") || die "Unreadable beta version.json."
  [[ "$v" =~ ^[0-9]+\.[0-9]+[a-z]?$ ]] || die "Invalid beta version in version.json."
  page_hash=$(sha256sum < "$SRC/flavius-arena.html")
  manifest_hash=$(sha256sum < "$SRC/version.json")
  say "Beta: page + assets → play-beta/ (the live game, the server and the site are not touched)"
  packs_sync play-beta
  art_sync "$SRC/assets" play-beta
  put_page "$SRC/flavius-arena.html" "play-beta/index.html"; put "$SRC/version.json" "play-beta/version.json"
  run aws s3 cp "s3://$BUCKET/play/online.json" "s3://$BUCKET/play-beta/online.json" --cache-control no-cache --only-show-errors || true
  clear_cdn "/play-beta/*"
  if [ "${DRY:-}" = 1 ]; then rm -rf "$SRC"; say "Dry run complete. Beta checks skipped."; return 0; fi
  local dom actual
  dom=$(aws cloudfront get-distribution --id "$(dist_id)" --query Distribution.DomainName --output text) || die "Could not get the beta address."
  case "$dom" in ""|None|null) die "Missing beta address.";; esac
  say "Checking the beta page and version.json against $br"
  # v24: the distribution may answer 301 (a redirect rule that lives in CloudFront, not in this repo). Ask where the
  # page really is, check THAT address, and say so: a beta on the live game's own address would share its saves.
  local base="https://$dom/play-beta" purl dir
  purl=$(curl -s -m 60 -L --max-redirs 3 -r 0-0 -w '%{url_effective}' "$base/index.html" -o /dev/null) || purl=""
  case "$purl" in https://*) ;; *) purl="$base/index.html";; esac
  dir=${purl%/*}
  if [ "$purl" != "$base/index.html" ]; then printf '\033[1;33m   the beta address redirects: %s → %s\033[0m\n' "$base/index.html" "$purl"
    case "$purl" in "$SITE"/*) printf '\033[1;33m   that is the live game'"'"'s own address: the beta SHARES the live game'"'"'s saves there\033[0m\n';; esac; fi
  actual=$(page_text "$purl?x=$RANDOM" 200 | sha256sum) || die "Could not fetch the beta page."
  [ "$actual" = "$page_hash" ] || die "The beta page does not match $br."
  actual=$(page_text "$dir/version.json?x=$RANDOM" 200 | sha256sum) || die "Could not fetch beta version.json."
  [ "$actual" = "$manifest_hash" ] || die "Beta version.json does not match $br."
  packs_check "$dir"; art_check "$dir"; rm -rf "$SRC"
  say "Beta ready:  $purl"
  echo "  · its own saves (a different address): to try your careers there, Saves → Backups → Export on the live game, Import on the beta"
  echo "  · Online sign-in only works on flaviusrule.com — test online on the live game"
  echo "  · when it is good, tell Claude: the release branch is made, then  bash flavius.sh release"; }

# one command per release: the newest server zip, game zip, site zip and privacy.html found here, in the safe order
cmd_release(){
  # An explicit version always means exactly that Git release. Leave loose files
  # and uploaded zips in place, including any newer helper inside a game zip.
  if [ -n "${1:-}" ]; then cmd_gitrelease "$1"; return; fi
  local here; here=$(pwd)
  local srv gam dl sit pri; srv=$(ls -t "$here"/flavius-server-*.zip 2>/dev/null | head -1 || true); gam=$(ls -t "$here"/flavius-site-update-*.zip 2>/dev/null | head -1 || true)
  dl=$(ls -t "$here"/flavius-download-*.zip 2>/dev/null | head -1 || true)
  # the game zip carries the newest flavius.sh: when it differs from this one, swap it in and run again (so the steps never change)
  if [ -n "$gam" ] && [ -z "${FLAVIUS_UPDATED:-}" ] && unzip -l "$gam" flavius.sh >/dev/null 2>&1; then
    local t; t=$(mktemp); unzip -p "$gam" flavius.sh > "$t"
    if fsh_newer "$t"; then cp "$t" "$0"; rm -f "$t"; ok "flavius.sh updated from the game zip — continuing with the new one"; FLAVIUS_UPDATED=1 exec bash "$0" release; fi; rm -f "$t"; fi
  sit=$(ls -t "$here"/flavius-site-v*.zip 2>/dev/null | head -1 || true)
  pri=""; [ -f "$here/privacy.html" ] && pri="$here/privacy.html"
  # no zips here = a GitHub release; a privacy.html lying here never blocks it (it goes up after, then is filed away)
  if [ -z "$srv$gam$sit" ]; then cmd_gitrelease; if [ -n "$pri" ] && [ "${DRY:-}" != 1 ]; then cd "$here"; cmd_page "$pri"; mkdir -p "$HOME/flavius-done"; mv -f "$pri" "$HOME/flavius-done/"; fi; return; fi
  say "Release plan"; echo "  1 server   : ${srv:-(none uploaded — skipped)}"; echo "  2 game     : ${gam:-(none uploaded — skipped)}"; echo "  3 download : ${dl:-$( [ -n "$gam" ] && unzip -l "$gam" tools/mkshare.py >/dev/null 2>&1 && echo "built here from the game zip" || echo "(none uploaded — skipped)")}"; echo "  4 site     : ${sit:-(none uploaded — skipped)}"; echo "  5 page     : ${pri:-(none uploaded — skipped)}"
  if [ "${DRY:-}" != 1 ]; then read -r -p "Go? [y/N] " ok; case "$ok" in y|Y|yes) ;; *) die "Stopped — nothing changed.";; esac; fi
  [ -n "$srv" ] && { cmd_server "$srv"; cd "$here"; }
  [ -n "$gam" ] && { cmd_game "$gam"; cd "$here"; }
  if [ -n "$dl" ]; then cmd_download "$dl"; cd "$here"; elif [ -n "$gam" ] && unzip -l "$gam" tools/mkshare.py >/dev/null 2>&1; then dl_from_game "$gam"; cd "$here"; fi
  [ -n "$sit" ] && { cmd_site "$sit"; cd "$here"; }
  [ -n "$pri" ] && { cmd_page "$pri"; cd "$here"; }
  # file the zips that went out, so the next release only sees new ones (kept in ~/flavius-done, the last 3 releases)
  if [ "${DRY:-}" != 1 ]; then mkdir -p "$HOME/flavius-done"; for f in $srv $gam $dl $sit $pri; do [ -n "$f" ] && mv -f "$f" "$HOME/flavius-done/"; done
    ls -t "$HOME"/flavius-done/*.zip 2>/dev/null | tail -n +13 | xargs -r rm -f; fi
  release_status; }

# v1.14a: READ-ONLY look at what else sits in the account (describe/list/get calls only). Prints no account number and no full ARN, and
# masks subscriber endpoints, because the output is pasted into a chat.
_mask(){ sed -E 's#arn:aws[a-z-]*:([^:]*):[^:]*:[0-9]{12}:#\1: #g; s#arn:aws[a-z-]*:([^:]*):[^:]*::#\1: #g; s#[0-9]{12}#<acct>#g'; }
_NF="(not found or no permission)"
# v1.15: the budget switch's reopen, by hand (the same {"reopen":true} call its monthly rule makes on the 1st)
cmd_reopen(){
  local sw fn cc
  sw=$(aws cloudformation describe-stack-resources --stack-name "$STACK" --logical-resource-id Switch --query 'StackResources[0].PhysicalResourceId' --output text 2>/dev/null || true)
  { [ -n "$sw" ] && [ "$sw" != "None" ]; } || die "No budget switch found in the stack $STACK — is the server deployed?"
  fn=$(aws cloudformation describe-stack-resources --stack-name "$STACK" --logical-resource-id Fn --query 'StackResources[0].PhysicalResourceId' --output text 2>/dev/null || true)
  if [ "${DRY:-}" != 1 ] && [ -n "$fn" ] && [ "$fn" != "None" ]; then
    cc=$(aws lambda get-function-concurrency --function-name "$fn" --query ReservedConcurrentExecutions --output text 2>/dev/null || echo None)
    [ "$cc" = "0" ] || { ok "The arena is already open — nothing to do."; return 0; }
  fi
  say "Reopening the online arena"
  run aws lambda invoke --function-name "$sw" --cli-binary-format raw-in-base64-out --payload '{"reopen":true}' /tmp/flavius-reopen.json >/dev/null || die "The switch did not answer — try again in a minute."
  [ "${DRY:-}" = 1 ] && return 0
  cc=$(aws lambda get-function-concurrency --function-name "$fn" --query ReservedConcurrentExecutions --output text 2>/dev/null || echo None)
  [ "$cc" = "0" ] && die "Still closed. If this month's spend already passed the budget, the switch closes it again — run: bash flavius.sh status"
  ok "The arena is open."
  echo "If this month's real spend passes the budget again, the switch closes it until the 1st."; }

cmd_audit(){ set +e +o pipefail
  local since now; since=$(date -u -d '30 days ago' +%FT%TZ); now=$(date -u +%FT%TZ)
  say "1. DynamoDB tables named flavius-arena-Table-*"
  local own; own=$(aws cloudformation describe-stack-resource --stack-name "$STACK" --logical-resource-id Table --query StackResourceDetail.PhysicalResourceId --output text 2>/dev/null)
  case "$own" in None|null) own="";; esac
  aws cloudformation describe-stacks --stack-name "$STACK" --query 'Stacks[0].[CreationTime,LastUpdatedTime]' --output text 2>/dev/null | _mask | sed 's/^/  stack created / ; s/\t/   last updated /' || true
  local tl; tl=$(aws dynamodb list-tables --query 'TableNames[?starts_with(@, `flavius-arena-Table-`)]' --output text 2>/dev/null)
  if [ -z "$tl" ]; then echo "  $_NF"; fi
  local t d arn
  for t in $tl; do
    echo; echo "  table: $t"
    d=$(aws dynamodb describe-table --table-name "$t" --query 'Table.[CreationDateTime,ItemCount,TableSizeBytes,BillingModeSummary.BillingMode,DeletionProtectionEnabled,TableArn]' --output text 2>/dev/null)
    if [ -z "$d" ]; then echo "    $_NF"; continue; fi
    local cr ic sz bm dp; read -r cr ic sz bm dp arn <<EOF
$d
EOF
    echo "    created:    $cr"
    echo "    items:      $ic   (AWS refreshes this about every 6 hours)"
    echo "    size:       $(awk -v b="${sz:-0}" 'BEGIN{ if(b>=1048576) printf "%.1f MB",b/1048576; else printf "%.1f KB",b/1024 }')"
    echo "    billing:    ${bm:-PROVISIONED}"
    echo "    deletion protection: $dp"
    echo "    tags:       $(aws dynamodb list-tags-of-resource --resource-arn "$arn" --query 'Tags[].join(`=`,[Key,Value])' --output text 2>/dev/null | tr '\t' ' ')"
    if [ -n "$own" ] && [ "$t" = "$own" ]; then echo "    >> OWNED BY THE STACK"; else echo "    >> NOT in the stack (leftover?)"; fi
  done
  [ -n "$own" ] || echo "  (could not read which table the stack owns)"

  say "2. FR-Site resources (not made by this repo)"
  echo "  EventBridge rule onceWeek:"
  aws events describe-rule --name onceWeek --query '[State,ScheduleExpression]' --output text 2>/dev/null | _mask | sed 's/^/    state, schedule: / ; s/\t/  /' | grep . || echo "    $_NF"
  aws events list-targets-by-rule --rule onceWeek --query 'Targets[].Arn' --output text 2>/dev/null | tr '\t' '\n' | _mask | sed 's/^/    target: /' | grep -v 'target: $' || true
  echo "    invocations, last 30 days:    $(aws cloudwatch get-metric-statistics --namespace AWS/Events --metric-name Invocations --dimensions Name=RuleName,Value=onceWeek --start-time "$since" --end-time "$now" --period 2592000 --statistics Sum --query 'Datapoints[].Sum' --output text 2>/dev/null | tr '\t' ' ')   (blank = none recorded)"
  echo "    TriggeredRules, last 30 days: $(aws cloudwatch get-metric-statistics --namespace AWS/Events --metric-name TriggeredRules --dimensions Name=RuleName,Value=onceWeek --start-time "$since" --end-time "$now" --period 2592000 --statistics Sum --query 'Datapoints[].Sum' --output text 2>/dev/null | tr '\t' ' ')   (blank = none recorded)"

  echo; echo "  SNS topic FR-Updates:"
  local ta; ta=$(aws sns list-topics --query 'Topics[].TopicArn' --output text 2>/dev/null | tr '\t' '\n' | grep ':FR-Updates$' | head -1)
  if [ -z "$ta" ]; then echo "    $_NF"; else
    local subs; subs=$(aws sns list-subscriptions-by-topic --topic-arn "$ta" --query 'Subscriptions[].[Protocol,Endpoint]' --output text 2>/dev/null)
    echo "    subscriptions: $(printf '%s' "$subs" | grep -c .)"
    printf '%s\n' "$subs" | while IFS=$'\t' read -r pr ep; do [ -n "$pr" ] && echo "      $pr  ${ep:0:3}…"; done
    echo "    published, last 30 days: $(aws cloudwatch get-metric-statistics --namespace AWS/SNS --metric-name NumberOfNotificationsPublished --dimensions Name=TopicName,Value=FR-Updates --start-time "$since" --end-time "$now" --period 2592000 --statistics Sum --query 'Datapoints[].Sum' --output text 2>/dev/null | tr '\t' ' ')   (blank = none recorded)"
  fi

  echo; echo "  CodeConnections (name, provider, status):"
  local cc; cc=$(aws codeconnections list-connections --query 'Connections[].[ConnectionName,ProviderType,ConnectionStatus]' --output text 2>/dev/null) \
    || cc=$(aws codestar-connections list-connections --query 'Connections[].[ConnectionName,ProviderType,ConnectionStatus]' --output text 2>/dev/null)
  if [ -n "$cc" ]; then printf '%s\n' "$cc" | _mask | sed 's/\t/  ·  /g; s/^/    /'; else echo "    $_NF"; fi

  echo; echo "  IAM role FR-Git-role:"
  aws iam get-role --role-name FR-Git-role --query 'Role.[CreateDate,RoleLastUsed.LastUsedDate,RoleLastUsed.Region]' --output text 2>/dev/null | _mask | sed 's/^/    created, last used, region: / ; s/\t/  ·  /g' | grep . || echo "    $_NF"

  echo; echo "  Resources tagged Project=FR-Site:"
  local rs; rs=$(aws resourcegroupstaggingapi get-resources --tag-filters Key=Project,Values=FR-Site --query 'ResourceTagMappingList[].ResourceARN' --output text 2>/dev/null | tr '\t' '\n' | _mask)
  if [ -n "$rs" ]; then printf '%s\n' "$rs" | sed 's/^/    /'; else echo "    $_NF"; fi
  echo; echo "Nothing was changed. Paste this whole output to Claude."; }

# v1.15 (his 2a + 3a, 2026-10-28): a guarded ONE-OFF clean-up of what `audit` found. Every piece is checked again here (never trusted
# from an earlier audit), shown, and removed only after a typed y. Anything that fails a guard is left alone. The live site (bucket,
# CloudFront, certificate, Route 53 zone), the rule onceWeek and its Lambda (his 4a: keep) are never touched. DRY=1 shows the commands only.
_yn(){ local a; read -r -p "    $1 [y/N] " a </dev/tty || return 1; [ "${a,,}" = y ]; }
_instack(){ aws cloudformation describe-stack-resources --physical-resource-id "$1" --query 'StackResources[0].StackName' --output text 2>/dev/null | grep -v '^None$' | grep .; }
cmd_droptable(){ set +e +o pipefail
  local since now; since=$(date -u -d '30 days ago' +%FT%TZ); now=$(date -u +%FT%TZ)
  say "1. The leftover table (only if NOT in the stack AND empty)"
  local own; own=$(aws cloudformation describe-stack-resource --stack-name "$STACK" --logical-resource-id Table --query StackResourceDetail.PhysicalResourceId --output text 2>/dev/null)
  case "$own" in None|null) own="";; esac
  if [ -z "$own" ]; then echo "  could not read which table the stack owns — nothing done (no table is removed without that)"; else
    echo "  the stack's table: $own (kept)"
    local t n dp st found=0
    for t in $(aws dynamodb list-tables --query 'TableNames[?starts_with(@, `flavius-arena-Table-`)]' --output text 2>/dev/null); do
      [ "$t" = "$own" ] && continue; found=1; echo; echo "  table: $t"
      st=$(_instack "$t"); if [ -n "$st" ]; then echo "    kept: it belongs to the stack $st"; continue; fi
      n=$(aws dynamodb scan --table-name "$t" --select COUNT --max-items 1 --query Count --output text 2>/dev/null)
      [ "$n" = "0" ] || { echo "    kept: not empty (or not readable: ${n:-?})"; continue; }
      dp=$(aws dynamodb describe-table --table-name "$t" --query Table.DeletionProtectionEnabled --output text 2>/dev/null)
      [ "$dp" = "True" ] && { echo "    kept: deletion protection is on"; continue; }
      echo "    not in any stack · 0 items (scanned now)"
      if _yn "Delete the table $t?"; then run aws dynamodb delete-table --table-name "$t" --query TableDescription.TableStatus --output text >/dev/null \
        && { [ "${DRY:-}" = 1 ] || aws dynamodb wait table-not-exists --table-name "$t"; } && ok "table $t deleted" || echo "    the delete failed — nothing else changed"
      else echo "    kept"; fi
    done
    [ "$found" = 1 ] || echo "  no other flavius-arena-Table-* table (already gone)"
  fi

  say "2. SNS topic FR-Updates (only if nothing was published in 30 days)"
  local ta; ta=$(aws sns list-topics --query 'Topics[].TopicArn' --output text 2>/dev/null | tr '\t' '\n' | grep ':FR-Updates$' | head -1)
  if [ -z "$ta" ]; then echo "  not found (already gone)"; else
    local pub subs; pub=$(aws cloudwatch get-metric-statistics --namespace AWS/SNS --metric-name NumberOfNotificationsPublished --dimensions Name=TopicName,Value=FR-Updates --start-time "$since" --end-time "$now" --period 2592000 --statistics Sum --query 'Datapoints[].Sum' --output text 2>/dev/null)
    subs=$(aws sns list-subscriptions-by-topic --topic-arn "$ta" --query 'length(Subscriptions)' --output text 2>/dev/null)
    if [ -n "$(_instack "$ta")" ]; then echo "  kept: it belongs to a stack"
    elif [ -n "$pub" ] && [ "${pub%%.*}" != "0" ]; then echo "  kept: $pub published in the last 30 days"
    else echo "  0 published in 30 days · ${subs:-?} subscriber(s) (removed with it)"
      _yn "Delete the topic FR-Updates?" && { run aws sns delete-topic --topic-arn "$ta" && ok "FR-Updates deleted"; } || echo "    kept"; fi
  fi

  say "3. GitHub CodeConnections (only those no CodePipeline uses; each asked)"
  local svc=codeconnections cl; cl=$(aws codeconnections list-connections --provider-type-filter GitHub --query 'Connections[].[ConnectionArn,ConnectionName,ConnectionStatus]' --output text 2>/dev/null) \
    || { svc=codestar-connections; cl=$(aws codestar-connections list-connections --provider-type-filter GitHub --query 'Connections[].[ConnectionArn,ConnectionName,ConnectionStatus]' --output text 2>/dev/null); }
  if [ -z "$cl" ]; then echo "  none found (already gone, or no permission)"; else
    local used="" p
    for p in $(aws codepipeline list-pipelines --query 'pipelines[].name' --output text 2>/dev/null); do used="$used $(aws codepipeline get-pipeline --name "$p" --output json 2>/dev/null | grep -o '"ConnectionArn": *"[^"]*"' | cut -d'"' -f4)"; done
    local ca cn cs
    while IFS=$'\t' read -r ca cn cs; do [ -n "$ca" ] || continue; echo; echo "  connection: $cn · GitHub · $cs"
      case " $used " in *" $ca "*) echo "    kept: a CodePipeline uses it"; continue;; esac
      if _yn "Delete the connection $cn?"; then run aws "$svc" delete-connection --connection-arn "$ca" >/dev/null && ok "connection $cn deleted" || echo "    the delete failed"; else echo "    kept"; fi
    done <<<"$cl"
  fi

  say "4. IAM role FR-Git-role (only if unused for 30 days)"
  local lu; lu=$(aws iam get-role --role-name FR-Git-role --query 'Role.RoleLastUsed.LastUsedDate' --output text 2>/dev/null)
  if [ -z "$lu" ]; then echo "  not found (already gone)"
  elif [ "$lu" != "None" ] && [ "$(date -u -d "$lu" +%s 2>/dev/null || echo 9999999999)" -gt "$(date -u -d "$since" +%s)" ]; then echo "  kept: used on $lu"
  else
    local mp ip pr x; mp=$(aws iam list-attached-role-policies --role-name FR-Git-role --query 'AttachedPolicies[].PolicyArn' --output text 2>/dev/null)
    ip=$(aws iam list-role-policies --role-name FR-Git-role --query 'PolicyNames' --output text 2>/dev/null)
    pr=$(aws iam list-instance-profiles-for-role --role-name FR-Git-role --query 'InstanceProfiles[].InstanceProfileName' --output text 2>/dev/null)
    echo "  last used: ${lu/None/never} · policies: $(printf '%s ' $mp | _mask)$ip · instance profiles: ${pr:-none}"
    if _yn "Delete the role FR-Git-role (its policies are detached, the policies themselves are kept)?"; then
      for x in $mp; do run aws iam detach-role-policy --role-name FR-Git-role --policy-arn "$x"; done
      for x in $ip; do run aws iam delete-role-policy --role-name FR-Git-role --policy-name "$x"; done
      for x in $pr; do run aws iam remove-role-from-instance-profile --instance-profile-name "$x" --role-name FR-Git-role; done
      run aws iam delete-role --role-name FR-Git-role && ok "FR-Git-role deleted" || echo "    the delete failed"
    else echo "    kept"; fi
  fi
  say "5. The FR-Site pipeline policy (only your own policy *-Git-FR-pipeline, only if attached to nothing)"
  local pl; pl=$(aws iam list-policies --scope Local --query 'Policies[?ends_with(PolicyName, `-Git-FR-pipeline`)].[Arn,PolicyName,AttachmentCount]' --output text 2>/dev/null)
  if [ -z "$pl" ]; then echo "  not found (already gone)"; else
    local pa pn pc v
    while IFS=$'\t' read -r pa pn pc; do [ -n "$pa" ] || continue; echo; echo "  policy: $pn"
      [ "$pc" = "0" ] || { echo "    kept: attached to $pc role(s)/user(s)/group(s)"; continue; }
      echo "    attached to nothing"
      if _yn "Delete the policy $pn?"; then
        for v in $(aws iam list-policy-versions --policy-arn "$pa" --query 'Versions[?!IsDefaultVersion].VersionId' --output text 2>/dev/null); do run aws iam delete-policy-version --policy-arn "$pa" --version-id "$v"; done
        run aws iam delete-policy --policy-arn "$pa" && ok "policy $pn deleted" || echo "    the delete failed"
      else echo "    kept"; fi
    done <<<"$pl"
  fi
  echo; echo "Kept on purpose: the site (bucket, CloudFront, certificate, Route 53 zone) and the rule onceWeek → myStatsSteam."
  echo "Run  bash flavius.sh audit  to see what is left."; }

CMD="${1:-}"; shift || true
case "$CMD" in
  release) cmd_release "$@";; game) cmd_game "$@";; download) cmd_download "$@";; site) cmd_site "$@";; page) cmd_page "$@";; online) cmd_online "$@";; login) cmd_login;; signin) cmd_signin;; server) cmd_server "$@";; status) cmd_status;; audit) cmd_audit;; reopen) cmd_reopen;; droptable) cmd_droptable;; quota) lambda_quota;; budget) cost_tags;; beta) cmd_beta "$@";; update) cmd_update;; betaurl) bd=$(dist_id); printf 'https://%s/play-beta/index.html\n' "$(aws cloudfront get-distribution --id "$bd" --query Distribution.DomainName --output text)";; clean) cmd_clean;;
  *) sed -n '2,/^set -e/p' "$0" | grep '^#' | sed 's/^# \{0,1\}//';;
esac
