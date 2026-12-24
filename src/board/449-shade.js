/* =====================================================================
   449-SHADE · v1.18a — THE FAR SHADE FOLLOWS THE MASONRY (A12-shade: his report of 2026-12-20, "a band, shadow or darker part?";
   Astra's direction, docs/QUEUE.md "A12 shade direction"; his pick 4a of 2026-12-24)
   =====================================================================
   DISPLAY ONLY: no rules, no dice, nothing in S, a save or the online hash. No new picture, no filter, no per-frame work: it only
   changes what 409 bakes into 192's LIGHT layer (day) and 189's grade (night), so the cached, zoomed and home-scale layers all get
   the same geometry from the same call.
   THE FAULT (since v1.11): 409's depth pass "the far stands darker with distance" (v108Static item 5, v1.08) fills a rectangle that
   STARTS on one screen row (the far stands' highest corner − 0.3 TW) at full strength (V108K.farDark, 22 %) and fades down to the
   board's middle. In v1.08 only sky lay above that row. The amphitheatre (419, v1.11) put masonry there — the two galleries, the
   landing and Flavius's box — so the start of the fill showed as a straight horizontal edge across walls, seats, the landing and
   the banner (about 16 % down the board at home zoom; the row moves with the board's turn).
   THE FIX: the same colour and the same fall-off, cut to the masonry. The surround's own measures (tools/art/amph111/scene.js) at
   the game's projection (tile corner (0,0) = isoFix(0,0), one tile = TW, a unit of height = 0.612 TW):
   • BESIDE THE CENTRAL OPENING (left of the left gallery's end, right of the right one's): everything BELOW THE GALLERY LIP (the
     front edge of the parapet coping on the arcaded wall) — the wall, its walkway, the game's far stands. The top edge is the lip
     itself (firm contact at the stone); each run ends on its gallery's end by the opening (a vertical line on screen: the
     galleries are cut parallel to the diagonal) and at the corner tower's edge. Above the old row the fill keeps that row's strength.
   • the PILASTERS of the arcaded wall stand half out of the shade (SHADE449K.pier: 1 = clear, 0 = shaded like the wall; the art
     draws no line on a pilaster's far edge, so a clear one reads as a pale patch up close — 0.5 is a soft break). The pilaster
     that carries a hanging banner is left alone (a clear strip would cut the banner in two).
   • THE CENTRAL OPENING (between the two gallery ends): only the game's far BENCHES keep their shade — the open landing, the
     floor at the corner, Flavius's box and his banner are never darkened.
   • the one edge that crosses a floor (the walkway meeting the landing below each gallery end) is feathered into the landing over
     SHADE449K.feather TW (0.10) in SHADE449K.steps slices — no blur, no filter.
   • the seats above the lip, the top gallery, the attic and the corner towers are no longer darkened (SHADE449K.rows = 1 puts the
     v1.08 darkening back on them, above the old row too, and then the lip is no edge).
   Only while the surround is drawn (419 on; not the ludus, the Light board or Lighting Off) — otherwise 409 paints as before.
   KILL SWITCH localStorage flavius_shade449off=1 (read at load) or SHADE449.set(false): 409's own pass, pixel for pixel.
   If scene.js or 419's frame ever change, SHADE449G changes with them. Test tshade449.
   SHADE449.st = bakes, and ms = the time the last one took to ISSUE its canvas calls. A canvas only records calls; the painting
   happens later and is NOT in that figure (it read 0.2 ms while the first build really cost 4-11 ms a bake). What a bake costs
   with its painting: tools/ci/shadecost449.js (the layer read back before and after the pass, 449 on and off in one page).
   ===================================================================== */
const SHADE449={on:true,st:{bakes:0,ms:0}};
try{if(localStorage.getItem('flavius_shade449off')==='1')SHADE449.on=false}catch(e){}
/* TWEAK: the look */
const SHADE449K={rows:0,pier:0.5,feather:0.10,steps:6,back:0};
/* the surround's far side, in tiles (scene.js: e0 the grand outline, M the middle, LH half a side, cut = the box's half width × √2;
   the lip = coping front v 0.37 at height 2.03; the arcaded wall's face v 0.55 from the walkway 0.12 up to its cornice 1.55;
   pilaster fronts v 0.49, half width 0.13, at these places along the LEFT gallery (the right one is its mirror; -0.68 is the
   pilaster behind the hanging banner and those from 7.32 on stand behind the corner tower: left out);
   tower = where the corner tower's near edge covers the gallery, in TW from the board's axis) */
const SHADE449G={e0:-2.92,M:6.5,LH:9.42,cut:3.2*Math.SQRT2,vLip:0.37,yLip:2.03,vWall:0.55,yFloor:0.12,yCorn:1.55,vPier:0.49,pierW:0.13,
  piers:[-3.88,-2.28,0.92,2.52,4.12,5.72],tower:8.43,hk:0.612372};
/* the surround is on screen (419's own test) */
function shade449Amph(){try{return typeof AMPH111!=='undefined'&&AMPH111.on&&!!AMPH111.meta&&ar91On()&&!ar91Lud()&&
  !(typeof lite84On==='function'&&lite84On())&&!(typeof l106Mode==='function'&&l106Mode()==='off')}catch(e){return false}}
/* a point of the surround on screen: X = column, Z = row (tile corners, never turned with the board), Y = height */
function shade449P(X,Y,Z){const p=isoFix(Z,X);return {x:p.x,y:p.y-Y*SHADE449G.hk*TW}}
/* the LEFT gallery: x along it (− toward the opening), v outward from the outline */
function shade449L(x,y,v){const G=SHADE449G;return shade449P(G.e0-v,y,G.M+x)}
function shade449Paint(g,night,far){const K=SHADE449K,G=SHADE449G,t0=performance.now();
  const mid=ar91Mid(),Ro=ar91Ring(0.95),BIG=TW*40;let yT=1e9;
  for(let si=0;si<8;si++){for(const [r,c] of secQuad(si,3.4,3.4)){yT=Math.min(yT,pt(r,c).y-TW*0.3)}}
  /* 409's own gradient: full at the old row, nothing at the board's middle; a canvas gradient holds its first colour above the row */
  const col=night?'rgba(2,4,14,':'rgba(30,20,12,';const D=g.createLinearGradient(0,yT,0,mid.y);
  D.addColorStop(0,col+(far*(night?0.7:1))+')');D.addColorStop(1,col+'0)');
  /* one polygon into the current path, always wound the same way as g.rect (so a nonzero fill or clip of several is their union);
     hole = wound the other way: it cuts itself out of a rect or polygon around it */
  const add=(P,hole)=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p.x*q.y-q.x*p.y}
    ((a<0)!==!!hole?P.slice().reverse():P).forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath()};
  /* PAINT COST: every shape is FILLED as a path with the gradient, under ONE clip (off the sand, the one 409's own item has). The
     first build clipped each shape and filled a rectangle through the clip stack, the off-sand clip set again for each of 15 fills:
     painted, that cost 2-3× the whole of 409's pass (the calls themselves take 0.2 ms: a canvas records, the pixels are made later).
     Shapes that used to be cut by a second clip (below the lips, the opening) are cut here in numbers instead: cutX / cutTop. */
  /* a convex polygon cut to one side of a vertical line (s -1: left of X, 1: right of it), or to the rows above Y */
  const cutX=(P,X,s)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=(a.x-X)*s>=0,ib=(b.x-X)*s>=0;
    if(ia)o.push(a);if(ia!==ib)o.push({x:X,y:a.y+(b.y-a.y)*(X-a.x)/(b.x-a.x)})}return o};
  const cutTop=(P,Y)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a.y<=Y,ib=b.y<=Y;
    if(ia)o.push(a);if(ia!==ib)o.push({x:a.x+(b.x-a.x)*(Y-a.y)/(b.y-a.y),y:Y})}return o};
  g.save();g.fillStyle=D;
  /* off the sand and its walls (409's clip), once for everything below */
  g.beginPath();g.rect(-BIG,-BIG,BIG*3,BIG*3);Ro.slice().reverse().forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.clip('evenodd');
  const ax=isoFix(0,0).x,mir=p=>({x:2*ax-p.x,y:p.y});
  const foot=shade449L(-(G.LH+G.vWall-G.cut),G.yFloor,G.vWall);   /* the left wall's foot at its end by the opening */
  const xL=foot.x,xR=2*ax-xL;
  /* ---- 1 · beside the opening: below the lips ---- */
  const piers=[];
  if(!K.rows&&K.pier>0)for(const px of G.piers){const P=[shade449L(px-G.pierW,G.yFloor,G.vPier),shade449L(px+G.pierW,G.yFloor,G.vPier),
    shade449L(px+G.pierW,G.yCorn,G.vPier),shade449L(px-G.pierW,G.yCorn,G.vPier)];piers.push(P,P.map(mir))}
  /* the two sides down to the board's middle (the gradient is nothing below it) as ONE path: with the seats (rows) the whole of
     both sides; else what lies below a lip or on the game's own far stands, each shape cut to its side and to the rows above the
     middle, the pilaster fronts cut out of it (they stand on the wall, inside the lip's shape and clear of the stands) */
  const sides=P=>[cutTop(cutX(P,xL,-1),mid.y),cutTop(cutX(P,xR,1),mid.y)].filter(q=>q.length>2);
  g.beginPath();
  if(K.rows){g.rect(-BIG,-BIG,xL+BIG,mid.y+BIG);g.rect(xR,-BIG,BIG*3,mid.y+BIG)}
  else{const a=shade449L(G.e0-G.vLip-G.M+2*G.tower,G.yLip,G.vLip),b=shade449L(-(G.LH+G.vLip-G.cut),G.yLip,G.vLip);
    const Q=[a,b,{x:b.x,y:BIG},{x:a.x,y:BIG}];
    for(const P of [Q,Q.map(mir),ar91Ring(2.95+(typeof ar91Ex==='function'?ar91Ex():0))])sides(P).forEach(q=>add(q));
    for(const P of piers)sides(P).forEach(q=>add(q,true))}
  g.fill();
  if(piers.length&&K.pier<1){g.globalAlpha=1-K.pier;g.beginPath();piers.forEach(P=>add(P));g.fill();g.globalAlpha=1}
  /* ---- 2 · in the opening: the game's far benches only (409's own bench measures: tier t = 0.47 deep, raised t × 0.08 TW) ---- */
  const tiers=typeof ar91Tiers==='function'?ar91Tiers():3,rise=TW*0.08,B=[],tops=[];
  for(let si=0;si<8;si++){const q=secQuad(si,1.35,1.35+tiers*0.47).map(([r,c])=>pt(r,c));if((q[0].y+q[1].y+q[2].y+q[3].y)/4>=mid.y)continue;
    for(let t=0;t<tiers;t++){const d0=1.35+t*0.47,Q=secQuad(si,d0,d0+0.47).map(([r,c])=>{const p=pt(r,c);return {x:p.x,y:p.y-t*rise}});B.push(Q);
      if(t)B.push([Q[0],Q[1],{x:Q[1].x,y:Q[1].y+rise},{x:Q[0].x,y:Q[0].y+rise}]);   /* the riser under this tread */
      if(t===tiers-1)tops.push([Q[3],Q[2]])}}                                         /* the back edge of the top bench */
  if(B.length){g.beginPath();for(const P of B){const q=cutX(cutX(P,xL,1),xR,-1);if(q.length>2)add(q)}g.fill()}   /* cut to the opening */
  /* ---- 3 · the walkway meets the landing below each gallery end: the shade runs out into the landing, feathered ---- */
  const w=K.feather*TW,n=Math.max(1,K.steps|0),lineY=(A,Bp,x)=>A.y+(Bp.y-A.y)*(x-A.x)/((Bp.x-A.x)||1e-6);
  if(w>0)for(const side of [-1,1]){const x0=side<0?xL:xR;let T=null,best=1e9;
    for(const s of tops){const lo=Math.min(s[0].x,s[1].x),hi=Math.max(s[0].x,s[1].x),d=x0<lo?lo-x0:x0>hi?x0-hi:0;if(d<best){best=d;T=s}}
    if(!T)continue;
    for(let i=0;i<n;i++){const xa=x0-side*w*i/n,xb=x0-side*w*(i+1)/n;   /* the wall's foot line goes on rising toward the corner */
      const P=[{x:xa,y:foot.y-Math.abs(xa-x0)/2},{x:xb,y:foot.y-Math.abs(xb-x0)/2},{x:xb,y:lineY(T[0],T[1],xb)},{x:xa,y:lineY(T[0],T[1],xa)}];
      if(P[2].y<=P[1].y&&P[3].y<=P[0].y)continue;
      g.globalAlpha=1-(i+0.5)/n;g.beginPath();add(P);g.fill()}}
  g.globalAlpha=1;
  /* ---- 4 · optional (SHADE449K.back TW): a soft rim behind the top bench inside the opening ---- */
  if(K.back>0&&xR-xL>2*w){const h=K.back*TW;g.save();g.beginPath();g.rect(xL+w,-BIG,xR-xL-2*w,BIG*3);g.clip();
    for(const s of tops)for(let i=0;i<n;i++){const o0=h*i/n,o1=h*(i+1)/n;g.globalAlpha=1-(i+0.5)/n;g.beginPath();
      add([{x:s[0].x,y:s[0].y-o0},{x:s[1].x,y:s[1].y-o0},{x:s[1].x,y:s[1].y-o1},{x:s[0].x,y:s[0].y-o1}]);g.fill()}
    g.restore()}
  g.restore();   /* the off-sand clip, the fill style and the alpha */
  SHADE449.st.bakes++;SHADE449.st.ms=performance.now()-t0}
/* 409's pass with its own item 5 silent (strength 0 for the call), then ours */
if(typeof v108Static==='function'){const base=v108Static;v108Static=function(g,night){
  if(!SHADE449.on||!shade449Amph())return base.apply(this,arguments);
  const far=V108K.farDark;let r;V108K.farDark=0;try{r=base.apply(this,arguments)}finally{V108K.farDark=far}
  try{if(g&&far>0&&v108Item('depth')&&v108Arena())shade449Paint(g,night,far)}catch(e){console.error(e)}
  return r}}
/* tests / A-B in one page: flip and re-bake the layers that hold the shade */
SHADE449.set=function(on){SHADE449.on=!!on;try{AR91.ver++}catch(e){}try{NIGHT91.key='';NIGHT91.cache=null}catch(e){}try{V108.ng=null}catch(e){}
  try{if(typeof S!=='undefined'&&S&&!HEADLESS)draw()}catch(e){}};
