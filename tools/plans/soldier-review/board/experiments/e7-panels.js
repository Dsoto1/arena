/* EXPERIMENT E7 · C3-perf · not part of the game (EXP=…,e7-panels.js).
   While a panel is written (230's p95Patch with 405's Q4) the visible panel gives its id to a hidden twin, and gets it back when the differences have been
   patched in. One of the modules in between asks for a measure of the page, so the browser has to lay everything out in that moment. The new player board of
   v1.18 hangs all its styles on "#board": without the id it loses its look, is laid out plain, then laid out again with its look (panel-trace.cjs: 371
   objects an update, 54 with the old panels). WebKit paints anew whatever has moved, so all of the board with its 97 shadows, 3 to 4 times a second.
   Here the style sheets no longer ask for the id but for a mark that stays on the visible panel: "#board .x" becomes ":is([data-e7="board"],#e7none) .x".
   #e7none exists nowhere; it is there because :is() takes the weight of its heaviest entry, so every rule keeps its weight. Ids, elements, scripts and the
   patch itself stay as they are. The look cannot change: the same rules apply to the same elements, also during the patch.
   Off: localStorage flavius_e7off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e7off')==='1'}catch{}
if(off||typeof p95Patch!=='function'||typeof P95_IDS==='undefined'||HEADLESS)return;
  const E7=window.E7={sheets:0,rules:0,failed:[]},seen=new WeakSet(),IDS=[...P95_IDS,'actions'] /* the command bar is never parked by the game; E13 does it */,re=new RegExp('#('+IDS.join('|')+')(?![\\w-])','g');
  const rules=list=>{for(const r of list){if(r.selectorText&&re.test(r.selectorText)){re.lastIndex=0;const was=r.selectorText,now=was.replace(re,(m,id)=>`:is([data-e7="${id}"],#e7none)`);
        r.selectorText=now;if(r.selectorText===was)E7.failed.push(was.slice(0,80));else E7.rules++}
      re.lastIndex=0;if(r.cssRules&&r.cssRules.length)rules(r.cssRules)}};
  const sweep=()=>{for(const s of document.styleSheets)if(!seen.has(s)){seen.add(s);try{rules(s.cssRules);E7.sheets++}catch{}}
    for(const id of IDS){const e=document.getElementById(id);if(e&&e.dataset.e7!==id)e.dataset.e7=id}};
  sweep();
  /* modules add style sheets later on: look again when there is a new one (cheap: a set lookup a sheet, before an update) */
  /* E7.asShipped=true is for comparisons inside one running match (panel-cost.cjs): the mark goes away with the id and comes back with it (morph95Attrs copies
     it from the twin), so the browser has the same work as without E7 */
  {const base=p95Patch;p95Patch=function(ids,fn,self,args){sweep();if(!E7.asShipped)return base.apply(this,arguments);
    const els=ids.map(i=>document.getElementById(i)).filter(Boolean);return base.call(this,ids,function(){for(const e of els)if(!e.id)e.removeAttribute('data-e7');return fn.apply(this,arguments)},self,args)}}
})();
