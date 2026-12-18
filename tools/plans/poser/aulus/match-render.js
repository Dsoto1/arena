// Review page only. Supply poses to the game's existing 311 animation path.
// drawPlayer still owns the glide, projection, depth, highlights and labels.
(() => {
  'use strict';
  const shots = new WeakMap(), drawn = new WeakMap();
  const motion = new WeakMap(), prepared = new WeakMap();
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
    for (const profile of FIGHTERS) {
      const role=profile.id;
      const actor = manifest[role], frames = {};
      for (const [name,keys] of Object.entries(profile.clips)) {
        if (actor?.[name]?.length!==keys.length) throw Error('Missing ' + role + ' ' + name);
        frames[name] = [];
        actor[name].forEach((frame,i) => queue.push(async () => {
          // Recovery and wind-up reuse idle. Share even in-flight decodes.
          if (frame.file!==role+'-'+keys[i]+'.webp') throw Error('Wrong strip for '+role+' '+name);
          if (!strips.has(frame.file)) strips.set(frame.file,decode(frame,url));
          frames[name][i] = await strips.get(frame.file);
        }));
      }
      const {contact,attack,block} = actor;
      if (contact!==profile.contact || contact < 1 || contact >= attack.length-1 ||
          attack.length !== block.length) throw Error('Invalid ' + role + ' contact');
      ready[role] = {role, profile, key:'match:' + role, frames, contact, act:{meta:{rows:{}},bm:{}}};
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
    return !an100Lost(p).length && p.wR?.key === actor.profile.weapon && p.wL?.key === actor.profile.shield ? actor : null;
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
        src.thr || src.w?.key !== actor.profile.weapon)
      return slash.apply(this, arguments);

    const start = an100Now();
    const duration = SPEED === 'fast' ? 480 : SPEED === 'normal' ? 760 : 900;
    // Give the point of contact enough time to read before recoil.
    const hold = duration * .13;
    // Both pieces meet on the same contact beat.
    const impact = start + (duration-hold)/2;
    const shot = {p,q,start,impact,hold,end:start+duration,outcome:'pending'};
    shots.set(p,shot);
    shots.set(q,shot);
    motion.delete(q);
    motion.set(p,{name:'stance',start:shot.end,duration:duration*actor.profile.recovery.attack});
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
    const defender=actorFor(q);
    if (shot.outcome!=='miss' && defender) {
      const duration=(shot.end-shot.start)*defender.profile.recovery[shot.outcome];
      motion.set(q,{name:'stance',start:shot.end,duration});
    }
    an100Kick(true);
  });

  function opponentFace(p) {
    const q = S.players.find(other => other!==p && other.alive && !other.exited);
    return q ? face89(face82({r:p.r,c:p.c},q)) : null;
  }

  // The scripted opening can anticipate its first step. No player
  // command is delayed waiting for a wind-up.
  function prepare(p,ms) {
    if (!actorFor(p) || !an100Motion()) return;
    const start=an100Now();
    prepared.set(p,start+ms+350);
    motion.set(p,{name:'launch',start,duration:ms});
    an100Kick(true);
  }

  // A slow paint or pickup can leave a gap between tiles longer than
  // one glide. Track the path so a gap cannot trigger a second push-off
  // or plant the feet before the last step. Preserve the native promise.
  const paths = new WeakMap(), move = movePlayer;
  movePlayer = function(p,path) {
    if (!path?.length || !actorFor(p) || !an100Motion())
      return move.apply(this,arguments);
    const key = step => typeof step==='number' ? step : step.k;
    const route = {first:key(path[0]),last:key(path[path.length-1]),tiles:path.map(key)};
    paths.set(p,route);
    const finish = () => {
      if (paths.get(p)!==route) return;
      paths.delete(p);
      an100Kick(true);
    };
    try {
      const result=move.apply(this,arguments);
      Promise.resolve(result).then(finish,finish);
      return result;
    } catch (err) {
      finish();
      throw err;
    }
  };

  function transition(p,src,current,now) {
    const route=paths.get(p),tile=p.r*N+p.c;
    if (current.name==='walk') {
      // Use the end of the latest glide, not a timer per tile. Subsequent
      // steps replace this record before the boots can settle mid-route.
      const st=an100St(p);
      const last=motion.get(p);
      // The turn promise can resolve just before the final glide ends.
      const path=route || (last?.glide===st.gt0 && last.path);
      const first=path?.first===tile;
      const progress=Math.max(0,Math.min(1,(now-st.gt0)/st.gd));
      const launch=first && st.gt0>(prepared.get(p)??-Infinity) && st.gd>=180;
      // End on the boot that starts the planted turn. On an odd-length
      // route fit one more, shorter step across the same glide times.
      if(path && path.tiles.length%2){
        const step=path.tiles.indexOf(tile),n=path.tiles.length;
        const part=launch ? Math.max(0,(progress-.42)/.58) : progress;
        const len=src.frames.walk.length;
        if(step!==-1){
          const frames=len*Math.ceil(n/2);
          const index=Math.min(frames-1,Math.floor((step+part)*frames/n));
          current={...current,i:index%len};
        }
      }
      motion.set(p,{name:'land',start:st.gt0+st.gd,duration:st.gd*1.42,i:current.i,glide:st.gt0,path});
      // Fold a human command's push-off into the first glide.
      if(launch && progress<.42)
        return {set:'move',name:'launch',i:1+Math.floor(progress/.42*(src.frames.launch.length-1)),moving:true,next:0};
      return current;
    }
    const m=motion.get(p);
    if (!m || current.name!=='idle') return current;
    // The native clock can finish a glide during a slow paint. Hold the
    // walking pose until our shared frame clock catches up or the path ends.
    if (m.name==='land' && (now<m.start || (route && route.last!==tile)))
      return {set:'move',name:'walk',i:m.i,next:now<m.start ? 0 : Infinity};
    if (now<m.start) return current;
    const t=(now-m.start)/m.duration;
    if (t>=1) {
      motion.delete(p);
      return current;
    }
    if (m.name==='land') {
      // The 45° lead-foot pivot is in the geometry. Other angles use
      // the straight braking clip before adopting the target facing.
      const last=drawn.get(p);
      m.from=last?.face;
      m.to=opponentFace(p) ?? m.from;
      m.name=(m.to-m.from+8)%8===1?'plant':'stop';
    }
    const row=src.frames[m.name],i=Math.min(row.length-1,Math.floor(t*row.length));
    const face=i===row.length-1 ? m.to : m.from;
    return {set:'move',name:m.name,i,face,next:0};
  }

  const pose = an100Pose;
  an100Pose = function(p, src) {
    if (!src.frames || !an100Motion() || an100Still(p)) {
      motion.delete(p);
      return pose.apply(this, arguments);
    }
    const now = paintTime ?? an100Now(),shot=playing(p);
    if (!shot) return transition(p,src,pose.apply(this,arguments),now);
    const {start,impact,hold,end,outcome} = shot;
    const defender = p === shot.q;
    // On a partial block hold the raised shield through the first beat
    // before the head and torso recoil. Avoid inserting idle at contact.
    const guarding=outcome==='brace'||outcome==='block'||
      (shot.raised&&outcome==='hit'&&now<impact+(end-impact)/src.frames.hit.length);
    const name = !defender ? 'attack' : guarding ? 'block' :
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
    if (P.name !== 'walk' && !P.moving) face = P.face ?? opponentFace(p) ?? face;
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
    shot.raised = true;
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
  window.AULUS_RENDER = {load,prepare,brace,settle,sample:p => drawn.get(p)};
})();
