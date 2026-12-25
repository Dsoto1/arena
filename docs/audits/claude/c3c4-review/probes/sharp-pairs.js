/* sharp-pairs.js — the lead's diagnostic for module 452 (review of wip/claude-zoom18a, section 10). Not a test of the game.
   tsharp452 failed on WebKit as Apple builds it by ONE pixel of 493,696 ("the picture at rest is the same", run 51798975134), with every
   count right. Is that pixel the module's, or what two equal runs differ by there anyway?
   The scene and the steps are tsharp452's own (the specialist's). Four pages one after the other: 452 on, kill switch, kill switch, 452 on.
   Every pair is compared: on against off (the test's question), off against off and on against on (what equal runs differ by).
     node sharp-pairs.js            C9=<commit of wip/claude-zoom18a> (default: the commit named in c9.txt beside this file), or C9DIR=<an existing checkout of it>
     ROUNDS=2 repeats the four pages. PW_BROWSER=webkit on a Mac is the run that counts. */
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const SHA=process.env.C9||require('node:fs').readFileSync(__dirname+'/c9.txt','utf8').trim(),ROUNDS=+process.env.ROUNDS||1;
let DIR=process.env.C9DIR;
if(!DIR){DIR=path.join(os.tmpdir(),'c9-'+SHA.slice(0,8));
  if(!fs.existsSync(DIR+'/flavius-arena.html')){execSync(`git fetch -q --depth 1 origin ${SHA}`,{stdio:'inherit'});execSync(`git worktree add -q --detach "${DIR}" FETCH_HEAD`,{stdio:'inherit'})}}
const {chromium}=require(DIR+'/tools/tests/_browser'),T=require(DIR+'/tools/tests/_wait');
const page=DIR+'/flavius-arena.html';
const LIVE={flavius_webkit445off:'1',flavius_wide447off:'1'},OFF={...LIVE,flavius_sharp452off:'1'};
(async()=>{
 console.log('REPORT sharp-pairs · page of '+SHA.slice(0,8)+' · engine '+(process.env.PW_BROWSER||'chromium'));
 const browser=await chromium.launch(),errs=[];
 try{
  const url=await require(DIR+'/tools/perf95/serve')(page);
  const one=async(name,ls)=>{
   const cx=await browser.newContext({viewport:{width:1366,height:880},deviceScaleFactor:1});const p=await cx.newPage();
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='classic';applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.check('#duel439beasts');
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000))throw new Error('no practice match');
   await T.until(p,'curtain open',()=>performance.now()-CURTAIN.t0>CURTAIN.dur+200);await T.spritesReady(p);
   const r=await p.evaluate(async()=>{
     SPEED='pause';
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
     const moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||V103C.frame.raf||V111C.st.sh.pend);
     const quiet=async()=>{const t=time();let still=0;while(time()-t<9000&&still<14){await frame();still=moving()?0:still+1}};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const clean=()=>{AN100CC.clear();BST100.cc.clear()},o={on:Sharp452.on,webkitPath:!!P107S.webkit};
     let rec=null;const base=draw;draw=function(){const v=base.apply(this,arguments);if(rec)rec.push({again:!!V103C.frame.raf,moving:zoom103Moving()});return v};
     for(let i=0;i<14;i++){wheel(100);await frame()}await quiet();clean();
     rec=[];for(let i=0;i<8;i++){wheel(-100);for(let k=0;k<4;k++)await frame()}
     const moved=rec.filter(d=>d.moving);o.paints=rec.length;o.again=moved.filter(d=>d.again).length;rec=null;
     await quiet();o.z=+(CAM.z||1).toFixed(2);draw();await quiet();
     const grab=()=>{const d=ctx.getImageData(0,0,cv.width,cv.height).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s)};
     /* as the player has it, nothing renewed */
     o.asIs=grab();
     /* as the test compares it: stone and sand renewed */
     AR91.ver++;Z99.key='';Z99.cache=null;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}await quiet();
     o.renewed=grab();
     /* the same once more, without anything in between: does a page differ from itself? */
     AR91.ver++;Z99.key='';Z99.cache=null;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}await quiet();
     o.again2=grab();o.w=cv.width;o.h=cv.height;draw=base;return o;
   });
   await cx.close();console.log(`${name}: 452 on ${r.on} · Safari path ${r.webkitPath} · paints for 8 notches ${r.paints} · asked-for paints ${r.again} · zoom ${r.z} · canvas ${r.w}x${r.h}`);return {name,r};
  };
  const cmp=(a,b,W)=>{const A=Buffer.from(a,'base64'),B=Buffer.from(b,'base64');if(A.length!==B.length)return 'sizes differ';let n=0,max=0,big=0;const at=[];
    for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if(d){n++;if(d>max)max=d;if(d>8)big++;if(at.length<4)at.push(`(${i/4%W},${Math.floor(i/4/W)}) ${A[i]},${A[i+1]},${A[i+2]} / ${B[i]},${B[i+1]},${B[i+2]}`)}}
    return `${n} of ${A.length/4} differ · at most ${max} of 255 · ${big} by more than 8${at.length?' · '+at.join(' ; '):''}`};
  for(let k=0;k<ROUNDS;k++){
   const P=[];for(const [n,ls] of [['on  1',LIVE],['off 1',OFF],['off 2',OFF],['on  2',LIVE]])P.push(await one(n,ls));
   const W=P[0].r.w,pair=(i,j,key)=>cmp(P[i].r[key],P[j].r[key],W);
   console.log(`round ${k+1} · stone and sand renewed (what the test compares):`);
   console.log('   on 1 against off 1   '+pair(0,1,'renewed'));console.log('   on 2 against off 2   '+pair(3,2,'renewed'));
   console.log('   off 1 against off 2  '+pair(1,2,'renewed'));console.log('   on 1 against on 2    '+pair(0,3,'renewed'));
   console.log('   each page against itself, renewed twice: '+P.map(x=>x.name.trim()+' '+cmp(x.r.renewed,x.r.again2,W).split(' · ')[0]).join(' ; '));
   console.log(`round ${k+1} · as the player has it (nothing renewed):`);
   console.log('   on 1 against off 1   '+pair(0,1,'asIs'));console.log('   on 2 against off 2   '+pair(3,2,'asIs'));
   console.log('   off 1 against off 2  '+pair(1,2,'asIs'));console.log('   on 1 against on 2    '+pair(0,3,'asIs'));
  }
  console.log('ERRS '+JSON.stringify(errs));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
