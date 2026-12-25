// Zooming while others act: a match of eight at normal speed, seven of them computer players. Your own turn comes first and rests for some seconds (E3 makes its
// border then), then your seat plays by itself too, and the wheel turns ten notches in and twelve out again and again while the match goes on.
// One line a variant: how long the frames of the zoom steps take, how many steps painted the scenery live, and the longest frame while the picture comes to rest.
// The match itself is in these frames as well: figures that move, effects, and the panels round the board three times a second.
// WATCH=1: nobody here plays, all eight are computer players from the start, as in a Manager match you watch.
// OWN=3: first three pairs of zooms in your own walking turn, where nothing else moves. It needs nothing that is new in v1.18, so it also runs on the page of v1.17.
//   node match-zoom.cjs <page> [screens]     EV=familia (default) · SECS=30 (0: your own turn only) · OWN=3 · EXP=… · LS='key=1;…' · DETAIL=enhanced|classic · PW_BROWSER=webkit · PATHX=own · PAGE=another page than the first argument
process.env.EV=process.env.EV||'familia';
const L=require('./_lib.cjs'),{path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(E.PAGE||process.argv[2]||'flavius-arena.html'),SECS=+(E.SECS||30),OWN=+(E.OWN||0),ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),safari=engine==='webkit'?false:(E.PATHX||'safari')==='safari';
const PLAY=async([m,ms,own,watched])=>{const G=__G,wait=t=>new Promise(r=>setTimeout(r,t)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;SETTINGS.rulePops=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  const seats=m.seats.map((s,i)=>i||watched?s:{...s,cpu:false});startEvent({...m,seats});SPEED='normal';const closer=setInterval(close,300);
  for(let i=0;i<900&&!(S&&(watched?S.turnNo>1&&S.phase!=='setup':S.phase==='choice'&&humanTurn()));i++)await wait(100);if(!watched&&!humanTurn())throw new Error('my turn did not come');
  await G.home();for(let i=0;i<60&&!watched;i++){await wait(150);if(i>16&&(!window.E3||E3.state().border))break}
  const ready={border:window.E3?E3.state().border:null};
  const F={live:0,on:false};const rec=layers93Rec;layers93Rec=function(n){if(F.on&&n==='stands')F.live=1;return rec.apply(this,arguments)};
  const o={in:[],out:[],rest:[],gestures:0,turns:0,ready,bare:0,frames:0,mine:{in:[],out:[],rest:[]}};
  /* does a frame ever end with the scenery alone on the canvas (E15)? */
  let watch=true;(function look(){if(!watch)return;o.frames++;if(window.E15?.bare)o.bare++;requestAnimationFrame(look)})();
  const zoom=async(dir,n,row,rest)=>{await G.frame();let t=G.time();for(let i=0;i<n;i++){F.live=0;F.on=true;G.wheel(dir);await G.frame();F.on=false;const u=G.time();row.push([u-t,F.live,cur().cpu?1:0]);t=u}
    let worst=0;const e=G.time();do{await G.frame();const u=G.time();worst=Math.max(worst,u-t);t=u}while(G.time()-e<900);rest.push(worst)};
  if(own){await takeChoice(cur(),'coin');for(let i=0;i<200&&(S.busy||CUR_MODAL||S.phase!=='action');i++){close();await wait(50)}S.mode='move';render();await G.idle(1500);
    for(let k=0;k<own;k++){await zoom(-100,10,o.mine.in,o.mine.rest);await wait(700);await zoom(100,12,o.mine.out,o.mine.rest);await wait(700)}}
  /* from here on the seat plays by itself */
  const t0=G.time();o.turns=S.turnNo;if(ms&&!watched){S.players[0].cpu=true;if(!own)await takeChoice(cur(),'coin');endTurn()}
  while(G.time()-t0<ms&&S&&!S.over){await zoom(-100,10,o.in,o.rest);await wait(500);await zoom(100,12,o.out,o.rest);await wait(500);o.gestures+=2}
  watch=false;if(watched)o.ready.border=window.E3?E3.state().border:null;clearInterval(closer);layers93Rec=rec;o.turns=S.turnNo-o.turns;o.over=!!S.over;o.e15=window.E15?{...E15.stats}:null;return o};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad,retina').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari,ls,init:[[L.GESTURES]]});
    await p.evaluate(d=>{try{Fitted437.setDetail?.(d)}catch{}SETTINGS.fighterDetail=d},E.DETAIL||'enhanced');const r=await p.evaluate(PLAY,[L.MATCH,SECS*1000,E.WATCH?0:OWN,!!E.WATCH]);
    console.log(`== ${engine} ${browser.version()}${engine==='webkit'?'':safari?' · Safari path':' · own path'} · ${SCREENS[sk].name} · ${L.MATCHNAME}${E.WATCH?', nobody here plays':''} · ${E.DETAIL||'enhanced'}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}${E.LS?' · '+E.LS:''}`);
    const steps=(q,who)=>{for(const k of ['in','out']){const v=q[k].map(x=>x[0]),s=sum(v);console.log(`  ${who}zoom ${k.padEnd(3)} ${v.length} steps · median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} · worst ${s.max.toFixed(0)} ms · over 50 ms ${v.filter(x=>x>50).length} · scenery painted live in ${q[k].filter(x=>x[1]).length}`)}};
    if(OWN&&!E.WATCH){steps(r.mine,'your turn: ');console.log(`  your turn: coming to rest, longest frame of each zoom in ${r.mine.rest.filter((x,i)=>i%2===0).map(x=>x.toFixed(0)).join(', ')} · out ${r.mine.rest.filter((x,i)=>i%2).map(x=>x.toFixed(0)).join(', ')} ms`)}
    if(!SECS){if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close();continue}
    steps(r,'');
    const q=sum(r.rest);console.log(`  coming to rest, longest frame of each zoom: median ${q.med.toFixed(0)} · worst ${q.max.toFixed(0)} ms · ${r.gestures} zooms in ${r.turns} turns${r.over?' (match over)':''}${r.ready.border===null?'':` · pictures ready: ${JSON.stringify(r.ready)}`}${r.e15?` · E15: scenery laid ${r.e15.steps} times, its picture made ${r.e15.made} times, ${r.e15.first} of them in the first step of a zoom, ${r.e15.ms.length} while resting zoomed in (${r.e15.ms.join(', ')||0} ms of script), steps it left live ${r.e15.live} ${JSON.stringify(r.e15.why||{})}, frames without figures ${r.bare} of ${r.frames}`:''}`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
