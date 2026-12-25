/* EXPERIMENT E9 · C3-perf · not part of the game (EXP=…,e9-sharp.js).
   In Classic the board paints in every frame for as long as a zoom lasts, also when nothing has changed. 346 sharpens an enlarged figure once, but not while the
   zoom moves. Each figure it leaves soft (sh103Maybe, src/board/346-v103board.js:56) asks for another full draw() in the next frame, which leaves it soft again
   and asks again. 444 already paints once for every change. The extra paint is wasted
     · between two notches of a mouse wheel (normal PC screen, Chrome's path: 17 paints for 8 notches, 8 would do), and
     · in the zoom button's own zoom and the automatic one, where it lands in the same frame as the needed paint (Mac size: 8 pictures in its 1.1 s, with E9 12).
   With one wheel event in every frame (trackpad, pinch) it takes the place of the needed paint and costs nothing. Counted with paints.cjs.
   Here a figure that has to wait asks for nothing while the zoom or the camera moves. The paints that end the gesture sharpen it, as before. If none
   comes, one single paint does it once everything is at rest. What is drawn, and when it is sharpened, stays the same.
   Off: localStorage flavius_e9off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e9off')==='1'}catch{}
if(off||typeof sh103Maybe!=='function'||typeof V103C==='undefined'||V103C.off||HEADLESS)return;
  const E9=window.E9={on:true,rest:90 /* ms between two looks whether the zoom rests */,waiting:false,skipped:0,paints:0};let timer=0,frame=0;
  const moving=()=>zoom444Active()||!!(CAM.raf||DUEL.raf||Z101.raf||Z100.st),wait=()=>{if(!timer)timer=setTimeout(look,E9.rest)};
  const look=()=>{timer=0;if(!E9.waiting||!S)return;if(moving())return wait();
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!E9.waiting||!S)return;if(moving())return wait();
      const F=V103C.frame;F.twAt=Math.min(F.twAt,F.n-3); /* at rest: this paint may sharpen */ E9.paints++;draw()})};
  const base=sh103Maybe;
  sh103Maybe=function(c,up){
    if(!E9.on||!c||c._sh103||V103C.off||!(up>V103C.sharpMin)||!zoom103Moving())return base.apply(this,arguments);
    V103C.st.sharpSkip++;E9.skipped++;E9.waiting=true;wait();return c};
  /* every paint asks afresh whether a figure has to wait */
  {const base=draw;draw=function(){E9.waiting=false;return base.apply(this,arguments)}}
})();
