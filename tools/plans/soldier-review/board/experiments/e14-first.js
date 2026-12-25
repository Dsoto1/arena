/* EXPERIMENT E14 · C3-perf · not part of the game (EXP=e14-first.js). The small way to the first zoom of a turn, for the shipped modules; with E3 it is not needed.
   445 serves a zoom in from one copy of the board, but it has none when a player needs it most:
     · after a move the view still glides to the fighter while it zooms (86 camFocus, about 20 draws), and 445 waits for the glide's end (!CAM.raf);
     · every render() and every touch of the screen throws the copy's data away (BUS 'render', 'pointerdown'), so that the first steps after an attack, and of every
       pinch with two fingers, are painted live.
   A glide only moves the view, and neither a render() nor a finger changes the canvas. So: one copy of the canvas when a zoom in begins, whatever happened before, laid
   where the view is. A step it does not cover goes the shipped way. The sharp picture is made where the glide ends.
   445 also stands aside at the start of your turn (coin or card) and while you aim. Here the whole of your own turn counts: phase and chosen action are part of the
   picture's key, so a picture made before you choose an attack is not used after it (E14.all=false: only while you may walk, as 445). Computer turns stay live.
   The copy is always the canvas the player was looking at when the zoom began. Whatever writes a line into the match's log, rolls a die or changes a hit point ends the copy at
   once. What the key does not know could only be out of date if it changed during the zoom itself, and then only until the sharp picture.
   Memory: one canvas (iPad 4 MiB, Mac 8), kept for the next gesture; 445's own copy is not made then.   Off: localStorage flavius_e14off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e14off')==='1'}catch{}
if(off||!P107S.webkit||P107S.off||HEADLESS||window.E3||typeof WK445==='undefined')return;
  const E14=window.E14={on:true,all:true,stats:{views:0,steps:0,waits:0}},pic=document.createElement('canvas');pic.width=pic.height=0;
  let seen=null,view=null,fresh=false,wait=false;
  const eligible=()=>E14.on&&WK445.on&&Zoom444.on&&Z100.on&&S&&!S.over&&!S.busy&&!S.ed94&&!S.onl&&!S.sim&&!S.tutorial&&!S.snap&&!S.clean&&!CUR_MODAL&&!document.hidden&&
    (S.phase==='action'&&(E14.all||S.mode==='move')||E14.all&&S.phase==='choice')&&humanTurn()&&!DUEL.raf&&!FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!LAYERS93.dbg.size&&
    !(typeof duelZoneOn==='function'&&duelZoneOn())&&cv.width>0&&cv.width*cv.height<=3000000;
  /* What the board shows of the match: the walk, the match log (every action of a player writes a line), the dice, everyone's place, state and hit points (a gladiator's are kept by body part) */
  const signature=()=>[S.turnNo,S.cur,S.phase,S.mode,ROT89.k,STANDS,cur().mv,cur().attacks,cur().focusRoll,cv.width,cv.height,S.logLines?.length,RNG?.s,
    ...S.players.map(p=>[p.r,p.c,p.alive,p.exited,p.underground,p.netted,p.carrying,p.wR?.key,p.wL?.key,...Object.values(p.hp||{})]),...S.npcs.map(p=>[p.r,p.c,p.alive,p.out,p.hp,p.netted,p.tamedBy])].join('|');
  /* from the first step to the sharp picture, the last draws of the glide included */
  const under=()=>wait||!Z100.force&&(WK445.moving()||view.soft&&!!(Z100.st||Z101.raf));
  const layers=drawLayers93;
  drawLayers93=function(){
    if(view&&(!under()||!eligible()||view.game!==S||view.key!==signature()))view=null;
    if(view&&CAM.z){
      const k=TW/view.tw,d=window.devicePixelRatio||1,x=d*(OX-k*view.ox),y=d*(OY-k*view.oy);
      if(k>=1&&x<=0&&y<=0&&x+k*cv.width>=cv.width&&y+k*cv.height>=cv.height){
        ctx.save();try{ctx.setTransform(1,0,0,1,0,0);WK445.put(pic,x,y,k)}finally{ctx.restore()}
        view.soft=true;seen=null;E14.stats.steps++;return}}
    const r=layers.apply(this,arguments);if(view)view.soft=false;seen=eligible()?{game:S,key:signature(),tw:TW,ox:OX,oy:OY}:null;return r};
  const input=Zoom444.manual;
  Zoom444.manual=function(){const z=CAM.z??DUEL.z,calm=!WK445.moving();input.apply(this,arguments);if((CAM.z??DUEL.z)!==z&&(calm||!view))fresh=true};
  const paint=draw;
  draw=function(){
    if(fresh){fresh=false;view=null;
      if(CAM.z&&seen&&seen.game===S&&eligible()&&seen.key===signature()){
        if(pic.width!==cv.width||pic.height!==cv.height){pic.width=cv.width;pic.height=cv.height}
        const g=pic.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0);view={...seen};WK445.forget?.();E14.stats.views++}}
    if(view&&view.soft&&Z100.force&&CAM.raf){ /* the settle's turn, but the view is still under way */
      Z100.force=false;wait=true;E14.stats.waits++;try{return paint.apply(this,arguments)}finally{wait=false;Z100.force=true;Z101.stale=1;Z101.iter=0}}
    return paint.apply(this,arguments)};
  E14.hold=fn=>{const s=seen,v=view,o=E14.on;E14.on=false;view=null;try{return fn()}finally{E14.on=o;seen=s;view=v}}; /* tests: draw something else, then go on */
  BUS.on('event.start',()=>{view=seen=null});
})();
