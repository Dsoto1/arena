/* sharp-when.js — the lead's check of module 452 (review of wip/claude-zoom18a, section 10). Not a test of the game.
   After a zoom in, WHEN are the enlarged Classic figures sharp again, and how many paints did the zoom take, with 452 and with its kill switch?
   And is the picture at rest the same without renewing stone and sand (the module's own test renews them before it compares)?
   Classic look, the practice duel with two bears, a PC screen at 1. Four pages one after the other: 452 on, kill switch, kill switch, 452 on.
     node sharp-when.js             C9=<commit of wip/claude-zoom18a> (default: the commit named in c9.txt beside this file), or C9DIR=<an existing checkout of it> · REPS=5 (3 in WebKit, for the Mac job's time limit)
     SAF=1 forces Safari's code path in Chromium. PW_BROWSER=webkit on a Mac is the run that counts for Safari.
     WITH445=1 leaves Safari's two zoom modules (445, 447) on, as a player's Safari has them; the module's own test and the default here
     switch them off, so that every step of the zoom is painted. sharp-when-full.js is this file with WITH445=1 (the Mac job passes no options). */
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const SHA=process.env.C9||require('node:fs').readFileSync(__dirname+'/c9.txt','utf8').trim(),N=+process.env.REPS||(process.env.PW_BROWSER==='webkit'?3:5),SAF=process.env.SAF==='1',FULL=process.env.WITH445==='1';
let WT=process.env.C9DIR;
if(!WT){WT=path.join(os.tmpdir(),'c9-'+SHA.slice(0,8));
  if(!fs.existsSync(WT+'/flavius-arena.html')){execSync(`git fetch -q --depth 1 origin ${SHA}`,{stdio:'inherit'});execSync(`git worktree add -q --detach "${WT}" FETCH_HEAD`,{stdio:'inherit'})}}
const {chromium}=require(WT+'/tools/tests/_browser'),T=require(WT+'/tools/tests/_wait');
const page=WT+'/flavius-arena.html';
/* 445 and 447 off, so that every step is painted (as in the module's own test); SAF=1 forces Safari's code path in another engine */
const BASE={...(FULL?{}:{flavius_webkit445off:'1',flavius_wide447off:'1'}),...(SAF?{flavius_v107safariforce:'1'}:{})},OFF={...BASE,flavius_sharp452off:'1'};
const RUNS=[{name:'452 on, 1     ',ls:BASE},{name:'kill switch, 1',ls:OFF},{name:'kill switch, 2',ls:OFF},{name:'452 on, 2     ',ls:BASE}];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[Math.floor(s.length/2)]:0};
(async()=>{
 console.log('REPORT sharp-when · page of '+SHA.slice(0,8)+' · engine '+(process.env.PW_BROWSER||'chromium')+(SAF?' · Safari path forced':'')+(FULL?' · 445 and 447 left on, as a player has them':' · 445 and 447 off, as in the module\'s test'));
 const browser=await chromium.launch(),errs=[];
 try{
  const url=await require(WT+'/tools/perf95/serve')(page),out=[];
  for(const run of RUNS){
   const cx=await browser.newContext({viewport:{width:1366,height:880},deviceScaleFactor:1});const p=await cx.newPage();
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},run.ls);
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
   const r=await p.evaluate(async N=>{
     SPEED='pause';
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
     const pend=()=>typeof V111C!=='undefined'&&V111C.st&&V111C.st.sh?V111C.st.sh.pend:0;
     const moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||V103C.frame.raf||pend());
     const quiet=async()=>{const t=time();let still=0;while(time()-t<9000&&still<14){await frame();still=moving()?0:still+1}};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     /* per paint: the enlarged figures it drew, and how many of them are still soft when it ends */
     let cur=null,last={soft:0,n:0,t:0},paints=0,restAt=0,sentAt=0,lastMove=0,trace=null;
     const up=sh103Maybe;sh103Maybe=function(c,k){if(cur&&c&&k>V103C.sharpMin)cur.add(c);return up.apply(this,arguments)};
     const base=draw;draw=function(){const mine=!cur;if(mine)cur=new Set();
       const forced=mine&&!!Z100.force,t1=time(),tw=TW;
       try{return base.apply(this,arguments)}finally{if(mine){paints++;const f=[...cur];last={soft:f.filter(c=>c._sh103!==1&&c._sh103!==2).length,n:f.length,t:time()};
         if(forced&&!restAt)restAt=t1;if(!sentAt&&f.some(c=>c._sh103===3||c._sh103===2))sentAt=t1;if(TW!==tw||zoom444Active())lastMove=t1;
         if(trace)trace.push([Math.round(t1),Math.round(time()-t1),forced?'R':'-',TW!==tw?'size':'-',V103C.frame.n-V103C.frame.twAt,f.length,f.filter(c=>!c._sh103).length,f.filter(c=>c._sh103===3).length,f.filter(c=>c._sh103===2).length]);cur=null}}};
     const one=async gap=>{
       for(let i=0;i<14;i++){wheel(100);await frame()}await quiet();
       AN100CC.clear();BST100.cc.clear();
       const p0=paints,k0=typeof Sharp452!=='undefined'?Sharp452.stats.paints:0;let t0=0;restAt=sentAt=lastMove=0;
       for(let i=0;i<8;i++){wheel(-100);t0=time();if(i===7){restAt=sentAt=0;trace=[]}for(let k=0;k<gap;k++)await frame()}
       const pEnd=paints;let sharpAt=0,pSharp=0,still=0;const lim=time()+8000;
       while(time()<lim&&still<20){await frame();
         if(last.t>=t0&&last.n>0&&last.soft===0){if(!sharpAt){sharpAt=last.t;pSharp=paints}}else sharpAt=0;
         still=sharpAt&&!moving()?still+1:0}
       return {ms:sharpAt?Math.round(sharpAt-t0):-1,gesture:pEnd-p0,all:pSharp-p0,z:+(CAM.z||1).toFixed(2),n:last.n,look:(typeof Sharp452!=='undefined'?Sharp452.stats.paints:0)-k0,rest:restAt?Math.round(restAt-t0):-1,sent:sentAt?Math.round(sentAt-t0):-1,move:lastMove?Math.round(lastMove-t0):-1,trace:(()=>{const r=trace.map(v=>[v[0]-Math.round(t0),...v.slice(1)]);trace=null;return r})()};
     };
     const o={on:typeof Sharp452!=='undefined'&&Sharp452.on,webkitPath:!!P107S.webkit,w445:typeof WK445!=='undefined'&&!!WK445.on,w447:typeof Wide447!=='undefined'&&!!Wide447.on,fast:[],slow:[]};
     for(let i=0;i<N;i++)o.fast.push(await one(1));
     for(let i=0;i<N;i++)o.slow.push(await one(4));
     /* the picture at rest, as the player has it: nothing renewed. Then what the figures' state is, a plain paint, and a paint of everything. */
     await quiet();
     const grab=()=>{const d=ctx.getImageData(0,0,cv.width,cv.height).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s)};
     const figs=()=>{const m=new Set();const u2=sh103Maybe;sh103Maybe=function(c,k){if(c&&k>V103C.sharpMin)m.add(c);return u2.apply(this,arguments)};try{draw()}finally{sh103Maybe=u2}
       return [...m].map(c=>c.width+'x'+c.height+':'+(c._sh103||0)).join(' ')};
     o.picture=grab();o.w=cv.width;o.h=cv.height;o.state={soft:last.soft,n:last.n,ago:Math.round(time()-last.t),pend:pend()};
     o.figs=figs();await quiet();o.plain=grab();                       /* one more ordinary paint: does the picture change by itself? */
     await new Promise(r=>setTimeout(r,1500));draw();await quiet();o.late=grab();o.figsLate=figs();
     AR91.ver++;Z99.key='';Z99.cache=null;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}await quiet();
     o.renewed=grab();o.figsRenewed=figs();
     sh103Maybe=up;draw=base;return o;
   },N);
   await cx.close();out.push({run,r});
   const line=(k,a)=>`${k}: sharp after ${med(a.map(x=>x.ms))} ms (${Math.min(...a.map(x=>x.ms))} to ${Math.max(...a.map(x=>x.ms))}) · paints during the gesture ${med(a.map(x=>x.gesture))} · until sharp ${med(a.map(x=>x.all))} · of which 452's own delayed paint ${a.map(x=>x.look).join(',')} · last paint while the zoom moved at ${med(a.map(x=>x.move))} ms, the resting frame began at ${med(a.map(x=>x.rest))}, the paint that began the sharpening at ${med(a.map(x=>x.sent))} · figures ${a[0].n} · zoom ${a[0].z}`;
   console.log(`${run.name} on=${r.on} safariPath=${r.webkitPath} 445=${r.w445} 447=${r.w447}\n   a notch a frame   ${line('',r.fast)}\n   a notch in 4 frames${line('',r.slow)}`);
   console.log('   every paint after the last notch, last gesture (ms after the notch · ms it took · R = the resting frame · size = the size changed in it · paints since the size changed · enlarged figures: drawn, untouched, at the worker, sharp):\n      '+r.slow[r.slow.length-1].trace.map(v=>v.join(' ')).join('\n      '));
  }
  const W=out[0].r.w,buf=x=>Buffer.from(x,'base64');
  const cmp=(a,b)=>{const A=buf(a),B=buf(b);if(A.length!==B.length)return {t:'sizes differ',n:-1};let n=0,max=0,big=0,x0=1e9,y0=1e9,x1=-1,y1=-1;
    for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if(d){n++;if(d>max)max=d;if(d>24)big++;const q=i/4,x=q%W,y=(q-x)/W;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    return {n,max,big,box:n?[x0,y0,x1,y1]:null,t:`${n} of ${A.length/4} pixels differ (${(100*n/(A.length/4)).toFixed(3)} %), at most ${max} of 255, ${big} by more than 24`+(n?`, inside x ${x0} to ${x1}, y ${y0} to ${y1}`:'')}};
  /* how crisp a region is: the mean size of the brightness step between a pixel and its four neighbours (larger = crisper) */
  const crisp=(a,bx)=>{const A=buf(a),L=(x,y)=>{const i=(y*W+x)*4;return 0.299*A[i]+0.587*A[i+1]+0.114*A[i+2]};let s=0,k=0;
    for(let y=bx[1]+1;y<bx[3];y++)for(let x=bx[0]+1;x<bx[2];x++){s+=Math.abs(4*L(x,y)-L(x-1,y)-L(x+1,y)-L(x,y-1)-L(x,y+1));k++}return k?+(s/k).toFixed(2):0};
  const name=i=>out[i].run.name.trim(),pair=(i,j,k)=>cmp(out[i].r[k],out[j].r[k]);
  console.log('THE PICTURE AT REST, nothing renewed (as the player has it):');
  for(const [i,j] of [[0,1],[3,2],[1,2],[0,3],[0,2],[3,1]])console.log(`   ${name(i)} against ${name(j)}: ${pair(i,j,'picture').t}`);
  console.log('each page: its figures (size:state, 0 untouched, 1 or 2 done, 3 at the worker) · against one more plain paint · against a plain paint 1.5 s later · against a paint of everything:');
  for(let i=0;i<out.length;i++){const r=out[i].r;
    console.log(`   ${name(i)} · last paint before the picture: ${r.state.n} enlarged figures, ${r.state.soft} soft, ${r.state.ago} ms earlier · figures ${r.figs||'none drawn'} · later ${r.figsLate||'none drawn'} · after everything was painted anew ${r.figsRenewed||'none drawn'}`);
    console.log(`      against a plain paint: ${cmp(r.picture,r.plain).t}\n      against a plain paint 1.5 s later: ${cmp(r.picture,r.late).t}\n      against a paint of everything: ${cmp(r.picture,r.renewed).t}`)}
  console.log('after everything was painted anew:');
  for(const [i,j] of [[0,1],[3,2],[1,2],[0,3],[0,2],[3,1]])console.log(`   ${name(i)} against ${name(j)}: ${pair(i,j,'renewed').t}`);
  const far=[[0,1],[3,2],[1,2]].map(([i,j])=>pair(i,j,'picture')).filter(c=>c.n>200).sort((a,b)=>b.n-a.n)[0];
  if(far){const bx=far.box;console.log(`how crisp the region x ${bx[0]} to ${bx[2]}, y ${bx[1]} to ${bx[3]} is (larger = crisper):`);
    for(let i=0;i<out.length;i++)console.log(`   ${name(i)}: as the player has it ${crisp(out[i].r.picture,bx)} · 1.5 s later ${crisp(out[i].r.late,bx)} · everything painted anew ${crisp(out[i].r.renewed,bx)}`)}
  console.log('ERRS '+JSON.stringify(errs));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
