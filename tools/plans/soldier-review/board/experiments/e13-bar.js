/* EXPERIMENT E13 · C3-perf · not part of the game (EXP=e7-panels.js,…,e13-bar.js; needs E7).
   While a computer player acts, every update throws the command bar away and builds it anew (07-ui, then 233, 248, 236 …), three to four times a second,
   although a third of the updates change nothing in it and most others 2 to 7 of its 108 elements (REPORT 4.6). The bar is not among the panels that 230 patches
   in place. In the new look it is dear: 26 shadows, 36 text shadows, 21 gradients, 4 filters.
   Here it is treated like the other panels: the render builds a twin beside it, invisible but laid out, so measuring works, and only the differences are
   carried over into the bar that stands there. Only while a computer player acts, never on a person's own turn. The clicks are handled at the document.
   Off: localStorage flavius_e13off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e13off')==='1'}catch{}
if(off||HEADLESS||!window.E7||typeof p95Patch!=='function'||typeof morph95Kids!=='function'||typeof ResizeObserver!=='function')return;
  const E13=window.E13={on:true,patched:0,whole:0};let armed=false,held=null,W=0;const ro=new ResizeObserver(es=>{for(const e of es)if(e.target.id==='actions')W=e.target.offsetWidth}),seen=new WeakSet();
  const want=()=>{try{if(!E13.on||!P95.on||P95.noPatch||!S||S.over||S.phase==='setup'||S.tutorial||innerWidth<700)return false;const p=cur();return !!(p&&p.cpu)}catch{return false}};
  const park=()=>{const live=document.getElementById('actions');if(!live||!live.parentNode)return null;if(!seen.has(live)){seen.add(live);ro.observe(live);W=live.offsetWidth}
    const rail=live.firstElementChild;if(!W||!rail||!rail.classList.contains('rail96')||live.contains(document.activeElement))return null;
    const twin=live.cloneNode(false),style=live.getAttribute('style');twin.style.cssText+=`;position:absolute;left:0;top:0;width:${W}px;visibility:hidden;pointer-events:none;will-change:auto`;
    live.removeAttribute('id');live.after(twin);return {live,twin,style}};
  const back=({live,twin,style})=>{twin.remove();live.id='actions';if(style==null)twin.removeAttribute('style');else twin.setAttribute('style',style);
    /* 138 marks names and button texts for the browser's translator as soon as they are added to the page. The twin gets the same marks first, so that like is
       compared with like. The first bar after one that was built anew goes in whole: only then is it known which attributes come from the template and which were
       added later by the page's observers (contrast, names), and those must stay */
    try{for(const n of [...twin.childNodes])gt84Scan(n)}catch{}
    const known=live.firstElementChild&&live.firstElementChild._p95;
    try{morph95Attrs(live,twin);if(known){morph95Kids(live,twin);E13.patched++}else{p95Rec(twin);live.replaceChildren(...twin.childNodes);E13.whole++}}catch(e){console.error(e);live.replaceChildren(...twin.childNodes)}};
  /* a deferred render (230) writes nothing, so the twin is only made when the panels are really written */
  {const base=p95Patch;p95Patch=function(ids){if(armed&&!held&&ids===P95_IDS)held=park();return base.apply(this,arguments)}}
  {const base=render;render=function(){if(armed||!want())return base.apply(this,arguments);armed=true;try{return base.apply(this,arguments)}finally{armed=false;if(held){const h=held;held=null;back(h)}}}}
})();
