/* 452 · Classic: no wasted paint while the zoom moves (2026-12-25, owner: "Build the three fixes"; measured as experiment
   E9, docs/audits/claude/perf-c3/REPORT.md 4.8 and 6.2 on wip/opus-fighter-perf).
   CAUSE: 346 sharpens an enlarged Classic figure once, but not while the zoom moves. Every figure it had to leave soft
   (sh103Maybe) asked for a whole new board in the next frame, which left it soft again and asked again. So the board was
   painted in every frame for as long as a zoom lasted, also when nothing had changed. 444 already paints once for every
   change: the extra paint was wasted between two notches of a mouse wheel (17 paints for 8 notches), and in the zoom
   button's own zoom it came on top of the needed one, in the same frame.
   FIX: while the zoom moves a soft figure asks for nothing. The resting frame that ends the zoom sharpens it (346 waited
   three paints more). When no paint comes by itself, one does it once everything is still. What is drawn does not change.
   Every browser, Classic figures and beasts (Enhanced has nothing to sharpen).
   Kill switch: localStorage flavius_sharp452off=1 (before load). Stats Sharp452.stats. Test tsharp452. */
var Sharp452=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_sharp452off')!=='1'}catch{}
  return {on,rest:90 /* ms between two looks whether the zoom is over */,stats:{asks:0,paints:0}};
})();
if(typeof sh103Maybe==='function'&&typeof zoom103Moving==='function'&&typeof V103C!=='undefined'&&!V103C.off&&!HEADLESS){
  const M=Sharp452,F=V103C.frame,base=sh103Maybe;
  let at=-1 /* the paint (346 counts them) that left a figure soft */,timer=0,frame=0;
  const moving=()=>zoom444Active()||!!(CAM.raf||DUEL.raf||Z101.raf||Z100.st);
  const rested=()=>{F.twAt=Math.min(F.twAt,F.n-3)};   /* 346 counts three paints at one size as rest */
  const later=()=>{if(!timer)timer=setTimeout(look,M.rest)};
  const look=()=>{
    timer=0;
    if(at!==F.n||!S||HEADLESS)return;   /* a later paint found nothing soft */
    if(moving())return later();
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      if(at!==F.n||!S||HEADLESS)return;
      if(moving())return later();
      rested();M.stats.paints++;draw();
    });
  };
  sh103Maybe=function(c,up){
    if(!M.on||HEADLESS||V103C.off||!c||c._sh103||!(up>V103C.sharpMin)||!zoom103Moving())return base.apply(this,arguments);
    /* 444's resting frame: sharpen now. 346 notices a new size one paint late, so by its count the view still moves here */
    if(Z100.force&&!DUEL.raf){rested();return base.apply(this,arguments)}
    V103C.st.sharpSkip++;M.stats.asks++;at=F.n;later();
    return c;
  };
}
