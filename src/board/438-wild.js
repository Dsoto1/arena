// Optional models for built-in NPCs. Keep the engine's target, depth,
// combat, net, death and lighting passes. Studio creatures stay native.
const Wild438=(()=>{
  const {fauna,champions}=FighterPages;
  const actors=new Map();
  for(const {pack,keys} of [fauna,champions])for(const k of keys)actors.set(k,pack);
  const sizes={idle:1,walk:6,attack:5,hit:3,die:5};
  const keys=new Set([...actors.keys(),'glykon','arenosus']);
  let game,pages,controller,failed=false,draws=0,cold=0;
  const missing=new Set(),pending=new Set(),steps=new WeakMap(),last=new WeakMap();

  function check(tier){
    let pinned=0,largest=0;
    for(const k of keys)for(const [clip,count] of Object.entries(sizes)){
      for(let i=0;i<count;i++){
        const faces=tier.cells[k][clip+i];
        if(faces.length!==8)throw Error('Invalid facing count');
        for(let j=0;j<8;j++){
          const [id,x,y,w,h,ax,ay,px]=faces[j],page=tier.pages[id];
          const suffix=clip==='idle'?'rest':(clip==='walk'?'walk-':'act-')+j;
          if(id!==k+'-'+suffix||page.file!==id+'.webp'||
              ![x,y,w,h,page.w,page.h].every(Number.isInteger)||x<0||y<0||w<=0||h<=0||
              page.w>2048||page.h>2048||
              x+w>page.w||y+h>page.h||![ax,ay,px].every(Number.isFinite)||px<=0)
            throw Error('Invalid beast page');
          const size=4*page.w*page.h;
          if(clip==='idle'){
            if(j===0)pinned+=size; // all idle views share one page per key
          }else largest=Math.max(largest,size);
        }
      }
    }
    // Even the full cast leaves space for two simultaneous action decodes.
    if(pinned+2*largest>FighterPages.wildLimit)throw Error('Beast pages exceed cache');
  }

  function reset(){
    controller?.abort();pages?.dispose();
    controller=pages=game=null;
    failed=false;missing.clear();pending.clear();bodies.clear();
  }
  async function load(signal){
    Foot437.start();
    try{
      const r=await fetch(Fitted437.asset(champions.pack,'index.json'),{signal});
      if(!r.ok)throw Error('Missing beast index');
      const tier=await r.json();
      if(signal.aborted)return;
      check(tier);
      // check() binds each file to its actor. All packs share one budget,
      // one request queue and the same cancellation on a detail change.
      pages=FighterPages.cache('wild',tier,(info,signal)=>{
        const k=info.file.slice(0,info.file.indexOf('-'));
        return Fitted437.decode(actors.get(k)||'wild1',info,signal);
      });
      for(const n of S.npcs||[]){
        const k=bst100Key(n);
        if(n.alive&&keys.has(k)&&Snakes468.ready(k)===null)request(k+'-rest');
      }
    }catch{
      if(!signal.aborted){failed=true;Fitted437.refresh()}
    }
  }
  function request(id){
    const store=pages;
    if(!store||missing.has(id)||pending.has(id))return;
    if(store.get(id))return;
    pending.add(id);
    // The animation clock already redraws transient poses. Only pinned
    // rests may schedule a draw, so LRU churn cannot sustain its own loop.
    const rest=id.endsWith('-rest');
    store.request(id).then(image=>{
      if(rest&&image&&store===pages)Fitted437.refresh();
    },()=>{
      if(store!==pages)return;
      missing.add(id);
      if(rest)Fitted437.refresh();
    }).finally(()=>{if(store===pages)pending.delete(id)});
  }

  // Only unsupported actors request the native sheet. A failed manifest
  // still has the current front, without retrying on every frame.
  function enabled(k){
    return keys.has(k)&&Fitted437.detail()!=='classic';
  }
  function ready(k){
    const snake=Snakes468.ready(k);
    if(snake!==null)return snake;
    if(!enabled(k))return null;
    if(game!==S){
      reset();game=S;
      controller=new AbortController();
      load(controller.signal);
    }
    if(failed||!pages||missing.has(k+'-rest'))return false;
    if(pages.get(k+'-rest'))return true;
    request(k+'-rest');
    return false;
  }
  const settings=applySettings;
  applySettings=function(){
    const result=settings.apply(this,arguments);
    if(game&&(game!==S||Fitted437.detail()==='classic'))reset();
    return result;
  };
  BUS.on('event.start',()=>{if(game&&game!==S)reset()});

  // An abandoned practice has no game-over event. Release both sets of
  // graphics when returning to the menu without a match to resume.
  const menu=menuShow;
  menuShow=function(){
    const result=menu.apply(this,arguments);
    if(!eventLive()){
      Fitted437.sync();Pages468.clear();
      if(game)reset();
    }
    return result;
  };

  // At rest, watch the current quarry or a nearby gladiator. The
  // equipment, combat and walking systems still provide their own angles.
  // Calculate on a temporary point so the turn never writes game state.
  const nativeFace=miniFace;
  miniFace=function(n,k){
    const face=nativeFace.apply(this,arguments);
    if(!keys.has(k)||!n?.alive||n.tamedBy!=null||!S.npcs?.includes(n))return face;
    if(!Snakes468.image(k)&&(!pages||game!==S||!pages.get(k+'-rest')))return face;
    const a=BST100.anim.get(n);
    if(a?.g||a?.act==='attack'||a&&(a.r!==n.r||a.c!==n.c))return face;
    let target=null,distance=4;
    for(const p of S.players){
      if(!p.alive||p.exited)continue;
      if(n.aggro===p.id){target=p;break}
      const d=cheb(n,p);
      if(d<distance){distance=d;target=p}
    }
    return target?face89(face82({r:n.r,c:n.c},target))??face:face;
  };

  const track=bst100Track;
  bst100Track=function(n,A,mode,now){
    const old=A.g;
    track.apply(this,arguments);
    if(!A.g||old===A.g||mode!=='full'||!ready(bst100Key(n)))return;
    // Alternate the planted pair every tile. A gait that starts at an
    // arbitrary wall-clock phase makes the paws slide during the glide.
    const s=steps.get(n);
    const phase=s&&now-s.start<A.g.dur*2 ? (s.phase+3)%6 : 0;
    steps.set(n,{phase,start:now});
    const face=face89(face82({r:A.g.r0,c:A.g.c0},n))??0;
    if(!Snakes468.image(bst100Key(n)))request(bst100Key(n)+'-walk-'+face);
  };
  const pose=bst100Pose;
  bst100Pose=function(n,k,A,mode,now){
    const p=pose.apply(this,arguments);
    if(Snakes468.image(k)||!pages||game!==S||mode!=='full'||!keys.has(k)||p.act||!p.name.startsWith('walk'))return p;
    const step=steps.get(n);
    if(!step||!A.g)return {name:'idle0',act:false};
    const u=Math.min(.999,Math.max(0,(now-A.g.t0)/A.g.dur));
    return {name:'walk'+((step.phase+Math.floor(3*u))%6),act:false};
  };

  function scaleFor(k,rect){
    const M=BEAST100_META[k];
    return bst100Scale(M)*M.px/rect[7];
  }
  // A fallen beast keeps its own copy of the last die frame (41 to 178
  // KB), so its page is fetched once and may then make room for the living.
  // Before, a page that was not resident put the old still on a base there.
  const bodies=new Map();
  function body(k,face){
    const dir=face||0,id=k+':'+dir,now=performance.now();
    let b=bodies.get(id);
    if(b&&(b.image||now<b.again))return b;
    if(!b)bodies.set(id,b={image:null,failed:false,tries:0});
    b.again=Infinity;b.tries++;
    const store=pages,[page,sx,sy,w,h]=store.tier.cells[k].die4[dir];
    store.request(page,true).then(image=>{
      if(store!==pages)return;
      if(!image)throw Error('Missing beast page');
      const c=document.createElement('canvas');c.width=w;c.height=h;
      c.getContext('2d').drawImage(image,sx,sy,w,h,0,0,w,h);
      c.from=[sx,sy];b.image=c;b.failed=false;
      Fitted437.refresh();
    }).catch(()=>{
      if(store!==pages)return;
      b.failed=true;b.again=b.tries<3?performance.now()+3100:Infinity;
      Fitted437.refresh();
    });
    return b;
  }
  // Zero selects the lying still (its picture failed), -1 waits for it,
  // null keeps the native sheet and its own checks.
  function corpseWidth(k,face){
    const snake=Snakes468.ready(k);
    if(snake!==null)return snake?Snakes468.rect(k,'die4',face)[2]*TW/112:-1;
    if(!enabled(k))return null;
    if(failed)return 0;
    if(game!==S||!pages)return ready(k)===null?null:-1;
    const b=body(k,face),rect=pages.tier.cells[k].die4[face||0];
    return b.image?rect[3]*scaleFor(k,rect):b.failed?0:-1;
  }
  // The fall starts once its pictures are here. Until then, 1.5 s at most,
  // the beast stays on its feet instead of vanishing for those frames.
  const ghosts=bst100GhostLive;
  bst100GhostLive=function(now){
    const list=ghosts.apply(this,arguments);
    if(pages&&game===S)for(const g of list){
      if(!g.t0||g.falls||!enabled(g.k)||Snakes468.ready(g.k)!==null)continue;
      const b=body(g.k,g.face);
      if(b.image||b.failed||now-g.born>1500)g.falls=true;else g.t0=now;
    }
    return list;
  };
  // Anchors and pixels per mm from the same idle0[7] cells as
  // figure437_*.webp. This also covers the menu before an event exists.
  const fronts={
    arenosus:[66,59,5],commodus:[100,178,5],glykon:[66,72,5],tholo:[102,168,5],zora:[80,95,5],
    leo:[82,110,2.45],leaena:[77,110,2.45],ursa:[70,102,2.45],
    brutum:[70,102,2.45],valencia:[66,89,5],moechus:[66,89,5]
  };
  const still=st107DrawBeast;
  st107DrawBeast=function(n,k,args){
    if((BST100.on||window.ASSET_DATA)&&Snakes468.ready(k)!==null){
      const m=center(n.r,n.c);
      if(!Snakes468.image(k))return Fitted437.marker(m.x,m.y,n);
      let opt;
      for(const a of args)if(a&&typeof a==='object'&&(a.filter||a.dim))opt=a;
      if(typeof args[2]==='string'&&args[2])opt={filter:args[2]};
      return bst100Cell(k,miniFace(n,k),{name:'idle0'},m.x,m.y,opt);
    }
    if(!front107(k)||!keys.has(k)||!BST100.on||!an100On())return still.apply(this,arguments);
    const im=Fitted437.front(st107Mini(k)),m=center(n.r,n.c);
    const x=m.x,y=m.y-(n.t==='zora'&&pillarAt(n.r,n.c)?TW*1.05:0);
    const M=BEAST100_META[k],[ax,ay,unit]=fronts[k];
    const scale=bst100Scale(M)*M.px/unit;
    ctx.save();
    try{
      for(const a of args)if(a&&typeof a==='object'){
        if(a.filter)ctx.filter=a.filter;
        if(a.dim)ctx.globalAlpha*=a.dim;
      }
      if(!im)return Fitted437.marker(x,y,n);
      const top=y-ay*scale;
      Foot437.ground(x,y-2.94*unit*scale,Math.min(TW*MINI_FIT,M.base[0]*unit*scale));
      let cut;
      if(!actors.has(k)){
        const outline=Foot437.outline(k,'idle0',7);
        cut=Foot437.cell(im,outline,0,0,im.naturalWidth,im.naturalHeight,ax,ay,1);
        if(!cut)Foot437.clip(outline,x,y,scale);
      }
      ctx.drawImage(cut||im,x-ax*scale,top,im.naturalWidth*scale,im.naturalHeight*scale);
      return top;
    }finally{ctx.restore();Foot437.aim.cut=null}
  };
  const cell=bst100Cell;
  bst100Cell=function(k,face,P,x,y,opt){
    const fitted=ready(k);
    if(fitted===null)return cell.apply(this,arguments);
    if(!fitted)return null;
    const dir=face||0,snake=Snakes468.image(k);
    if(snake){
      const top=Snakes468.paint(snake,k,dir,P,x,y,opt);
      record(k,P,dir,k+'468-01');
      return top;
    }
    const rows=pages.tier.cells[k];
    let rect=rows[P.name]?.[dir];
    const dying=P.name.startsWith('die');
    // The new pages have clean alpha down to the feet. The wild1 masks
    // would clip those feet and make animations wait for unrelated paths.
    const baseless=actors.has(k),shape=baseless?null:Foot437.outline(k,P.name,dir);
    if(!rect||(!baseless&&!shape)||missing.has(rect[0])){
      if(dying)return null;
      rect=rows.idle0[dir];
    }
    const lying=P.corpse&&body(k,dir).image;
    let image=P.corpse?lying:pages.get(rect[0]);
    if(!image){
      if(P.corpse)return null;
      cold++;request(rect[0]);
      rect=rows.idle0[dir];image=pages.get(rect[0]);
      if(!image)return null;
    }
    const [,px,py,w,h,ax,ay]=rect,scale=scaleFor(k,rect),sx=lying?0:px,sy=lying?0:py;
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha*=opt.dim;
      if(opt?.alpha!=null)ctx.globalAlpha*=opt.alpha;
      if(opt?.filter)ctx.filter=opt.filter;
      const M=BEAST100_META[k],u=rect[7]*scale;
      // 404 holds the last pose as a body. The transient fall must
      // not paint a second, fading stone underneath the same body.
      if(!P.corpse&&!(baseless&&P.name==='die4'))
        Foot437.ground(x,y-2.94*u,Math.min(TW*MINI_FIT,M.base[0]*u));
      let cut;
      if(!baseless){
        const outline=rect===rows.idle0[dir]?Foot437.outline(k,'idle0',dir):shape;
        cut=Foot437.cell(image,outline,sx,sy,w,h,ax,ay,1,P.corpse&&CV107.contour);
        if(!cut)Foot437.clip(outline,x,y,scale);
      }
      ctx.drawImage(cut||image,cut?0:sx,cut?0:sy,w,h,x-ax*scale,y-ay*scale,w*scale,h*scale);
    }finally{ctx.restore();Foot437.aim.cut=null}
    record(k,P,dir,rect[0]);
    // Reserve a stable height for a complete swipe or pounce. The
    // bar must clear a raised shoulder without bouncing on every frame.
    let top=rows.idle0[dir][6];
    if(baseless&&P.name.startsWith('attack'))
      top=Math.max(top,rows.attack0[dir][6],rows.attack1[dir][6],rows.attack2[dir][6],
        rows.attack3[dir][6],rows.attack4[dir][6]);
    // Zora folds to perch, then climbs toward the top of the frame.
    // Reserve one height for a whole wingbeat, just as for the dive.
    if(actors.get(k)===champions.pack&&P.name.startsWith('walk'))
      top=Math.max(top,rows.walk0[dir][6],rows.walk1[dir][6],rows.walk2[dir][6],
        rows.walk3[dir][6],rows.walk4[dir][6],rows.walk5[dir][6]);
    if(actors.get(k)===champions.pack&&P.name.startsWith('hit'))
      top=Math.max(top,rows.hit0[dir][6],rows.hit1[dir][6],rows.hit2[dir][6]);
    return y-top*scale;
  };
  function record(k,P,dir,page){
    if(MINI_CUR)last.set(MINI_CUR,{key:k,pose:P.name,page,face:dir});
    draws++;BST100.stats.cells++;
    const kind=P.name.replace(/\d+$/,'');
    BST100.stats.poses[kind]=(BST100.stats.poses[kind]||0)+1;
  }
  return {ready,check,corpseWidth,sample:n=>last.get(n),stats:()=>({...pages?.stats(),draws,cold,failed})};
})();
