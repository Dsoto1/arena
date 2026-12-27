// Optional fitted art. The stock board retains projection, glide, draw
// order, markers, effects and all rules. No extra animation loop.
const Fitted437=(()=>{
  const shots = new WeakMap(), drawn = new WeakMap();
  const motion = new WeakMap();
  let actors, paintTime;
  const attempted=new Set();

  // Keep the board's shading, flashes, rim and camera. A cropped page is
  // already decoded at the chosen resolution. Do not keep a second copy
  // of every pose at every zoom step in the stock canvas cache.
  const atlases=new WeakSet(),nativeScale=an100CellCanvas;
  an100CellCanvas=function(image){
    return atlases.has(image) ? null : nativeScale.apply(this,arguments);
  };
  const {profiles,cast,limits}=FighterPages;
  const supported=[...profiles,...cast];
  const kill=(()=>{try{return localStorage.getItem('flavius_fittedoff')==='1'}catch{return false}})();
  let game,requested,pages,controller,misses=0,draws=0,failures=0,loading=false;
  function detail(){
    if(kill||!an100On()||!eventLive()||S.ed94||window.ASSET_DATA||location.protocol==='file:'||
       typeof bs101Mode==='function'&&bs101Mode()===2)return 'classic';
    const name=SETTINGS.fighterDetail;
    return Object.hasOwn(limits,name)?name:'classic';
  }

  // A kit can introduce a profile, never change an established identity.
  // The original event loadout also covers enabling detail after a trade.
  // Keep presentation data off the player, save, and network snapshots.
  const identities=new WeakMap();
  const kit=(right,left)=>profiles.find(f=>right===f.weapon&&left===f.shield);
  const stock=(p,f)=>p.wR?.key===f.weapon&&(p.wL?.key??null)===f.shield;
  function profileFor(p){
    if(!p?.alive||p.exited||p._onlTok||p._onlSc||p._onlLook||an100Lost(p).length)return null;
    const C=CLASSES[p.cls];
    if(!C||C.sculpt||C.tok||C.look?.sculpt||C.custom&&t93ForCls(p.cls))return null;
    // Printed identity wins over a borrowed weapon. A Manager recruit or
    // custom design must never acquire a printed face by holding a trident.
    const printed=cast.find(f=>f.cls===p.cls);
    if(printed&&!C.custom&&!p.mgrGid)return printed;
    if(identities.has(p))return identities.get(p);
    let f=profiles.find(a=>p.cls==='cc_'+a.id+'Study');
    const initial=AN100.gear?.get(p)?.sig;
    if(!f&&initial){
      const [,r,l]=JSON.parse(initial);
      f=kit(r,l);
    }
    if(!f)f=kit(p.wR?.key,p.wL?.key);
    if(f)identities.set(p,f);
    return f;
  }
  function pageFor(p,clip,face){
    const actor=actorFor(p),id=actor.role;
    return (stock(p,actor.profile)?'':'bare-')+FighterPages.pageName(id,clip,face);
  }
  const asset=(folder,file)=>new URL(assetURL('fighters/'+folder+'/'+file),document.baseURI);
  async function decode(folder,info,signal){
    const response=await fetch(asset(folder,info.file),{signal});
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
  const stats=()=>({...pages?.stats(),requested,loading,misses,draws,failures});

  // Only invalidate the board once if several pages arrive in one frame.
  let scheduled=false;
  function refresh(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(stamp=>{
      scheduled=false;
      if(!document.hidden&&an100On()&&eventLive())animDraw55(stamp);
    });
  }

  function cellInfo(rect,image){
    const [,x,y,w,h,ax,ay,unit]=rect;
    const meta={pxmm:unit*MINI_BASE/25.4,rows:{idle:[[y,w,h,ax,ay]]}};
    // 311 offsets its source by face × width. Give its blitter the
    // horizontal offset in those units, after the true facing is chosen.
    return {move:{meta,bm:{idle:{bm:image,y0:0}}},offset:x/w};
  }

  async function read(folder,file,signal){
    const r=await fetch(asset(folder,file+'.json'),{signal});
    if(!r.ok)throw Error('Missing fitted art '+file);
    return r.json();
  }
  function folder(info){
    if(info.cast)return info.bare?'grips1':'cast1';
    return info.bare?'hands1':'v1';
  }

  // Don't request three libraries, or any empty hands, for one printed
  // fighter in the starting kit. A failed optional bundle is local to its
  // owner. Re-equip from the current hand slots without touching the player.
  async function changeHands(actor,cache){
    // Tie auxiliary work to the live cache. A failed quality upgrade
    // cancels the pending tier, but the retained one can still change gear.
    const {profile,role}=actor,{signal}=cache;
    actor.changing=true;
    try{
      const [body,sockets]=await Promise.all([read('grips1',role+'-enhanced',signal),
        read('grips1',role+'-sockets',signal)]);
      if(signal.aborted||pages!==cache)return;
      const tier=cache.tier;
      Object.assign(tier,FighterPages.withHands(cache.stats().quality,tier,body,{[role]:sockets},profile));
      const cells=tier.hands.cells[role];
      const idle=await cache.request(cells[0][0][0],true);
      if(!idle||signal.aborted||pages!==cache)return;
      actor.body=cells;actor.sockets=sockets;
      refresh();
    }catch{
      if(!signal.aborted&&pages===cache){
        failures++;
        actor.retryAfter=Date.now()+10000;
      }
    }finally{actor.changing=false}
  }
  async function load(name,roster,signal){
    const original=roster.some(f=>!f.cls);
    const legacy=async()=>{
      const [tier,extra]=await Promise.all([read('v1',name,signal),
        Promise.all([read('hands1','enhanced',signal),read('hands1','sockets',signal)]).catch(()=>null)]);
      FighterPages.validate(name,tier,profiles);
      if(extra)try{return FighterPages.withHands(name,tier,...extra)}catch{}
      if(!signal.aborted)failures++;
      return tier;
    };
    const printed=roster.filter(f=>f.cls);
    const [base,sets]=await Promise.all([original?legacy().catch(()=>{
      if(!signal.aborted)failures++;
      return null;
    }):null,
      Promise.all(printed.map(f=>read('cast1',f.id+'-'+name,signal).catch(()=>null)))]);
    if(signal.aborted)return;
    let tier=base||{pages:{},cells:{}};
    for(const [i,f] of printed.entries()){
      try{tier=FighterPages.withCast(name,tier,f,sets[i])}catch{failures++}
    }
    const next=FighterPages.cache(name,tier,(info,abort)=>decode(folder(info),info,abort));
    const cancel=()=>next.dispose();
    signal.addEventListener('abort',cancel,{once:true});
    try{
      const ready={};
      await Promise.all(roster.map(async profile=>{
        const role=profile.id,table=tier.cells[role];
        if(!table)return;
        const idle=table[0][0];
        const body=tier.hands?.cells[role];
        const [image,guard]=await Promise.all([next.request(idle[0]).catch(()=>{
          if(!signal.aborted)failures++;
          return null;
        }),
          body&&next.request(body[0][0][0]).catch(()=>null)]);
        if(!image||signal.aborted)return;
        const {move}=cellInfo(idle,image),frames={};
        for(const [clip,keys] of Object.entries(profile.clips))frames[clip]=keys.map(k=>table[k]);
        move.meta.rows.walk=frames.walk.map(()=>move.meta.rows.idle[0]);
        ready[role]={role,profile,frames,move,body:guard?body:null,
          sockets:guard?tier.hands.sockets[role]:null,key:'fitted:'+role,contact:profile.contact,
          act:{meta:{rows:{}},bm:{}}};
      }));
      if(signal.aborted)return;
      // Keep a working tier across a failed quality switch.
      if(!Object.keys(ready).length||roster.some(f=>actors?.[f.id]&&!ready[f.id])){
        next.dispose();return;
      }
      const old=pages;
      pages=next;actors=ready;
      old?.dispose();
    }catch(error){next.dispose();throw error}
    finally{signal.removeEventListener('abort',cancel)}
    if(game===S){
      for(const p of S.players)plan(p,opponent(p));
      refresh();
    }
  }
  // Never await a graphics request from a turn, action or save. One failed
  // manifest keeps the old tier (or native art) through this match.
  function sync(extra){
    const name=detail(),current=name==='classic'?null:S;
    if(requested===name&&game===current&&(!extra||attempted.has(extra)))return;
    controller?.abort();
    if(game!==current){
      pages?.dispose();pages=null;actors=null;
    }
    attempted.clear();
    game=current;requested=name;loading=false;
    if(!game)return;
    const roster=supported.filter(f=>S.players.some(p=>profileFor(p)===f));
    if(!roster.length)return;
    for(const f of roster)attempted.add(f);
    controller=new AbortController();
    const {signal}=controller;
    loading=true;
    load(name,roster,signal).catch(()=>{if(!signal.aborted)failures++})
      .finally(()=>{if(!signal.aborted)loading=false});
  }
  const snap=an100Snap;
  an100Snap=function(){
    sync();
    return snap.apply(this,arguments);
  };
  const settings=applySettings;
  applySettings=function(){
    const result=settings.apply(this,arguments);
    sync();
    return result;
  };
  BUS.on('event.start',()=>{if(!HEADLESS&&S&&!S.sim)sync()});

  function want(key,urgent=false){
    // The pinned guard in the right direction covers slow requests. A
    // transient network failure may retry after a cooldown, never per draw.
    if(!pages.get(key))pages.request(key,urgent).catch(()=>{});
  }
  function facing(from,to){
    return face89(face82({r:from.r,c:from.c},to))??0;
  }
  function plan(p,q,destination){
    if(!pages||!an100Motion()||!p||!actorFor(p)||an100Still(p))return;
    if(destination)want(pageFor(p,'walk',facing(p,destination)),true);
    const from=destination||p;
    // Warm Don's thrust when the target is two tiles away. The card's
    // separate throwing range is never used to choose a melee animation.
    const reach=p.wR?.key==='trident'?p.wR.r:1;
    if(!q||Math.max(Math.abs(from.r-q.r),Math.abs(from.c-q.c))>reach)return;
    const b=actorFor(q)?.role,forward=facing(from,q),back=facing(q,from);
    want(pageFor(p,'attack',forward));
    if(b&&[q.wR,q.wL].some(w=>w?.shield))want(pageFor(q,'block',back));
    want(pageFor(p,'stance',forward));
    if(b)want(pageFor(q,'stance',back));
  }

  function actorFor(p){
    if(!actors||game!==S||!p?.alive||p.exited||!an100On())return null;
    const shot=playing(p);
    const profile=shot?(p===shot.p?shot.attacker:shot.defender):profileFor(p);
    const actor=profile&&actors[profile.id];
    // A missing auxiliary file must never show an item that has been lost.
    if(!actor||actor.body||stock(p,profile))return actor||null;
    if(profile.cls&&!actor.changing&&(!actor.retryAfter||Date.now()>=actor.retryAfter))changeHands(actor,pages);
    return null;
  }

  function playing(p) {
    const shot = shots.get(p);
    return shot && (paintTime ?? an100Now()) < shot.end ? shot : null;
  }

  const source = an100SrcFor;
  an100SrcFor = function(p) {
    if(!HEADLESS&&S&&S!==game&&SETTINGS.fighterDetail!=='classic'&&!S.sim&&eventLive())sync();
    const actor=actorFor(p);
    // A kit can arrive after setup, for example via loot. Retry once
    // for each newly eligible profile, never on every failed frame.
    if(!actor&&game&&S===game&&attempted.size<supported.length){
      const f=profileFor(p);
      if(f&&!attempted.has(f)&&S.players.includes(p))sync(f);
    }
    return actor||source.apply(this,arguments);
  };

  // Sample both pieces on the same clock even when the board takes a
  // while to paint. Keep the normal ticker, including its hidden-tab stop.
  const layers = drawLayers93;
  drawLayers93 = function() {
    if(!actors||game!==S)return layers.apply(this,arguments);
    const prev = paintTime;
    paintTime = an100Now();
    try { return layers.apply(this, arguments); }
    finally { paintTime = prev; }
  };

  const slash = an100Slash;
  an100Slash = function(p, row, src, target) {
    const actor = actorFor(p);
    const q = target?.ref;
    if (!actor || !q || !an100Motion() || an100Still(p) ||
        src?.thr || !src?.w || src.arm==='L' ||
        !/^(slash|sweep|thrust|attack)$/.test(row))
      return slash.apply(this, arguments);

    plan(p,q);
    const start = an100Now();
    const duration = SPEED === 'fast' ? 480 : SPEED === 'normal' ? 760 : 900;
    // Give the point of contact enough time to read before recoil.
    const hold = duration * .13;
    // Both pieces meet on the same contact beat.
    const impact = start + (duration-hold)/2;
    const shot = {p,q,attacker:actor.profile,defender:actorFor(q)?.profile,start,impact,hold,end:start+duration,outcome:'pending'};
    shots.set(p,shot);
    if(shot.defender)shots.set(q,shot);
    motion.delete(q);
    motion.set(p,{name:'stance',start:shot.end,duration:duration*actor.profile.recovery.attack});
    an100Kick(true);
    return slash.apply(this, arguments);
  };

  // Keep the shield object itself. On its final use the engine removes
  // it from the hand. Armor can soak the entire blow without a block.
  const defenses=new WeakMap(),damage=hurt;
  hurt=function(victim,loc,amount,source){
    if(actors&&game===S&&victim&&actorFor(victim)){
      const shot=shots.get(victim);
      const shields=[victim.wL,victim.wR].filter(w=>w?.shield).map(w=>[w,w.usesLeft]);
      defenses.set(victim,{shields,
        shot:shot?.p===source?.p&&shot?.q===victim&&shot?.outcome==='pending'?shot:null});
    }
    return damage.apply(this,arguments);
  };
  BUS.on('hit', e => {
    if (!e || e.sim || !actors || game!==S) return;
    const q=an100P(e.target),defense=defenses.get(q);
    if(!defense)return;
    defenses.delete(q);
    const {shields,shot}=defense;
    const shield=shields.find(([w,n])=>w.usesLeft<n)?.[0],raised=!!shield;
    const outcome=e.amount<=0?'miss':raised&&shield.absorb>=e.amount?'block':'hit';
    // Also disambiguate a glancing hit from a real shield block when
    // the attacker uses the original renderer (including an NPC).
    const st=an100St(q);
    if(st.act==='block'&&!raised)st.act='hit';
    if(!shot||shots.get(q)!==shot||shots.get(shot.p)!==shot||an100P(e.by)!==shot.p)return;
    shot.raised=raised;
    shot.outcome=outcome;
    // A shield or card prompt can outlast the original swing. Resume
    // just before contact on the two pieces' common animation clock.
    const now=an100Now(),duration=shot.end-shot.start;
    if(now>shot.impact){
      const shift=now-shot.impact+duration*.12;
      shot.start+=shift;shot.impact+=shift;shot.end+=shift;
      motion.set(shot.p,{name:'stance',start:shot.end,duration:duration*shot.attacker.recovery.attack});
    }
    if (outcome!=='miss' && shot.defender) {
      motion.set(q,{name:'stance',start:shot.end,duration:duration*shot.defender.recovery[outcome]});
    }
    an100Kick(true);
  });

  function opponent(p) {
    const shot=playing(p);
    if(shot)return shot.p===p?shot.q:shot.p;
    if(game!==S||!p)return null;
    let near=null, best=Infinity;
    for(const list of [S.players,S.npcs||[]])for(const other of list){
      if(other===p||!other.alive||other.exited||p.team&&p.team===other.team)continue;
      const distance=Math.max(Math.abs(other.r-p.r),Math.abs(other.c-p.c));
      if(distance<best){near=other;best=distance}
    }
    return near;
  }
  function opponentFace(p) {
    const q=opponent(p);
    return q?facing(p,q):null;
  }

  // A slow paint or pickup can leave a gap between tiles longer than
  // one glide. Track the path so a gap cannot trigger a second push-off
  // or plant the feet before the last step. Preserve the native promise.
  const paths = new WeakMap(), move = movePlayer;
  movePlayer = function(p,path) {
    if (!path?.length || !actorFor(p) || !an100Motion() || an100Still(p))
      return move.apply(this,arguments);
    const key = step => typeof step==='number' ? step : step.k;
    const route = {first:key(path[0]),last:key(path[path.length-1]),tiles:path.map(key)};
    // Warm the actual travel direction for manual commands as well.
    const first={r:Math.floor(route.first/N),c:route.first%N};
    want(pageFor(p,'walk',facing(p,first)),true);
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
      const launch=first && st.gd>=140;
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
    // Hits from beasts, arrows or a classic opponent use the engine's
    // action clock. The shield only rises after real absorption.
    const now = paintTime ?? an100Now(),shot=playing(p);
    if(!shot){
      const st=an100St(p),name=st.act==='block'?'block':st.act==='hit'?'hit':null;
      const elapsed=now-st.t0;
      if(name&&elapsed>=0&&elapsed<420){
        const row=src.frames[name],i=Math.min(row.length-1,Math.floor(elapsed*row.length/420));
        return {set:'move',name,i,next:0};
      }
    }
    if (!shot) return transition(p,src,pose.apply(this,arguments),now);
    const {start,impact,hold,end,outcome} = shot;
    const defender = p === shot.q;
    // On a partial block hold the raised shield through the first beat
    // before the head and torso recoil. Avoid inserting idle at contact.
    const guarding=outcome==='block'||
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

  function gear(src,p,socket,face,x,y,opt,front){
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      if(p.wR)Hand446.paint(ctx,socket,face,p.wR.key,'R',src.role,x,y,TW,front);
      if(p.wL)Hand446.paint(ctx,socket,face,p.wL.key,'L',src.role,x,y,TW,front);
    }finally{ctx.restore()}
  }
  const cell = an100Cell;
  an100Cell = function(src, P, face, x, y, opt) {
    if (!src.frames) return cell.apply(this, arguments);
    const p = AN100.cur;
    // Walk along the native path. On planting the feet, turn toward the
    // opponent in board space. face82 writes only to this temporary point.
    if (P.name !== 'walk' && !P.moving) face = P.face ?? opponentFace(p) ?? face;
    const changed=p&&src.body&&!stock(p,src.profile);
    const key=src.profile.clips[P.name]?.[P.i]??0;
    const rect=changed?src.body[key][face]:src.frames[P.name]?.[P.i]?.[face]||src.frames.idle[0][face];
    const image=pages.get(rect[0]);
    draws++;
    if(!image){misses++;want(rect[0],true)}
    const idle=changed?src.body[0][face]:src.frames.idle[0][face];
    const sheet=image?cellInfo(rect,image):cellInfo(idle,pages.get(idle[0]));
    // Use the socket of the image actually shown, even on a cache miss.
    const socket=changed&&src.sockets[image?key:0];
    if(socket)gear(src,p,socket,face,x,y,opt,false);
    const top = cell(sheet,{set:'move',name:'idle',i:0},sheet.offset,x,y,
      P.flash == null ? opt : {...opt,flash:P.flash});
    if(socket)gear(src,p,socket,face,x,y,opt,true);
    drawn.set(p,{role:src.role,changed:!!changed,name:image?P.name:'idle',i:image?P.i:0,face,contact:src.contact,
      outcome:P.outcome,t:paintTime ?? an100Now()});
    return top;
  };

  return {available:!kill&&!window.ASSET_DATA&&location.protocol!=='file:',stats,detail,sync,asset,decode,refresh,sample:p=>drawn.get(p)};
})();
