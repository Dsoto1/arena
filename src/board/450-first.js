/* 450 · The first zoom of your turn (2026-12-25, owner: "Build the three fixes"; measured as experiment E14,
   docs/audits/claude/perf-c3/REPORT.md 3.5, 4.2 and 6.2 on wip/opus-fighter-perf).
   CAUSE: for a zoom in, 445 lays one copy of the board instead of painting the scene for every step. It had no copy when a player needs it most:
     · after a move the view still glides to the fighter while it zooms (86 camFocus, about 20 paints), and 445 waits for the end of the glide;
     · every render() and every touch of the screen made it forget the last board, so the first steps after an attack, and of every pinch, were painted.
   A glide only moves the view, and neither a render() nor a finger changes the canvas.
   FIX: one copy of the canvas when a zoom begins, whatever happened before, laid where the view is. A step it does not cover goes the usual way (447,
   445, painted). While the view still glides the resting frame waits, so the sharp picture is made once, where the view ends.
   WHERE IT STANDS: after 445 and before 447 in build.sh, and it has to stay there. 447 notes after every pass what the canvas holds and copies it for
   its zoom out. A picture laid outside of 447 leaves that note wrong (E14 did, tools/plans/soldier-review/board/near-place.cjs on that branch).
   Your own turn in a local match only. Never while anything moves on the sand, in the final duel's zone, online, in lessons, replays or the editor, or
   above 3 MP. The copy ends with every render(), as 445's and 447's do, and when its key changes: a line in the log, a die, a hit point, a place, the
   chosen action. The next step is painted then and the one after it takes a new copy.
   Only while you may walk, 445's and 447's rule (owner, 2026-12-25: 11 B). Before coin or card and while you aim every step is painted: the outline
   of the tile under the pointer is part of the copy and would stay behind. First450.all=true takes the copy there too (built and measured first).
   Memory: one canvas (iPad 4 MiB, Mac 8), kept for the next gesture, let go when the event ends and when the page is hidden; 445 makes no copy then.
   Safari path only. Kill switch: localStorage flavius_first450off=1 (before load). Stats First450.stats. Test tfirst450. */
var First450=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_first450off')!=='1'}catch{}
  return {on,all:false,stats:{views:0,steps:0,waits:0,px:0}};
})();
if(P107S.webkit&&!P107S.off&&!HEADLESS){
  const F=First450,stats=F.stats,pic=document.createElement('canvas');
  pic.width=pic.height=0;
  let held=null /* projection and scene of what the canvas holds, when it was painted here */,view=null,fresh=false,wait=false;
  /* 445's quiet turn, without its wait for the glide and, with all, without its walking phase */
  const eligible=()=>F.on&&WK445.on&&Zoom444.on&&Z100.on&&S&&!S.over&&!S.busy&&!S.ed94&&!S.onl&&!S.sim&&!S.tutorial&&!S.snap&&!S.clean&&
    !CUR_MODAL&&!document.hidden&&(S.phase==='action'&&(F.all||S.mode==='move')||F.all&&S.phase==='choice')&&humanTurn()&&!DUEL.raf&&
    !FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!LAYERS93.dbg.size&&!(typeof duelZoneOn==='function'&&duelZoneOn())&&
    cv.width>0&&cv.height>0&&cv.width*cv.height<=3000000;
  /* What the board shows of the match. Every action of a player writes a line into the log; a gladiator's hit points are kept by body part. */
  const signature=()=>[S.turnNo,S.cur,S.phase,S.mode,ROT89.k,STANDS,cur().mv,cur().attacks,cur().focusRoll,cv.width,cv.height,S.logLines?.length,RNG?.s,
    ...S.players.map(p=>[p.r,p.c,p.alive,p.exited,p.underground,p.netted,p.carrying,p.wR?.key,p.wL?.key,...Object.values(p.hp||{})]),
    ...S.npcs.map(p=>[p.r,p.c,p.alive,p.out,p.hp,p.netted,p.tamedBy])].join('|');
  /* from the first step to the resting frame, the last paints of the glide included */
  const under=()=>wait||!Z100.force&&(WK445.moving()||view.laid&&!!(Z100.st||Z101.raf));

  const input=Zoom444.manual;
  Zoom444.manual=function(){
    const from=CAM.z??DUEL.z,calm=!WK445.moving();
    input.apply(this,arguments);
    const to=CAM.z??DUEL.z;
    /* a new gesture, or a step inwards after one that the copy did not cover (the glide showed a strip beside it, or the zoom turned back) */
    if(to!==from&&(calm||!view||to>from&&!view.laid))fresh=true;
  };

  const layers=drawLayers93;
  drawLayers93=function(){
    if(view&&(!under()||!eligible()||view.game!==S||view.key!==signature()))view=null;
    if(view&&CAM.z){
      const k=TW/view.tw,d=window.devicePixelRatio||1,x=d*(OX-k*view.ox),y=d*(OY-k*view.oy);
      if(k>=1&&x<=0&&y<=0&&x+k*cv.width>=cv.width&&y+k*cv.height>=cv.height){
        ctx.save();
        try{ctx.setTransform(1,0,0,1,0,0);WK445.put(pic,x,y,k)}finally{ctx.restore()}
        view.laid=true;stats.steps++;
        return;
      }
    }
    const result=layers.apply(this,arguments);
    if(view)view.laid=false;
    held=eligible()?{game:S,key:signature(),tw:TW,ox:OX,oy:OY}:null;
    return result;
  };

  const paint=draw;
  draw=function(){
    const was=held,home=fresh&&Z100.force; /* 447 paints its picture of the whole arena before the step itself: not a step, and not a board to copy */
    held=null;                             /* set again by the pass above, unless 447 lays its own pictures */
    if(fresh&&!home){
      fresh=false;
      if(!view?.laid){                     /* else the canvas shows the copy itself: keep that, it is the sharper one */
        view=null;
        if(CAM.z&&was&&was.game===S&&eligible()&&was.key===signature()){
          if(pic.width!==cv.width||pic.height!==cv.height){pic.width=cv.width;pic.height=cv.height;stats.px=cv.width*cv.height}
          const g=pic.getContext('2d');
          g.globalCompositeOperation='copy';g.drawImage(cv,0,0);
          view={...was};WK445.forget();stats.views++;
        }
      }
    }
    if(view&&view.laid&&Z100.force&&CAM.raf){
      /* the resting frame is due, but the view is still under way: lay the picture once more and ask again */
      Z100.force=false;wait=true;stats.waits++;
      try{return paint.apply(this,arguments)}finally{wait=false;Z100.force=true;Z101.stale=1;Z101.iter=0}
    }
    const result=paint.apply(this,arguments);
    if(home)held=null;
    return result;
  };
  /* held stays: a render() changes the panels, and what the canvas holds is checked by its key */
  BUS.on('render',()=>{view=null});
  const letGo=()=>{view=held=null;fresh=false;pic.width=pic.height=stats.px=0};
  BUS.on('event.start',letGo);
  BUS.on('event.over',letGo);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});
}
