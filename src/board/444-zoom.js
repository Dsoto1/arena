/* 444 · The camera has one input queue. Static caches survive input until the
   final view is known. No new canvas, frame loop, game state or saved setting.
   flavius_zoom444off=1 restores the previous draw and zoom paths. */
var Zoom444=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_zoom444off')!=='1'}catch{}
  const stats={paints:0,queued:0,merged:0,skipped:0,flat:0,resets:0};
  let pending=0,scene=null,until=0,stamp=null,motionFrame=-1;
  const api={on,stats,active,manual,release,frame,focus,surface,flat};
  function active(){
    /* A slow paint can itself exceed the 160 ms hold. Keep its geometry
       consistent through the last layer. Only the next draw may settle. */
    return api.on&&scene===S&&!!S&&!HEADLESS&&Z100.on&&!Z100.force&&
      ((Z100.d&&motionFrame===Z100.n)||performance.now()<until);
  }
  function interrupt(){
    if(Z101.raf){cancelAnimationFrame(Z101.raf);Z101.raf=0;Z101.iter=0}
    if(Z100.st){clearTimeout(Z100.st);Z100.st=0}
  }
  function manual(z,finish=false){
    if(!S)return;
    z=Math.max(1,Math.min(CAM_MAX,z));
    if(finish&&z<1.03)z=1;
    const last=CAM.z??DUEL.z;
    CAM.z=z===1?null:z;
    S.zoomIn=z>1.02;
    /* No automatic zoom left to resume when a gesture reaches the stop. */
    if(DUEL.raf){cancelAnimationFrame(DUEL.raf);DUEL.raf=0}
    /* CAM owns manual scale. Clearing CAM for a new scene must leave a
       neutral automatic camera. Only an explicit button handoff inherits z. */
    DUEL.z=DUEL.from=1;DUEL.t0=-2000;DUEL.target=FREE_ZOOM;DUEL.on=false;
    if(last===z){stats.skipped++;return}
    if(Z100.on)interrupt();
    if(pending){stats.merged++;return}
    stats.queued++;
    const owner=S;
    pending=requestAnimationFrame(()=>{
      pending=0;
      if(owner===S&&!HEADLESS){stats.paints++;draw()}
    });
  }
  function release(){
    if(!CAM.z)return;
    if(pending){cancelAnimationFrame(pending);pending=0}
    DUEL.z=DUEL.from=CAM.z;DUEL.on=!!S.zoomIn;DUEL.t0=performance.now();
    CAM.z=null;
  }
  /* Called after the real projection is known. Count time since the last
     change instead of counting unrelated torch, pointer and actor redraws. */
  function frame(z){
    if(pending){cancelAnimationFrame(pending);pending=0;stats.merged++}
    if(Z100.force){until=0;return}
    if(scene!==S){scene=S;stamp=z;until=0;return}
    if(stamp===z){
      if(performance.now()<until)motionFrame=Z100.n;
      return;
    }
    stamp=z;
    if(!Z100.on||!S||S.over||S.ed94||HEADLESS)return;
    interrupt();
    motionFrame=Z100.n;
    until=performance.now()+Z100.hold;
    z100Settle();
  }
  /* The first increment previously teleported the active seat to center.
     Interpolate from a centered magnification of the original projection,
     then reach the exact original follow target at the button zoom. */
  function focus(z,f,u,W,H){
    if(!f||!u||z>=FREE_ZOOM||z<=1||S?.ed94)return f;
    const t=(z-1)/(FREE_ZOOM-1),a=t*t*(3-2*t);
    const x=W/2+z*(u.ox-W/2)+(f.c-f.r)*TW/2;
    const y=H/2+z*(u.oy-H/2)+(f.c+f.r)*TH/2;
    return {...f,x:x+(f.x-x)*a,y:y+(f.y-y)*a};
  }
  /* Resizing either axis clears both pixels and drawing state. When the
     size is stable, reset once. Never preserve a previous transform or clip. */
  function surface(w,h,cssHeight){
    const x=cv.width!==w,y=cv.height!==h;
    if(x)cv.width=w;
    if(y)cv.height=h;
    if(!x&&!y){
      if(typeof ctx.reset==='function')ctx.reset();
      else cv.width=w;
      stats.resets++;
    }
    const value=cssHeight+'px';
    if(cv.style.height!==value)cv.style.height=value;
  }
  /* A cold wheel or pinch can outrun 330's idle pre-bake. Instead of painting
     and copying 169 tiles for every step, project the validated flat layer.
     Recompute its exact key in the original geometry, restoring the live one
     even if an optional projection fails. Never borrow a different scene. */
  function flat(){
    const u=Z100.u;
    if(!active()||!STANDS||!u?.tw||!TILES96.on||!Z99.on||!Z99.cache||!z99Use()||!ZB101.on)return false;
    if(Z99.key&&Z99.ch.length&&Z100.tw99)return false;
    const t=ctx.getTransform(),z=TW/u.tw;
    if(!(z>1&&z<=CAM_MAX+.001)||t.b||t.c||t.e||t.f)return false;
    const old=[TW,TH,OX,OY,AR91.z];
    let key;
    try{
      TW=u.tw;TH=TW/2;OX=u.ox;OY=u.oy;AR91.z=1;
      key=tiles96Key();
    }finally{[TW,TH,OX,OY,AR91.z]=old}
    const cache=key===TILES96.key?TILES96:key===ZB101.t96?.key?ZB101.t96:null;
    if(!cache?.cv||cache.cv.width!==cv.width||cache.cv.height!==cv.height)return false;
    ctx.save();
    try{
      ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      if(ctx.filter!=='none')ctx.filter='none';
      const x=t.a*(OX-z*u.ox),y=t.d*(OY-z*u.oy);
      if(WK445?.moving())WK445.put(cache.cv,x,y,z);
      else ctx.drawImage(cache.cv,x,y,z*cv.width,z*cv.height);
    }finally{ctx.restore()}
    if(cache.st){ctx.fillStyle=cache.st.fs;ctx.strokeStyle=cache.st.ss;ctx.lineWidth=cache.st.lw}
    tilePath(N-1,N-1);Z99.tw=TW;stats.flat++;return true;
  }
  return api;
})();
function zoom444Active(){return !!Zoom444&&Zoom444.active()}

/* Full legal wheel/pinch range while moving. 419 covers any newly visible
   amphitheatre strips when the starting layer was a cropped close-up. */
function zoom444Scale(s){
  return (s>0.5&&s<2)||((zoom444Active()||(Zoom444?.on&&Z101.hold))&&s>=1/CAM_MAX-.001&&s<=CAM_MAX+.001);
}
