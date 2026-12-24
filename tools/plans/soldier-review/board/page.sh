#!/bin/sh
# A page with the experiments loaded, for running the game's own tests against them. Never committed, never shipped.
#   sh page.sh <out dir> e1-amph.js,e2-settle.js,…      then: node tools/tests/tcover448.js <out dir>/flavius-arena.html
out=$1; here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../../../.." && pwd); mkdir -p "$out"; rm -f "$out/assets"; ln -s "$root/assets" "$out/assets"
python3 - "$root/flavius-arena.html" "$out/flavius-arena.html" "$here/experiments" "$2" <<'PY'
import sys
src,dst,d,names=sys.argv[1:];s=open(src,encoding='utf8').read();i=s.rindex('</body>') if '</body>' in s else len(s)
add=''.join('<script>/*EXP %s*/\n%s\n</script>\n'%(n,open(d+'/'+n,encoding='utf8').read()) for n in names.split(',') if n)
open(dst,'w',encoding='utf8').write(s[:i]+add+s[i:]);print('page',dst,'+',len(add),'bytes')
PY
