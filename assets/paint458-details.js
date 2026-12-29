// Accessories are placed on the registered head, before the feature warp.
// Coordinates and widths here are in the 418 px portrait's own space.
const TAU = 2 * Math.PI;

function bead(ctx, x, y, r, pearl = false) {
  const g = ctx.createRadialGradient(x - .35*r, y - .42*r, r*.05, x, y, r);
  const ramp = pearl ? ['#fffef1','#f8eed9','#d1bda8','#887376','#dfc89e']
                     : ['#ffffdf','#ffe592','#c98229','#79401b','#f9bb59'];
  ramp.forEach((c, i) => g.addColorStop([0,.26,.61,.88,1][i], c));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

// The missing arc sits behind the piercing. A dim edge against the skin
// and two reflected glints give the band thickness even against pale hair.
function hoop(ctx, x, y, rx, ry, wire, end = 4.72) {
  const start = -1.05;
  const g = ctx.createLinearGradient(x-rx, y-ry, x+rx, y+ry);
  ['#f8c258','#fff1a4','#9f5321','#e6a139','#fff0a4','#ad6424','#de9845']
    .forEach((c,i) => g.addColorStop(i / 6, c));
  function arc(color, w, off, a = start, b = end) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(x, y+off, rx, ry, 0, a, b);
    ctx.stroke();
  }
  arc('#1d090387', wire+1.9, 1.2);
  arc('#5d2b12', wire+1, 0);
  arc(g, wire, 0);
  arc('#fff9c8', .85, -.38, 2.54, 2.93);
  arc('#fff8cd', .75, -.35, -.28, .16);
  bead(ctx, x+rx*Math.cos(start), y+ry*Math.sin(start), wire*.58);
}

function earring(ctx, type, x, y, right) {
  ctx.save();
  ctx.translate(x, y);
  if (right) ctx.scale(-1,1);
  if (type === 'stud' || type === 'pearl') {
    const r = type === 'stud' ? 4.4 : 3.1;
    ctx.fillStyle = '#290e06a8';
    ctx.beginPath();
    ctx.arc(0, 1, r+1, 0, TAU);
    ctx.fill();
    bead(ctx, 0, 0, r);
    if (type === 'pearl') {
      hoop(ctx, 0, 6, 1.65, 3.4, 1.2);
      bead(ctx, 0, 16, 6.5, true);
      bead(ctx, 0, 10, 2.3);
    }
  } else if (type === 'gold' || type === 'hoop') {
    const big = type === 'hoop';
    const rx = big ? 10 : 6, ry = big ? 14.5 : 8.5;
    hoop(ctx, -rx*.49, ry*.87, rx, ry, big ? 2.6 : 2.1);
  }
  ctx.restore();
}

const nostril = {
  lucia:[202,218], valeria:[206,222], vibius:[211,181], felix:[198,184]
};

// Deterministic local brush scatter, independent of the game random stream.
function brush(seed) {
  return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
}

function spot(ctx, x, y, r, opacity) {
  ctx.fillStyle = 'rgba(62,22,10,'+opacity+')';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r*.8, -.6, 0, TAU);
  ctx.fill();
}

function freckles(ctx, helmet) {
  const rnd = brush(9421);
  for (let i = 0; i < 197; i++) {
    const x = (rnd()-.5) * (helmet ? 109 : 139);
    const y = 27 + (rnd()+rnd()+rnd()-1.5)*24 - Math.abs(x)*.04;
    if (y > 11 && (Math.abs(x)>16 || y<29)) {
      spot(ctx, x, y, .34+rnd()*1.16, (.10+rnd()*.34) * Math.min(1,(y-10)/10));
    }
  }
}

function scar(ctx, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(1,scale);
  // Small discontinuities keep the edges from looking like a pen line.
  const incision = new Path2D('M0 -38 Q-1 -30 .6 -23 L0 -11 1 -4 0 2 .9 13 0 20 1 24 0 43 -1.6 23 -1 21 -2 15 -1.3 7 -2 -1 -1.2 -15 -1.7 -19Z');
  ctx.fillStyle = '#6b261e87';
  ctx.fill(incision);
  ctx.translate(-1.3,0);
  ctx.fillStyle = '#ecb09449';
  ctx.fill(incision);
  ctx.strokeStyle = '#ffe6bb6d';
  ctx.lineWidth = .85;
  ctx.stroke(new Path2D('M-1 -27 L-.6 -21 M-.5 -14 L.1 -4 -.5 2 M-.8 9 L0 16 M-1 22 L-.6 31'));
  ctx.restore();
}

// Separate tapered strokes end in the skin on either side of the lids.
// Work in the original painting's coordinates so changing the eye shape
// or spacing moves both the scar and the unpainted opening together.
function browScar(ctx, x) {
  ctx.save();
  ctx.translate(x, 0);
  const strokes = new Path2D(
    'M12 -35 Q10 -28 10 -25 L8 -21 7 -16 Q6 -13 4.8 -10.5 L5 -17 6 -20 7.8 -26 Z '+
    'M.5 10.5 Q.3 15 -1 19 L-1.4 24 -3.8 30 Q-5 37 -8 46 L-6 31 -5.3 27 -4 24 -3.8 20 Z'
  );
  ctx.fillStyle='#531c17a3';
  ctx.fill(strokes);
  ctx.translate(-1.2,0);
  ctx.fillStyle='#eca48660';
  ctx.fill(strokes);
  ctx.strokeStyle='#ffdfb583';
  ctx.lineWidth=.78;
  ctx.stroke(new Path2D('M9 -29 L7 -23 M6 -21 L5.5 -17 M-1.6 14 L-3 21 M-3.8 25 L-5.3 30 M-6 34 L-6.7 38'));
  ctx.restore();
}

function pigment(ctx, path, ink) {
  ctx.save();
  ctx.clip(path);
  const stain = ctx.createLinearGradient(0, 12, 0, 52);
  stain.addColorStop(0, ink+'93');
  stain.addColorStop(.44, ink+'bc');
  stain.addColorStop(1, ink+'85');
  ctx.fillStyle = stain;
  ctx.fillRect(-90,0,180,80);
  ctx.globalAlpha = .16;
  ctx.fillStyle = '#ffe6ac';
  const rnd = brush(103);
  for (let i = 0; i < 750; i++) {
    const x = (rnd()-.5)*146, y = 12 + rnd()*54;
    ctx.fillRect(x, y, rnd()*1.6, .8);
  }
  ctx.restore();
}

function markings(ctx, model, mark, helmet) {
  const {cx, eyeY, leftEye, rightEye} = model;
  ctx.save();
  ctx.translate(cx, eyeY);
  if (mark==='scar' || mark==='scarX') {
    // Keep even the antialiased edges off the eyes and lash lines.
    const skin=new Path2D();
    skin.rect(-100,-80,200,175);
    for(const x of [leftEye,rightEye])skin.rect(x-cx-24,-10,48,20);
    ctx.clip(skin,'evenodd');
  }
  switch (mark) {
    case 'scar':
      browScar(ctx, rightEye-cx+7);
      break;
    case 'scarX':
      scar(ctx, 42, 32, -.49, .61);
      scar(ctx, 42, 32, .84, .45);
      break;
    case 'freckles':
      freckles(ctx, helmet);
      break;
    case 'mole':
      spot(ctx, -40, 49, 2.7, .84);
      spot(ctx, -40.8, 48, 1, .47);
      break;
    case 'kohl':
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.translate((i ? rightEye : leftEye) - cx, 0);
        ctx.scale(i ? 1 : -1, model.female ? 1 : .78);
        ctx.fillStyle = '#1e1716bb';
        ctx.fill(new Path2D('M-19 2 Q-6 -11 14 -6 L27 -10 18 -2 Q2 12 -17 4 Q-1 8 15 -2 Q1 -10 -19 2'));
        ctx.restore();
      }
      break;
    case 'woad':
      pigment(ctx, new Path2D('M17 18 Q48 16 63 5 Q61 11 54 17 Q36 35 43 58 Q32 38 44 21 Q32 23 17 18 M25 26 Q32 30 39 27 Q34 33 40 46Z'),'#103b49');
      break;
    case 'paint':
      for (let side = 0; side < 2; side++) {
        if (side) ctx.scale(-1,1);
        const end = helmet ? 54 : 69;
        pigment(ctx, new Path2D('M19 20 L30 19 L27 18 L'+end+' 9 L'+(end-2)+' 19 L32 25 L35 23 L24 26Z M28 31 L'+(end-4)+' 23 L'+(end-7)+' 29 L36 34 L40 32 L32 34Z'),'#7d1710');
      }
      break;
  }
  ctx.restore();
}

// Pigment sits beneath marks, jewellery and the face sculpt. The lower
// orbital follows the lid, never a flesh-coloured stroke over the eye.
function afterBout(ctx,m,d){
  const level=d.aftermath;
  const {leftEye:l,rightEye:r,eyeY:y,cx:x,lipY:lip}=m;
  const heavy=level===3;
  function wash(cx,cy,rx,ry,angle,ink,mode='multiply'){
    ctx.save();ctx.globalCompositeOperation=mode;
    ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.save();
  if(d.hitLeft){ctx.translate(l+r,0);ctx.scale(-1,1)}
  // Ground-in sand on the opposite cheek and bridge of the nose.
  wash(l-6,y+29,31,16,.49,'#683c35a8');
  wash(x,y+32,17,20,-.16,'#b32f2c87');
  wash(l-10,y+23,23,7,.43,'#efba805c','screen');
  wash(r+1,y+12,32,14,-.31,'#522439af');
  for(const [dx,dy,w] of [[-16,25,10],[-9,32,15],[0,35,7],[4,38,5],[1,25,13],[-8,40,6]]){
    wash(l+dx,y+dy,w,1.75,.59,'#70211bd7');
    wash(l+dx,y+dy+1,w,.93,.59,'#ffc7828c','screen');
  }
  // Fine sand catches the light in the grazes. No gameplay RNG.
  const grain=d.skin+3*d.style;
  for(let i=0;i<30;i++){
    const a=Math.sin(57*i+grain)*15,b=Math.cos(i*27+grain)*7;
    wash(l-6+a,y+28+b+a*.45,1.6,.95,.43,i%3?'#fcc78a99':'#4f2a1ac4','source-over');
  }
  if(level>=2){
    wash(r+9,y+13,33,21,-.43,heavy?'#731a26f9':'#9d1f32df');
    wash(r+2,y+10,24,11,-.18,heavy?'#381331ed':'#4c1a36bb');
    wash(r+5,y-8,27,9,-.19,'#7b1721af');
    wash(r+6,y+12,18,4,-.15,'#efa4866c','screen');
    wash(x-9,lip+6,17,12,.26,'#721429ce');
    wash(x-6,lip+7,8,2,.18,'#ffc8a55d','screen');
    if(heavy){
      wash(r-3,y+8,23,7,-.03,'#341026e0');
      wash(r+12,y+23,21,6,-.55,'#8b1e27c2');
      wash(r+14,y+20,14,2,-.55,'#fba0836e','screen');
      wash(x+5,y+25,12,23,-.28,'#752534ad');
      wash(l+1,y+12,24,12,.36,'#632440c5');
      wash(l-10,y+32,21,14,.62,'#9b2b2dc2');
    }
  }
  ctx.restore();
}

export function details(ctx, model, draft) {
  ctx.save();
  ctx.lineCap = 'round';
  const helmet = draft.helm === 'galea';
  if(draft.aftermath)afterBout(ctx,model,draft);
  fineDetail(ctx,model,draft);
  if(draft.second)for(const mark of draft.second.split(' '))markings(ctx,model,mark,helmet);
  if (draft.mark && draft.mark !== 'none') markings(ctx, model, draft.mark, helmet);
  if (draft.ear && draft.ear !== 'none' && !helmet) {
    model.lobes.forEach(([x,y], i) => earring(ctx, draft.ear, x, y, i === 1));
  }
  if (draft.noseRing) {
    const [x,y] = nostril[model.id];
    hoop(ctx, x-2.8, y+3.5, 5.4, 6.2, 1.45, 4.06);
  }
  ctx.restore();
}

// Piercings and marks follow the underlying features through the sculpt.
function fineDetail(ctx,m,d){
  const {leftEye:l,rightEye:r,eyeY:y,cx:x,lipY:lip}=m;
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  function stroke(path,color,width=1){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(path));
  }
  function shadow(cx,cy,rx,ry,col){
    ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  if(d.piercing==='brow'){
    hoop(ctx,r+14,y-16,4.2,6,1.9,3.24);bead(ctx,r+10,y-16,2);
  }
  if(d.piercing==='goldtooth'||d.grin){
    ctx.save();ctx.translate(x,lip);
    const w=d.grin?23:11;
    const mouth=new Path2D('M-'+w+' -1 Q-4 1 0 0 Q6 1 '+w+' -1 Q0 9 -'+w+' -1Z');
    ctx.fillStyle='#341a13df';ctx.fill(mouth);ctx.clip(mouth);
    const teeth=ctx.createLinearGradient(-w,-1,w,0);
    ['#513221','#c9aa88','#eddac0','#c0a080','#613c29'].forEach((c,i)=>teeth.addColorStop(i/4,c));
    ctx.fillStyle=teeth;ctx.fillRect(-w,0,2*w,2.9);
    ctx.fillStyle='#4925164a';
    for(let i=-3;i<=3;i++)ctx.fillRect(i*6,2,1,1);
    if(d.piercing==='goldtooth'){
      ctx.fillStyle='#d9a23d';ctx.fillRect(2,-2,6.5,7);
      stroke('M3 2H7','#fff3a7',1.6);
    }
    ctx.restore();
  }
  ctx.translate(l,y);
  switch(d.mark){
  case 'brand':{
    ctx.translate(-5,33);ctx.rotate(.22);
    const rune='M-7 7L-6 -8L7 -7M-6 0L3 0 M-10 10L7 10';
    stroke(rune,'#f4b98a66',3.5);ctx.translate(-.6,-1);
    stroke(rune,'#431810be',2.6);break;
  }
  case 'blind':
    shadow(0,.6,9.2,7.2,'#b8c3bffa');shadow(-1,-.3,5,5,'#dbe1dbeb');shadow(-3,-2,2,2,'#ffffffad');break;
  case 'bruise':
    shadow(-1,9,31,19,'#441b36bf');shadow(-10,4,23,13,'#300c19a8');shadow(5,-8,18,10,'#6b2f2b83');
    stroke('M-18 5Q-4 12 13 5','#4e202b8a',2.7);break;
  case 'tattoo':
    stroke('M-18 10Q-21 35 9 36Q19 36 16 27Q14 23 9 26Q5 29 11 30M-12 14Q-13 31 5 31M-23 19Q-20 39 4 41Q16 42 21 54M-11 39Q-3 48 12 48L18 58','#15282cbb',2.3);
    stroke('M-21 -12L-20 -21L-13 -33L-10 -24L0 -29','#13232391',2);break;
  case 'tears':
    for(const dx of [0,r-l]){
      ctx.save();ctx.translate(dx,0);ctx.fillStyle='#122234c9';
      ctx.fill(new Path2D('M-7 8L-2 9L-4 34L-6 43Z M1 9L6 8L4 29Z M9 8L13 7L12 20Z'));ctx.restore();
    }break;
  case 'cheek':
    for(const sign of [-1,1]){
      ctx.save();ctx.translate(x-l,0);ctx.scale(sign,1);
      pigment(ctx,new Path2D('M32 18L40 16L52 45L48 42Z M45 15L53 12L62 39L58 37Z M57 11L64 8L69 28Z'),'#9c3114');ctx.restore();
    }break;
  case 'patch':
    stroke('M-53 -30L-17 -4M15 -5Q70 -49 128 -51','#130b08bd',7);
    stroke('M-53 -31L-17 -5M15 -6Q70 -50 128 -52','#55301f',4);break;
  }
  ctx.restore();
}

// Neck pieces are attached after the clothing. All measurements refer to
// the finished bust. The two builds have different jaw and neck widths.
export function neckwear(ctx,m,d,x,chin,s,clad,fang){
  const style=d.necklace;
  if(!style)return;
  ctx.save();
  const w=(clad?(m.female?47:61):(m.female?63:84))+[0,4,-4,6][d.nk];
  ctx.translate(x,chin+(clad?12:9));ctx.scale(w/62,clad?.94:s);
  const gold=ctx.createLinearGradient(-64,0,64,0);
  ['#533113','#d7a646','#fff3a3','#b47b28','#f8d071','#67421b'].forEach((v,i)=>gold.addColorStop(i/5,v));
  function wire(drop,color,width,offset=0){
    ctx.beginPath();ctx.moveTo(-62,offset);ctx.bezierCurveTo(-62,drop*1.33+offset,62,drop*1.33+offset,62,offset);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  const drop=style==='collar'?16:style==='torque'?34:style==='pearls'?48:57;
  ctx.lineCap='round';wire(drop,'#180d05b5',style==='collar'?21:6,2);
  if(style==='collar'){
    wire(drop,'#433933',18);wire(drop,'#ddc39d',2,-8);wire(drop,'#9e9075',2,7);
    for(const x of [-40,40])bead(ctx,x,11,2.2);
    hoop(ctx,0,drop+11,9,10,4);
  }else if(style==='chain'||style==='pearls'){
    wire(drop,'#403122',2);
    for(let i=0;i<=20;i++){
      const t=i*Math.PI/20,X=62*Math.cos(t),Y=drop*Math.sin(t);
      if(style==='pearls'){bead(ctx,X,Y,4.9,true);continue}
      ctx.save();ctx.translate(X,Y);ctx.rotate(t-Math.PI/2);
      ctx.beginPath();ctx.ellipse(0,0,6.6,i%2?2.2:4.4,0,0,TAU);
      ctx.strokeStyle='#201815';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle=i%2?'#978476':'#cbbfab';ctx.lineWidth=1.7;ctx.stroke();ctx.restore();
    }
  }else if(style==='torque'){
    wire(drop,'#543013',9);wire(drop,gold,6.5,-1);
    for(const z of [-1,1])bead(ctx,z*8,drop,6.6);
  }else{
    wire(drop,style==='bulla'?gold:'#5c3624',2.8);
    if(style==='bulla'){
      hoop(ctx,0,drop+2,3,5,2);bead(ctx,0,drop+17,13.5);
      hoop(ctx,0,drop+17,9,9,1.6,5.24);bead(ctx,0,drop+17,4.2,true);
    }else if(fang)ctx.drawImage(fang,-18,drop-5,37,43);
  }
  ctx.restore();
}
