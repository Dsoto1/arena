// The least a changed board costs on this machine: what a frame takes when the canvas changes by one pixel, by a flat fill, by one full copy of
// a stored picture (a covered zoom step) and by two. Nothing of the game is drawn. A step cannot be faster than this here; a graphics chip
// makes all four far cheaper.
//   node floor.cjs <page> [screens]      PW_BROWSER=webkit
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,retina').split(',');
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await L.duel(p);
    const r=await p.evaluate(async()=>{const G=__G;await G.home();await G.idle(2500);const pic=document.createElement('canvas');pic.width=cv.width;pic.height=cv.height;pic.getContext('2d').drawImage(cv,0,0);const W=cv.width,H=cv.height;
      const kinds={'one pixel':()=>ctx.fillRect(0,0,1,1),'flat fill':()=>ctx.fillRect(0,0,W,H),'one copy, 1.3×':()=>ctx.drawImage(pic,W*.1,H*.1,W/1.3,H/1.3,0,0,W,H),'two copies':()=>{ctx.drawImage(pic,W*.1,H*.1,W/1.3,H/1.3,0,0,W,H);ctx.imageSmoothingQuality='high';ctx.drawImage(pic,W*.1,H*.1,W*.8,H*.8)}};
      const out={};for(const k in kinds){const a=[];await G.idle(400);for(let i=0;i<40;i++){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=i%2?'#c9b38f':'#c8b28e';kinds[k]();ctx.restore();const t=G.time();await G.frame();if(i>4)a.push(G.time()-t)}a.sort((x,y)=>x-y);out[k]=[a[a.length>>1],a[Math.floor(a.length*.95)]].map(Math.round)}
      return {out,cv:W+'x'+H}});
    console.log(`${engine} ${browser.version()} · ${SCREENS[sk].name} · ${r.cv}: `+Object.entries(r.out).map(([k,v])=>`${k} ${v.join('/')} ms`).join(' · '));await cx.close()}
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
