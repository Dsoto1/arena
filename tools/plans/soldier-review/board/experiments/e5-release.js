/* EXPERIMENT E5 · C3-perf · not part of the game (EXP=…,e5-release.js).
   The board's pictures stay in memory after the match: 420 and 423 let one go only after 600 further board draws, and under the menu or a
   Manager screen the board never draws again. On an iPad that is about 200 MiB held for nothing, next to whatever the next screen needs.
   Here every cache that can be painted again is emptied once the board has been COVERED (something else lies over it) or the tab has been
   hidden for a few seconds (20 s when a match goes on underneath). The board canvas itself is kept, so what is on screen does not change. The next draw paints them again.
   Off: localStorage flavius_e5off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e5off')==='1'}catch{}
if(off||typeof AR91==='undefined'||HEADLESS)return;
  const E5=window.E5={on:true,after:3000 /* ms, once the match is over, a menu is up or the tab is hidden */,live:20000 /* ms while a dialog, the briefing or the curtain lies over a match that goes on */,since:0,stats:{releases:0,MiB:0,ms:0}};let px=0;
  const zero=c=>{if(c&&c.width){px+=c.width*c.height;c.width=c.height=0}},drop=h=>{if(!h)return;try{z99Drop(h)}catch{}zero(h.cv)};
  const rec=E=>{if(!E)return;zero(E.cv);zero(E.sc);E.cv=null;E.g=null;E.tok=null;if('r' in E)E.r=null;E.sc=null;E.sg=null;E.stok=null};
  E5.release=()=>{
    const t=performance.now();px=0;
    if(window.E2){for(const n in E2.home){drop(E2.home[n]);delete E2.home[n]}E2.wear=null;E2.shadows?.clear()}
    if(window.E3?.clear)E3.clear();if(window.E15)E15.clear();
    if(window.E8?.clear){px+=E8.bytes/4;E8.clear()}
    if(window.E1)for(const k in E1.slot){for(const f of ['comp','fc'])zero(E1.slot[k][f]);for(const e of E1.slot[k].ec||[])zero(e?.cv||e?.c||e);delete E1.slot[k]}
    for(const k in ZB101.alt)drop(ZB101.alt[k]);zero(ZB101.t96?.cv);zero(ZB101.wear?.cv);ZB101.drop();if(AR92.ref)ZB101.refMap.set(AR92.ref.id,AR92.ref); /* 330 second slots. drop() also forgets the reference frames; the one in use keeps its number, else the way back home finds a new one and paints every home layer again */
    for(const n in Cover448.home){drop(Cover448.home[n]);delete Cover448.home[n]}                                           /* 448 */
    if(typeof S1_111!=='undefined')for(const k of ['M','R1','R2','D'])rec(S1_111[k]);                                       /* 420 */
    if(typeof S1Z_111C!=='undefined')for(const k in S1Z_111C)rec(S1Z_111C[k]);                                              /* 423 */
    for(const n in AR91.L)if(n!=='sky'){drop(AR91.L[n]);delete AR91.L[n]}                                                   /* 208 layers */
    for(const c of Z99.ch)drop(c);Z99.ch=[];Z99.cv=null;Z99.key=null;                                                       /* 260 */
    zero(TILES96.cv);zero(TILES96.tmp);TILES96.key=TILES96.last=null;                                                       /* 235 */
    drop(WEAR91_C);WEAR91_C.cv=null;WEAR91_C.key='';if(typeof L106!=='undefined'){zero(L106.layer?.cv);L106.layer=null}      /* 194, 399 */
    if(AMPH111.on){zero(AMPH111.comp);zero(AMPH111.fc);zero(AMPH111.gc?.c);for(const e of AMPH111.ec||[])zero(e?.cv||e?.c||e);AMPH111.comp=AMPH111.fc=AMPH111.ec=AMPH111.gc=null;AMPH111.key=AMPH111.ek=AMPH111.fk=AMPH111.gk=''} /* 419 */
    E5.stats.releases++;E5.stats.MiB=+(px*4/2**20).toFixed(1);E5.stats.ms=+(performance.now()-t).toFixed(1);E5.held=false};
  /* is the board out of sight? five points of the canvas, asked every second and a half */
  const covered=()=>{const r=cv.getBoundingClientRect(),w=cv.parentElement;if(!r.width||!r.height)return true;let n=0,m=0;
    for(const [x,y] of [[.5,.5],[.2,.3],[.8,.3],[.2,.7],[.8,.7]]){const X=r.left+r.width*x,Y=r.top+r.height*y;if(X<0||Y<0||X>=innerWidth||Y>=innerHeight)continue;m++;const e=document.elementFromPoint(X,Y);if(e&&(e===cv||w?.contains(e)))n++}return !!m&&!n};
  {const base=draw;draw=function(){E5.held=true;return base.apply(this,arguments)}}
  setInterval(()=>{if(!E5.on||!E5.held||!S){E5.since=0;return}
    if(!(document.hidden||covered())){E5.since=0;return}
    const t=performance.now();if(!E5.since)E5.since=t;else if(t-E5.since>=(document.hidden||S.over||menuUp()?E5.after:E5.live)&&!E2busy()&&!CAM.raf&&!DUEL.raf&&!Z101.raf)E5.release()},1500);
  const E2busy=()=>!!window.E2?.run;
})();
