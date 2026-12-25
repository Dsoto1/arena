// What do the panels cost while nothing is written into them (REPORT 3.3)? Without any update the match is still slower with the new panels than with the old ones. One match of eight computer
// players; render() stands still for the whole measurement, the board, the log and the captions go on. The variants take turns in the same page, forwards, then backwards:
//   as it is                   render() stopped, nothing else changed
//   log and captions stopped   as well: no new line in the log, no caption over the board (the match's own record goes on)
//   board only                 everything beside the board made invisible. The layout stays, so the board has the same size
//   the others                 one kind of style off at a time, on everything but the board: endless animations, shadows, filters, gradients and pictures, blend modes
// Before the measurement the page lists the animations that never end and are on screen: each one makes the browser paint its place again in every frame, unless it has a layer of its own.
//   node panel-idle.cjs <page> [screen]      EV=familia (default) · LS='flavius_panel440off=1;flavius_ui443off=1' (old panels) · PW_BROWSER=webkit · SECS=4 · ROUNDS=4 · WARM=12 · ONLY=name,name
process.env.EV=process.env.EV||'familia';
const L=require('./_lib.cjs'),{START}=require('./panel-cost.cjs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'retina',SECS=+(E.SECS||4),ROUNDS=+(E.ROUNDS||4),WARM=+(E.WARM||12);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),ALL='body *,body *::before,body *::after',css=s=>({css:`${ALL}{${s}}`});
const V={'as it is':{},'log and captions stopped':{quiet:1},'board only':{hide:1},'no animations':css('animation:none!important;transition:none!important'),'no shadows':css('box-shadow:none!important;text-shadow:none!important'),
  'no filters':css('filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important'),'no gradients or pictures':css('background-image:none!important;border-image:none!important;-webkit-mask-image:none!important;mask-image:none!important'),
  'no blend modes':css('mix-blend-mode:normal!important;isolation:auto!important')};
const LOAD=()=>{const st=document.createElement('style'),hide=[];document.head.appendChild(st);
  /* everything that is neither the board's canvas, nor around it, nor inside its own box */
  for(let n=cv;n&&n!==document.body;n=n.parentElement)for(const s of n.parentElement.children)if(s!==n&&!/^(SCRIPT|STYLE|CANVAS)$/.test(s.tagName))hide.push(s);
  const real=BUS._h.log[0],cap=BUS._h.caption[0],line=d=>{const t=document.createElement('i');t.innerHTML=d.html;if(S&&S.logLines)S.logLines.push({turn:S.turnNo,cls:d.cls||'',text:t.textContent})};
  if(real.name!=='logDom'||cap.name!=='captionDom')throw new Error('the first listeners of log and caption are '+real.name+' and '+cap.name);
  render=function(){};window.__set=v=>{st.textContent=v.css||'';for(const h of hide)h.style.visibility=v.hide?'hidden':'';BUS._h.log[0]=v.quiet?line:real;BUS._h.caption[0]=v.quiet?()=>{}:cap};
  const name=e=>{const a=[];for(let n=e;n&&n!==document.body&&a.length<3;n=n.parentElement)a.unshift(n.id?'#'+n.id:n.tagName.toLowerCase()+(typeof n.className==='string'&&n.className?'.'+n.className.trim().split(/\s+/)[0]:''));return a.join(' > ')};
  const on=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&getComputedStyle(e).visibility==='visible'};
  return document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations===Infinity&&a.effect.target&&on(a.effect.target)).map(a=>{const r=a.effect.target.getBoundingClientRect();
    return `${name(a.effect.target)}${a.effect.pseudoElement||''} (${a.animationName||'?'}: ${[...new Set(a.effect.getKeyframes().flatMap(k=>Object.keys(k)))].filter(k=>!/^(offset|computedOffset|easing|composite)$/.test(k)).join(', ')}; ${Math.round(r.width)}x${Math.round(r.height)})`})};
const STEP=async([v,ms])=>{__set(v);await new Promise(r=>setTimeout(r,400));for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);const a=[],n0=S.logLines.length;let t=performance.now();const t0=t;
  while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);const u=performance.now();a.push(u-t);t=u}return {a,lines:S.logLines.length-n0,over:!!S?.over}};
const med=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?(b[n>>1]+b[n-1>>1])/2:0};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await p.waitForTimeout(WARM*1000);const moving=await p.evaluate(LOAD);
    const only=(E.ONLY||'').split(',').filter(Boolean),list=Object.entries(V).filter(([k])=>!only.length||only.includes(k)),R=Object.fromEntries(list.map(([k])=>[k,{f:[],all:[],lines:0}]));let stopped='',done=0;
    try{for(let r=0;r<ROUNDS;r++)for(const [k,v] of r%2?[...list].reverse():list){const o=await p.evaluate(STEP,[v,SECS*1000]),q=R[k];q.f.push(1000*o.a.length/o.a.reduce((x,y)=>x+y,0));q.all.push(...o.a);q.lines+=o.lines;if(o.over)q.over=true;done++}}catch(e){stopped=String(e.message||e).split('\n')[0].slice(0,120)}
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${L.MATCHNAME}${E.LS?' · '+E.LS:''} · no panel update at all · ${ROUNDS} rounds of ${SECS} s a variant after ${WARM} s${stopped?` · STOPPED after ${done} of ${ROUNDS*list.length} pieces: ${stopped}`:''}`);
    console.log(`  endless animations on screen: ${moving.length?moving.join(' · '):'none'}`);
    for(const [k,q] of Object.entries(R)){if(!q.all.length)continue;const s=[...q.all].sort((a,b)=>a-b);console.log(`  ${k.padEnd(24)} ${med(q.f).toFixed(1).padStart(5)} frames a second (${q.f.map(x=>x.toFixed(1)).join(', ')}) · median ${s[s.length>>1].toFixed(0)} · 95th ${s[Math.floor(s.length*.95)].toFixed(0)} ms · ${q.lines} lines in the log${q.over?' · match over':''}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close().catch(()=>{})}finally{await browser.close().catch(()=>{})}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
