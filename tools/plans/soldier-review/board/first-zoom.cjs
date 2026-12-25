// Does it matter for a zoom in what the game did just before (REPORT 4.2)? 445 keeps a copy of the board for the zoom and throws it away at every render(), that is after every action
// of a player. Only another drawing of the board makes a new one. And after a move the view still has to glide to the fighter while it zooms, and 445 and 447 use no
// picture during a glide. Four cases in turn, each at rest for two seconds before the wheel turns:
//   again    nothing happened since the last zoom (what frames.js measures from its second round on)
//   action   the panels were brought up to date, as after a move or an attack
//   drawn    the same, and the board drawn once more
//   move     a real move: the player's fighter walks to the nearest free tile, through the game's own tile handler
// And three moments in which 445, 447, E3 and E14 all stand aside by their own rule (only your own turn, and only while you may walk). Compare them with "drawn":
//   choice   the start of your turn, before you take coin or a card
//   aim      your turn, an attack chosen, its targets lit
//   other    a computer player's turn, at a moment in which nothing moves
// And with DIR=out one more:
//   button   out of the zoom button's close-up (1.4x). A phone held sideways begins every match in it
//   node first-zoom.cjs <page> [screens]     DIR=out (from the close-up back to the whole arena) · PW_BROWSER=webkit · PATHX=own · DETAIL=classic · ROUNDS=4 · KINDS=again,move,choice,aim,other · EXP=…
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),ROUNDS=+(E.ROUNDS||4),KINDS=(E.KINDS||'again,action,drawn,move').split(','),safari=engine==='webkit'?false:(E.PATHX||'safari')==='safari';
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'phone,ipad,retina').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari,init:[[L.GESTURES]]});await L.duel(p,{detail:E.DETAIL||'enhanced'});await L.crowd(p,2,true);
    const r=await p.evaluate(async([rounds,out,kinds])=>{const G=__G,F={live:0,on:false};const rec=layers93Rec;layers93Rec=function(n){if(F.on&&n==='stands')F.live=1;return rec.apply(this,arguments)}; /* the scenery painted live; with E15 the figures always are */
      const o={tail:{}};for(const k of kinds){o[k]=[];o.tail[k]=[]}
      /* the fighter walks at the game's normal speed, with the steps of a fresh turn each time; then the match stands still again */
      const calm=async()=>{for(let i=0;i<200&&S.busy;i++){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);await G.idle(50)}return !S.busy};
      const walk=async()=>{const p=cur();SPEED='normal';if(!await calm())throw new Error('the match does not come to rest');p.mv=4;S.mode='move';render();const t=[...HL].filter(([k,h])=>h.t==='move').map(([k])=>[Math.floor(k/N),k%N]).sort((x,y)=>Math.abs(x[0]-p.r)+Math.abs(x[1]-p.c)-Math.abs(y[0]-p.r)-Math.abs(y[1]-p.c))[0];if(!t)throw new Error('no tile to walk to: '+JSON.stringify([S.phase,S.mode,S.busy,p.mv,p.cpu,HL.size,[...HL].slice(0,3)]));onTile(t[0],t[1]);await G.idle(300);await calm();SPEED='pause';return p.r===t[0]&&p.c===t[1]};
      const TURN={choice:()=>{S.phase='choice';return()=>{S.phase='action'}},aim:()=>{const s=attackSources(cur())[0];if(!s)throw new Error('no attack to choose');S.mode='atk'+s.arm+(s.thr?'T':'');return()=>{S.mode='move'}},
        other:()=>{const a=S.cur;S.cur=1;S.busy=true;return()=>{S.cur=a;S.busy=false}}};
      await G.home();await G.idle(1800);for(let i=0;i<3;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);
      for(let k=0;k<rounds;k++)for(const kind of k%2?[...kinds].reverse():kinds){await G.home();if(out){if(kind==='button'){S.zoomIn=true;draw();await G.idle(1400)}else for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}await G.quiet(5000)}await G.idle(1200);let undo=TURN[kind]?.();
        if(kind==='move'){if(!await walk())throw new Error('the fighter did not arrive')}else if(kind!=='again')render();if(kind==='drawn'||kind==='button'||undo)draw();await G.idle(2000);const row=[];await G.frame();let t0=G.time();
        for(let i=0;i<10;i++){F.live=0;F.on=true;G.wheel(out?100:-100);await G.frame();F.on=false;const t=G.time();row.push([Math.round(t-t0),F.live]);t0=t}
        let tail=0,over=0;const e=G.time();do{await G.frame();const t=G.time();tail=Math.max(tail,t-t0);if(t-t0>50)over++;t0=t}while(G.time()-e<6000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||window.E2?.run||G.time()-e<900));row.tail=[Math.round(tail),over,Math.round(G.time()-e)];o[kind].push(row);o.tail[kind].push(row.tail);if(undo){undo();render();draw()}}
      return o},[ROUNDS,E.DIR==='out',KINDS]);
    console.log(`== ${engine} ${browser.version()}${engine==='webkit'?'':safari?' · Safari path':' · own path'} · ${SCREENS[sk].name} · ${E.DETAIL||'enhanced'} · zoom ${E.DIR==='out'?'out':'in'}, ten steps · ${ROUNDS} rounds${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(const k of KINDS){const all=r[k].flat(),live=all.filter(x=>x[1]).length,ms=all.map(x=>x[0]).sort((a,b)=>a-b);console.log(`  ${k.padEnd(7)} steps without a stored picture ${String(live).padStart(2)} of ${all.length} (step ${[...new Set(r[k].flatMap(z=>z.map((x,i)=>x[1]?i+1:0).filter(Boolean)))].sort((a,b)=>a-b).join(', ')||'none'}) · worst frame of each zoom ${r[k].map(z=>Math.max(...z.map(x=>x[0]))).join(', ')} ms · frames over 50 ms ${ms.filter(x=>x>50).length} · coming to rest: worst ${r.tail[k].map(t=>t[0]).join(', ')} ms, over 50 ms ${r.tail[k].reduce((s,t)=>s+t[1],0)}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
