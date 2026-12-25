// While the hidden copy of the panels is written, the visible ones have no id (405). Does the browser work out their styles in that moment (REPORT 4.6)?
// Every update gets a rule of its own that applies only to a panel without an id and names a picture that does not exist. A browser asks for a picture as soon as
// it has worked out the style, so the requests count those moments. (A transition would not do: WebKit reports none that is taken back within the same frame.)
// Reads that make a browser lay the page out are timed as well. FORCE=1 is the control: it lays the page out in that moment on purpose, and then every update
// that writes panels has to be counted.
//   node panel-parked.cjs <page> [screens]      PW_BROWSER=webkit · EXP=e7-panels.js · FORCE=1
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html');
const START=async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';await wait(2500)};
const RUN=async({ms,force})=>{const C=new Map();let parked=0,ups=0,gone=0,inRead=0;
  const note=(n,d)=>{const st=(new Error().stack||'').split('\n').slice(3,9).map(l=>(l.match(/^\s*(?:at )?([\w$.<> ]+?)(?:@| \(|$)/)||[])[1]||'?').filter(x=>x!=='?').slice(0,3).join(' < '),k=n+' · '+st,x=C.get(k)||{n:0,ms:0,big:0};x.n++;x.ms+=d;if(d>=1)x.big++;C.set(k,x)};
  const timed=(n,f)=>{if(!parked||inRead)return f();inRead=1;const t=performance.now();try{return f()}finally{const d=performance.now()-t;inRead=0;note(n,d)}};
  const get=(P,k)=>{const d=Object.getOwnPropertyDescriptor(P,k);if(d?.get&&d.configurable)Object.defineProperty(P,k,{...d,get(){return timed(k,()=>d.get.call(this))}})},call=(P,k)=>{const f=P[k];if(f)P[k]=function(){const a=arguments;return timed(k+'()',()=>f.apply(this,a))}};
  for(const k of ['offsetWidth','offsetHeight','offsetTop','offsetLeft','offsetParent','innerText'])get(HTMLElement.prototype,k);
  for(const k of ['clientWidth','clientHeight','scrollWidth','scrollHeight','scrollTop','scrollLeft'])get(Element.prototype,k);
  for(const k of ['getBoundingClientRect','getClientRects','scrollIntoView'])call(Element.prototype,k);get(window,'innerWidth');get(window,'innerHeight');call(window,'getComputedStyle');call(window,'matchMedia');
  {const P=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(P,'font');Object.defineProperty(P,'font',{...d,set(v){return timed('canvas font',()=>d.set.call(this,v))}})}
  document.head.insertAdjacentHTML('beforeend','<style>'+Array.from({length:400},(_,i)=>P95_IDS.map(id=>`[data-parkprobe="${id}-${i}"]:not([id]){background-image:url(/parkprobe-${id}-${i}.png)!important}`).join('')).join('')+'</style>');
  const live=P95_IDS.map(id=>[id,document.getElementById(id)]).filter(x=>x[1]);
  const pp=p95Patch;p95Patch=function(ids,fn,self,args){for(const [id,e] of live)e.setAttribute('data-parkprobe',id+'-'+ups);return pp.call(this,ids,function(){parked++;ups++;try{return fn.apply(this,arguments)}finally{if(live.some(x=>!x[1].id))gone++;if(force)document.body.offsetWidth;parked--}},self,args)};
  await new Promise(r=>setTimeout(r,ms));return {ups,gone,reads:[...C].sort((a,b)=>b[1].ms-a[1].ms).slice(0,5)}};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(b,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START);const by={};p.on('request',q=>{const m=q.url().match(/parkprobe-(\w+)-\d+/);if(m)by[m[1]]=(by[m[1]]||0)+1});const r=await p.evaluate(RUN,{ms:+(E.SECS||8)*1000,force:!!E.FORCE});
    console.log(`== ${engine} ${b.version()} · ${SCREENS[sk].name}${E.EXP?' · EXP '+E.EXP:''}${E.FORCE?' · CONTROL, laid out on purpose':''}: ${r.ups} updates, ${r.gone} of them take ids away · styles worked out while the panel had no id: ${Object.entries(by).map(([k,n])=>k+' '+n).join(', ')||'never'}`);
    for(const [k,x] of r.reads)console.log(`   ${(x.ms/r.ups).toFixed(2).padStart(6)} ms an update · ${x.big} of ${x.n} took 1 ms or more · ${k}`);if(p.errors.length)console.log('PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await b.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
