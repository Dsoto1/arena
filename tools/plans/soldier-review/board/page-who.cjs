// WHO makes the page around the board repaint while a live match runs, and WHOSE shadows make that repaint slow?
// 1. counts what changes in the page between frames (elements whose content, class or style is written), and how often the panels are rebuilt;
// 2. switches the shadows off for one part of the page at a time and takes the frame time again.
//   node page-who.cjs <page> [screen] [zoom]      PW_BROWSER=webkit · SECS=5 a variant · DEEP='#right' looks at the children of that element instead of the page's own
const L=require('./_lib.cjs');
const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'ipad',Z=+(process.argv[4]||1),SECS=+(E.SECS||5);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const START=async z=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});
  for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}
  window.__closer=setInterval(close,300);SPEED='normal';if(z>1){CAM.z=z;S.zoomIn=true}else{CAM.z=null;S.zoomIn=false}for(let i=0;i<6;i++){draw();await wait(40)}await wait(2500)};
const NAME=e=>{let s=e.tagName.toLowerCase();if(e.id)return s+'#'+e.id;const c=typeof e.className==='string'?e.className.trim().split(/\s+/).slice(0,2).join('.'):'';return s+(c?'.'+c:'')};
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START,Z);await p.evaluate(`window.__NAME=${NAME}`);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · zoom ${Z}× · live match, 8 CPU fighters${E.LS?' · '+E.LS:''}`);
    const o=await p.evaluate(async ms=>{const n={},b=draw;let draws=0,renders=0,frames=0;const rb=render;draw=function(){draws++;return b.apply(this,arguments)};render=function(){renders++;return rb.apply(this,arguments)};
      const up=e=>{const out=[];while(e&&e!==document.body&&out.length<4){out.push(__NAME(e));e=e.parentElement}return out.reverse().join(' > ')};
      const mo=new MutationObserver(l=>{for(const m of l){const k=m.type+(m.attributeName?' '+m.attributeName:'')+' · '+up(m.target.nodeType===1?m.target:m.target.parentElement);n[k]=(n[k]||0)+1}});mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
      const t0=performance.now();while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);frames++}mo.disconnect();draw=b;render=rb;return {n:Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,28),draws,renders,frames}},SECS*2000);
    console.log(`  ${o.frames} frames, ${o.draws} board draws, ${o.renders} panel renders in ${SECS*2} s; what was written in the page:`);for(const [k,v] of o.n)console.log(`    ${String(v).padStart(4)}× ${k.slice(0,190)}`);
    const parts=await p.evaluate(sel=>{const root=sel?document.querySelector(sel):document.body;let i=0;return [...root.children].filter(e=>!/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(e.tagName)).map(e=>{e.setAttribute('data-who',++i);const r=e.getBoundingClientRect(),cs=getComputedStyle(e),all=[e,...e.querySelectorAll('*')].filter(x=>x.getClientRects().length);
      return {i,name:__NAME(e),w:Math.round(r.width),h:Math.round(r.height),vis:cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0&&r.width*r.height>0,n:all.length,sh:all.filter(x=>getComputedStyle(x).boxShadow!=='none').length,tx:all.filter(x=>x.textContent&&getComputedStyle(x).textShadow!=='none').length}}).filter(x=>x.vis||x.sh)},E.DEEP||'');
    const run=css=>p.evaluate(async([css,ms])=>{let st=document.getElementById('__cost');if(!st){st=document.createElement('style');st.id='__cost';document.head.appendChild(st)}st.textContent=css;for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);const a=[];let t=performance.now();const t0=t;while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);const u=performance.now();a.push(u-t);t=u}return a},[css,SECS*1000]);
    const line=(n,a)=>{const s=sum(a);console.log(`  ${n.slice(0,86).padEnd(88)} ${(1000*a.length/a.reduce((x,y)=>x+y,0)).toFixed(1).padStart(5)} fps · median ${s.med.toFixed(0).padStart(5)} · worst ${s.max.toFixed(0).padStart(5)} ms`)};
    const none=s=>`${s},${s} *,${s}::before,${s}::after,${s} *::before,${s} *::after`;
    line('as it is',await run(''));line('no box shadows anywhere',await run('*,*::before,*::after{box-shadow:none!important}'));line('no text shadows anywhere',await run('*,*::before,*::after{text-shadow:none!important}'));
    for(const q of parts){const s=`[data-who="${q.i}"]`;line(`no shadows in ${q.name} (${q.w}x${q.h}, ${q.n} elements, ${q.sh} box, ${q.tx} text)`,await run(`${none(s)}{box-shadow:none!important;text-shadow:none!important}`));if(E.HIDE)line(`   ${q.name} hidden`,await run(`${none(s)}{visibility:hidden!important}`))}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
