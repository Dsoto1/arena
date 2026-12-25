// The picture at rest after the first zoom of a turn, against the next drawing of the same view, every pixel. Nothing else is drawn or read before that: move-look.cjs draws a
// live picture after every step and so fills the stored layers itself, which hides what a zoom leaves behind.
// any / over 8 / most = pixels that differ at all, by more than 8 of 255, and the largest difference, then the box of those over 8. "again" = the second against a third drawing: 0 means the drawing itself is steady.
// Also the longest frame while the picture comes to rest, and the portions E2 painted.
//   node rest-look.cjs <page> [screens]      EXP=… · PW_BROWSER=webkit · DETAIL=classic · LS='key=1;…' (switches set before the page loads)
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html');
const RUN=async()=>{const G=__G,out=[],calm=async()=>{for(let i=0;i<200&&S.busy;i++)await G.idle(50)};
  const walk=async()=>{const p=cur();SPEED='normal';await calm();p.mv=4;S.mode='move';render();const t=[...HL].filter(([k,h])=>h.t==='move').map(([k])=>[Math.floor(k/N),k%N]).sort((x,y)=>Math.abs(y[0]-p.r)+Math.abs(y[1]-p.c)-Math.abs(x[0]-p.r)-Math.abs(x[1]-p.c))[0];onTile(t[0],t[1]);await G.idle(300);await calm();SPEED='pause'};
  /* read from a copy: reading the board itself changes how Chromium paints it from then on */
  const copy=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d',{willReadFrequently:true}).drawImage(cv,0,0);return c},rd=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const sharp=()=>{const b=Z101.budget;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false;Z101.budget=b}},full=()=>{const w=()=>window.E15?E15.hold(sharp):sharp(),X=window.E3||window.E14;X?X.hold(w):w()};
  const cmp=(a,b)=>{const A=rd(a),B=rd(b);let any=0,big=0,most=0,x0=1e9,y0=1e9,x1=-1,y1=-1;const W=a.width;for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if(d)any++;if(d>8){big++;const n=i/4,x=n%W,y=(n-x)/W;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(d>most)most=d}return {n:[any,big,most].join(' / '),box:big?` in [${[x0,y0,x1,y1]}]`:''}};
  await G.home();await G.idle(2500);for(let i=0;i<3;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);
  for(const kind of ['again','move','move','move','move','move']){await G.home();await G.idle(1200);if(kind==='move')await walk();await G.idle(2500);const s0=window.E2?E2.stats.slices:0;
    for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}let t=performance.now(),worst=0;const t0=t;while(performance.now()-t0<1800){await G.frame();const n=performance.now();worst=Math.max(worst,n-t);t=n}await G.quiet(6000);await G.idle(1500);
    const a=copy();full();const b=copy();full();const c=copy();out.push({kind,at:cur().r+','+cur().c,next:cmp(a,b),again:cmp(b,c),worst:Math.round(worst),portions:window.E2?E2.stats.slices-s0:null})}
  return out};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const k of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[k],{safari:engine!=='webkit',ls:Object.fromEntries((process.env.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),init:[[L.GESTURES]]});await L.duel(p,{detail:process.env.DETAIL||'enhanced'});await L.crowd(p,2,true);const r=await p.evaluate(RUN);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[k].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const x of r)console.log(`  ${x.kind.padEnd(5)} at ${x.at} · at rest against the next drawing ${x.next.n}${x.next.box} · again ${x.again.n} · longest frame while coming to rest ${x.worst} ms${x.portions===null?'':' · portions '+x.portions}`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
