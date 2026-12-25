// Is every picture of a zoom in its place when the panels are rebuilt in the middle of it (REPORT 6.2, E14)? 447 then drops its picture and takes a new one from the canvas, and it has to know
// where the last step was laid. The zoom begins close up (1.5x, at rest), goes four steps in and seven out, once undisturbed and once with a render() before the fourth step.
// Printed for every step: the zoom, and the share of the picture (160 x 100 points) that differs strongly from a resting frame of the same camera. Softness alone stays under 2 %.
// FULL=1 compares the whole canvas as well: the shift (3 pixels each way) at which the resting frame fits a step best. 0,0 = nothing is out of place, not even by a pixel.
//   node near-place.cjs <page> [screens]      EXP=e14-first.js · FULL=1 · PW_BROWSER=webkit · PATHX=own
const L=require('./_lib.cjs'),{path,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),screens=(process.argv[3]||'ipad,retina').split(','),safari=engine==='webkit'?false:(E.PATHX||'safari')==='safari';
const RUN=async([mid,full])=>{const G=__G,g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=160;g.canvas.height=100;const shot=()=>{g.drawImage(cv,0,0,160,100);return g.getImageData(0,0,160,100).data};
  const far=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>120)n++;return +(100*n/(a.length/4)).toFixed(1)};
  const all=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0);return x.getImageData(0,0,c.width,c.height)};
  const shift=(p,q)=>{const A=p.data,B=q.data,W=p.width,H=p.height;let best=null;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){let e=0;for(let y=8;y<H-8;y+=5)for(let x=8+y%5;x<W-8;x+=5){const i=(y*W+x)*4,j=((y+dy)*W+x+dx)*4;e+=Math.abs(A[i]-B[j])+Math.abs(A[i+1]-B[j+1])+Math.abs(A[i+2]-B[j+2])}if(!best||e<best[0])best=[e,dx,dy]}return best[1]+','+best[2]};
  await G.home();for(let i=0;i<4;i++){G.wheel(-100);await G.frame()}await G.quiet();await G.idle(700);const got=[],st0={...Wide447.stats};
  const step=async d=>{G.wheel(d);await G.frame();got.push({z:CAM.z,ox:OX,oy:OY,px:shot(),all:full&&all()})};
  for(let i=0;i<3;i++)await step(-100);if(mid)render();await step(-100);for(let i=0;i<7;i++)await step(100);
  const st1={...Wide447.stats};await G.quiet();const out=[];
  for(const f of got){CAM.z=f.z>1.001?f.z:null;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}out.push((f.z||1).toFixed(2)+' '+far(f.px,shot())+(full?' @'+shift(f.all,all()):'')+(Math.abs(f.ox-OX)+Math.abs(f.oy-OY)>1?' (the view moved)':''))}
  CAM.z=null;await G.quiet();return {out,near:st1.near-st0.near,made:st1.made-st0.made,laid:st1.blits-st0.blits}};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(page);try{for(const sc of screens){const {cx,p}=await L.open(b,url,L.SCREENS[sc],{safari,init:[[L.GESTURES]]});await L.duel(p,{});
  console.log(`== ${engine} ${b.version()}${engine==='webkit'?'':safari?' · Safari path':' · own path'} · ${L.SCREENS[sc].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
  for(const mid of [false,true]){const r=await p.evaluate(RUN,[mid,!!E.FULL]);console.log(`  ${mid?'render() in the middle':'undisturbed           '} · 447 took ${r.near} pictures, made ${r.made} of the whole arena, laid ${r.laid} steps · % that differs strongly: ${r.out.join(' · ')}`)}
  if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await b.close()}console.log('ERRS []')})().catch(e=>{console.error(e);process.exitCode=1});
