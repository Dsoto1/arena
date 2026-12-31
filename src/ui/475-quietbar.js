/* 475-quietbar.js — a panel refresh no longer rewrites buttons that did not change (C17, the owner's "go ahead with the right-hand panels", 2026-12-31).
   At every refresh of the match panels four things outside them were written anew with the text they already had: the top bar's Stands button (first
   "Menagerie" by 07-ui, then "Stands · nK" by 89), the arena tools' handle (first the toolbox by 56, then the arrow by 60), the ticket button (30) and the
   three side tabs (89, three new buttons each time). Nothing a player sees changed, but the page had changed in four more places, far apart: Safari's
   engine paints the whole area between changed spots once there are five of them, so each refresh painted the right-hand panels along with them.
   1. The three buttons join 230's patch list: the refresh writes hidden twins and the live button is touched only where the result differs
      (they are handled by clicks on the document, so they need nothing from the writers but their text). 469, built after this module, moves their style
      rules to the mark that stays on the live element, as it does for the six panels.
   2. The side tabs are written only when their text differs from the last written (89's sideApply asks P475.same).
   Look, rules, saves: untouched. Kill switch: localStorage flavius_quiet475off=1 (reload). Test tquiet475. */
const P475={on:false,ids:['btnDrawB','ctTog','btnTicket'],kept:0,wrote:0,
  set(on){on=!!on&&!P475.dead;if(typeof P95_IDS==='undefined')return;for(const id of P475.ids){const i=P95_IDS.indexOf(id);if(on&&i<0)P95_IDS.push(id);if(!on&&i>=0)P95_IDS.splice(i,1)}P475.on=on},
  /* has el been given exactly this text by the last write? (the page's scanners add attributes afterwards, so innerHTML itself cannot be compared) */
  same(el,html){if(!P475.on||el._h475!==html||!el.firstChild&&html){el._h475=html;P475.wrote++;return false}P475.kept++;return true}};
(()=>{let off=false;try{off=localStorage.getItem('flavius_quiet475off')==='1'}catch(e){}
  P475.dead=off||HEADLESS||typeof document==='undefined'||typeof p95Patch!=='function';P475.set(true)})();
