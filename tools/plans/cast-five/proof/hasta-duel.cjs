// Run in a local preview.py ... trajan cato --practice build. The two takes
// per view are independent, scripted contacts in Practice. Validate targets
// with the game before driving its animation and chest damage at known beats.
// Sample at 30 fps. Encode 2, 1, 3 in that order at 24 fps (18 seconds).
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const T=require(process.cwd()+'/tools/tests/_wait'),serve=require(process.cwd()+'/tools/perf95/serve');
const fs=require('node:fs');
const out=path.resolve(process.argv[2]||'hasta-proof');
const sides=process.env.SIDES?.split(',').map(Number)||[2,1,3];
const frames=process.env.PROBE==='1'
  ? [...Array.from({length:14},(_,i)=>i),15,16,17,21,25,27,37,58,71]
  : Array.from({length:72},(_,i)=>i);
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
 await p.evaluate(async()=>{
   while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
   SETTINGS.briefing=SETTINGS.rulePops=false;
   menuShow();playNowMenu();
 });
 await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
 await p.selectOption('#duel439cpu','veteranus');
 await p.selectOption('#mBody #fighterDetail','ultra');
 await p.locator('#mBtns button').filter({hasText:'Trajan'}).click();
 await p.mouse.move(4,4);
 await p.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
   ['choice','action'].includes(S.phase)&&!Fitted437.stats().loading&&!Fitted437.stats().pending);
 const initial=await p.evaluate(async()=>{
   await __W.frames(4);draw();
   SPEED='slow';SETTINGS.cam88=false;SETTINGS.fx=true;
   S.busy=true;computeHL();HL.clear();
   Zoom444.manual(2.4,true);
   await __W.frames(18);draw();
   window.__clock=performance.now.bind(performance);
   return S.players.map(v=>[Fitted437.sample(v).role,v.wR.key,!!v.wL]);
 });
 assert.deepEqual(initial,[['trajan','hasta',false],['cato','rudis',false]]);
 for(const side of sides){
   const sub=out+'/'+side,trace=[];
   fs.mkdirSync(sub,{recursive:true});
   for(const phase of [0,1]){
     const attacker=phase===1&&side!==1?1:0,distance=2-phase;
     const check=await p.evaluate(async ({side,distance,attacker})=>{
       const [a,b]=S.players;
       const dirs=[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]];
       const [dr,dc]=dirs[(side+2*ROT89.k)%8];
       a.r=6;a.c=6;b.r=a.r+dr*distance;b.c=a.c+dc*distance;
       // Independent takes. Zero the drawing interpolation at the cut.
       for(const v of S.players)AN100.st.delete(v);
       an100Snap();computeHL();HL.clear();draw();
       SETTINGS.fighterDetail='classic';applySettings(false);
       SETTINGS.fighterDetail='ultra';applySettings(false);
       if(!await __W.until(()=>!Fitted437.stats().loading&&!Fitted437.stats().pending,'fighters',60000))throw Error('Pages');
       await __W.frames(5);draw();
       const sources=S.players.map(p=>attackSources(p).find(s=>s.arm==='R'&&!s.thr&&s.w===p.wR));
       const targets=S.players.map((p,i)=>targetsFor(p,sources[i]).find(t=>t.ref===S.players[1-i]));
       const v=S.players[attacker],q=S.players[1-attacker],src=sources[attacker],target=targets[attacker];
       if(!target||cheb(v,q)!==distance||missileOf(src,distance))throw Error('Illegal or ranged attack');
       const row=attacker?'slash':an100AtkRow(v,src,target);
       window.__strike=()=>{
         window.__start=window.__now=performance.now()+680;
         performance.now=()=>window.__now;
         an100Act(v,row);an100Slash(v,row,src,target);
         draw();
         return an100Pose(q,an100SrcFor(q,tokenForP(q))).outcome;
       };
       window.__resolve=async()=>{
         window.__now=window.__start+391.5;
         await hurt(q,'chest',1,{type:'player',p:v,w:src.w},v.name);
         return an100Pose(q,an100SrcFor(q,tokenForP(q))).outcome;
       };
       // Keep the butt behind Trajan and the full height of both weapons
       // inside a fixed crop. Never move the camera during a take.
       const ca=center(a.r,a.c),cb=center(b.r,b.c),w=1088,h=612;
       const top=Math.min(ca.y-1.69*TW,cb.y-(attacker?1.66:1.4)*TW);
       const bottom=Math.max(ca.y,cb.y)+.31*TW;
       const scale=Math.min(w/(cb.x-ca.x+1.94*TW),h/(bottom-top));
       const midx=(ca.x+cb.x)/2-.135*TW,midy=(top+bottom)/2;
       const tile=cv.width/cv.getBoundingClientRect().width;
       const x=Math.round((midx-w*.5/scale)*tile),y=Math.round((midy-h*.5/scale)*tile);
       const wi=Math.round(w*tile/scale),he=Math.round(h*tile/scale);
       const sample=document.createElement('canvas');sample.width=w;sample.height=h;
       const g=sample.getContext('2d');
       g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
       window.__grab=()=>{g.drawImage(cv,x,y,wi,he,0,0,w,h);return sample.toDataURL('image/jpeg',.975).split(',')[1]};
       return {legal:targets.map(Boolean),row,poses:S.players.map(v=>Fitted437.sample(v)),
         bounds:[x,y,wi,he],board:[cv.width,cv.height],tiles:[[a.r,a.c],[b.r,b.c]]};
     },{side,distance,attacker});
     console.log('setup',side,phase,JSON.stringify(check));
     assert.deepEqual(check.legal,[true,distance===1]);
     assert.equal(check.row,attacker?'slash':'thrust');
     assert.equal(check.poses[0].face,side);
     assert.equal(check.poses[1].face,(side+4)%8);
     assert(check.poses.every(v=>!v.changed&&v.name==='idle'));
     assert(check.bounds.every((v,i)=>i>1||v>=0&&v+check.bounds[i+2]<=check.board[i]));
     assert.equal(await p.evaluate(()=>__strike()),'pending');
     await p.waitForFunction(()=>!Fitted437.stats().pending&&!Fitted437.stats().loading);
     const misses=await p.evaluate(()=>Fitted437.stats().misses);
     const visible=new Set();
     for(const i of frames){
       if(i===12)assert.equal(await p.evaluate(()=>__resolve()),'hit');
       const frame=await p.evaluate(t=>{
         window.__now=window.__start+t;
         const prior=AN100.trace;
         AN100.trace=[];
         let effects;
         try{draw();effects=AN100.trace.filter(row=>row.vfx)}
         finally{AN100.trace=prior}
         return {t,effects,poses:S.players.map(p=>Fitted437.sample(p)),bytes:__grab(),misses:Fitted437.stats().misses};
       },i*1000/30);
       const {bytes,...data}=frame,index=i+phase*72;
       trace.push({phase,index,attacker,distance,...data});
       assert.equal(frame.misses,misses,'unexpected cold page');
       assert(frame.poses.every(v=>!v.changed));
       const attack=frame.poses[attacker];
       const hasTip=attack.name==='attack'&&attack.i>=4&&attack.i<=(attacker?7:6);
       assert.equal(frame.effects.length,Number(hasTip),'Unexpected trail at '+index);
       if(hasTip){
         const fx=frame.effects[0];
         assert.equal(fx.vfx,check.row);
         assert.equal(fx.i,attack.i);
         assert.equal(fx.face,attack.face);
         assert(fx.tip.every(Number.isFinite));
         visible.add(attack.i);
       }
       assert.equal(frame.poses[0].face,side);
       assert.equal(frame.poses[1].face,(side+4)%8);
       if(i===13){
         assert.equal(attack.name,'attack');
         assert.equal(attack.i,6);
         assert.equal(frame.poses[1-attacker].name,'hit');
         const name=side===2?(phase?'counter':'strike'):side===1&&phase?'short':null;
         if(name)await p.screenshot({path:out+'/'+name+'.jpg',quality:93,type:'jpeg'});
       }
       fs.writeFileSync(sub+'/'+String(index).padStart(3,'0')+'.jpg',Buffer.from(bytes,'base64'));
     }
     assert.deepEqual([...visible],attacker?[4,5,6,7]:[4,5,6]);
     await p.evaluate(()=>{
       // Advance normally while loading, even if a probe took less than
       // the duration of the sequence it just sampled.
       const offset=window.__now-window.__clock();
       performance.now=()=>window.__clock()+offset;
       draw();
     });
   }
   fs.writeFileSync(sub+'/trace.json',JSON.stringify(trace,null,2));
   console.log('done',side,trace.length);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
