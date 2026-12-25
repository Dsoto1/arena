// The first zoom after a move, picture by picture: the view zooms and glides to the fighter's new place at the same time, and E3 lays stored pictures where the view is
// (REPORT 4.2). Is every one of them in the right place? After each frame the canvas is kept, the same view is drawn live and sharp, and the two are compared:
//   mean    average difference (0-255), over 40 = share of pixels that differ by more than 40: a stored picture is softer than a live one, so neither is 0
//   shift   where the live picture fits best, searched 3 pixels each way: 0,0 = nothing is out of place
// "again" is the same zoom without a move: the level the softness alone gives. At the end, at rest: the picture on screen against a live one, every pixel.
//   EXP=e1-amph.js,…,e9-sharp.js node move-look.cjs <page> [screens] [out dir for pictures]      PW_BROWSER=webkit · DETAIL=classic
const L=require('./_lib.cjs'),{path,fs,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),out=process.argv[4];
const RUN=async shots=>{const G=__G,o=[],pics=[];let busy=0,f=null;{const d=draw;draw=function(){if(!busy)f=[CAM.fr,CAM.fc];return d.apply(this,arguments)}}
  const copy=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d',{willReadFrequently:true}).drawImage(cv,0,0);return c},px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const live=()=>{const now=[CAM.fr,CAM.fc],go=()=>{Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}};busy=1;if(f&&f[0]!=null)[CAM.fr,CAM.fc]=f;const X=window.E3||window.E14;try{if(X)X.hold(go);else go();return copy()}finally{busy=0;[CAM.fr,CAM.fc]=now}};
  const cmp=(a,b)=>{const A=px(a),B=px(b),W=a.width,H=a.height;let s=0,n=0,big=0,most=0;for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));s+=d;if(d>40)n++;if(d>8)big++;if(d>most)most=d}
    let best=null;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){let e=0;for(let y=8;y<H-8;y+=5)for(let x=8+y%5;x<W-8;x+=5){const i=(y*W+x)*4,j=((y+dy)*W+x+dx)*4;e+=Math.abs(A[i]-B[j])+Math.abs(A[i+1]-B[j+1])+Math.abs(A[i+2]-B[j+2])}if(!best||e<best[0])best=[e,dx,dy]}
    return {mean:s/(A.length/4),far:n/(A.length/4)*100,shift:best[1]+','+best[2],big,most}};
  const calm=async()=>{for(let i=0;i<200&&S.busy;i++)await G.idle(50)};
  const walk=async()=>{const p=cur();SPEED='normal';await calm();p.mv=4;S.mode='move';render();const t=[...HL].filter(([k,h])=>h.t==='move').map(([k])=>[Math.floor(k/N),k%N]).sort((x,y)=>Math.abs(y[0]-p.r)+Math.abs(y[1]-p.c)-Math.abs(x[0]-p.r)-Math.abs(x[1]-p.c))[0];onTile(t[0],t[1]);await G.idle(300);await calm();SPEED='pause';return Math.max(Math.abs(t[0]-(p.r)),0)+''};
  await G.home();await G.idle(2500);for(let i=0;i<3;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);
  for(const kind of ['again','move','move']){await G.home();await G.idle(1200);const from=[cur().r,cur().c];if(kind==='move')await walk();await G.idle(2500);const rows=[];
    for(let i=0;i<24;i++){if(i<10)G.wheel(-100);await G.frame();if(i>=10&&!CAM.raf&&!zoom444Active())break;const a=copy(),g=!!CAM.raf,b=live(),c=cmp(a,b);rows.push({z:CAM.z,g,...c});if(shots&&kind==='move'&&[2,5,9,14].includes(i)){const k=document.createElement('canvas');k.width=a.width*2+8;k.height=a.height;const q=k.getContext('2d');q.drawImage(a,0,0);q.drawImage(b,a.width+8,0);pics.push([kind+o.length+'-'+i,k.toDataURL('image/png')])}
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(a,0,0);ctx.restore()}
    await G.quiet(6000);await G.idle(1500);for(let i=0;i<200&&window.E2?.run;i++)await G.frame();f=[CAM.fr,CAM.fc];const rest=cmp(copy(),live());o.push({kind,from,to:[cur().r,cur().c],rows,rest})}
  return {o,pics}};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);if(out)fs.mkdirSync(out,{recursive:true});
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit',init:[[L.GESTURES]]});await L.duel(p,{detail:process.env.DETAIL||'enhanced'});await L.crowd(p,2,true);const r=await p.evaluate(RUN,!!out);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const k of r.o){const R=k.rows,m=R.map(x=>x.mean),far=R.map(x=>x.far),bad=R.filter(x=>x.shift!=='0,0');console.log(`  ${k.kind.padEnd(6)} ${k.from} → ${k.to} · ${R.length} frames, ${R.filter(x=>x.g).length} while the view glides · mean ${Math.min(...m).toFixed(1)} to ${Math.max(...m).toFixed(1)} · over 40: ${Math.min(...far).toFixed(1)} to ${Math.max(...far).toFixed(1)} % · out of place: ${bad.length?bad.map(x=>x.z.toFixed(2)+'x '+x.shift).join(' · '):'none'}\n         at rest against a live picture: ${k.rest.big} pixels over 8, largest difference ${k.rest.most}`)}
    if(out)for(const [n,d] of r.pics)fs.writeFileSync(path.join(out,`${sk}-${n}.png`),Buffer.from(d.split(',')[1],'base64'));if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
