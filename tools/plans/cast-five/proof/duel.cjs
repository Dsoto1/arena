// Run from a local staged game (preview.py ... varinius thraex [cato] --practice).
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const T=require(process.cwd()+'/tools/tests/_wait'),serve=require(process.cwd()+'/tools/perf95/serve');
const fs=require('node:fs');
const out=path.resolve(process.argv[2]||__dirname+'/proof');
const hero='Thraex',veteran=process.env.CATO==='1';
const frameByFrame=process.env.PROBE!=='1';
const sides=process.env.SIDES?.split(',').map(Number)||[3,7,2];
fs.mkdirSync(out,{recursive:true});
(async()=>{
const url=await serve(path.resolve('flavius-arena.html'));
assert(url.startsWith('http://127.0.0.1:'));
const b=await chromium.launch();
try{
const p=await b.newPage({viewport:{width:1540,height:1016},deviceScaleFactor:2,serviceWorkers:'block'});
p.setDefaultTimeout(90000);
const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin&&r.request().method()==='GET'?r.continue():r.abort());
await T.boot(p,{seed:439});
await p.goto(url);await T.ready(p,120000);
await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuShow()});
async function snap(name){await p.screenshot({path:out+'/'+name+'.jpg',quality:93,type:'jpeg'});console.log('shot',name)}
await p.evaluate(()=>{playNowMenu()});await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
await p.selectOption('#duel439cpu',veteran?'veteranus':'royalty');
await p.selectOption('#mBody #fighterDetail','ultra');
await p.locator('#mBtns button').filter({hasText:hero}).click();
await p.mouse.move(4,4);
await p.waitForFunction(()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase)&&!Fitted437.stats().loading&&!Fitted437.stats().pending);
await p.evaluate(async()=>{await __W.frames(4);draw()});
const sample=await p.evaluate(()=>S.players.map(p=>[p.name,p.cls,p.r,p.c,Fitted437.sample(p)]));
console.log('initial',JSON.stringify(sample));
assert.equal(sample[0][4].role,hero.toLowerCase());
assert.equal(sample[1][4].role,veteran?'cato':'varinius');
assert(sample.every(h=>h[4].changed===false),'Unexpected alternative gear');
console.log('setup',await p.evaluate(async()=>{
   const [a,b]=S.players;
   SPEED='slow';SETTINGS.cam88=false;
   a.r=6;a.c=7;b.r=5;b.c=7;
   S.busy=true;computeHL();HL.clear();
   Zoom444.manual(2.4,true);
   await __W.frames(18);draw();
   return [a.wR.key,a.wL?.key,a.wL?.usesLeft,b.wR.key,cv.width,cv.height,TW,TH,center(a.r,a.c),center(b.r,b.c),Fitted437.stats()];
}));
for(const side of sides){
 const sub=out+'/'+side;
 fs.mkdirSync(sub,{recursive:true});
 const check=await p.evaluate(async ({side,veteran})=>{
   const [a,b]=S.players;
   const dirs=[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]];
   const [r,c]=dirs[(side+2*ROT89.k)%8];
   b.r=a.r+r;b.c=a.c+c;
   a.wL=mkW(a.wL?.key||CLASSES[a.cls].L);
   an100Snap();
   computeHL();HL.clear();
   draw();
   SETTINGS.fighterDetail='classic';applySettings(false);
   SETTINGS.fighterDetail='ultra';applySettings(false);
   if(!await __W.until(()=>!Fitted437.stats().loading&&!Fitted437.stats().pending,'adjacent',60000))throw Error('Pages');
   await __W.frames(5);draw();
   const ca=center(a.r,a.c),cb=center(b.r,b.c);
   // Give the taller rudis room above the far fighter during the backswing.
   const high=veteran&&side===3;
   const w=1088,h=612,scale=Math.min(w/(3.58*TW),h/((high?2.27:2.03)*TW));
   const midx=(ca.x+cb.x)/2,midy=(ca.y+cb.y)/2-TW*([1,7].includes(side) ? .522 : high ? .48 : .419);
   const tile=cv.width/cv.getBoundingClientRect().width;
   const x=Math.round(midx*tile-w*.5*tile/scale),y=Math.round(midy*tile-h*.5*tile/scale);
   const wi=Math.round(w*tile/scale),he=Math.round(h*tile/scale);
   const sample=document.createElement('canvas');sample.width=w;sample.height=h;
   const g=sample.getContext('2d');
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   window.__grab=()=>{g.drawImage(cv,x,y,wi,he,0,0,w,h);return sample.toDataURL('image/jpeg',.975).split(',')[1]};
   return {poses:S.players.map(v=>Fitted437.sample(v)),bounds:[x,y,wi,he],board:[cv.width,cv.height],stats:Fitted437.stats()};
 },{side,veteran});
 console.log('setup',side,JSON.stringify(check));
 assert.equal(check.poses[0].face,side);
 assert.equal(check.poses[1].face,(side+4)%8);
 assert(check.poses.every(v=>!v.changed&&v.name==='idle'));
 assert(check.bounds.every((v,i)=>i>1||v>=0&&v+check.bounds[i+2]<=check.board[i]));
 const trace=[];
 for(const phase of [0,1]){
   const info=await p.evaluate(async phase=>{
     const p=S.players[phase],q=S.players[1-phase];
     const real=performance.now.bind(performance); window.__now=real()+680;performance.now=()=>window.__now;
     window.__start=window.__now;const pick=askW;
     askW=async function(v,kind){if(kind==='shieldRaise')return 1;return pick.apply(this,arguments)};
     const row='slash';
     try{
       an100Act(p,row);
       an100Slash(p,row,{w:p.wR,arm:'R'},{ref:q,r:q.r,c:q.c});
       window.__resolve=()=>hurt(q,'chest',1,{type:'player',p,w:p.wR},p.name);
       if(phase)await __resolve();
     } finally {askW=pick}
     draw();
     return [Fitted437.stats(),an100Pose(q,an100SrcFor(q,tokenForP(q))),q.wL?.usesLeft];
   },phase);
   console.log('start',phase,JSON.stringify(info));assert.equal(info[1].outcome,phase?'block':'pending');
   await p.waitForFunction(()=>!Fitted437.stats().pending&&!Fitted437.stats().loading);
   const initial=await p.evaluate(()=>Fitted437.stats().misses);
   const frames=frameByFrame?Array.from({length:72},(_,i)=>i*1000/30):[0,200,310,420,577,700,900,1217,1950,2350];
   for(let i=0;i<frames.length;i++){
     const t=frames[i];
     if(phase===0&&t>=391.5&&frames[i-1]<391.5){
       const outcome=await p.evaluate(async()=>{
         window.__now=window.__start+391.5;
         await __resolve();
         return an100Pose(S.players[1],an100SrcFor(S.players[1],tokenForP(S.players[1]))).outcome;
       });
       assert.equal(outcome,'hit');
     }
     const frame=await p.evaluate(t=>{
       window.__now=window.__start+t;
       const prior=AN100.trace;
       AN100.trace=[];
       let effects;
       try{draw();effects=AN100.trace.filter(row=>row.vfx)}
       finally{AN100.trace=prior}
       return {t,effects,poses:S.players.map(p=>Fitted437.sample(p)),bytes:__grab(),misses:Fitted437.stats().misses};
     },t);
     const {bytes,...data}=frame;trace.push({phase,...data});
     assert.equal(frame.misses,initial,'unexpected cold page');
     assert(frame.poses.every(v=>!v.changed));
     const attack=frame.poses[phase];
     const hasTip=attack.name==='attack' && attack.i>=4 && attack.i<=(phase===0||veteran?7:6);
     assert.equal(frame.effects.length,Number(hasTip),'Unexpected trail at '+t);
     if(hasTip){
       assert.equal(frame.effects[0].i,attack.i);
       assert.equal(frame.effects[0].face,attack.face);
       assert(frame.effects[0].tip.every(Number.isFinite));
     }
     assert.equal(frame.poses[0].face,side);
     assert.equal(frame.poses[1].face,(side+4)%8);
     if(t>=420&&t<450){
       assert.equal(frame.poses[phase].name,'attack');
       assert.equal(frame.poses[phase].i,6);
       assert.equal(frame.poses[1-phase].name,phase?'block':'hit');
       if(phase)assert.equal(frame.poses[0].i,6);
       if(side===sides[0])await snap(phase?'block':'strike');
     }
     fs.writeFileSync(sub+'/'+String(i+phase*frames.length).padStart(3,'0')+'.jpg',Buffer.from(bytes,'base64'));
   }
   await p.evaluate(()=>{delete performance.now;draw()});
 }
 fs.writeFileSync(sub+'/trace.json',JSON.stringify(trace,null,2));
 console.log('done',side);
}
assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
