/* EXPERIMENT E10 · C3-perf · not part of the game (EXP=…,e10-glide.js).
   While the zoomed camera glides to the next fighter, 423 slides two stored pictures of what stands still: the stands with the walls (M) and the floor marks
   with the decals and fixed shadows (D). It gives them up without need (counted with glide-rest.cjs):
     1 · D in every frame while move tiles are lit, so on every way back to your own fighter. 399 and 401 cut the shadows out along the lit tiles and make a new
         Path2D for it at every draw. 423 compares a path by its identity, so the same tiles never look the same. Here a path gets its name from its tiles.
     2 · M and D near the end of a glide. The camera then moves by less than a pixel a frame. Two draws in a row at the same whole pixel count as "the camera
         holds": a new picture of the whole screen is painted, and one frame later the camera has moved on. Here it holds only once the ease is over.
     3 · M for most of a glide above 1.5×. There the stone layers have to be painted again once or twice on a long way. With the first frame that makes three
         misses in four frames, and 420's rest rule (rg111Hist) then switches the picture off for the next 60 to 960 paints. Here misses during a glide do
         not count. (The lead met the same rule in tv111c.)
   Nothing else changes: the same calls are compared, the same picture is slid by whole pixels, and at rest the exact picture is made as before.
   glide-parity.cjs compares every pixel of a glide with the live drawing: no difference that the shipped page does not show as well.
   Only where 423 runs (the Safari path). Off: localStorage flavius_e10off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e10off')==='1'}catch{}
if(off||typeof V111C==='undefined'||!V111C.zOn||typeof l106HLPath!=='function'||typeof p107Lift!=='function'||typeof Path2D==='undefined'||HEADLESS)return;
  const E10=window.E10={on:true,parts:7 /* 1 names · 2 holds · 4 misses, to test them apart */,named:0,held:0,spared:0},ids=new Map(),mine=new WeakSet();
  /* under way: the next step of the ease is ordered and the camera is not on the fighter yet (camFocus puts it there exactly with the last step) */
  const gliding=()=>{if(!CAM.raf)return false;const p=typeof cur==='function'?cur():null;return !(p&&CAM.fr===p.r&&CAM.fc===p.c)};
  /* the same tiles at the same place = the same number. Inside a camera-relative range the board's origin is left out, elsewhere it is part of the name */
  const name=(p,tag)=>{const C=RG111.cur,key=tag+(C&&C.norm?'':'@'+OX+','+OY);let i=ids.get(key);if(!i){i=++RG111.idn;ids.set(key,i);if(ids.size>64)ids.delete(ids.keys().next().value)}RG111.ids.set(p,i);mine.add(p);E10.named++};
  {const base=l106HLPath;l106HLPath=function(){const hp=base.apply(this,arguments);if(E10.on&&E10.parts&1&&hp&&hp.p){const o=center(0,0),q=v=>Math.round(v*64);let t=q(TW)+'/'+q(TH);
    for(const k of HL.keys()){const m=center(Math.floor(k/N),k%N);t+='|'+q(m.x-o.x)+','+q(m.y-o.y)}hp.e10=t;name(hp.p,t)}return hp}}
  /* 401's p107Lift, word for word, plus the name of the outer path */
  {const base=p107Lift;p107Lift=function(t,hp,items,draw,a1,a2){if(!E10.on||!hp.e10)return base.apply(this,arguments);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const it of items){x0=Math.min(x0,it[0]);y0=Math.min(y0,it[1]);x1=Math.max(x1,it[0]+it[2]);y1=Math.max(y1,it[1]+it[3])}
    x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;x1=Math.ceil(x1)+1;y1=Math.ceil(y1)+1;if(x1<=x0||y1<=y0)return;
    const Wd=cv.width*4+TW*40;const out=new Path2D();out.rect(-Wd,-Wd,Wd*3,Wd*3);out.addPath(hp.p);name(out,'out'+Wd+hp.e10);
    for(const inside of [false,true]){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip();ctx.setTransform(t);
      if(inside)ctx.clip(hp.p);else ctx.clip(out,'evenodd');ctx.globalAlpha=inside?a2:a1;draw(inside);ctx.restore()}}}
  /* the tiles lie at the board's origin, not at the transform's: a named path is compared by where the board lies */
  {const base=v111cTok;v111cTok=function(C,k,a,m,j){if(E10.on&&a.length&&mine.has(a[0]))m=[m[0],m[1],m[2],m[3],m[4]+m[0]*OX+m[2]*OY,m[5]+m[1]*OX+m[3]*OY];return base.call(this,C,k,a,m,j)}}
  /* misses on the way say nothing about the board: they do not switch a picture off */
  {const base=rg111Hist;rg111Hist=function(E,hit){if(E10.on&&E10.parts&4&&!hit&&V111C.zNow&&gliding()){E10.spared++;return}return base.apply(this,arguments)}}
  /* the ease still runs: the camera has not stopped, even when it stands on the same whole pixel as a frame ago */
  {const base=v111cEnd;v111cEnd=function(C){const p=V111C.pcam;if(!E10.on||!(E10.parts&2)||!gliding()||!p||!C.norm||p.x!==C.norm.cx||p.y!==C.norm.cy)return base.apply(this,arguments);
    E10.held++;V111C.pcam=null;try{return base.apply(this,arguments)}finally{V111C.pcam=p}}}
})();
