/* 447 · Safari zoom-OUT without a live repaint for every step (2026-12-18, the stall A9 left open).
   445 reuses the last complete board while the view stays COVERED by it: zooming in. A wheel, pinch or
   reversal that shows scenery outside that picture fell back to the full live layers for every step
   (≈20-45 ms a frame in Chromium on the Safari path, several times that in WebKit).
   Here, for the same quiet local movement turn only (445's own conditions):
     near  = the board as it stood when the gesture began (one copy of the canvas, taken once);
     wide  = the same scene drawn ONCE at the home scale, where the whole arena is in view, through the
             ordinary draw() with the camera held at 1 (every layer, every wrapper, nothing skipped);
     a step that near no longer covers paints wide (magnified, cropped to the screen) and near on top,
     at their exact projections. The centre keeps the detail it had, only the newly shown edge is softer,
     and the usual sharp repaint follows when the camera rests (Z100's settle, unchanged).
   Enhanced fighters, lights, highlights and the crowd are IN both pictures: nothing is switched off.
   Never used for aiming, combat, effects, online, replays, the editor or any step after the scene changed.
   Memory: two canvas-sized pictures for the length of one gesture, freed when it ends; canvases over
   3 MP keep the live path (445's own ceiling).
   Kill switch: localStorage flavius_wide447off=1 (before load). Chromium's own path is untouched. */
var Wide447=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_wide447off')!=='1'}catch{}
  const stats={near:0,made:0,blits:0,failed:0};
  return {on,stats};
})();
if(P107S.webkit&&!P107S.off&&!HEADLESS){
  const stats=Wide447.stats;
  let seen=null,near=null,wide=null,fresh=false,making=false;
  const free=p=>{if(p?.image)p.image.width=p.image.height=0};
  const clear=()=>{free(near);free(wide);near=wide=null};
  const eligible=()=>Wide447.on&&WK445.on&&Zoom444.on&&Z100.on&&S&&!S.over&&!S.busy&&!S.ed94&&
    !S.onl&&!S.sim&&!S.tutorial&&!S.snap&&!S.clean&&!CUR_MODAL&&!document.hidden&&
    S.phase==='action'&&S.mode==='move'&&humanTurn()&&!CAM.raf&&!DUEL.raf&&
    !FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!LAYERS93.dbg.size&&
    !(typeof duelZoneOn==='function'&&duelZoneOn())&&
    cv.width>0&&cv.height>0&&cv.width*cv.height<=3000000;
  const signature=()=>[S.turnNo,S.cur,ROT89.k,STANDS,cur().mv,cur().focusRoll,cv.width,cv.height,
    ...S.players.map(p=>[p.r,p.c,p.alive,p.exited,p.wR?.key,p.wL?.key]),
    ...S.npcs.map(p=>[p.r,p.c,p.alive,p.out])].join('|');
  const copy=()=>{
    const image=document.createElement('canvas');
    image.width=cv.width;image.height=cv.height;
    image.getContext('2d').drawImage(cv,0,0);
    return image;
  };
  /* near was lit for the close-up, wide for the whole arena: fade near's rim
     into wide so no rectangle shows where the two meet. Once per gesture. */
  const feather=image=>{
    const g=image.getContext('2d'),w=image.width,h=image.height,m=Math.max(8,Math.round(Math.min(w,h)*.1));
    g.globalCompositeOperation='destination-out';
    for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,m,0,0,0,m,h],[w,0,w-m,0,w-m,0,m,h],[0,0,0,m,0,0,w,m],[0,h,0,h-m,0,h-m,w,m]]){
      const f=g.createLinearGradient(x0,y0,x1,y1);
      f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=f;g.fillRect(rx,ry,rw,rh);
    }
    g.globalCompositeOperation='source-over';
    return image;
  };
  BUS.on('render',clear);
  BUS.on('event.start',clear);
  for(const name of ['resize','pointerdown','keydown','blur'])addEventListener(name,clear,true);

  /* A step that changes the scale starts or continues a gesture. */
  const input=Zoom444.manual;
  Zoom444.manual=function(){
    const z=CAM.z??DUEL.z;
    input.apply(this,arguments);
    /* a new gesture, or one whose pictures were dropped (a slow step let the camera rest, the panels re-rendered) */
    if((CAM.z??DUEL.z)!==z&&(!WK445.moving()||!near))fresh=true;
  };

  /* What the canvas holds after each pass, whoever painted it. */
  const layers=drawLayers93;
  drawLayers93=function(){
    if(!making&&(near||wide)&&(!WK445.moving()||!eligible()||near?.key!==signature()))clear();
    if(!making&&near&&wide&&CAM.z){
      const d=window.devicePixelRatio||1;
      const kn=TW/near.tw,kw=TW/wide.tw;
      const wx=d*(OX-kw*wide.ox),wy=d*(OY-kw*wide.oy);
      const W=cv.width,H=cv.height;
      /* only when near leaves part of the screen bare and wide fills all of it */
      if(kn<1&&kw>=1&&wx<=0&&wy<=0&&wx+kw*W>=W&&wy+kw*H>=H){
        ctx.save();
        try{
          ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
          if(ctx.filter!=='none')ctx.filter='none';
          WK445.put(wide.image,wx,wy,kw);
          ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
          ctx.drawImage(near.image,d*(OX-kn*near.ox),d*(OY-kn*near.oy),kn*W,kn*H);
          stats.blits++;
          seen={game:S,tw:TW,ox:OX,oy:OY,w:W,h:H};
          return;
        }finally{ctx.restore()}
      }
    }
    const result=layers.apply(this,arguments);
    seen=S?{game:S,tw:TW,ox:OX,oy:OY,w:cv.width,h:cv.height}:null;
    return result;
  };

  /* The outermost draw: take near when a gesture begins away from home, and
     make wide the first time a step would leave near's picture. */
  const paint=draw;
  draw=function(){
    if(making)return paint.apply(this,arguments);
    try{
      if(fresh){
        fresh=false;clear();
        const home=Z100.u?.tw;
        if(eligible()&&CAM.z&&seen&&seen.game===S&&seen.w===cv.width&&seen.h===cv.height&&home&&seen.tw>home*1.02){
          near={...seen,key:signature(),image:feather(copy())};stats.near++;
        }
      }
      if(near&&!wide&&eligible()&&CAM.z&&near.key===signature()&&CAM.z*Z100.u.tw<near.tw-.01){
        const z=CAM.z,zi=S.zoomIn,force=Z100.force;
        making=true;
        try{
          /* Z100.force = paint as a resting frame: full light and shadows, no motion shortcuts */
          CAM.z=null;S.zoomIn=false;Z100.force=true;
          paint.apply(this,arguments);
          if(seen&&seen.game===S&&seen.w===near.w&&seen.h===near.h&&seen.tw<near.tw){
            wide={...seen,image:copy()};stats.made++;
          }else{stats.failed++;clear()}
        }finally{CAM.z=z;S.zoomIn=zi;Z100.force=force;making=false;WK445.forget()}
      }
    }catch(e){stats.failed++;clear()}
    return paint.apply(this,arguments);
  };
}
