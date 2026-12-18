// Review page only. Supply poses to the game's existing 311 animation path.
// drawPlayer still owns the glide, projection, depth, highlights and labels.
(() => {
  'use strict';
  const shots = new WeakMap(), drawn = new WeakMap();
  const weapons = {axe:'axe', sword:'gladius'};
  const shields = {axe:'thracian', sword:'achilles'};
  const clips = ['idle','walk','attack','block','hit'];
  let actors, paintTime;

  // One strip = one sample in eight directions. Translate the baked base
  // anchor into 311's cell metadata without resampling or mirroring hands.
  async function decode(frame, url) {
    const {w,h,ax,ay,unit,file} = frame;
    const image = new Image();
    image.src = new URL(file, url);
    await image.decode();
    if (!(unit > 0) || ![unit,ax,ay].every(Number.isFinite) ||
        image.naturalWidth !== 8*w || image.naturalHeight !== h)
      throw Error('Invalid match strip ' + file);
    const meta = {pxmm:unit*MINI_BASE/25.4, rows:{idle:[[0,w,h,ax,ay]]}};
    return {move:{meta, bm:{idle:{whole:image,y0:0}}}};
  }

  async function load(path, progress) {
    const url = new URL(path, document.baseURI);
    const response = await fetch(url);
    if (!response.ok) throw Error('Match pieces unavailable (' + response.status + ')');
    const manifest = await response.json(), ready = {}, queue = [], strips = new Map();
    for (const role of Object.keys(weapons)) {
      const actor = manifest[role], frames = {};
      for (const name of clips) {
        if (!actor?.[name]?.length) throw Error('Missing ' + role + ' ' + name);
        frames[name] = [];
        actor[name].forEach((frame,i) => queue.push(async () => {
          // Recovery and wind-up reuse idle. Share even in-flight decodes.
          if (!strips.has(frame.file)) strips.set(frame.file,decode(frame,url));
          frames[name][i] = await strips.get(frame.file);
        }));
      }
      const {contact,attack,block} = actor;
      if (!Number.isInteger(contact) || contact < 1 || contact >= attack.length-1 ||
          attack.length !== block.length) throw Error('Invalid ' + role + ' contact');
      ready[role] = {role, key:'match:' + role, frames, contact, act:{meta:{rows:{}},bm:{}}};
    }
    const total=queue.length;
    let completed=0;
    await Promise.all(Array.from({length:4}, async () => {
      while (queue.length) {
        await queue.shift()();
        progress?.(++completed/total);
      }
    }));
    for (const actor of Object.values(ready)) {
      // The native ticker checks for a decoded idle and uses the walk
      // row's length to time one footfall per tile at the selected speed.
      const {meta,bm} = actor.frames.idle[0].move;
      const walk = actor.frames.walk.map(frame => frame.move.meta.rows.idle[0]);
      actor.move = {meta:{...meta,rows:{...meta.rows,walk}},bm};
    }
    actors = ready;
  }

  function actorFor(p) {
    if (!actors || !p?.alive || p.exited || !an100On()) return null;
    const actor = actors[window.AULUS_MATCH.fighter(p)];
    if (!actor) return null;
    // Let the game draw changed equipment or missing limbs. A shield
    // broken by this blow remains visible through the strike itself.
    if (playing(p)) return actor;
    return !an100Lost(p).length && p.wR?.key === weapons[actor.role] && p.wL?.key === shields[actor.role] ? actor : null;
  }

  function playing(p) {
    const shot = shots.get(p);
    return shot && (paintTime ?? an100Now()) < shot.end ? shot : null;
  }

  const source = an100SrcFor;
  an100SrcFor = function(p) {
    return actorFor(p) || source.apply(this, arguments);
  };

  // Sample both pieces on the same clock even when the board takes a
  // while to paint. Keep the normal ticker, including its hidden-tab stop.
  const layers = drawLayers93;
  drawLayers93 = function() {
    const prev = paintTime;
    paintTime = an100Now();
    try { return layers.apply(this, arguments); }
    finally { paintTime = prev; }
  };

  const slash = an100Slash;
  an100Slash = function(p, row, src, target) {
    const actor = actorFor(p);
    const q = target?.kind === 'player' && target.ref;
    if (!actor || !actorFor(q) || !an100Motion() || an100Still(p) ||
        src.thr || src.w?.key !== weapons[actor.role])
      return slash.apply(this, arguments);

    const start = an100Now();
    const duration = SPEED === 'fast' ? 480 : SPEED === 'normal' ? 760 : 900;
    // Give the point of contact enough time to read before recoil.
    const hold = duration * .13;
    const step = (duration-hold)/(actor.frames.attack.length-1);
    const impact = start + step*actor.contact;
    const shot = {p,q,start,impact,hold,end:start+duration,outcome:'pending'};
    shots.set(p,shot);
    shots.set(q,shot);
    an100Kick(true);
    return slash.apply(this, arguments);
  };

  // The roll, shield choice, damage and all intervening prompts stay in
  // the game. Use the same absorption test as 311, excluding zero rolls.
  BUS.on('hit', e => {
    if (!e || e.sim) return;
    const q = an100P(e.target), shot = playing(q);
    if (!shot || q !== shot.q || an100P(e.by) !== shot.p) return;
    shot.outcome = e.amount <= 0 ? 'miss' :
      e.before?.hp != null && e.before.hp === e.after?.hp ? 'block' : 'hit';
    an100Kick(true);
  });

  const pose = an100Pose;
  an100Pose = function(p, src) {
    const shot = playing(p);
    if (!shot || !src.frames || !an100Motion() || an100Still(p))
      return pose.apply(this, arguments);
    const now = paintTime ?? an100Now();
    const {start,impact,hold,end,outcome} = shot;
    const defender = p === shot.q;
    const name = !defender ? 'attack' : ['brace','block'].includes(outcome) ? 'block' :
      outcome === 'hit' && now >= impact ? 'hit' : 'idle';
    const n = src.frames[name].length, c = src.contact;
    let i = 0;
    if (name === 'hit') i = Math.floor(n*(now-impact)/(end-impact));
    else if (name !== 'idle') {
      if (now < impact) i = Math.floor(c*(now-start)/(impact-start));
      else if (now < impact+hold) i = c;
      else i = c+1 + Math.floor((n-c-1)*(now-impact-hold)/(end-impact-hold));
    }
    const flash = defender && name !== 'idle' && now >= impact ?
      .35*Math.max(0,1-(now-impact)/AN100.flashMs) : 0;
    return {set:'move',name,i:Math.max(0,Math.min(n-1,i)),next:0,flash,outcome};
  };

  const cell = an100Cell;
  an100Cell = function(src, P, face, x, y, opt) {
    if (!src.frames) return cell.apply(this, arguments);
    const p = AN100.cur;
    // Walk along the native path. On planting the feet, turn toward the
    // opponent in board space. face82 writes only to this temporary point.
    if (P.name !== 'walk') {
      const q = S.players.find(other => other !== p && other.alive && !other.exited);
      if (q) face = face89(face82({r:p.r,c:p.c},q)) ?? face;
    }
    const sheet = src.frames[P.name][P.i];
    const top = cell(sheet,{set:'move',name:'idle',i:0},face,x,y,
      P.flash == null ? opt : {...opt,flash:P.flash});
    drawn.set(p,{role:src.role,name:P.name,i:P.i,face,contact:src.contact,
      outcome:P.outcome,t:paintTime ?? an100Now()});
    return top;
  };

  // The scripted defender raises the shield during the wind-up. Wait to
  // submit that choice until contact so the game's own damage cues line up.
  async function brace(defender) {
    const shot = playing(defender);
    if (!shot || shot.q !== defender) return;
    shot.outcome = 'brace';
    const wait = shot.impact - an100Now();
    if (wait > 0) await new Promise(resolve => setTimeout(resolve,wait));
  }

  // Only the optional opening waits here. Human commands and the game's
  // own action/turn promises do not wait on animation or asset decoding.
  async function settle() {
    while (an100Motion() && S.players.some(p => p.alive && playing(p)))
      await new Promise(resolve => setTimeout(resolve,16));
  }
  window.AULUS_RENDER = {load,brace,settle,sample:p => drawn.get(p)};
})();
