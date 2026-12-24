// Which cached layer differs between two ways of baking the same resting view: every layer canvas compared pixel by pixel.
//   node layers.cjs <page> [screen] [button|e2]
//   button = the shipped zoom button, painted in one piece (flavius_zoombake101off=1) against 330's pre-bake in bands
//   e2     = a wheel zoom to 1.46x, as shipped against experiment E2 (which uses 330's bands)
const L=require('./_lib.cjs'),path=require('path');
const GRAB=async way=>{const G=__G;const enc=c=>{const g=document.createElement('canvas');g.width=c.width;g.height=c.height;const x=g.getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return {w:c.width,h:c.height,d:btoa(s)}};
  await G.home();await G.idle(2500);
  if(way==='button'){await G.idle(4000);S.zoomIn=true;draw();for(let i=0;i<120;i++)await G.frame()}
  else for(let i=0;i<4;i++){G.wheel(-100);await G.frame()}
  await G.quiet(6000);await G.idle(1200);for(let i=0;i<100&&window.E2?.run;i++)await G.frame();if(way!=='button'){Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}}
  const o={board:enc(cv)};for(const k in AR91.L)if(AR91.L[k]?.cv?.width)o[k]=enc(AR91.L[k].cv);Z99.ch.forEach((h,i)=>{if(h?.cv?.width)o['tiles'+i]=enc(h.cv)});if(WEAR91_C.cv?.width&&WEAR91_C.key)o.wear=enc(WEAR91_C.cv);if(L106.layer?.cv?.width)o.shadow=enc(L106.layer.cv);
  return {o,z:CAM.z||AR91.z,tw:TW,swaps:ZB101.stats.swapsBy}};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(path.resolve(process.argv[2]||'flavius-arena.html')),sk=process.argv[3]||'phone';
  const one=async(exp,ls,way)=>{const keep=L.EXP.splice(0);L.EXP.push(...exp.map(f=>path.join(__dirname,'experiments',f)));const {cx,p}=await L.open(b,url,L.SCREENS[sk],{init:[[L.GESTURES],...(ls?[[k=>{for(const x of k)localStorage.setItem(x,'1')},ls]]:[])]});L.EXP.splice(0);L.EXP.push(...keep);await L.duel(p);const r=await p.evaluate(GRAB,way);await cx.close();return r};
  const cmp=(name,A,B)=>{console.log(`== ${name} · zoom ${A.z?.toFixed?.(2)} / ${B.z?.toFixed?.(2)}`);for(const k in A.o){const x=A.o[k],y=B.o[k];if(!y||x.w!==y.w||x.h!==y.h){console.log('  '+k.padEnd(8),'different size or missing',x.w+'x'+x.h,y&&y.w+'x'+y.h);continue}
    const a=Buffer.from(x.d,'base64'),c=Buffer.from(y.d,'base64');let n=0,m=0,big=0,s=0;const hist={};for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-c[i]),Math.abs(a[i+1]-c[i+1]),Math.abs(a[i+2]-c[i+2]),Math.abs(a[i+3]-c[i+3]));if(d){n++;s+=d;m=Math.max(m,d);if(d>8)big++}}
    console.log('  '+k.padEnd(8),`${(n/(a.length/4)*100).toFixed(3)}% differ · mean of those ${(s/Math.max(1,n)).toFixed(1)} · max ${m} · over 8: ${big}`)}};
  if((process.argv[4]||'button')==='button')cmp('the shipped zoom button: painted in one piece against 330 pre-baked in bands',await one([],['flavius_zoombake101off'],'button'),await one([],null,'button'));
  else cmp('a wheel zoom: as shipped against E2',await one([],null,'wheel'),await one(['e2-settle.js'],null,'wheel'));
  await b.close()})().catch(e=>{console.error(e);process.exit(1)});
