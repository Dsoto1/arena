/* WebKit motion. Pan caches compare at one scale. Recording a changing
   scale guarantees misses, and a miss replays into a padded canvas.
   Keep those entries for after the gesture. Leave the layer order, live
   actors, effects, transforms and game state in the regular draw path. */
var WK445=(()=>{
  const webkit=P107S.webkit&&!P107S.off&&!HEADLESS;
  let enabled=true;
  try{enabled=localStorage.getItem('flavius_webkit445off')!=='1'}catch{}
  const stats={cuts:0,culled:0,shadows:0};
  const api={on:enabled,stats,moving,put,shadows};
  function moving(){return webkit&&api.on&&zoom444Active()}

  /* Device coordinates, identity transform. Keep a sampling border and
     the original subpixel origin. Don't rasterise the invisible part of
     a zoomed arena or a tile chunk entirely outside the viewport. */
  function put(c,x,y,k){
    const w=c.width,h=c.height;
    if(x>=cv.width||y>=cv.height||x+w*k<=0||y+h*k<=0){stats.culled++;return}
    const l=Math.max(0,Math.floor(-x/k)-2),t=Math.max(0,Math.floor(-y/k)-2);
    const r=Math.min(w,Math.ceil((cv.width-x)/k)+2),b=Math.min(h,Math.ceil((cv.height-y)/k)+2);
    ctx.drawImage(c,l,t,r-l,b-t,x+l*k,y+t*k,(r-l)*k,(b-t)*k);
    stats.cuts++;
  }

  /* During zoom, 399's shadow layer may be from another scale. Bound
     highlight masks to the visible pieces, as 401 does at rest. Shared
     rounded edges keep neighbouring pieces together. */
  function shadows(L,hp,t,X,Y){
    const c=L.c,kx=t.a*TW*L.rw/c.width,ky=t.d*TW*L.rh/c.height;
    const dx=X*t.a+t.e,dy=Y*t.d+t.f,near=[];
    const b=hp&&hp.b,px=x=>Math.round(dx+x*kx),py=y=>Math.round(dy+y*ky);
    ctx.save();
    try{
      ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
      for(const [l,top,w,h] of p107Chunks(L).L){
        const x=px(l),y=py(top),r=px(l+w),bot=py(top+h);
        if(x>=cv.width||y>=cv.height||r<=0||bot<=0||x>=r||y>=bot)continue;
        if(b&&x<b[2]*t.a+t.e+2&&r>b[0]*t.a+t.e-2&&y<b[3]*t.d+t.f+2&&bot>b[1]*t.d+t.f-2)
          near.push([x,y,r-x,bot-y,l,top,w,h]);
        else ctx.drawImage(c,l,top,w,h,x,y,r-x,bot-y);
      }
    }finally{ctx.restore()}
    if(near.length)p107Lift(t,hp,near,()=>{
      ctx.setTransform(1,0,0,1,0,0);
      for(const [x,y,dw,dh,l,top,w,h] of near)ctx.drawImage(c,l,top,w,h,x,y,dw,dh);
    },1,1-LIGHT106.hlLift);
    if(!hp)ctx.globalAlpha=1;
    stats.shadows++;
  }
  return api;
})();
if(P107S.webkit&&!P107S.off&&!HEADLESS){
  const flat=s111OK,pan=v111cOKz;
  s111OK=function(){return !WK445.moving()&&flat.apply(this,arguments)};
  v111cOKz=function(){return !WK445.moving()&&pan.apply(this,arguments)};
}

/* A wheel or pinch on an idle local movement turn may only need one
   composited image. Borrow the last completed board for this gesture,
   never for aiming or gameplay. A resize, uncovered edge or change in
   the scene sends the draw down the usual live layer path. */
if(P107S.webkit&&!P107S.off&&!HEADLESS){
  let last=null,view=null,manual=false;
  const stats=WK445.stats;
  stats.views=stats.blits=0;
  /* 447 paints the canvas itself: the last recorded projection no longer describes it. */
  WK445.forget=()=>{last=null};
  const clear=()=>{
    if(view?.image)view.image.width=view.image.height=0;
    last=view=null;manual=false;
  };
  const eligible=()=>WK445.on&&Zoom444.on&&Z100.on&&S&&!S.over&&!S.busy&&!S.ed94&&
    !S.onl&&!S.sim&&!S.tutorial&&!S.snap&&!S.clean&&!CUR_MODAL&&!document.hidden&&
    S.phase==='action'&&S.mode==='move'&&humanTurn()&&!CAM.raf&&!DUEL.raf&&
    !FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!LAYERS93.dbg.size&&
    cv.width>0&&cv.height>0&&cv.width*cv.height<=3000000;
  function signature(){
    return [S.turnNo,S.cur,ROT89.k,STANDS,cur().mv,cur().focusRoll,
      ...S.players.map(p=>[p.r,p.c,p.alive,p.exited,p.wR?.key,p.wL?.key]),
      ...S.npcs.map(p=>[p.r,p.c,p.alive,p.out])].join('|');
  }
  BUS.on('render',clear);
  BUS.on('event.start',clear);
  for(const name of ['resize','pointerdown','keydown','blur'])addEventListener(name,clear,true);
  const input=Zoom444.manual;
  Zoom444.manual=function(){
    const z=CAM.z??DUEL.z;
    input.apply(this,arguments);
    if((CAM.z??DUEL.z)!==z)manual=true;
  };
  const reset=Zoom444.surface;
  Zoom444.surface=function(w,h){
    if(!WK445.moving()||!eligible()||w!==cv.width||h!==cv.height)clear();
    else if(manual&&!view&&last&&last.game===S&&last.key===signature()){
      const image=document.createElement('canvas');
      image.width=w;image.height=h;
      try{
        image.getContext('2d').drawImage(cv,0,0);
        view={...last,image};stats.views++;
      }catch{image.width=image.height=0;clear()}
    }
    manual=false;
    return reset.apply(this,arguments);
  };
  const layers=drawLayers93;
  drawLayers93=function(){
    if(view&&(!WK445.moving()||!eligible()||view.game!==S||view.key!==signature()))clear();
    if(view&&CAM.z){
      const k=TW/view.tw,d=window.devicePixelRatio||1;
      const x=d*(OX-k*view.ox),y=d*(OY-k*view.oy);
      if(k>=1&&x<=0&&y<=0&&x+k*cv.width>=cv.width&&y+k*cv.height>=cv.height){
        ctx.save();
        try{
          ctx.setTransform(1,0,0,1,0,0);
          WK445.put(view.image,x,y,k);
          stats.blits++;
          return;
        }finally{ctx.restore()}
      }
    }
    const result=layers.apply(this,arguments);
    last=eligible()?{game:S,key:signature(),tw:TW,ox:OX,oy:OY}:null;
    return result;
  };
}
