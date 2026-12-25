/* EXPERIMENT E11 · C3-perf · not part of the game (EXP=…,e11-layers.js).
   When a few numbers change in a panel, the browser repaints more than those numbers: everything that shares a layer with them and lies between them. In the
   new player board that is a gladiator figure with a soft drop-shadow filter, a blended paper texture, 68 gradients and about 100 blurred shadows.
   Here each panel is a layer of its own, and so are the parts that are dear to paint and hardly ever change: the figure in its niche, the head with the wreath,
   the weapons' pictures. The browser keeps their pixels and puts them together again. No colour, size, place, element or script changes.
   Off: localStorage flavius_e11off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e11off')==='1'}catch{}
/* only where the painter works this way; Chromium has no need of it and would set text on whole pixels */
if(off||HEADLESS||typeof P107S==='undefined'||!P107S.webkit||document.getElementById('e11Css'))return;
  const s=document.createElement('style');s.id='e11Css';
  s.textContent=`#status,#rosterHd,#roster,#board,#npcPanel,#actions{will-change:transform}
#board .boardgrid .avatar,#board .warms,#board .pb-head{will-change:transform}`;
  document.head.appendChild(s)})();
