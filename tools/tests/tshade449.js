/* tshade449 — 449-shade: the far shade follows the masonry (A12-shade). 409's depth pass used to start on ONE screen row, which
   showed as a straight edge across the two galleries and the landing behind Flavius's banner.
   What 409 + 449 bake is read straight off a blank canvas (v108Static(g,night) = the content of 192's light layer and of the night
   grade), so no crowd, torch or banner animation is in the way; three bakes are compared pixel by pixel:
     BASE = 409 without its far darkening (strength 0), OLD = 409 alone (449 off), NEW = 449 on.   "shaded" = differs from BASE.
   Checked on every turn of the board, by day and by night, on a desktop and a 390 px phone (Safari path):
     1 the comparison sees the fault: OLD starts its shade on one row across the whole picture;
     2 NEW has no straight horizontal start of shade anywhere;
     3 the open landing is clear: nothing shaded on the board's axis, nothing at or above the old row inside the opening;
     4 firm contact at the stone: the arcaded wall is shaded right up to the gallery lip (above the old row too), nothing above the lip;
     5 the game's far benches keep exactly their old shade, inside the opening and beside it (on WebKit as Apple builds it:
       within 1 of 255 a channel, see DITHER below);
     6 the walkway's shade runs out into the landing over the feather width and no further.
   Once, on the desktop: the kill switch page bakes exactly what OLD does; with the surround off 449 stays out (NEW = OLD); the seats
   above the lip are shaded again with SHADE449K.rows = 1; and the REAL canvas changes on the landing (the bake reaches the screen).
   Timing is never asserted. */
const assert=require('node:assert/strict');
const {chromium,engine}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
/* How far one gradient may differ when it is painted through two different shapes. Chromium and Linux WebKit paint it byte for byte
   the same, so check 5 is exact there. WebKit on Apple's own drawing code DITHERS gradients: the same gradient through another
   shape comes out 1 of 255 higher or lower in a channel in about a third of the pixels, as often up as down, and the same way
   every time the same shape is painted (measured on GitHub's Mac runner with tools/ci/shadepix449.js, run 51696849356: of 1,574
   bench pixels inside the opening 1,116 identical, 233 one lower, 225 one higher, none further off). Compared as stored
   (premultiplied), because a read-back divides by the strength and turns 1 into 6 or more at these strengths. */
const DITHER=engine==='webkit'&&process.platform==='darwin'?1:0;
const RUNS=[
  {name:'desktop',ctx:{viewport:{width:1366,height:880},deviceScaleFactor:1},ls:{},extra:true},
  {name:'phone, Safari path',ctx:{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true},ls:{flavius_v107safariforce:'1'}},
  {name:'desktop, 449 off',ctx:{viewport:{width:1366,height:880},deviceScaleFactor:1},ls:{flavius_shade449off:'1'},off:true},
];
/* in the page: the three bakes and what they show (returns numbers only) */
const probe=async o=>{
  const W=Math.round(cv.width/(window.devicePixelRatio||1)),H=Math.round(cv.height/(window.devicePixelRatio||1));
  const bake=night=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
    v108Static(g,!!night);return g.getImageData(0,0,W,H).data};
  const hash=d=>{let h=2166136261;for(let i=0;i<d.length;i++){h^=d[i];h=Math.imul(h,16777619)}return h>>>0};
  const was=SHADE449.on,far=V108K.farDark,night=!!o.night;
  SHADE449.on=false;V108K.farDark=0;const BASE=bake(night);V108K.farDark=far;const OLD=bake(night);
  if(o.hashOnly){SHADE449.on=was;return {W,H,old:hash(OLD),on:was}}
  SHADE449.on=true;const NEW=bake(night);
  let ROWS=null,NOAMPH=null;
  if(o.extra){SHADE449K.rows=1;ROWS=bake(night);SHADE449K.rows=0;const a=AMPH111.on;AMPH111.on=false;NOAMPH=bake(night);AMPH111.on=a}
  SHADE449.on=was;
  const dif=(A,i)=>A[i]!==BASE[i]||A[i+1]!==BASE[i+1]||A[i+2]!==BASE[i+2]||A[i+3]!==BASE[i+3];
  const mask=A=>{const M=new Uint8Array(W*H);for(let p=0,i=0;p<W*H;p++,i+=4)M[p]=dif(A,i)?1:0;return M};
  const MO=mask(OLD),MN=mask(NEW);
  const G=SHADE449G,K=SHADE449K,mid=ar91Mid();let yT=1e9;
  for(let si=0;si<8;si++)for(const [r,c] of secQuad(si,3.4,3.4))yT=Math.min(yT,pt(r,c).y-TW*0.3);
  const ax=isoFix(0,0).x,xL=shade449L(-(G.LH+G.vWall-G.cut),G.yFloor,G.vWall).x,xR=2*ax-xL,w=K.feather*TW;
  const at=(M,x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<W&&y<H?M[y*W+x]:-1};
  const same=(A,B,x,y)=>{const i=(Math.round(y)*W+Math.round(x))*4;return A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2]&&A[i+3]===B[i+3]};
  /* the largest difference between two bakes at one pixel, in the stored (premultiplied) bytes: strength and the three colours */
  const apart=(A,B,x,y)=>{const i=(Math.round(y)*W+Math.round(x))*4,a=A[i+3],b=B[i+3];let m=Math.abs(a-b);
    for(let k=0;k<3;k++)m=Math.max(m,Math.abs(Math.round(A[i+k]*a/255)-Math.round(B[i+k]*b/255)));return m};
  /* the longest run of "shade starts on this row" along any one row above the board's middle */
  const edge=M=>{let best=0,row=-1;for(let y=1;y<Math.min(H,Math.ceil(mid.y));y++){let n=0;for(let x=0;x<W;x++)if(M[y*W+x]&&!M[(y-1)*W+x])n++;if(n>best){best=n;row=y}}return {best,row}};
  const first=(M,x)=>{x=Math.round(x);for(let y=0;y<H;y++)if(M[y*W+x])return y;return H};
  const count=(M,x)=>{x=Math.round(x);let n=0;for(let y=0;y<H;y++)n+=M[y*W+x];return n};
  const cols=[];for(let i=1;i<=9;i++)cols.push(xL+w+2+(xR-xL-2*w-4)*i/10);
  /* the far benches: the middle of the lowest tread of each far section, once inside the opening (near the corner) and once beside it */
  const bench=[];for(let si=0;si<8;si++){const q=secQuad(si,1.35,1.82).map(([r,c])=>pt(r,c));if((q[0].y+q[1].y+q[2].y+q[3].y)/4>=mid.y)continue;
    for(const f of [0.2,0.5,0.8]){const x=(q[0].x+(q[1].x-q[0].x)*f+q[3].x+(q[2].x-q[3].x)*f)/2,y=(q[0].y+(q[1].y-q[0].y)*f+q[3].y+(q[2].y-q[3].y)*f)/2;
      bench.push({x,y,in:x>xL+w+2&&x<xR-w-2,old:at(MO,x,y),on:at(MN,x,y),same:same(OLD,NEW,x,y),apart:apart(OLD,NEW,x,y)})}}
  /* the arcaded wall near each gallery's end: high on the wall, below the lip, and a point above the lip */
  const mir=p=>({x:2*ax-p.x,y:p.y});const wall=[];
  for(const side of [0,1]){const f=p=>side?mir(p):p;const a=f(shade449L(-4.6,1.3,G.vWall)),b=f(shade449L(-4.6,G.yLip+0.25,G.vLip)),c=f(shade449L(-4.6,0.5,G.vWall));
    wall.push({side,above:a.y<yT-2,hi:at(MN,a.x,a.y),hiOld:at(MO,a.x,a.y),lo:at(MN,c.x,c.y),over:at(MN,b.x,b.y),overRows:ROWS?at(mask(ROWS),b.x,b.y):-1})}
  /* the feather: shade inside the first half of its width on the landing side of each gallery end, none beyond it (down to the benches) */
  const fe=[];for(const side of [-1,1]){const x0=side<0?xL:xR,xin=x0-side*w*0.3,xout=x0-side*(w+2);
    fe.push({in:count(MN,xin)>0,out:first(MN,xout),outBench:first(MN,xout)>yT+1})}
  return {W,H,TW,yT,mid:mid.y,xL,xR,w,rot:ROT89.k,tiers:ar91Tiers(),amph:shade449Amph(),
    oldEdge:edge(MO),newEdge:edge(MN),axisOld:count(MO,ax),axisNew:count(MN,ax),
    cols:cols.map(x=>({x:Math.round(x),first:first(MN,x),firstOld:first(MO,x)})),bench,wall,fe,
    old:hash(OLD),new:hash(NEW),noamph:NOAMPH?hash(NOAMPH):0,ms:SHADE449.st.ms}};
(async()=>{
 const browser=await chromium.launch();
 try{
  const url=await require('../perf95/serve')(page);let oldHash=null,oldSize=null;
  for(const run of RUNS){
   const cx=await browser.newContext(run.ctx);const p=await cx.newPage();const errs=[];
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(ls=>{for(const k in ls)localStorage.setItem(k,ls[k])},run.ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
   await p.evaluate(()=>{SPEED='pause'});
   if(run.off){
     const r=await p.evaluate(probe,{hashOnly:true});
     assert.equal(r.on,false,'the kill switch turns 449 off at load');
     assert.deepEqual([r.W,r.H],oldSize,'same picture size as the desktop run');
     assert.equal(r.old,oldHash,'kill switch: the page bakes exactly what 409 alone bakes');
     console.log(`${run.name}: SHADE449.on false, bake identical to 409 alone (${r.old})`);
     assert.deepEqual(errs,[],run.name+' page errors');await cx.close();continue;
   }
   assert.equal(await p.evaluate(()=>SHADE449.on&&shade449Amph()),true,run.name+': 449 on and the surround drawn');
   const k0=await p.evaluate(()=>ROT89.k);
   for(const night of [false,true])for(let k=0;k<4;k++){
     if(night&&k!==k0&&k!==(k0+2)%4)continue;                       /* night: the home turn and the opposite one */
     await p.evaluate(k=>{window.__rw=window.__rw||rot89Want;rot89Want=()=>k;draw()},k);
     const r=await p.evaluate(probe,{night,extra:!!run.extra&&!night&&k===k0});
     const tag=`${run.name}, turn ${k}${night?', night':''}`;
     assert.equal(r.rot,k,tag+': the board turned');assert.equal(r.amph,true,tag);
     /* 1 */ assert(r.oldEdge.best>=r.W*0.9&&Math.abs(r.oldEdge.row-r.yT)<=2,`${tag}: 409 alone starts its shade on one row (${JSON.stringify(r.oldEdge)}, row ${r.yT.toFixed(1)}, width ${r.W})`);
     /* 2 */ assert(r.newEdge.best<=Math.max(12,r.W*0.06),`${tag}: no straight start of shade (${JSON.stringify(r.newEdge)} of ${r.W})`);
     /* 3 */ assert(r.axisOld>=r.TW*0.25,`${tag}: 409 alone shades the landing on the axis (${r.axisOld} rows)`);
             assert.equal(r.axisNew,0,tag+': nothing shaded on the axis (landing, corner floor, box, banner)');
             for(const c of r.cols){assert(c.firstOld<=r.yT+2,`${tag}: 409 alone shades column ${c.x} from the old row`);
               assert(c.first>r.yT+1,`${tag}: inside the opening nothing is shaded at or above the old row (column ${c.x}: ${c.first} vs ${r.yT.toFixed(1)})`)}
     /* 4 */ for(const wl of r.wall){const s=wl.side?'right':'left';
               assert.equal(wl.above,true,`${tag}: the ${s} wall sample lies above the old row`);
               assert.equal(wl.hiOld,0,`${tag}: 409 alone left the ${s} wall bare above its row`);
               assert.equal(wl.hi,1,`${tag}: the ${s} wall is shaded up to the lip`);assert.equal(wl.lo,1,`${tag}: the ${s} wall is shaded low down`);
               assert.equal(wl.over,0,`${tag}: nothing shaded above the ${s} lip`)}
     /* 5 */ assert(r.bench.length>=6&&r.bench.some(b=>b.in)&&r.bench.some(b=>!b.in),tag+': bench samples inside the opening and beside it');
             for(const b of r.bench){assert.equal(b.old,1,tag+': 409 alone shades the far benches');
               assert(DITHER?b.apart<=DITHER:b.same,`${tag}: the far bench at ${Math.round(b.x)},${Math.round(b.y)} keeps ${DITHER?'its shade within '+DITHER+' of 255 (this engine dithers gradients)':'exactly its shade'} (${b.in?'in the opening':'beside it'}; apart by ${b.apart})`)}
     /* 6 */ for(const f of r.fe){assert.equal(f.in,true,tag+': the walkway shade runs into the landing (feather)');
               assert.equal(f.outBench,true,`${tag}: past the feather the landing is clear (${f.out} vs ${r.yT.toFixed(1)})`)}
     if(run.extra&&!night&&k===k0){
       oldHash=r.old;oldSize=[r.W,r.H];
       assert.notEqual(r.new,r.old,'449 changes the bake');
       assert.equal(r.noamph,r.old,'surround off: 449 stays out of the way (409 alone)');
       for(const wl of r.wall)assert.equal(wl.overRows,1,'rows = 1: the seats above the lip are shaded again');
     }
     console.log(`${tag}: old start of shade ${r.oldEdge.best}/${r.W} px on row ${r.oldEdge.row} · new longest ${r.newEdge.best} px · axis ${r.axisOld} → ${r.axisNew} rows · ${r.tiers} tiers · bake ${r.ms.toFixed(2)} ms`);
   }
   await p.evaluate(()=>{rot89Want=window.__rw;draw()});
   /* the bake reaches the screen: the real canvas on the landing, just below the old row, 449 on against off */
   if(run.extra){
     const scr=async on=>{const n0=await p.evaluate(on=>{const n=V108.st.bakeDay;SHADE449.set(on);return n},on);
       assert(await T.until(p,'light layer baked again',n=>V108.st.bakeDay>n&&!Z100.st&&!zoom444Active(),n0,20000));
       return p.evaluate(async()=>{await __W.frames(2);draw();
         const d=window.devicePixelRatio||1,G=SHADE449G,ax=isoFix(0,0).x,xL=shade449L(-(G.LH+G.vWall-G.cut),G.yFloor,G.vWall).x,w=SHADE449K.feather*TW;let yT=1e9;
         for(let si=0;si<8;si++)for(const [r,c] of secQuad(si,3.4,3.4))yT=Math.min(yT,pt(r,c).y-TW*0.3);
         const band=(y0,y1)=>{const x0=Math.round((xL+w+2)*d),x1=Math.round((2*ax-xL-w-2)*d),a=Math.round(y0*d),b=Math.round(y1*d);
           const D=ctx.getImageData(x0,a,x1-x0,b-a).data;let s=0;for(let i=0;i<D.length;i+=4)s+=D[i]+D[i+1]+D[i+2];return s/(D.length/4*3)};
         return {below:band(yT+2,yT+TW*0.16),above:band(yT-TW*0.16,yT-2)}})};
     const off=await scr(false),on=await scr(true);
     assert(on.below-off.below>=3,`the landing just below the old row is brighter on screen (${off.below.toFixed(1)} → ${on.below.toFixed(1)})`);
     assert(Math.abs(on.above-off.above)<1,`nothing changes above the old row inside the opening (${off.above.toFixed(1)} → ${on.above.toFixed(1)})`);
     console.log(`${run.name}, on screen: below the old row ${off.below.toFixed(1)} → ${on.below.toFixed(1)}, above ${off.above.toFixed(1)} → ${on.above.toFixed(1)}`);
   }
   assert.deepEqual(errs,[],run.name+' page errors');
   await cx.close();
  }
  console.log('tshade449 OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
