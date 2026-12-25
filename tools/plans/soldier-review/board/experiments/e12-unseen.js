/* EXPERIMENT E12 · C3-perf · not part of the game (EXP=…,e12-unseen.js).
   A panel that lies outside the window is not brought up to date until it comes near. On an upright iPad the player board starts 490 px below the window's
   lower edge, and it is patched, laid out and painted three to four times a second all the same.
   The render writes its twin as always (rules, texts and other modules see what they always saw). Only the last step, carrying the differences over into the
   visible panel, waits. When the panel comes within 400 px of the window it is brought up to date at once. The browser reports that (IntersectionObserver)
   only after the frame has been painted, which is early enough for scrolling but not for a jump, so the scroll event is asked too: it comes before the painting.
   The keyboard's focus moving into a waiting panel brings it up to date as well.
   After the lead's review of 25 December: a panel that is or holds a live region (#turnInd, read out by a screen reader when it changes) never waits. The drawers of a phone held
   sideways (86) lie outside the window by a transform: when one opens, its panels are brought up to date before the first frame that shows them. And all panels that come back at the
   same moment share one update.
   Only while a computer player acts, as E13: on a person's own turn every panel is current, seen or not (a screen reader may read what lies below the window).
   Panels that are not shown at all (a closed tab) are treated as today: they cost no painting.
   Off: localStorage flavius_e12off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e12off')==='1'}catch{}
if(off||HEADLESS||typeof p95Patch!=='function'||typeof morph95Kids!=='function'||typeof IntersectionObserver!=='function')return;
  const E12=window.E12={on:true,waited:0,late:0,updates:0},out=new WeakMap(),stale=new Set(),seen=new WeakSet(),speaks=new WeakSet(),LIVE='[aria-live]:not([aria-live=off]),[role=status],[role=alert],[role=log]';
  /* now, not up to a quarter of a second later as 230 would have it while a computer player acts; one update for all that come back together: it runs when the
     event that noticed them is over, still before the next painting */
  let soon=false;
  const wake=el=>{if(!stale.delete(el))return;out.set(el,false);E12.late++;if(soon)return;soon=true;queueMicrotask(()=>{soon=false;E12.updates++;try{P95.last=0;render()}catch(x){console.error(x)}})};
  const io=new IntersectionObserver(es=>{for(const e of es){out.set(e.target,!e.isIntersecting&&e.boundingClientRect.height>0);if(e.isIntersecting)wake(e.target)}},{rootMargin:'400px 0px'});
  const look=()=>{for(const el of [...stale]){const r=el.getBoundingClientRect();if(r.height&&r.top<innerHeight+400&&r.bottom>-400&&r.left<innerWidth&&r.right>0)wake(el)}};
  addEventListener('scroll',look,{passive:true,capture:true});addEventListener('resize',look,{passive:true});
  addEventListener('focusin',e=>{for(const el of [...stale])if(el.contains(e.target))wake(el)},true);
  new MutationObserver(()=>{const b=document.body.classList;if(b.contains('pl-side')||b.contains('pl-log'))for(const el of [...stale])if(el.closest('aside.side,.logbar'))wake(el)}).observe(document.body,{attributes:true,attributeFilter:['class']});
  const cpuActs=()=>{try{if(!S||S.over||S.phase==='setup'||S.tutorial)return false;const p=cur();return !!(p&&p.cpu)}catch{return false}};
  const away=el=>E12.on&&out.get(el)===true&&!speaks.has(el)&&cpuActs();
  {const base=p95Patch;p95Patch=function(ids){for(const id of ids){const e=document.getElementById(id);if(e&&!seen.has(e)){seen.add(e);if(e.matches(LIVE)||e.querySelector(LIVE))speaks.add(e);io.observe(e)}}return base.apply(this,arguments)}}
  {const base=morph95Attrs;morph95Attrs=function(o,n){if(away(o))return;return base.apply(this,arguments)}}
  {const base=morph95Kids;morph95Kids=function(o,n){if(away(o)){stale.add(o);E12.waited++;return}stale.delete(o);return base.apply(this,arguments)}}
})();
