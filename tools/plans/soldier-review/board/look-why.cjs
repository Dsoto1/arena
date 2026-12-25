// How often does E3's scenery round the board (its "border", painted once per look) have to be painted again in a real match, and what for? A match of eight computer players at normal
// speed; every draw compares the parts of E3's and E15's keys with the last ones. A part that changes often costs idle work, and until the new border is ready the steps that need it are live.
//   EXP=e1-amph.js,…,e15-back.js,e3-wide.js,… node look-why.cjs <page> [screens]     SECS=90 · EV=familia (default) · PW_BROWSER=webkit
process.env.EV=process.env.EV||'familia';
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),SECS=+(E.SECS||90);
const RUN=async([m,ms])=>{const G=__G,close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};if(!window.E3)throw new Error('E3 is not loaded');
  while(CUR_MODAL){close();await G.idle(120)}try{menuHide()}catch{}SETTINGS.briefing=false;SETTINGS.rulePops=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  const seats=m.seats.map((s,i)=>i?s:{...s,cpu:false});startEvent({...m,seats});SPEED='normal';const closer=setInterval(close,300);
  for(let i=0;i<900&&!(S&&S.phase==='choice'&&humanTurn());i++)await G.idle(100);await G.home();
  const o={log:[],draws:0,none:0,corpses:0},t0=G.time();let last=null,lastB=null;const cut=s=>s.length>70?s.slice(0,34)+'…'+s.slice(-34):s;
  const diff=(a,b)=>{const A=a.split('|'),B=b.split('|'),out=[];for(let i=0;i<Math.max(A.length,B.length);i++)if(A[i]!==B[i])out.push(i+': '+cut(String(A[i]))+' → '+cut(String(B[i])));return out.slice(0,4)};
  const paint=draw;draw=function(){const r=paint.apply(this,arguments);o.draws++;if(CORPSES.length)o.corpses++;const k=E3.tools.look();if(!k){o.none++;return r}
    if(last&&k!==last)o.log.push([((G.time()-t0)/1000).toFixed(1),'E3 '+S.turnNo+'/'+S.phase+'/'+S.mode,...diff(last,k)]);last=k;
    if(window.E15&&!E15.bare){const b=E15.key();if(lastB&&b!==lastB&&b.startsWith(k)&&lastB.startsWith(k))o.log.push([((G.time()-t0)/1000).toFixed(1),'E15 '+S.turnNo+'/'+S.phase+'/'+S.mode,...diff(lastB.slice(k.length),b.slice(k.length))]);lastB=b}return r};
  /* your own turn first, at rest: the walk, the zoom; then your seat plays by itself */
  await G.idle(4000);const b0=E3.stats.borders;await takeChoice(cur(),'coin');for(let i=0;i<200&&(S.busy||CUR_MODAL||S.phase!=='action');i++){close();await G.idle(50)}S.mode='move';render();await G.idle(4000);
  o.own=E3.stats.borders-b0;S.players[0].cpu=true;endTurn();while(G.time()-t0<ms&&S&&!S.over)await G.idle(300);draw=paint;clearInterval(closer);o.borders=E3.stats.borders;o.turns=S.turnNo;return o};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit',init:[[L.GESTURES]]});const r=await p.evaluate(RUN,[L.MATCH,SECS*1000]);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${L.MATCHNAME} · ${r.turns} turns, ${r.draws} draws, ${r.none} without a look (${r.corpses} with a dead spectator) · borders painted: ${r.borders}, in your turn after the choice ${r.own}`);
    for(const l of r.log.slice(0,60))console.log('  +'+l.join('  '));if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
