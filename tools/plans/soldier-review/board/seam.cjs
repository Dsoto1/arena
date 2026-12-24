// The thin dark upright line on the sand while zooming out, as a number.
// 447 stores the home view painted once from the close-up's layers (no repaint allowed) and shows it magnified while the player zooms out. This
// paints that same view on a fresh page and looks for columns that are darker than both neighbours on the sand and are not in the sharp home view.
//   node seam.cjs <page> [screens] [out dir for crops]            EXP=e4-seam.js adds the "with E4" row
// Printed: how much darker the strongest columns are (0-255, mean over the sand rows). Above about 6 the eye finds it.
const L=require('./_lib.cjs');
const {path,fs,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,retina').split(','),out=process.argv[4];
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);if(out)fs.mkdirSync(out,{recursive:true});
  try{for(const sk of only)for(const on of L.EXP.length?[false,true]:[false]){
    const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await L.duel(p);
    const r=await p.evaluate(async on=>{
      const G=__G;await G.home();await G.idle(1500);const w=cv.width,h=cv.height,y0=Math.round(h*.3),y1=Math.round(h*.75),grab=()=>ctx.getImageData(0,0,w,h).data,sharp=grab();
      for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
      if(window.E4)E4.on=on;const z=CAM.z;Wide447.on=false;CAM.z=null;Z101.budget=0;Z101.iter=0;Z100.force=false;draw();const d=grab();
      const lum=(d,x,y)=>{const k=4*(y*w+x);return d[k]*.3+d[k+1]*.6+d[k+2]*.1},dark=(d,x)=>{let s=0,n=0;for(let y=y0;y<y1;y++){const a=lum(d,x-2,y),b=lum(d,x+2,y);if(Math.abs(a-b)<10){s+=(a+b)/2-lum(d,x,y);n++}}return s/Math.max(1,n)};
      const col=[];for(let x=3;x<w-3;x++)col.push([+(dark(d,x)-dark(sharp,x)).toFixed(1),x]);col.sort((a,b)=>b[0]-a[0]);
      const c=document.createElement('canvas');c.width=960;c.height=720;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cv,Math.max(0,col[0][1]-40),Math.round(h*.42),80,60,0,0,960,720);CAM.z=z;
      return {top:col.slice(0,5),png:c.toDataURL()}},on);
    console.log(`${engine} · ${SCREENS[sk].name} · ${on?'with '+L.EXP.map(f=>path.basename(f)).join('+'):'as shipped'} · darkest columns ${r.top.map(([v,x])=>`${v} at x=${x}`).join(' · ')}`);
    if(out)fs.writeFileSync(`${out}/seam-${sk}-${on?'exp':'ship'}.png`,Buffer.from(r.png.split(',')[1],'base64'));
    await cx.close()}}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
