/* 469-panelcost.js — a refresh of the match panels costs less in Safari's engine, same look (his "Build all three", 2026-12-29).
   The specialist's experiments E7 and E13 (wip/opus-fighter-perf, docs/audits/claude/perf-c3), reviewed by the lead on 25 December: 0 pixels differ.
   1. STYLES. While 230's p95Patch writes a panel, the visible one lends its id to a hidden twin (405's Q4). 440 hangs the player board's look on "#board",
      so without the id the board was laid out plain, then again with its look, and WebKit painted all of it anew at every refresh. The style sheets now ask
      for a mark that stays on the visible panel: "#board .x" → ':is([data-p469="board"],#p469none) .x'. #p469none exists nowhere; :is() takes the weight
      of its heaviest entry, so every rule keeps its weight. Ids, elements, scripts and the patch itself stay as they are.
   2. COMMAND BAR. While a computer player acts, the bar was thrown away and built anew at every refresh. It is patched in place now, like 230's six panels.
      Never on a person's own turn.
   3. (C17, 2026-12-31) The bar's unseen copy is not laid out (switch flavius_twin469off=1), and the small face on the bar stays in place (flavius_face469off=1).
   Look, rules, saves: untouched. Kill switch: localStorage flavius_panels469off=1 (reload). Test tpanels469. */
const P469={on:false,rules:0,failed:[],patched:0,whole:0,face:true,stood:0,lazy:true,shown:0,css:'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;will-change:auto'};
(()=>{let off=false;try{off=localStorage.getItem('flavius_panels469off')==='1'}catch(e){}
  if(off||HEADLESS||typeof document==='undefined'||!document.styleSheets||!document.styleSheets[Symbol.iterator]||typeof p95Patch!=='function'||typeof P95_IDS==='undefined')return;
  P469.on=true;const seen=new WeakSet(),IDS=[...P95_IDS,'actions'],find=new RegExp('#('+IDS.join('|')+')(?![\\w-])','g');
  const rewrite=list=>{for(const r of list){const was=r.selectorText;
    if(was&&was.search(find)>=0){r.selectorText=was.replace(find,(m,id)=>`:is([data-p469="${id}"],#p469none)`);if(r.selectorText===was)P469.failed.push(was.slice(0,80));else P469.rules++}
    if(r.cssRules&&r.cssRules.length)rewrite(r.cssRules)}};
  /* modules add style sheets later on: a look at each update (a set lookup a sheet) */
  const sweep=()=>{for(const s of document.styleSheets)if(!seen.has(s)){seen.add(s);let l=null;try{l=s.cssRules}catch(e){}if(l)rewrite(l)}
    for(const id of IDS){const e=document.getElementById(id);if(e&&e.dataset.p469!==id)e.dataset.p469=id}};
  sweep();
  let armed=false,held=null,W=0;const watched=new WeakSet();
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(es=>{for(const e of es)if(e.target.id==='actions')W=e.target.offsetWidth}):null;
  const want=()=>{try{if(P469.barOff||!ro||typeof morph95Kids!=='function'||!P95.on||P95.noPatch||!S||S.over||S.phase==='setup'||S.tutorial)return false;const p=cur();return !!(p&&p.cpu)}catch(e){return false}};
  const GEO469=['offsetHeight','offsetWidth','offsetTop','offsetLeft','offsetParent','clientHeight','clientWidth','scrollHeight','scrollWidth'],RECT469=['getBoundingClientRect','getClientRects'];
  try{P469.lazy=localStorage.getItem('flavius_twin469off')!=='1'}catch(e){}
  const park=()=>{const live=document.getElementById('actions');if(!live||!live.parentNode)return null;
    if(!watched.has(live)){watched.add(live);ro.observe(live);W=live.offsetWidth}
    const rail=live.firstElementChild;if(!W||!rail||!rail.classList.contains('rail96')||live.contains(document.activeElement))return null;
    const twin=live.cloneNode(false),style=live.getAttribute('style');
    /* THE COPY IS NOT LAID OUT (C17). Unseen but laid out, the copy cost Safari's engine 10 to 30 ms a refresh (measured on the Mac runner). It is display:none
       now; should anything ask the copy for its size or place, it becomes the laid-out copy it used to be at that moment and answers truly (P469.shown counts). */
    const show=()=>{if(!twin._lazy469)return;twin._lazy469=false;for(const k of GEO469)delete twin[k];for(const k of RECT469)delete twin[k];twin.style.cssText=(style||'')+';'+P469.css+`;width:${W}px`;P469.shown++};
    if(P469.lazy){twin._lazy469=true;twin.style.display='none';
      for(const k of GEO469)Object.defineProperty(twin,k,{configurable:true,get(){show();return twin[k]}});
      for(const k of RECT469)Object.defineProperty(twin,k,{configurable:true,writable:true,value:function(){show();return twin[k].apply(twin,arguments)}})}
    else twin.style.cssText+=';'+P469.css+`;width:${W}px`;
    live.removeAttribute('id');live.after(twin);return {live,twin,style}};
  const back=({live,twin,style})=>{twin.remove();live.id='actions';if(style==null)twin.removeAttribute('style');else twin.setAttribute('style',style);
    /* 138 marks names and button texts for the browser's translator once they are in the page: the twin gets the marks first, so like is compared with like.
       The first bar after one built anew goes in whole: only then is it known which attributes the page's observers added (contrast, names); those stay */
    try{for(const n of [...twin.childNodes])gt84Scan(n)}catch(e){}
    const known=live.firstElementChild&&live.firstElementChild._p95;
    try{morph95Attrs(live,twin);if(known){morph95Kids(live,twin);P469.patched++}else{p95Rec(twin);live.replaceChildren(...twin.childNodes);P469.whole++}}
    catch(e){console.error(e);live.replaceChildren(...twin.childNodes)}};
  /* THE FACE (C17). 233 keeps ONE element per fighter for the small face on the bar and puts that same element into every bar it builds: built into the
     twin, the face left the shown bar and was put back by the patch at every refresh (the bar laid out and painted anew, its picture decoded again).
     While the face sits in the shown bar the twin gets a copy to compare with; the shown one stays where it is. Switch: flavius_face469off=1 */
  try{P469.face=localStorage.getItem('flavius_face469off')!=='1'}catch(e){}
  if(typeof bar96Face==='function'){const base=bar96Face;bar96Face=function(){const el=base.apply(this,arguments);
    try{if(P469.face&&held&&el&&el.nodeType===1&&held.live.contains(el)){P469.stood++;return el.cloneNode(true)}}catch(e){}return el}}
  /* a deferred render (230) writes nothing, so the twin is made only when the panels are really written */
  {const base=p95Patch;p95Patch=function(ids){sweep();if(armed&&!held&&ids===P95_IDS)held=park();return base.apply(this,arguments)}}
  {const base=render;render=function(){if(armed||!want())return base.apply(this,arguments);armed=true;
    try{return base.apply(this,arguments)}finally{armed=false;if(held){const h=held;held=null;back(h)}}}}
})();
