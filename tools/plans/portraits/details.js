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

export function details(ctx, model, draft) {
  ctx.save();
  ctx.lineCap = 'round';
  const helmet = draft.helm === 'galea';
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
