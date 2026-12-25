// The lead's check on the one difference bar-parity.cjs found here (iPad size, 4 of 1276 elements): the focus button, an icon without text, has an accessible name in the
// patched bar and none in the bar built anew. 220 names icon-only controls 150 ms after they are added to the page. So: while a computer player acts, how much of the time does
// the focus button have its name, as shipped (the bar is thrown away at every update) and with E13 (it stays)? Sampled every 50 ms for 20 s of a running match.
//   node aria-check.cjs <page> [screens]
const B=process.env.BOARD;if(!B){console.error('BOARD=<a checkout of wip/opus-fighter-perf>/tools/plans/soldier-review/board is needed');process.exit(2)}
process.env.EV='familia';
const L=require(B+'/_lib.cjs'),{START,LOAD}=require(B+'/panel-cost.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}`);
    for(const [name,v] of [['as it ships',{}],['E7 E12 E13',{e7:1,e12:1,e13:1}],['as it ships',{}],['E7 E12 E13',{e7:1,e12:1,e13:1}]]){
      const r=await p.evaluate(async v=>{__set(v);SPEED='normal';await new Promise(r=>setTimeout(r,1500));let cpu=0,withBtn=0,named=0,icon=0,iconNamed=0;const t0=performance.now();
        while(performance.now()-t0<20000){await new Promise(r=>setTimeout(r,50));let q;try{q=cur()}catch{}if(!S||S.over||!q||!q.cpu)continue;cpu++;
          const f=[...document.querySelectorAll('#actions .fo98')];if(f.length){withBtn++;if(f.every(b=>(b.getAttribute('aria-label')||'').length>2))named++}
          const all=[...document.querySelectorAll('#actions button')].filter(b=>!/[\p{L}\p{N}]/u.test(b.textContent||''));icon+=all.length;iconNamed+=all.filter(b=>(b.getAttribute('aria-label')||'').length>2).length}
        return {cpu,withBtn,named,icon,iconNamed}},v);
      console.log(`  ${name.padEnd(12)} ${r.cpu} samples in computer turns · the focus buttons were there in ${r.withBtn}, with their name in ${r.named} (${r.withBtn?Math.round(100*r.named/r.withBtn):0} %) · all buttons without text: ${r.iconNamed} of ${r.icon} named (${r.icon?Math.round(100*r.iconNamed/r.icon):0} %)`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
