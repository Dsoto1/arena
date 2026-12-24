// Which pictures are unpacked in the middle of a zoom? Every drawImage slower than SLOW ms during the four gestures, with the picture's file and size.
//   PW_BROWSER=webkit node unpack.cjs <page> retina classic|enhanced 3        SLOW=15   COUNT=2   NPCS=1   LS='key=value;…'
//   MATCH=40: instead of gestures, 40 seconds of a match (Democritus at Pompeii, seed 4242, eight computer players and the event's beasts), ZOOM=1|2
// WebKit unpacks inside drawImage, so the time shows here. Chromium unpacks later, while it rasters: use raster.cjs there.
const L=require('./_lib.cjs'),os=require('node:os'),{path,engine}=L,E=process.env;
const page=path.resolve(process.argv[2]||'flavius-arena.html'),screen=process.argv[3]||'retina',detail=process.argv[4]||'classic',RUNS=+(process.argv[5]||3);
const HOOK=SLOW=>{
  const U=window.__U={on:false,rows:[]},P=CanvasRenderingContext2D.prototype,base=P.drawImage;
  P.drawImage=function(im){
    if(!U.on)return base.apply(this,arguments);
    const t=performance.now(),r=base.apply(this,arguments),ms=performance.now()-t;
    if(ms>SLOW){const s=im.currentSrc||im.src||'';U.rows.push({g:U.g,k:U.k,step:U.step,ms:Math.round(ms),z:+(AR91.z||1).toFixed(2),w:im.naturalWidth||im.width,h:im.naturalHeight||im.height,
      src:s?(s.startsWith('data:')?s.slice(5,20)+'… '+Math.round(s.length/1024)+' kB':s.split('/').slice(-3).join('/').slice(0,90)):(im.constructor&&im.constructor.name)||'?'})}
    return r};
};
const RUN=async runs=>{
  const G=__G,U=__U,rep=(n,f)=>Array.from({length:n},()=>f),go=async(g,k,steps)=>{U.g=g;U.k=k;U.on=true;let i=0;for(const s of steps){U.step=++i;s();await G.frame()}U.step='after';await G.quiet(5000);U.on=false};
  for(let k=1;k<=runs;k++){
    await G.home();await G.idle(1800);
    await go('in',k,rep(10,()=>G.wheel(-100)));await G.idle(1800);
    await go('out',k,rep(10,()=>G.wheel(100)));await G.idle(1800);
    for(let i=0;i<5;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(1800);
    await go('flip',k,[...rep(3,()=>G.wheel(100)),...rep(3,()=>G.wheel(-100)),...rep(3,()=>G.wheel(100)),...rep(3,()=>G.wheel(-100))]);
    for(let i=0;i<8;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(1800);
    G.touch('touchstart',200);await go('pinch',k,Array.from({length:10},(_,i)=>()=>G.touch('touchmove',200-12*(i+1))));G.touch('touchend',0);await G.quiet(3000);
  }
  return U.rows;
};
const MATCH=async([ms,z])=>{const wait=t=>new Promise(r=>setTimeout(r,t)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)},U=__U;
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});
  for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}
  setInterval(close,300);SPEED='normal';CAM.z=z>=1.9?z:null;S.zoomIn=z>=1.9;for(let i=0;i<10;i++){draw();await wait(40)}await wait(3000);
  U.g='match';U.k=1;U.on=true;const t0=performance.now(),turn=S.turnNo;let frames=0,long=0,last=t0;
  while(performance.now()-t0<ms&&S&&!S.over){U.step=((performance.now()-t0)/1000).toFixed(1)+' s';await new Promise(requestAnimationFrame);const t=performance.now();frames++;if(t-last>100)long++;last=t}
  U.on=false;return {frames,long,ms:performance.now()-t0,turns:S.turnNo-turn,npcs:S.npcs.filter(n=>n.alive).map(n=>n.t).join(' ')}};
(async()=>{
  const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),n=+(E.COUNT||2),npc=E.NPCS!=='0';
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{
    const {p}=await L.open(browser,url,L.SCREENS[screen],{safari:engine!=='webkit',ls,init:[[L.GESTURES]]});
    if(E.MATCH){await p.evaluate(d=>{SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail=d;applySettings(false)},detail);await p.evaluate(HOOK,+(E.SLOW||15));
      const m=await p.evaluate(MATCH,[+E.MATCH*1000,+(E.ZOOM||1)]),rows=await p.evaluate(()=>__U.rows),by={};for(const r of rows){const k=r.src.split('/').pop()+` (${(r.w*r.h*4/2**20).toFixed(1)} MiB)`;(by[k]||(by[k]=[])).push(r.ms)}
      console.log(`REPORT unpack · ${engine} ${browser.version()} · ${screen} · ${detail} · a match, ${(m.ms/1000).toFixed(0)} s, ${m.turns} turns, ${(1000*m.frames/m.ms).toFixed(1)} fps, ${m.long} frames over 100 ms · beasts and NPCs: ${m.npcs||'none'}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
      console.log(`  unpacked in a draw: ${rows.length} times, ${rows.reduce((t,r)=>t+r.ms,0)} ms in all, worst ${Math.max(0,...rows.map(r=>r.ms))}`);
      for(const [k,v] of Object.entries(by).sort((a,b)=>b[1].reduce((x,y)=>x+y,0)-a[1].reduce((x,y)=>x+y,0)).slice(0,14))console.log(`    ${String(v.length).padStart(3)} × ${k} · ${v.reduce((x,y)=>x+y,0)} ms`);
      console.log('ERRS '+JSON.stringify(p.errors.slice(0,3)));return}
    await L.duel(p,{detail});await p.evaluate(HOOK,+(E.SLOW||15));if(npc||n>2)await L.crowd(p,n,npc);
    const rows=await p.evaluate(RUN,RUNS);
    console.log(`REPORT unpack · ${engine} ${browser.version()} · ${screen} · ${detail} · ${n} fighters${npc?' + 11 NPCs':''} · ${RUNS} runs · ${os.cpus()[0].model}${E.LS?' · '+E.LS:''}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(const r of rows)console.log(`  run ${r.k} ${r.g.padEnd(5)} step ${String(r.step).padStart(5)} · ${String(r.z).padStart(4)}× · ${String(r.ms).padStart(5)} ms · ${r.w}×${r.h} (${(r.w*r.h*4/2**20).toFixed(1)} MiB) · ${r.src}`);
    if(!rows.length)console.log('  none');
    console.log('ERRS '+JSON.stringify(p.errors.slice(0,3)));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
