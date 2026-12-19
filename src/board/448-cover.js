/* 448 · No missing scenery while the zoom moves (2026-12-19, his "stone floor disappears at the entrances,
   blue-gray gaps under the seats, vertical cuts across the stands"; reproduced by Astra with 447 on AND off).
   CAUSE (measured, tools/ci/zoomprobe447.js + a coverage probe): while the zoom moves, 294 draws the LAST
   crisp stone layers (192: under, deco, top, light) scaled instead of repainting them. A close-up above
   1.5x keeps only 208's 20% margin round the screen, so zooming out from 2.4 the stretched layer stops
   reaching the screen edges from the 4th wheel step on (scale 0.68 and below): the sky layer shows where
   stone belongs, cut at the old layer's straight edge, until the camera rests and everything is repainted.
   Since v1.0 (294); 444 widened the scale range in which it happens.
   FIX: a HOME copy of each of the four layers, painted here with the layer's own paint function at the
   unzoomed projection into a canvas with a margin round the screen (the stairs and outer wall that the
   home view crops are in it). When a scaled layer leaves part of the canvas bare, the home copy is drawn
   first — only in the part the scaled layer does not reach (even-odd clip, so the light wash is never
   applied twice) — then the scaled layer as before. The centre keeps its detail; the edge shows the real
   scenery, softer, until the rest repaint. Nothing is hidden or switched off.
   The copy is painted once per scene look (canvas size, rotation, material, tiers, night, ...): warmed
   while idle after a zoomed draw, or at the first step that needs it. Resting frames are untouched.
   Memory: 4 canvases of (1+2m)^2 screens (m = 0.3, or 0.12 above 0.9 MP); none above 3 MP.
   Kill switch: localStorage flavius_cover448off=1 (before load). Stats Cover448.stats. Test tcover448. */
var Cover448=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_cover448off')!=='1'}catch{}
  return {on,stats:{painted:0,paintMs:0,fills:0,bare:0,idle:0},home:{},want:{}};
})();
if(typeof ar91Layer==='function'&&typeof ar91Blit==='function'&&typeof Z100!=='undefined'&&!HEADLESS){
  const C=Cover448,NAMES=['under','deco','top','light'];
  /* the look part of a layer key: everything after 208's five geometry fields (w, h, dpr, TW, reference) */
  const look=key=>String(key).split('|').slice(5).join('|');
  const margin=()=>cv.width*cv.height>9e5?.12:.3;
  const usable=()=>C.on&&Z100.on&&S&&Z100.u&&Z100.u.tw&&cv.width>0&&cv.width*cv.height<=3e6&&ar91On();
  const valid=(h,name)=>h&&h.w===cv.width&&h.h===cv.height&&h.tw===Z100.u.tw&&h.uox===Z100.u.ox&&h.uoy===Z100.u.oy&&
    C.want[name]&&h.look===C.want[name].look;
  /* paint one layer at the home projection, with its own paint function */
  function paintHome(name){
    const w=C.want[name];if(!w||!usable())return null;
    const t0=performance.now(),dpr=window.devicePixelRatio||1,m=margin();
    const px=Math.round(cv.width*m),py=Math.round(cv.height*m);
    let h=C.home[name];
    if(!h)h=C.home[name]={cv:document.createElement('canvas')};
    if(h.cv.width!==cv.width+2*px||h.cv.height!==cv.height+2*py){h.cv.width=cv.width+2*px;h.cv.height=cv.height+2*py}
    const g=h.cv.getContext('2d');
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,h.cv.width,h.cv.height);
    g.setTransform(dpr,0,0,dpr,px,py);
    const old=[TW,TH,OX,OY,AR91.z,AR91.det,AR91PAT];
    try{
      TW=Z100.u.tw;TH=TW/2;OX=Z100.u.ox;OY=Z100.u.oy;AR91.z=1;AR91.det=false;
      const tex=ar91Tex();AR91PAT=tex?g.createPattern(tex,'repeat'):null;
      w.paint(g,{fires:[],walls:[]});
    }catch(e){console.error(e);h.look=null;return null}
    finally{[TW,TH,OX,OY,AR91.z,AR91.det,AR91PAT]=old}
    Object.assign(h,{w:cv.width,h:cv.height,tw:Z100.u.tw,uox:Z100.u.ox,uoy:Z100.u.oy,px,py,look:w.look});
    C.stats.painted++;C.stats.paintMs+=performance.now()-t0;
    return h;
  }
  /* remember each layer's current look and paint function */
  {const base=ar91Layer;ar91Layer=function(name,key,paint){
    if(C.on&&NAMES.includes(name)&&typeof paint==='function')C.want[name]={look:look(key),paint};
    return base.apply(this,arguments)}}
  /* a scaled layer that leaves the canvas bare: the home copy first, outside the scaled layer's box only */
  {const base=ar91Blit;ar91Blit=function(L,op){
    try{
      if(usable()&&z100Scaled(L)&&!(AR91.noStatic&&!op)){
        let name=null;for(const k of NAMES)if(AR91.L[k]===L){name=k;break}
        if(name){
          const dpr=window.devicePixelRatio||1,s=TW/L.tw,W=cv.width,H=cv.height;
          const x0=dpr*OX-s*((L.px||0)+dpr*L.ox),y0=dpr*OY-s*((L.py||0)+dpr*L.oy),x1=x0+s*L.cv.width,y1=y0+s*L.cv.height;
          if(x0>0||y0>0||x1<W||y1<H){
            C.stats.bare++;
            let h=C.home[name];
            if(!valid(h,name))h=paintHome(name);
            if(h){
              const k=TW/h.tw,hx=dpr*(OX-k*h.uox)-k*h.px,hy=dpr*(OY-k*h.uoy)-k*h.py;
              const a=Math.max(0,Math.ceil(x0)+1),b=Math.max(0,Math.ceil(y0)+1),c=Math.min(W,Math.floor(x1)-1),d=Math.min(H,Math.floor(y1)-1);
              ctx.save();
              try{
                ctx.setTransform(1,0,0,1,0,0);
                ctx.beginPath();ctx.rect(0,0,W,H);
                if(c>a&&d>b)ctx.rect(a,b,c-a,d-b);
                ctx.clip('evenodd');
                if(op)ctx.globalCompositeOperation=op;
                /* crop to the screen: never rasterise the part of a magnified picture nobody sees */
                const l=Math.max(0,Math.floor(-hx/k)-2),t=Math.max(0,Math.floor(-hy/k)-2);
                const r=Math.min(h.cv.width,Math.ceil((W-hx)/k)+2),bt=Math.min(h.cv.height,Math.ceil((H-hy)/k)+2);
                if(r>l&&bt>t)ctx.drawImage(h.cv,l,t,r-l,bt-t,hx+l*k,hy+t*k,(r-l)*k,(bt-t)*k);
                C.stats.fills++;
              }finally{ctx.restore()}
            }
          }
        }
      }
    }catch(e){console.error(e)}
    return base.apply(this,arguments)}}
  /* warm the copies while the board idles zoomed in, so the first zoom-out step pays nothing */
  let idle=0;
  const warm=()=>{
    idle=0;
    try{
      if(!usable()||document.hidden||S.over||!ar91Zoomed()||zoom444Active()||Z100.st||CAM.raf||DUEL.raf)return;
      const name=NAMES.find(n=>C.want[n]&&!valid(C.home[n],n));
      if(!name)return;
      paintHome(name);C.stats.idle++;
      schedule();
    }catch(e){}
  };
  function schedule(){
    if(idle||!C.on)return;
    idle=typeof requestIdleCallback==='function'?requestIdleCallback(warm,{timeout:2500}):setTimeout(warm,600);
  }
  {const base=draw;draw=function(){
    const r=base.apply(this,arguments);
    try{if(C.on&&S&&!S.over&&ar91Zoomed()&&!zoom444Active())schedule()}catch(e){}
    return r}}
  BUS.on('event.start',()=>{for(const n of NAMES){const h=C.home[n];if(h){h.cv.width=h.cv.height=0;delete C.home[n]}}});
}
