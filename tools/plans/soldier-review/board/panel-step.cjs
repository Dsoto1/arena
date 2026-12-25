// What does ONE update of the panels cost, always the same one (REPORT 4.6)? In a running match the updates differ so much that the variants of panel-cost.cjs drown in
// the scatter. Here the match (eight computer players) is stopped after a warm-up. Nothing moves any more. Then this tool changes the state itself, always in the
// same two ways, asks for the update, and waits. The variants take turns, forwards, then backwards.
//   small  the hit points of two fighters and the steps the acting one has left (what happens inside a turn)
//   turn   the turn goes to another fighter and back (player board, command bar and list change)
//   arena  the arena alone is drawn, no panel (a part of every update, the same in all variants)
// The two fighters are always the same ones if they are still alive (PAIR=soldier,hero: the first of each class), so that two runs and two versions can be compared.
// Cost: the time until the fifth frame after the update, less five frames in which nothing happens. "script" is the part inside render().
//   node panel-step.cjs <page> [screen]      EV=familia · PW_BROWSER=webkit · N=4 · ROUNDS=4 · WARM=15 · ONLY=name,name · LS='flavius_panel440off=1;flavius_ui443off=1' (old panels) · PAIR=soldier,hero
const L=require('./_lib.cjs'),{V,START,LOAD}=require('./panel-cost.cjs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'retina',N=+(E.N||4),ROUNDS=+(E.ROUNDS||4),WARM=+(E.WARM||15);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const at=(a,q)=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[Math.min(b.length-1,Math.floor(b.length*q))]:0},f=x=>x.toFixed(0).padStart(4);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);const have=await LOAD(p);await p.waitForTimeout(WARM*1000);
    /* stop between two actions, and wait until the arena is no longer drawn */
    const who=await p.evaluate(async pair=>{for(let i=0;i<400&&!(S&&!S.over&&cur()&&cur().cpu&&S.phase==='action');i++)await new Promise(r=>setTimeout(r,25));SPEED='pause';let n=0;const d=draw;draw=function(){n++;return d.apply(this,arguments)};
      for(let i=0;i<40;i++){n=0;await new Promise(r=>setTimeout(r,500));if(!n)break}draw=d;const by=k=>S.players.findIndex(q=>q.cls===k&&q.alive&&q.cpu),[pa,pb]=pair.map(by),fixed=pa>=0&&pb>=0&&pa!==pb,a=fixed?pa:S.cur,b=fixed?pb:S.players.findIndex((q,i)=>i!==a&&q.alive&&q.cpu),c=S.players.findIndex((q,i)=>i!==a&&i!==b&&q.alive);S.cur=a;render();
      const F=()=>new Promise(requestAnimationFrame),A=S.players[a],C=S.players[c],hp=[A.hp,C.hp],mv=A.mv;let k=0;window.__from=()=>{S.cur=a;render()}; /* every piece begins with the same fighter */
      window.__one=async kind=>{await new Promise(r=>setTimeout(r,110));await F();await F();k++;const t=performance.now();let js=0;
        if(kind==='small'){const o=k&1;A.hp=hp[0]-o;C.hp=hp[1]-o;A.mv=Math.max(0,mv-o)}else if(kind==='turn')S.cur=S.cur===a?b:a;
        if(kind==='arena')draw();else if(kind!=='rest')render();js=performance.now()-t;for(let i=0;i<5;i++)await F();return [performance.now()-t,js]};
      return A.name+' ('+A.cls+'), then '+S.players[b].name+' ('+S.players[b].cls+')'},(E.PAIR||'soldier,hero').split(','));
    const only=(E.ONLY||'').split(',').filter(Boolean),list=Object.entries(V).filter(([k,v])=>!v.frozen&&!v.hz&&(!only.length||only.includes(k))),R=Object.fromEntries(list.map(([k])=>[k,{small:[],turn:[],js:[]}])),rest=[],arena=[];
    let stopped='',done=0;try{for(let r=0;r<ROUNDS;r++){for(let i=0;i<4;i++){rest.push((await p.evaluate(()=>__one('rest')))[0]);arena.push((await p.evaluate(()=>__one('arena')))[0])}
      for(const [k,v] of r%2?[...list].reverse():list){const o=await p.evaluate(async([v,n])=>{__set(v);__from();await __one('small');await __one('turn');await __one('turn');const o={small:[],turn:[]};for(let i=0;i<n;i++)o.small.push(await __one('small'));for(let i=0;i<n;i++)o.turn.push(await __one('turn'));return o},[v,N]);
        for(const kind of ['small','turn'])R[k][kind].push(...o[kind].map(x=>x[0]));R[k].js.push(...o.small.map(x=>x[1]));done++}}}catch(e){stopped=String(e.message||e).split('\n')[0].slice(0,120)}
    const base=at(rest,.5),line=(a,off=base)=>`${f(at(a,.5)-off)} ms (${f(at(a,.1)-off).trim()} to ${f(at(a,.9)-off).trim()}, worst ${f(at(a,1)-off).trim()})`;
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · the same update again and again · ${L.MATCHNAME}${E.LS?' · '+E.LS:''} · ${who} · ${ROUNDS} rounds of ${N}${Object.values(have).every(Boolean)?'':' · MISSING '+JSON.stringify(have)}${stopped?` · STOPPED after ${done} of ${ROUNDS*list.length} pieces: ${stopped}`:''}`);
    console.log(`  five frames at rest take ${base.toFixed(0)} ms · the arena alone costs ${line(arena).trim()} · median (10th to 90th of 100)`);
    for(const [k,q] of Object.entries(R))if(q.small.length)console.log(`  ${k.padEnd(24)} inside a turn ${line(q.small).padEnd(36)} · another fighter's turn ${line(q.turn).padEnd(36)} · script ${at(q.js,.5).toFixed(0)}`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close().catch(()=>{})}finally{await browser.close().catch(()=>{})}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
