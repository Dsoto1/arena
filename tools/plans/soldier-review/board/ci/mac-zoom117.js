// Is zooming in the beta slower than in the live game (REPORT 3.7)? The same match (Familia with eight) on the page of v1.17 and on this one: three pairs of zooms in your own walking
// turn, then zooming while the others act; then how long it takes until the picture is sharp again. The page and the pictures of v1.17 come from this repository's release branch, into a folder of its own (V117=<folder with that page>: none is fetched).
// WHERE=retina (default) or ipad, see mac-zoom117-ipad.js.
const {seq}=require('./_seq.js'),{execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.join(__dirname,'../../../../..'),where=process.env.WHERE||'retina',dir=process.env.V117||path.join(os.tmpdir(),'arena-v117'),PAGE=path.join(dir,'flavius-arena.html');
if(!fs.existsSync(PAGE)){const git=(...a)=>execFileSync('git',['-C',root,...a],{stdio:'pipe'});git('fetch','--depth','1','origin','refs/heads/release/v1.17');git('worktree','add','--detach',dir,'FETCH_HEAD')}
const env={SECS:'20',OWN:'3'},beta=['the beta','match-zoom.cjs',[where],env],live=['the live game, v1.17','match-zoom.cjs',[where],{...env,PAGE}];
const sharp=(t,e)=>[`until it is sharp, ${t}`,'settle.cjs',[where,2],{EV:'familia',...e}];
seq(`zooming, the live game against the beta, ${where==='ipad'?'iPad':'Mac'} size`,[live,beta,beta,live,sharp('the live game, v1.17',{PAGE}),sharp('the beta',{})]);
