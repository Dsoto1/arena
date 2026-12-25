/* zoom18a-order-451.js — the specialist's before/after probe of module 451 (tools/ci/zoom18a.js on wip/claude-zoom18a), with its pages in another order:
   off, on, off, on, off, on, off. In Mac run 51810754321 (on, off, off, on) the board came to rest later with 451 on, but the first page of a run is
   slower in everything. Here the first page is a warm-up without the module, and every page with it stands between two without.
   A name for the Mac job, which passes no options. C9=<commit> (default: c9.txt beside this file) or C9DIR=<checkout> · ZPART=450|451|452 · ZROUNDS · ZORDER */
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const E=process.env,SHA=E.C9||fs.readFileSync(__dirname+'/c9.txt','utf8').trim();
let WT=E.C9DIR;
if(!WT){WT=path.join(os.tmpdir(),'c9-'+SHA.slice(0,8));
  if(!fs.existsSync(WT+'/flavius-arena.html')){execSync(`git fetch -q --depth 1 origin ${SHA}`,{stdio:'inherit'});execSync(`git worktree add -q --detach "${WT}" FETCH_HEAD`,{stdio:'inherit'})}}
E.PART=E.ZPART||'451';E.ROUNDS=E.ZROUNDS||'2';E.ORDER=E.ZORDER||'off,on,off,on,off,on,off';E.SECONDS='395';
process.argv[2]=WT+'/flavius-arena.html';
require(WT+'/tools/ci/zoom18a.js');
