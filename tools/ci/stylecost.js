/* stylecost.js — what one refresh of the side panels costs, split: the game's own code, the browser's style recalculation, its layout. In real
   play (four CPUs, Slow), then with the :has() rules taken out, then with the hidden screens out of the page (both put back). WebKit's style
   engine is the same code on Linux and on a Mac, so the RATIO between the pieces holds; the milliseconds are the runner's. A report. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
(async()=>{console.log('REPORT stylecost on '+engine);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1920,height:990}}),p=await c.newPage();p.setDefaultTimeout(90000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});await p.goto(url);await T.ready(p,60000);
  const info=await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';applySettings(false);menuHide();
    startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:true,team:i%2?'B':'A'}))});SPEED='slow';
    for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,100));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&i>25)break}
    const X=window.__Y={L:[],off:[]},d0=draw;let inR=false;draw=function(){return X.nodraw&&inR?undefined:d0.apply(this,arguments)};
    const flush=()=>{const t=performance.now();getComputedStyle(document.body).color;const e=document.getElementById('side')||document.body;getComputedStyle(e).color;const s=performance.now();document.body.offsetHeight;return [s-t,performance.now()-s]};
    const r0=render;render=function(){flush();inR=true;const t=performance.now();const v=r0.apply(this,arguments);const j=performance.now()-t;inR=false;const [s,l]=flush();X.L.push([j,s,l]);return v};
    /* rules with :has, kept so they can go back */
    X.has=[];const walk=o=>{for(let i=o.cssRules.length-1;i>=0;i--){const r=o.cssRules[i];if(r.selectorText&&r.selectorText.includes(':has('))X.has.push([o,i,r.cssText]);else if(r.cssRules&&r.cssRules.length)walk(r)}};
    for(const s of document.styleSheets)try{walk(s)}catch(e){}
    return {nodes:document.querySelectorAll('body *').length,has:X.has.length}});
  console.log('SCENE '+JSON.stringify(info));
  const run=(m,secs)=>p.evaluate(async([m,secs])=>{const X=__Y;X.nodraw=m!=='ship';let back=[];
    if(m==='nohas'||m==='both')for(const [o,i] of X.has)o.deleteRule(i);
    if(m==='nohid'||m==='both')for(const e of [...document.body.children])if(getComputedStyle(e).display==='none'&&!/STYLE|SCRIPT/.test(e.tagName)&&e.querySelectorAll('*').length>30){const k=document.createComment('');e.replaceWith(k);back.push([k,e])}
    X.L=[];const t0=performance.now();while(performance.now()-t0<secs*1000){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);if(X.L.length<400)try{render()}catch(e){}await new Promise(r=>setTimeout(r,120))}
    for(const [k,e] of back)k.replaceWith(e);if(m==='nohas'||m==='both')for(const [o,i,t] of X.has.slice().reverse())try{o.insertRule(t,Math.min(i,o.cssRules.length))}catch(e){}
    const med=k=>{const a=X.L.map(x=>x[k]).sort((a,b)=>a-b);return [+(a[a.length>>1]||0).toFixed(1),+(a[a.length-1]||0).toFixed(1)]};return {n:X.L.length,code:med(0),style:med(1),layout:med(2),moved:back.length,turn:S.turnNo}},[m,secs]);
  const M=['ship','nodraw','nohas','nohid','both'],secs=+process.env.SECS||6;for(let k=0;k<2;k++)for(const m of k?M.slice().reverse():M)console.log('READY '+m.padEnd(6)+' [median, worst] ms '+JSON.stringify(await run(m,secs)));
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
