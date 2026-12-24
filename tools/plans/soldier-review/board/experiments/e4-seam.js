/* EXPERIMENT E4 · C3-perf · not part of the game (EXP=…,e4-seam.js).
   A dark hairline on the sand while zooming out. 448 fills what a scaled stone layer leaves bare from its home copy and lets the copy run one
   or two pixels under the layer's edge. That is right for stone, wrong for the light layer: it is blended over the sand, so those pixels are
   shaded twice. 447 stores the line in its home picture.
   Here the light layer and its copy meet on one whole pixel. Off: localStorage flavius_e4off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e4off')==='1'}catch{}
if(!off&&typeof Cover448!=='undefined'&&Cover448.on){const E4=window.E4={on:true,cuts:0};
  const base=ar91Blit;ar91Blit=function(L,op){
    if(!E4.on||!op||L!==AR91.L.light||!z100Scaled(L))return base.apply(this,arguments);
    const d=window.devicePixelRatio||1,s=TW/L.tw,x0=d*OX-s*((L.px||0)+d*L.ox),y0=d*OY-s*((L.py||0)+d*L.oy),x1=x0+s*L.cv.width,y1=y0+s*L.cv.height,W=cv.width,H=cv.height;
    if(x0<=0&&y0<=0&&x1>=W&&y1>=H)return base.apply(this,arguments);
    const a=Math.max(0,Math.ceil(x0)),b=Math.max(0,Math.ceil(y0)),c=Math.min(W,Math.floor(x1)),e=Math.min(H,Math.floor(y1)),h=Cover448.home.light;
    E4.cuts++;
    /* the layer, cut to whole pixels */
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(a,b,c-a,e-b);ctx.clip();ctx.globalCompositeOperation=op;WK445.put(L.cv,x0,y0,s);ctx.restore();
    /* its copy, exactly outside */
    if(h?.cv?.width&&Z100.u?.tw){const k=TW/h.tw,hx=d*(OX-k*h.uox)-k*h.px,hy=d*(OY-k*h.uoy)-k*h.py;
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(a,b,c-a,e-b);ctx.clip('evenodd');ctx.globalCompositeOperation=op;WK445.put(h.cv,hx,hy,k);ctx.restore()}
  }}})(); /* a function scope: a helper declared in a bare block would replace a game function of the same name */
