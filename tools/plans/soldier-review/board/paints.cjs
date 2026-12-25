// How often is the board painted during a zoom, and who asks for it? A count does not depend on how fast the machine is.
//   trackpad      one wheel event in every frame
//   mouse wheel   one notch every NOTCH ms (100)
//   button        the zoom button and its own 1.1 s zoom, in and out
//   follow        the camera on its way to the next fighter, at 1.4 times
// Per gesture: animation frames in which the board was painted, paints in them, frames with two paints, the time all paints took together, and for the wheel the
// delay from the event to the end of the paint that shows it. The caller is printed by source module when the page is the readable build
// (sh build.sh --readable in ANOTHER checkout: it overwrites flavius-arena.html).
//   node paints.cjs <page> [screens] [enhanced,classic] [runs]      PW_BROWSER=webkit · PATHX=own|safari|webkit · NPCS=1 (all eleven) · EXP= · NOTCH=100
const L=require('./_lib.cjs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),screens=(process.argv[3]||'retina').split(','),modes=(process.argv[4]||'enhanced,classic').split(','),RUNS=+(process.argv[5]||3),NOTCH=+(E.NOTCH||100);
const PROBE=async([runs,notch])=>{const G=__G,out={};let rec=null,deep=0,fr=0,asked=0,late=null;
  {const b=drawLayers93;drawLayers93=function(){window.__full=(window.__full||0)+1;return b.apply(this,arguments)}}
  const base=draw;draw=function(){if(!rec||deep)return base.apply(this,arguments);deep=1;const l=(new Error().stack||'').split('\n').slice(2)[0]||'',f0=window.__full||0,t=performance.now();
    try{return base.apply(this,arguments)}finally{deep=0;ctx.getImageData(0,0,1,1);/* finish the raster, so that the time is real */const e=performance.now();rec.push({f:fr,ms:e-t,full:(window.__full||0)-f0,l:l.trim()});if(asked&&late){late.push(e-asked);asked=0}}};
  const busy=()=>!!(CAM.raf||DUEL.raf||Z101.raf||Z100.st||zoom444Active()),rest=async()=>{rec=null;late=null;await G.quiet(6000);await G.idle(1600)};
  const add=(k,moving)=>{const per={};for(const d of moving)per[d.f]=(per[d.f]||0)+d.full;const n=Object.values(per).filter(Boolean),q=out[k]||(out[k]={frames:[],paints:[],twice:[],ms:[],late:[],who:{}});
    q.frames.push(n.length);q.paints.push(n.reduce((a,b)=>a+b,0));q.twice.push(n.filter(x=>x>1).length);q.ms.push(moving.reduce((t,d)=>t+d.ms,0));if(late)q.late.push(...late);for(const d of moving)q.who[d.l]=(q.who[d.l]||0)+1};
  const begin=()=>{rec=[];late=[];asked=0;fr=0};
  const wheel=async(k,n,d,ms)=>{begin();for(let i=0;i<n;i++){const t0=performance.now();asked=t0;G.wheel(d);await G.frame();fr++;while(performance.now()-t0<ms-4){await G.frame();fr++}}add(k,rec);await rest()};
  const alone=async(k,f)=>{begin();f();late=null;const t0=performance.now();do{await G.frame();fr++}while((CAM.raf||DUEL.raf||performance.now()-t0<300)&&performance.now()-t0<9000);add(k,rec);await rest()};
  const btn=document.getElementById('btnZoom');
  G.glide(0);G.apart();for(let i=0;i<=runs;i++){await G.home();await G.idle(1500);const w=i?'':'warm-up ';
    await wheel(w+'trackpad in',10,-100,0);await wheel(w+'trackpad out',10,100,0);await G.home();await G.idle(900);
    await wheel(w+'mouse wheel in',8,-100,notch);await wheel(w+'mouse wheel out',8,100,notch);await G.home();await G.idle(900);
    await alone(w+'button in',()=>btn.click());await alone(w+'follow',()=>G.glide(1));G.glide(0);await rest();await alone(w+'button out',()=>btn.click())}
  return out};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(page),M=L.modules(page),mod=l=>{const m=/:(\d+):(\d+)\)?$/.exec(l);return ((M&&m&&M([+m[1],+m[2]]))||l.replace(/^at /,'').slice(0,40)).replace(/^.*\//,'')};
  const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0},px=E.PATHX||(engine==='webkit'?'webkit':'own');let head=0;
  try{for(const sc of screens)for(const detail of modes){const {cx,p}=await L.open(b,url,SCREENS[sc],{safari:px==='safari',init:[[L.GESTURES]]});await L.duel(p,{detail});if(E.NPCS==='1')await L.crowd(p,2,true);
    const r=await p.evaluate(PROBE,[RUNS,NOTCH]);if(!head++)console.log(`REPORT paints · ${engine} ${b.version()} · ${px} path · ${require('os').cpus()[0].model} · ${RUNS} runs after a warm-up`);
    console.log(`\n== ${SCREENS[sc].name} · ${detail} · 2 fighters${E.NPCS==='1'?' + 11 NPCs':''}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):''}`);
    for(const [k,q] of Object.entries(r)){if(k.startsWith('warm-up'))continue;console.log(`  ${k.padEnd(16)} ${q.paints.join('/')} paints in ${q.frames.join('/')} frames, ${q.twice.join('/')} painted twice · all paints ${q.ms.map(v=>v.toFixed(0)).join('/')} ms${q.late.length?` · event to picture median ${med(q.late).toFixed(0)}, worst ${Math.max(...q.late).toFixed(0)} ms`:''}${M?' · '+Object.entries(Object.entries(q.who).reduce((o,[l,n])=>(o[mod(l)]=(o[mod(l)]||0)+n,o),{})).sort((x,y)=>y[1]-x[1]).map(([m,n])=>m+' '+n).join(', '):''}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await b.close()}console.log('ERRS []')})().catch(e=>{console.error(e);process.exitCode=1});
