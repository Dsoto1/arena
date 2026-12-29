/* props468.js — Astra's painted bodies, snakes, spikes and rubble (468) against the art before it, on Apple's engine at a big Mac window (1920x990, 2x):
   the same staged board, one page a time, off / on / on / off. Still redraws, a zoom in and out (60 steps), the camera moving while zoomed, and the snakes striking. A report, never pass or fail. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const Q=!!process.env.QUICK; /* a small, short try on a machine without a graphics card */
(async()=>{console.log('REPORT props468 on '+engine);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch(),errs=[];
  const page=async off=>{const p=await (await b.newContext({viewport:Q?{width:1000,height:640}:{width:1920,height:990},deviceScaleFactor:Q?1:2})).newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:1,ls:off?{flavius_tok93auto:'0',flavius_props468off:'1'}:{flavius_tok93auto:'0'}});await p.goto(url);await T.ready(p,60000);
    return p.evaluate(async Q=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuHide();
      startEvent({ev:'democritus',loc:6,seed:463,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:''}))});
      for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,100));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&i>25)break}
      SPEED='pause';XRAY='off';S.mode='';S.spikes=[[4,5],[8,5],[6,9]].map(([r,c])=>({r,c}));S.tunnels=[];S.tunExit=S.chest=null;S.players.forEach((q,i)=>{[q.r,q.c]=[[6,6],[8,8],[3,6],[6,3]][i]});
      S.npcs=[mkNPC('snake','Glykon',7,6),mkNPC('snake','Arenosus',5,7),mkNPC('bear','Ursa',10,7)];const n=S.npcs[2];n.alive=false;BUS.emit('hit',{target:{id:n.id,name:n.name,npc:true},amount:9,after:{hp:0}});
      const sv=window.animOn;window.animOn=()=>false;try{eliminate(S.players[1],{type:'env'})}finally{window.animOn=sv}computeHL();render();
      const raf=()=>new Promise(r=>requestAnimationFrame(r)),q=(a,k)=>+a.slice().sort((x,y)=>x-y)[Math.floor(k*(a.length-1))].toFixed(1);
      for(let i=0;i<30;i++){draw();await new Promise(r=>setTimeout(r,100))}
      const go=async(N,step)=>{if(Q)N=12;const F=[],D=[];let last=await raf();for(let i=0;i<N;i++){step(i);const t=performance.now();draw();ctx.getImageData(0,0,1,1);D.push(performance.now()-t);const x=await raf();F.push(x-last);last=x}return {draw50:q(D,.5),draw95:q(D,.95),frame50:q(F,.5),frame95:q(F,.95)}};
      const Z=v=>{CAM.z=v>1?v:null;S.zoomIn=v>1},out={on:typeof Fallen468!=='undefined'&&Fallen468.ready()===true,spikes:(S.spikes||[]).length};
      Z(1.4);out.still=await go(60,()=>{});const zo=i=>Z(1+1.4*(i<30?i/30:(60-i)/30));out.zoomCold=await go(60,zo);out.zoomWarm=await go(60,zo);
      {const cf=camFocus;let R=6,C=6;camFocus=(w,h)=>({r:R,c:C,x:w/2,y:h*.5});Z(1.4);out.move=await go(72,i=>{const g=[[1,1],[11,11],[1,11],[11,1]][Math.floor(i/18)%4];R+=(g[0]-R)*.18;C+=(g[1]-C)*.18});camFocus=cf} /* the camera travels over the zoomed board */
      Z(1.4);for(const a of S.npcs.slice(0,2))BUS.emit('hit',{target:{id:a.id,name:a.name,npc:true},amount:1,after:{hp:3}});out.hit=await go(45,()=>{});return out},Q)
      .finally(()=>p.context().close())};
  for(const off of [true,false,false,true])console.log('READY '+(off?'off':'on ')+' '+JSON.stringify(await page(off)));
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
