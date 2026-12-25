// The board at REST with and without the experiments: same seed, same views, two pages, every pixel compared.
//   EXP=a.js,b.js node parity.cjs <page> [screens]      PW_BROWSER=webkit · PATHX=own (Chrome's own path; without it Chromium takes Safari's) · DETAIL=classic
//   NPCS=1 (all eleven kinds) · TWICE=1 (shipped against shipped as well)
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,retina').split(',');
const SHOTS=async()=>{
  const G=__G,o={},data=()=>{const d=ctx.getImageData(0,0,cv.width,cv.height).data;let s='';const n=32768;for(let i=0;i<d.length;i+=n)s+=String.fromCharCode.apply(null,d.subarray(i,i+n));return btoa(s)};
  const still=async()=>{await G.quiet(6000);await G.idle(1200);for(let i=0;i<100&&window.E2?.run;i++)await G.frame();Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}};
  const go=async(n,d)=>{for(let i=0;i<n;i++){G.wheel(d);await G.frame()}await still()};
  await G.home();await G.idle(2500);await still();o.home=data();
  await go(4,-100);o['in '+CAM.z.toFixed(2)]=data();await go(6,-100);o['in '+CAM.z.toFixed(2)]=data();
  await go(5,100);o['out '+CAM.z.toFixed(2)]=data();await go(10,100);o['home again']=data();
  return {o,w:cv.width,h:cv.height}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page),fs=require('node:fs');
  try{for(const sk of only){
    const one=async withExp=>{const keep=L.EXP.splice(0);if(withExp)L.EXP.push(...keep);const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});if(!withExp)L.EXP.push(...keep);
      // the crowd and the torches breathe with the clock: stop it for both
      await L.duel(p,{detail:process.env.DETAIL||'enhanced'});if(process.env.NPCS==='1')await L.crowd(p,2,true);const r=await p.evaluate(SHOTS);await cx.close();return r};
    const A=await one(false),A2=process.env.TWICE?await one(false):null,B=await one(true);
    const cmp=(X,Y,k)=>{const a=Buffer.from(X.o[k],'base64'),b=Buffer.from(Y.o[k],'base64');let n=0,m=0,s=0,big=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d){n++;s+=d;if(d>m)m=d;if(d>8)big++}}return `${(n/(a.length/4)*100).toFixed(3)}% differ, max ${m}, over 8: ${big} px`};
    console.log(`\n== ${engine} · ${SCREENS[sk].name} · ${A.w}x${A.h} ${process.env.PATHX==='own'?' · own path':''} · EXP ${L.EXP.map(f=>path.basename(f)).join('+')}`);
    for(const k in A.o)console.log('  '+k.padEnd(12)+' experiment vs shipped: '+cmp(A,B,k)+(A2?'   | shipped vs shipped: '+cmp(A,A2,k):''));
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
