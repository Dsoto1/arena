// 468 · The plate contains both trap metals at nine heights and the parts of
// the broken pillar. Only the painters change. 194 still owns the scatter,
// depth ordering, bounce, drift, and the lifetime of every piece.
const Props468=(()=>{
  let plate,ready=false,off=false,usedStone=false;
  try{off=localStorage.getItem('flavius_props468off')==='1'}catch(e){}

  function refresh(){
    // A load can finish after 194 baked the fallback. Its logical key hasn't
    // changed, so also retire the bitmap copies and the other zoom size.
    if(usedStone){
      if(typeof WEAR91_C!=='undefined'){
        if(typeof z99Drop==='function')z99Drop(WEAR91_C);
        WEAR91_C.key='';WEAR91_C._b99u=null;
      }
      if(typeof ZB101!=='undefined'){
        if(typeof z99Drop==='function')z99Drop(ZB101.wear);
        ZB101.wear=ZB101.wearNone=null;
      }
    }
    if(typeof S1_111!=='undefined')S1_111.D.tok=null;
    if(S?.players&&!HEADLESS)requestAnimationFrame(()=>{if(S?.players&&!HEADLESS)draw()});
  }
  function available(stone=false){
    if(off||HEADLESS)return false;
    if(ready)return true;
    if(stone)usedStone=true;
    if(!plate&&typeof Image!=='undefined'){
      plate=new Image();plate.decoding='async';
      plate.onload=()=>{
        if(plate.naturalWidth<1222||plate.naturalHeight<866)return;
        ready=true;refresh();
      };
      plate.src=assetURL('props468-01.webp');
    }
    return false;
  }
  function contact(g,x,y,rx,ry,angle=0){
    g.fillStyle='rgba(53,28,10,.26)';
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
  }
  function spikes(m,up,gold){
    if(!available())return false;
    // 134 has clamped up to [0,1]. Each shot has the same socket anchor.
    const n=(gold?9:0)+Math.round(8*up),s=TW/248;
    ctx.save();
    contact(ctx,m.x+TW*.018,m.y+TW*.022,TW*.36,TW*.18);
    ctx.drawImage(plate,2+n%6*204,2+Math.floor(n/6)*212,200,208,
      m.x-100*s,m.y-158*s,200*s,208*s);
    ctx.restore();return true;
  }

  if(!off&&typeof stump91==='function'){
    const base=stump91;
    stump91=function(g,x,y){
      if(!available(true))return base.apply(this,arguments);
      const s=TW/264;
      g.save();
      contact(g,x+TW*.015,y+TW*.018,TW*.25,TW*.125);
      g.drawImage(plate,2,638,160,128,x-80*s,y-86*s,160*s,128*s);
      g.restore();
    };
  }
  if(!off&&typeof half92==='function'){
    // stone.py turns the mesh in world space. Project each axis onto the
    // 2:1 board. A split drum has the same axis viewed either way along it.
    const base=half92,oblique=Math.atan(.5*Math.tan(.70));
    const axes=[-oblique,oblique,0,Math.PI/2];
    half92=function(g,x,y,len,dia,th,seed,lift){
      if(!available(true))return base.apply(this,arguments);
      let shot=0,turn=Infinity;
      for(let i=0;i<axes.length;i++){
        const d=th-axes[i],r=d-Math.round(d/Math.PI)*Math.PI;
        if(Math.abs(r)<Math.abs(turn)){turn=r;shot=i}
      }
      // Keep 194's two deterministic size variations, without stretching
      // the face of a drum differently as the view rotates.
      const length=len*(.72+h91(seed,0,30)*.38),width=dia*(.86+h91(seed,0,31)*.24);
      const s=(length/.30+width/.15)*.5/258;
      g.save();
      contact(g,x+width*.10,y+width*.08,length*.59,width*.45,th);
      g.translate(x,y-lift);g.rotate(turn);
      const rim=seed%3===1;
      g.drawImage(plate,(rim?2:166)+shot*132,rim?770:638,128,96,-64*s,-55*s,128*s,96*s);
      g.restore();
    };
  }
  if(!off&&typeof chip91==='function'){
    const base=chip91;
    chip91=function(g,x,y,rad,seed,lift){
      if(!available(true))return base.apply(this,arguments);
      const i=Math.floor(h91(seed,1,1)*3),s=rad/(.05*296);
      g.save();
      contact(g,x+rad*.16,y+rad*.1,rad*.95,rad*.46);
      g.drawImage(plate,694+i*52,638,48,48,x-24*s,y-lift-29*s,48*s,48*s);
      g.restore();
    };
  }
  return {spikes,get ready(){return ready}};
})();
