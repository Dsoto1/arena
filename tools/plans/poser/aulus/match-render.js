// Review page only. Supply poses to the game's existing 311 animation path.
// drawPlayer still owns the glide, projection, depth, highlights and labels.
(() => {
  'use strict';
  const shots = new WeakMap(), drawn = new WeakMap();
  const motion = new WeakMap(), prepared = new WeakMap();
  let actors, paintTime;

  // Keep the board's shading, flashes, rim and camera. A cropped page is
  // already decoded at the chosen resolution. Do not keep a second copy
  // of every pose at every zoom step in the stock canvas cache.
  const atlases=new WeakSet(),nativeScale=an100CellCanvas;
  an100CellCanvas=function(image){
    return atlases.has(image) ? null : nativeScale.apply(this,arguments);
  };
  const query=new URLSearchParams(location.search);
  const preferred=query.get('quality');
  const defaults=Object.hasOwn(FighterPages.limits,preferred)?preferred:'enhanced';
  let piecesURL,pages,pending,revision=0,misses=0,draws=0;

  async function decode(info,signal){
    const response=await fetch(new URL(info.file,piecesURL),{signal});
    if(!response.ok)throw Error('Fighter image unavailable '+info.file);
    const blob=await response.blob();
    let image;
    if(typeof createImageBitmap==='function')image=await createImageBitmap(blob);
    else{
      const url=URL.createObjectURL(blob);
      try{image=new Image();image.src=url;await image.decode()}
      finally{URL.revokeObjectURL(url)}
    }
    if(image.width!==info.w||image.height!==info.h){
      image.close?.();
      throw Error('Invalid image size '+info.file);
    }
    atlases.add(image);
    return image;
  }
  const quality=()=>pages?.stats().quality||defaults;
  const stats=()=>({...pages?.stats(),misses,draws});

  function cellInfo(rect,image){
    const [,x,y,w,h,ax,ay,unit]=rect;
    const meta={pxmm:unit*MINI_BASE/25.4,rows:{idle:[[y,w,h,ax,ay]]}};
    // 311 offsets its source by face × width. Give its blitter the
    // horizontal offset in those units, after the true facing is chosen.
    return {move:{meta,bm:{idle:{bm:image,y0:0}}},offset:x/w};
  }

  async function setQuality(name,progress){
    if(!Object.hasOwn(FighterPages.limits,name))throw Error('Unknown fighter quality');
    const version=++revision;
    pending?.dispose();
    pending=null;
    if(pages&&quality()===name)return;
    const response=await fetch(new URL(name+'.json',piecesURL));
    if(version!==revision)return;
    if(!response.ok)throw Error('Missing graphics settings');
    const tier=await response.json();
    if(version!==revision)return;
    FighterPages.validate(name,tier,FIGHTERS);
    const next=pending=FighterPages.cache(name,tier,decode);
    const ready={};
    let completed=0;
    try{
      // Always keep all eight idle views. Swap tiers only after the new
      // idle pages are ready, even if the player switches during a hit.
      await Promise.all(FIGHTERS.map(async profile=>{
        const role=profile.id,table=tier.cells[role],idle=table[0][0];
        const image=await next.request(idle[0]);
        if(version!==revision)return;
        const {move}=cellInfo(idle,image);
        const frames={};
        for(const [clip,keys] of Object.entries(profile.clips))frames[clip]=keys.map(k=>table[k]);
        move.meta.rows.walk=frames.walk.map(()=>move.meta.rows.idle[0]);
        ready[role]={role,profile,frames,move,key:'match:'+role,contact:profile.contact,
          act:{meta:{rows:{}},bm:{}}};
        progress?.(++completed/FIGHTERS.length);
      }));
    }catch(error){
      next.dispose();
      if(version===revision){pending=null;throw error}
      return;
    }
    if(version!==revision)return;
    const old=pages;
    pages=next;actors=ready;pending=null;
    old?.dispose();
    if(old){
      const p=cur();
      if(p)plan(p,opponent(p));
      draw();
    }
  }

  async function load(path,progress){
    piecesURL=new URL(path,document.baseURI);
    await setQuality(defaults,progress);
  }
  function want(key,urgent=false){
    // The pinned guard in the right direction covers slow requests. A
    // transient network failure may retry after a cooldown, never per draw.
    if(!pages.get(key))pages.request(key,urgent).catch(()=>{});
  }
  function facing(from,to){
    return face89(face82({r:from.r,c:from.c},to))??0;
  }
  function plan(p,q,destination){
    if(!pages||!an100Motion()||!p||!actorFor(p))return;
    const a=actorFor(p).role;
    if(destination)want(FighterPages.pageName(a,'walk',facing(p,destination)),true);
    const from=destination||p;
    if(!q||!actorFor(q)||Math.max(Math.abs(from.r-q.r),Math.abs(from.c-q.c))>1)return;
    const b=actorFor(q).role,forward=facing(from,q),back=facing(q,from);
    want(FighterPages.pageName(a,'attack',forward));
    want(FighterPages.pageName(b,'block',back));
    want(FighterPages.pageName(a,'stance',forward));
    want(FighterPages.pageName(b,'stance',back));
  }

  const gearKey=key=>window.AULUS_MATCH.gearKey?.(key)??key;
  function actorFor(p) {
    if (!actors || !p?.alive || p.exited || !an100On()) return null;
    const actor = actors[window.AULUS_MATCH.fighter(p)];
    if (!actor) return null;
    // Let the game draw changed equipment or missing limbs. A shield
    // broken by this blow remains visible through the strike itself.
    if (playing(p)) return actor;
    return !an100Lost(p).length && gearKey(p.wR?.key) === actor.profile.weapon && gearKey(p.wL?.key) === actor.profile.shield ? actor : null;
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
        src.thr || gearKey(src.w?.key) !== actor.profile.weapon)
      return slash.apply(this, arguments);

    plan(p,q);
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

  function opponent(p) {
    const shot=playing(p);
    if(shot)return shot.p===p?shot.q:shot.p;
    return window.AULUS_MATCH.opponent?.(p) ||
      S.players.find(other=>other!==p&&other.alive&&!other.exited);
  }
  function opponentFace(p) {
    const q=opponent(p);
    return q?facing(p,q):null;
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
    // Warm the actual travel direction for manual commands as well.
    const first={r:Math.floor(route.first/N),c:route.first%N};
    want(FighterPages.pageName(actorFor(p).role,'walk',facing(p,first)),true);
    paths.set(p,route);
    const finish = () => {
      if (paths.get(p)!==route) return;
      paths.delete(p);
      plan(p,opponent(p));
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
    const rect=src.frames[P.name][P.i][face],image=pages.get(rect[0]);
    draws++;
    if(!image){misses++;want(rect[0],true)}
    const idle=src.frames.idle[0][face];
    const sheet=image?cellInfo(rect,image):cellInfo(idle,pages.get(idle[0]));
    const top = cell(sheet,{set:'move',name:'idle',i:0},sheet.offset,x,y,
      P.flash == null ? opt : {...opt,flash:P.flash});
    drawn.set(p,{role:src.role,name:image?P.name:'idle',i:image?P.i:0,face,contact:src.contact,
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
  window.AULUS_RENDER = {load,quality,setQuality,stats,plan,prepare,brace,settle,sample:p => drawn.get(p)};
})();
