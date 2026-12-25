// Does it matter for a zoom in what the game did just before (REPORT 4.2)? 445 keeps a copy of the board for the zoom and throws it away at every render(), that is after every action
// of a player. Only another drawing of the board makes a new one. Three cases in turn, each at rest for two seconds before the wheel turns:
//   again    nothing happened since the last zoom (what frames.js measures from its second round on)
//   action   the panels were brought up to date, as after a move or an attack
//   drawn    the same, and the board drawn once more
//   node first-zoom.cjs <page> [screens]     PW_BROWSER=webkit · PATHX=own · DETAIL=classic · ROUNDS=4 · EXP=…
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),ROUNDS=+(E.ROUNDS||4),safari=engine==='webkit'?false:(E.PATHX||'safari')==='safari';
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'phone,ipad,retina').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari,init:[[L.GESTURES]]});await L.duel(p,{detail:E.DETAIL||'enhanced'});await L.crowd(p,2,true);
    const r=await p.evaluate(async rounds=>{const G=__G,F={live:0,on:false};const rec=layers93Rec;layers93Rec=function(){if(F.on)F.live=1;return rec.apply(this,arguments)};
      const o={again:[],action:[],drawn:[]};await G.home();await G.idle(1800);for(let i=0;i<3;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);
      for(let k=0;k<rounds;k++)for(const kind of k%2?['drawn','action','again']:['again','action','drawn']){await G.home();await G.idle(1200);
        if(kind!=='again')render();if(kind==='drawn')draw();await G.idle(2000);const row=[];await G.frame();let t0=G.time();
        for(let i=0;i<10;i++){F.live=0;F.on=true;G.wheel(-100);await G.frame();F.on=false;const t=G.time();row.push([Math.round(t-t0),F.live]);t0=t}
        await G.quiet(5000);o[kind].push(row)}
      return o},ROUNDS);
    console.log(`== ${engine} ${browser.version()}${engine==='webkit'?'':safari?' · Safari path':' · own path'} · ${SCREENS[sk].name} · ${E.DETAIL||'enhanced'} · zoom in, ten steps · ${ROUNDS} rounds${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(const k in r){const all=r[k].flat(),live=all.filter(x=>x[1]).length,ms=all.map(x=>x[0]).sort((a,b)=>a-b);console.log(`  ${k.padEnd(7)} steps without a stored picture ${String(live).padStart(2)} of ${all.length} (step ${[...new Set(r[k].flatMap(z=>z.map((x,i)=>x[1]?i+1:0).filter(Boolean)))].sort((a,b)=>a-b).join(', ')||'none'}) · worst frame of each zoom ${r[k].map(z=>Math.max(...z.map(x=>x[0]))).join(', ')} ms · frames over 50 ms ${ms.filter(x=>x>50).length}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
