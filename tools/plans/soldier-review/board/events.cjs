// Does memory stay level over many events? menu → duel → zoom in, reversals, out → menu, again and again.
// After every round: the canvases and bitmaps the page still holds (after a requested GC) and the memory of every process the browser started
// (PSS from /proc: Linux only). A cache fills once; a leak climbs every round.
//   node events.cjs <page> [screen] [rounds]      PW_BROWSER=webkit · EXP=… as in frames.js · LS='key=1;…' · MENU=ms spent at the menu
// between rounds (7000: E5 lets go 3 to 6 s after the board is covered)
const L=require('./_lib.cjs');
const {path,fs,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'phone',ROUNDS=+(process.argv[4]||6);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const pss=()=>{const kids=new Map(),out={};for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const st=fs.readFileSync(`/proc/${d}/stat`,'utf8'),pp=+st.slice(st.lastIndexOf(')')+2).split(' ')[1];(kids.get(pp)||kids.set(pp,[]).get(pp)).push(+d)}catch{}
  const walk=id=>{for(const k of kids.get(id)||[]){try{const m=/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${k}/smaps_rollup`,'utf8')),c=fs.readFileSync(`/proc/${k}/cmdline`,'utf8');const n=/--type=(\w[\w-]*)/.exec(c)?.[1]||/(WebKit?\w*Process|WPE\w*Process|MiniBrowser)/.exec(c)?.[1]||'main';if(m)out[n]=(out[n]||0)+m[1]/1024}catch{}walk(k)}};walk(process.pid);
  return {total:Math.round(Object.values(out).reduce((a,b)=>a+b,0)),page:Math.round(out.renderer||out.WebKitWebProcess||out.WPEWebProcess||0),parts:Object.fromEntries(Object.entries(out).map(([k,v])=>[k,Math.round(v)]))}};
const TRACK=()=>{const A=window.__A={refs:[]},add=o=>{A.refs.push(new WeakRef(o));return o},make=Document.prototype.createElement;
  Document.prototype.createElement=function(n){const el=make.apply(this,arguments);if(String(n).toLowerCase()==='canvas')add(el);return el};
  if(window.OffscreenCanvas){const O=window.OffscreenCanvas;window.OffscreenCanvas=new Proxy(O,{construct:(t,a)=>add(new t(...a))});const tr=O.prototype.transferToImageBitmap;O.prototype.transferToImageBitmap=function(){return add(tr.apply(this,arguments))}}
  const cib=window.createImageBitmap;if(cib)window.createImageBitmap=function(){return cib.apply(this,arguments).then(add)};
  A.sum=()=>{let px=0,n=0;A.refs=A.refs.filter(r=>r.deref());for(const r of A.refs){const o=r.deref(),v=o?o.width*o.height:0;if(v){px+=v;n++}}return {MiB:+(px*4/2**20).toFixed(1),n}}};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[TRACK],[L.GESTURES]]});
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}${E.LS?' · '+E.LS:''}`);
    const show=async name=>{await p.requestGC();await p.waitForTimeout(200);await p.requestGC();const c=await p.evaluate(()=>__A.sum()),m=pss();console.log(`  ${name.padEnd(18)} pictures held ${String(c.MiB).padStart(6)} MiB in ${String(c.n).padStart(3)} · page process ${String(m.page).padStart(5)} MiB · whole browser ${String(m.total).padStart(5)} MiB`)};
    await show('menu, before');
    for(let r=0;r<ROUNDS;r++){
      await L.duel(p);
      await p.evaluate(async()=>{const G=__G;await G.idle(800);for(let k=0;k<1;k++){for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}await G.quiet(4000);await G.idle(1200);
        for(const d of [100,100,100,-100,-100,-100]){G.wheel(d);await G.frame()}for(let i=0;i<10;i++){G.wheel(100);await G.frame()}await G.quiet(4000);await G.idle(800)}});
      if(r===0||r===ROUNDS-1)await show(`event ${r+1}, played`);
      await L.leave(p,+(E.MENU||7000));await show(`menu after ${r+1}`);
    }
    if(engine==='chromium'){const c=await cx.newCDPSession(p);try{await c.send('Memory.simulatePressureNotification',{level:'critical'});await p.waitForTimeout(2000);await show('memory pressure')}catch(e){}}
    console.log('  ERRS',JSON.stringify(p.errors));await cx.close()}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
