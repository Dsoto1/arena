/* 471 • The Living Arena, local sand matches, Manager and Practice. A26 supplies the
   architecture, seats and box. Everything on the sand is the live board.
   No simulator, parallel event stream, persistent setting or new draw loop.
   localStorage flavius_roma471off=1 before load restores the original arena;
   flavius_roma471copyoff=1 paints the plate anew for every frame. */
const ROMA471=(()=>{
  // The single-file download already contains the same plate and atlas data.
  // A loose game file without embedded art cannot fetch the local sheets.
  let enabled=!HEADLESS && typeof location!=='undefined' &&
    (/^https?:$/.test(location.protocol)||!!window.ASSET_DATA?.['roma471-v1.json']);
  let still=true;
  try{
    if(localStorage.getItem('flavius_roma471off')==='1')enabled=false;
    if(localStorage.getItem('flavius_roma471copyoff')==='1')still=false;
  }catch{}
  let session=null;
  const chosen=()=>!!(enabled&&DUEL439.active()&&E94T.snap.arena);
  // Quality Low is the player's own choice of the light board (417 replaced the
  // old switch). Auto also sets that flag when a phone is slow: it may lower
  // sharpness, shadows and crowd motion, but never change the arena in a match.
  const plain=()=>typeof Q110!=='undefined'&&!Q110.off?q110Mode()==='low':SETTINGS.lite84==='on';
  const practice=()=>session?.ready&&!session.owner&&chosen()&&S?.e94test;
  const active=()=>!!(session?.ready&&S&&!S.sim&&!S.snap&&N===13&&ar91On()&&
    (session.owner===S?!S.onl&&!plain():practice()&&ROT89.k===3));

  // A real match already has its city, time, seating and point of view.
  // Only prepare the backdrop. Practice owns a separate, disposable roster.
  function enter(cfg){
    if(!enabled||!S||S.sim||S.snap||cfg?.sim)return;
    if(chosen()&&cfg?.ev==='__e94t')return;
    close();
    if(!ar91On()||plain()||N!==13||cfg?.onl||S.onl||cfg?.tutorial||S.tutorial||S.tutShow||
        (S.mgrCtx&&MGR.world?.tutorial)||S.ed94||S.e94test||S.evKey==='__e94t'||
        EV()?.custom||isChariot()||isNaum()||ar91Lud()||cfg?.pen76||S.road)return;
    // A failed asset still opens the match. An explicit return to the menu
    // must cancel the launch instead of starting a hidden turn underneath it.
    const opening=prepare(night91On()?'night':'day',null,S),pending=session,done=waiting();
    return opening.then(()=>!pending.abandoned).finally(done);
  }
  // The game's own cover between screens stays down until the arena stands, so
  // the plain board and its bare fighters never show first. On a slow line it
  // also says what the player is waiting for.
  let cover=null;
  function waiting(){
    const mine=cover={},el=transitEl();
    if(!el.classList.contains('on'))transitCover();
    // No label: a bare cover. Give it the usual token, bar and line to read.
    if(!el.querySelector('.tlbl').textContent)transitRun(()=>{},_T('Opening the arena…'));
    return ()=>{
      if(cover!==mine)return;
      cover=null;setTimeout(transitUncover,90); // after the first paint of the match
    };
  }
  if(enabled){
    const lift=transitUncover;
    transitUncover=function(){if(!cover)return lift.apply(this,arguments)};
  }
  function leave(){
    if(!session?.owner)return;
    session.abandoned=true;
    close();
  }
  const picker=()=>!enabled||!AR91.on||!STANDS?'':'<label class="cpu439 roma471">'+_T('Arena')+
    ' <select id="duel439arena"><option value="">'+_T('Standard')+'</option>'+
    '<option value="day">Roma · '+_T('☀ Day')+' · 32</option><option value="night">Roma · '+_T('☾ Night')+' · 32</option></select></label>'+ /* i18n:skip */
    '<div id="arrival471" hidden role="status"><canvas hidden width="768" height="80" aria-hidden="true"></canvas><span></span></div>';
  // Never switch the sand underneath a live turn. A player can pick a fighter
  // while the sheets decode or back out, or choose a different arena.
  function warmPicker(room,roster,done){
    const bar=$('#arrival471'),text=bar.querySelector('span'),preview=bar.querySelector('canvas');
    let pending=null,choice=null;
    const clear=()=>{
      choice?.removeAttribute('aria-busy');
      choice=null;
    };
    room.onchange=()=>{
      const light=room.value;
      pending=null;clear();close();
      preview.hidden=true;bar.hidden=!light;
      if(!light)return;
      const loading=_T`Loading ${'Roma'}…`;
      text.textContent=loading;
      const job=pending=prepare(light,preview);
      job.then(ok=>{
        if(pending!==job||CUR_MODAL?.done!==done)return;
        pending=null;
        text.textContent=ok?'Roma · '+_T('Ready to play'):'⚠ Roma → '+_T('Standard'); /* i18n:skip */
        const fighter=choice;clear();
        if(fighter&&!fighter.disabled)done(roster[fighter.dataset.mi].cls);
      });
    };
    for(const b of $('#mBtns').querySelectorAll('button[data-mi]')){
      if(!roster[b.dataset.mi])continue;
      b.onclick=e=>{
        if(!pending||b.disabled)return;
        e.stopPropagation();
        clear();choice=b;b.setAttribute('aria-busy','true');
        text.textContent=_T`Loading ${'Roma'}…`+' · '+roster[b.dataset.mi].name;
      };
    }
    return ()=>{pending=null;clear();preview.width=preview.height=0};
  }
  function dispose(bitmap){
    if(bitmap?.tagName==='CANVAS')bitmap.width=bitmap.height=0;
    else bitmap?.close?.();
  }
  function close(){
    const p=session;
    if(!p)return;
    session=null;p.abort.abort();clearTimeout(p.selectionTimer);
    for(const tile of p.rails)tile.bitmap.width=tile.bitmap.height=0;
    for(const bitmap of p.art)dispose(bitmap);
    dispose(p.glow);dispose(p.plaques);dispose(p.copy);
    p.art.length=0;p.rails.length=0;
    if(!p.signature)return; // abandoned picker, no match state to unwind
    FLAG101.hk=null;FLAG101.hold=null;FLAG101.des={};FLAG101.im={};HOV91.sp=null;
    CR91.seen=[];CR91.T=null;
  }
  // The raised front tiers sit behind short sections of marble and pennants.
  // Clip once, in plate coordinates. Never clip the full arena while zooming.
  function rail(src,{points,between}){
    const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
    const x=Math.min(...xs),y=Math.min(...ys),bitmap=document.createElement('canvas');
    const w=bitmap.width=Math.max(...xs)-x,h=bitmap.height=Math.max(...ys)-y;
    const g=bitmap.getContext('2d');
    g.beginPath();for(const [a,b] of points)g.lineTo(a-x,b-y);
    g.closePath();g.clip();g.drawImage(src,x,y,w,h,0,0,w,h);
    return {x,y,w,h,bitmap,between:!!between};
  }
  function prepare(light,preview,owner=null){
    close();
    const p=session={owner,abort:new AbortController(),art:[],rails:[],order:[],ready:false,seen:[]};
    const {signal}=p.abort;
    // A failed request falls back immediately. Abort even a stalled decoder.
    const stopped=new Promise(resolve=>signal.addEventListener('abort',()=>resolve(false),{once:true}));
    const timer=setTimeout(()=>{if(session===p)close()},12000);
    return Promise.race([decode(p,light,preview),stopped]).finally(()=>clearTimeout(timer));
  }
  async function decode(p,light,preview){
    const {signal}=p.abort;
    const load=async f=>{
      const url=assetURL('roma471-'+f);
      // mkshare embeds these images. Decode them directly instead of copying
      // several megabytes per opening through fetch and temporary blobs.
      if(url.startsWith('data:image/'))return url;
      const res=await fetch(url,{signal});
      if(!res.ok)throw Error(f);
      return f.endsWith('.json')?res.json():res.blob();
    };
    try{
      const [map,...files]=await Promise.all(['v1.json',light+'.webp','seats.webp','box.webp'].map(load));
      if(signal.aborted)return false;
      if(map.size!==120||map.places.length!==8||map.places.some(a=>a.length!==4)||
          map.meta.length!==32||map.meta.some(a=>a.length!==15||a.some(b=>b.length!==8))||
          map.box.count!==54||map.box.indices.length!==4||map.box.indices.some(row=>!row.length)||
          map.rails.length!==10)throw Error('atlas');
      const sizes=[[1511,1041],[1920,1731],[1848,924]];
      // Download together and decode sequentially. Only the selected light.
      for(const f of files){
        if(signal.aborted)return;
        let im;
        if(typeof f==='string'){
          im=new Image();im.src=f;await im.decode();
        }else if(typeof createImageBitmap==='function')im=await createImageBitmap(f);
        else{
          im=new Image();const url=URL.createObjectURL(f);
          try{im.src=url;await im.decode()}finally{URL.revokeObjectURL(url)}
        }
        if(signal.aborted){im.close?.();return}
        const [width,height]=sizes[p.art.length];
        p.art.push(im);
        if(im.width!==width||im.height!==height)throw Error('plate dimensions');
        if(p.art.length===1){
          if(light==='night')moonlight(p);
          // Use the chosen plate itself. No second download or full-size thumbnail.
          const g=preview?.getContext('2d');
          if(g){g.drawImage(p.art[0],504,34,992,104,0,0,768,80);preview.hidden=false}
        }
      }
      p.map=map;p.rails=map.rails.map(r=>rail(p.art[0],r));
      p.ready=true;
      return true;
    }catch(e){
      // Missing or undecodable optional artwork must never strand a turn.
      if(session===p){
        console.warn('Roma artwork unavailable',e?.message);
        close();
      }
      return false;
    }
  }
  // Section order follows the board rotation in every camera view. Keep real
  // spectator objects when they switch loyalties, move section or depart.
  function place(group,j,n,map){
    if(n<=4)return map.places[group][[[1],[0,3],[0,1,3],[0,1,2,3]][n-1][j]];
    const front=group>=4,outer=[0,3,4,7].includes(group);
    const row=(j+n+1)%2;
    if(front){
      const d=row?65:22,z=row?40:13;
      const lo=(outer?93:371)+(n%2?34:0),hi=outer?312:632;
      const x=lo+(hi-lo)*j/(n-1);
      return [group>=6?x:1511-x,574+.54*(x+d)+.515*d-z,row];
    }
    const x=(outer?148:443)+(outer?205:195)*j/(n-1);
    return [group<2?x:1511-x,602-.512*x-(row?63:35),-1];
  }
  function arrange(p){
    if(!p.signature){FLAG101.hold=null;FLAG101.des={};FLAG101.im={}}
    const groups=Array.from({length:8},()=>[]);
    for(const sp of S.spect)if(!sp.gone)groups[sp.sec].push(sp);
    p.order.length=0;p.signature=[];p.rotation=ROT89.k;
    for(const sp of S.spect)p.signature.push([sp,sp.sec,sp.gone]);
    for(let s=0;s<8;s++){
      // The painted seats are indexed in the original Practice view (k=3).
      // Turn their positions with the live board, never the section identities.
      const group=(s+2*ROT89.k+2)%8;
      const list=groups[s],n=list.length;
      for(let j=0;j<n;j++){
        const sp=list[j],[x,y,tier=-1]=place(group,j,n,p.map);
        const h=(98+(sp.id*7)%6)*Math.max(.72,Math.min(1,1-(n-8)*.031));
        p.order.push({x,y,tier,h,sp,seed:4*group+j%4,flip:group>=2&&group<6,cheering:false});
      }
    }
    p.order.sort((a,b)=>a.tier-b.tier||a.y-b.y);
    FLAG101.hk=null;
  }
  // Re-time the seated and standing poses from the existing sheet. A flinch
  // stops at the hands coming up, before the celebratory rise. Feet stay put.
  const gestures={
    lean:  [3,4,4,4,3],
    flinch:[3,4,5,5,4,4,3],
    cheer: [3,4,5,6,7,8,9,10,11,12,13,14],
    roar:  [3,4,5,6,7,7,8,9,10,11,10,9,10,11,11,12,13,14]
  };
  if(enabled){
    // A nonzero roll may have landed entirely on the shield. Wait for
    // the resolved hit before the crowd celebrates one fighter or the other.
    BUS.on('hit',e=>{
      if(!session||!active()||!e||e.sim||!night91Flick()||!cheer92OK())return;
      const target=an100P(e.target);
      if(!target?.alive)return; // the elimination reaction takes precedence
      const safe=e.before&&e.after&&e.before.hp===e.after.hp&&e.before.ap===e.after.ap;
      const kind=e.amount<=0?'miss':safe?'defend':'hit';
      const hitter=an100P(e.by);
      session.play={kind,at:performance.now(),r:target.r,c:target.c,
        actor:safe?target:hitter,victim:safe?hitter:target,heavy:e.amount>=3};
    });
    const respond=crowdReact;
    crowdReact=function(kind,info){
      // Record only what the game announces, before 209/283 can redraw.
      // Consume on the normal draw path. No extra tick, roll or spectator data.
      if(session&&active()&&info&&night91Flick()&&cheer92OK()&&
          (kind==='elim'||kind==='pot'||kind==='topple'||kind==='beast'||kind==='spear')){
        const src=info.v||info.n||info.p;
        if(src&&Number.isFinite(src.r)&&Number.isFinite(src.c)){
          session.play={kind,at:performance.now(),r:src.r,c:src.c,
            actor:info.killer||info.p,victim:info.v};
        }
      }
      return respond.apply(this,arguments);
    };
  }
  function response(f,play,origin,k){
    const sp=f.sp,kind=play.kind;
    const fav=sp.fav==null?null:S.players[sp.fav];
    const backing=fav&&fav===play.actor;
    // 16 clears a fallen favourite during the elimination itself.
    const lost=play.victim&&(fav===play.victim||kind==='elim'&&f.lastFav===play.victim);
    const eager=sp.temper==='hothead'||sp.temper==='bloodthirsty';
    const close=Math.hypot(sp._x-origin.x,sp._y-origin.y)/k;
    const delay=Math.min(230,close*.19)+(eager?0:backing||lost?28:72)+(sp.id*43)%67;
    let action='lean';
    if(kind==='miss')action=backing&&eager?'cheer':lost?'flinch':'lean';
    else if(lost||kind==='spear')action='flinch';
    else if(backing)action=kind==='elim'||play.heavy||sp.temper==='loyal'?'roar':'cheer';
    else if(kind==='elim'||kind==='beast'||sp.temper==='bloodthirsty'||
      kind==='hit'&&sp.taste==='aggression'||kind==='pot'&&sp.taste==='cf'||sp.mood>=40)action='cheer';
    else if(sp.mood<0||kind==='topple')action='flinch';
    f.action=action;f.start=play.at+delay;
    f.step=(eager?57:69)+(sp.id*13)%19;
  }
  function visitors(p,ox,oy,k,now,moving){
    if(p.rotation!==ROT89.k||!p.signature||p.signature.length!==S.spect.length||
      p.signature.some(([sp,sec,gone],i)=>sp!==S.spect[i]||sec!==sp.sec||gone!==sp.gone))arrange(p);
    CR91.T=ctx.getTransform();CR91.seen=p.seen;p.seen.length=0;
    const animate=moving&&cheer92OK(),ambient=animate&&(Q110.off||Q110.lv?.crowd==='full');
    const play=p.play;p.play=null;
    const origin=play&&animate&&now-play.at<900?center(play.r,play.c):null;
    for(const f of p.order){
      const {sp,x,y,tier}=f;
      sp._x=ox+x*k;sp._y=oy+y*k;
      const o=look91(sp,tier>=0),at={x:sp._x,y:sp._y,walking:false};
      DRAWN91.set(sp,at);
      const up=!!(o.up||o.st);
      if(!animate)f.action='';
      else if(origin)response(f,play,origin,k);
      else if(up&&!f.cheering&&!f.action){
        f.action=o.up===1||o.mood<2?'flinch':o.st?'roar':'cheer';
        f.start=now+sp.id*41%137;f.step=66+sp.id*17%21;
      }
      f.cheering=up;f.flag=-1;
      f.lastFav=sp.fav==null?null:S.players[sp.fav];
      const phase=(now+sp.id*719)%2600;
      f.frame=ambient?(phase<650?1:phase>1950?2:0):0;
      if(f.action&&now>=f.start){
        const frame=gestures[f.action][Math.floor((now-f.start)/f.step)];
        if(frame==null)f.action='';
        else f.frame=frame;
      }
      // On the near tiers a full rise can hide the centre of a playable
      // edge tile. Keep the same reaction timing with a seated gesture there.
      if(tier>=0&&f.frame>=5){
        const edge=602+13*101.4/4-Math.abs(x-755)/2;
        if(y+p.map.meta[f.seed][f.frame][5]*f.h/200<edge-24)f.frame=4;
      }
      p.seen.push({...at,id:sp.id,sec:sp.sec,human:!!sp.human,back:tier>=0,mood:o.mood,laurel:o.laurel,
        frame:f.frame,reaction:f.frame>=3?f.action:''});
    }
    for(const h of flag101Holders()){
      const f=p.order.find(f=>f.sp===h.sp);
      if(f)f.flag=h.si;
    }
  }
  // The standard follows the atlas wrist, pitching a little behind the arm.
  const pitch=[0,0,0,0,-.08,-.16,-.11,.08,.15,.08,-.10,-.03,.11,.07,0];
  function person(p,f,now){
    const {x,y,h,flip,seed,sp,frame}=f;
    const [sx,sy,w,ht,u,v,hx,hy]=p.map.meta[seed][frame],k=h/200;
    if(HOV91.sp===sp||p.selected===sp&&now<p.until){
      ctx.fillStyle='#ffd87575';ctx.beginPath();ctx.ellipse(x,y-18,h*.27,h*.38,0,0,Math.PI*2);ctx.fill();
    }
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    ctx.drawImage(p.art[1],sx,sy,w,ht,u*k,v*k,w*h/p.map.size,ht*h/p.map.size);
    ctx.restore();
    if(f.flag>=0){
      const banner=flag101Img(f.flag,42,56,2,now);
      ctx.save();ctx.translate(x+(flip?-hx:hx)*k,y+hy*k);
      if(pitch[frame])ctx.rotate((flip?-1:1)*pitch[frame]);
      ctx.strokeStyle='#603814';ctx.lineWidth=2.6;ctx.beginPath();
      ctx.moveTo(0,5);ctx.lineTo(0,-51);ctx.stroke();
      if(banner)ctx.drawImage(banner,-17,-53,34,46);
      ctx.restore();
    }
  }
  function balcony(p,now){
    if(SETTINGS.flavius===false)return;
    const {w,h,pad,columns,indices}=p.map.box;
    const mood=now&&FLAV.until>now?FLAV.mood:'calm';
    // Preserve the editor seated by the player, including custom sponsors.
    const sponsor=curSponsor();
    if(!flavIsFlavius(sponsor)){
      flavFace(ctx,755,93.72,126,70.56,mood,true,sponsor);
      drawCurtain(ctx,755,93.72,126,70.56);
      return;
    }
    const action=mood==='calm'?0:mood==='cheer'||mood==='laugh'?1:mood==='pleased'||mood==='smug'?2:3;
    const row=indices[action],i=row[Math.floor((now%(action?1450:3050))*row.length/(action?1450:3050))];
    ctx.drawImage(p.art[2],i%columns*(w+2*pad)+pad,Math.floor(i/columns)*(h+2*pad)+pad,w,h,692,58.44,126,70.56);
  }
  // Night: paint the cool interior once at plate resolution, before the two
  // character atlases decode. The six bowls and gate lights stay warm. No
  // viewport-sized light layer, filter, readback or new animation loop.
  function moonlight(p){
    const src=p.art[0],plate=document.createElement('canvas');
    plate.width=src.width;plate.height=src.height;
    const g=plate.getContext('2d');
    if(!g){plate.width=plate.height=0;return}
    g.drawImage(src,0,0);
    g.save();
    g.translate(755,602);g.scale(1,.5);
    // Feather completely inside the diamond, leaving the painted gold rim.
    const sky=g.createRadialGradient(-42,-54,15,0,0,460);
    sky.addColorStop(0,'rgba(76,105,175,.24)');
    sky.addColorStop(.60,'rgba(32,56,118,.25)');
    sky.addColorStop(.88,'rgba(33,47,105,.12)');
    sky.addColorStop(1,'rgba(33,47,105,0)');
    g.fillStyle=sky;g.fillRect(-460,-460,920,920);
    g.restore();
    p.art[0]=plate;
    src.close?.();
    const glow=document.createElement('canvas');
    glow.width=glow.height=96;
    const lamp=glow.getContext('2d');
    if(!lamp){glow.width=glow.height=0;return}
    const heat=lamp.createRadialGradient(48,48,0,48,48,48);
    heat.addColorStop(0,'rgba(255,237,149,.58)');
    heat.addColorStop(.18,'rgba(255,181,63,.38)');
    heat.addColorStop(.5,'rgba(252,119,32,.15)');
    heat.addColorStop(1,'rgba(239,91,20,0)');
    lamp.fillStyle=heat;lamp.fillRect(0,0,96,96);
    p.glow=glow;
  }
  // Source plate coordinates. A missing radius denotes a full-size brazier.
  const lamps=[[60,506],[1450,506],[87,266],[1424,266],[626,972],[886,972],
    [21,437,31],[137,374,32],[261,308,33],[387,244,33],[510,184,31],
    [1490,437,31],[1376,374,32],[1253,311,33],[1131,244,33],[1005,186,31]];
  function fires(p,t,visible){
    const alpha=ctx.globalAlpha,lit=p.glow&&v108Item('torch');
    for(let i=0;i<(lit?lamps.length:6);i++){
      const [x,y,r]=lamps[i],a=r||66,cy=r?y:y-13;
      if(!visible(x,cy,a,a))continue;
      const phase=i*2.39+t*.006,breath=Math.sin(phase),gust=Math.sin(phase*1.73);
      if(lit){
        ctx.globalAlpha=alpha*(.65+.15*breath+.11*gust);
        ctx.drawImage(p.glow,x-a,cy-a,2*a,2*a);
        ctx.globalAlpha=alpha;
      }
      if(!r)night91Fire(x,y,31,6,1+.12*breath+.04*gust,4*gust);
    }
  }
  // The painting is already correct at k=3. For other views reuse its gold
  // glyphs in two thin strips. The central wreath is the · on both axes.
  // The far rails are cut from the same painting and carry its letters, so the
  // eleven plaques between the corners are laid again on top of them (inner).
  function plaques(p,inner,to=ctx){
    const k=ROT89.k;
    if(k===3)return;
    const dx=50.1, slope=25.3/dx, w=652, h=32;
    if(p.plaqueTurn!==k){
      const strip=p.plaques||(p.plaques=document.createElement('canvas'));
      strip.width=w;strip.height=h*2;
      const g=strip.getContext('2d');
      if(!g)return;
      for(const side of [-1,1]){
        // Undo rot89 on each far edge, as ar91Labels does via center().
        const row=(side<0)!==!!(k&1), from=row?1:-1;
        for(let i=0;i<N;i++){
          if(i===6)continue;
          const [r,c]=side<0?rot89(i,0,-k):rot89(0,i,-k);
          const j=row?r:12-c;
          const sx=755.5+from*(36.5+dx*j),sy=261+25.3*j;
          g.save();
          g.translate(w/2+side*(i-6)*dx,side<0?h/2:h*1.5);
          g.beginPath();g.rect(-13,-12,26,24);g.clip();
          g.transform(1,-from*slope,0,1,0,0);
          g.drawImage(p.art[0],sx-14,sy-20,28,40,-14,-20,28,40);
          g.restore();
        }
      }
      p.plaqueTurn=k;
    }
    for(const side of [-1,1]){
      to.save();
      to.transform(1,side*slope,0,1,755.5+side*(36.5+6*dx),261+6*25.3);
      const cut=inner?50:0;
      to.drawImage(p.plaques,cut,side<0?0:h,w-2*cut,h,cut-w/2,-h/2,w-2*cut,h);
      to.restore();
    }
  }
  // The painting and its signs stand still while the camera rests. From the
  // second such frame on, copy them at canvas size. Reading the whole plate
  // again for every frame costs Safari the same however small the canvas is,
  // so a slow phone gained nothing from lower Quality steps.
  function ground(p,ox,oy,k,w,h,fine){
    const paint=g=>{
      g.fillStyle='#120f0d';g.fillRect(0,0,w,h);
      g.save();g.translate(ox,oy);g.scale(k,k);
      if(fine)g.imageSmoothingQuality='medium';
      g.drawImage(p.art[0],0,0);plaques(p,false,g);g.restore();
    };
    const board=ctx.canvas,m=ctx.getTransform();
    const key=[board.width,board.height,m.a,m.b,m.c,m.d,m.e,m.f,ox,oy,k,ROT89.k].join();
    if(!still||p.view!==key){p.view=key;paint(ctx);return}
    if(p.copied!==key){
      const c=p.copy||(p.copy=document.createElement('canvas'));
      c.width=board.width;c.height=board.height;
      const g=c.getContext('2d');
      if(!g){paint(ctx);return}
      g.setTransform(m);paint(g);p.copied=key;
    }
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(p.copy,0,0);ctx.restore();
  }
  function scene(){
    const p=session,k=TW/101.4,ox=OX-755*k,oy=OY+N*TH/2-602*k;
    const dpr=window.devicePixelRatio||1,w=cv.width/dpr,h=cv.height/dpr;
    const time=performance.now(),motion=night91Flick(),t=motion?time:0;
    visitors(p,ox,oy,k,time,motion);
    // On a small 1× screen the fitted painting can be less than a
    // third of its native size. Filter the fine edges of the marble.
    const fine=k*dpr<.5;
    ground(p,ox,oy,k,w,h,fine);
    ctx.save();
    try{
      ctx.translate(ox,oy);ctx.scale(k,k);
      const visible=(x,y,a,b)=>ox+(x+a)*k>=0&&oy+(y+b)*k>=0&&ox+(x-a)*k<=w&&oy+(y-b)*k<=h;
      if(fine)ctx.imageSmoothingQuality='medium';
      if(visible(755,94,64,37))balcony(p,t);
      if(motion)fires(p,t,visible);
      const mask=between=>{
        for(const r of p.rails)if(r.between===between&&visible(r.x,r.y,r.w,r.h))ctx.drawImage(r.bitmap,r.x,r.y);
      };
      let rear=true;
      for(const f of p.order){
        if(rear&&f.tier===1){mask(true);rear=false}
        if(visible(f.x,f.y,70,150))person(p,f,time);
      }
      mask(false);plaques(p,true);
    }finally{ctx.restore()}
    // Keep the ordinary event's beast warnings and shrinking safe zone.
    for(const n of S.npcs){
      if(!n.zone||!n.alive||n.tamedBy!=null)continue;
      const [r0,r1,c0,c1]=n.zone;
      ctx.fillStyle=ZONE_TINT[n.t];
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
        tilePath(r,c);ctx.fill();
      }
    }
    if(!S.zoneFull&&RD().zone>1){
      // Two concentric diamonds, one fill (no seams between dark tiles).
      const [lo,hi]=ZONES[RD().zone];
      ctx.beginPath();
      for(const [a,b] of [[0,N],[lo,hi+1]]){
        const top=isoFix(a,a);
        ctx.moveTo(top.x,top.y);
        for(const pt of [isoFix(a,b),isoFix(b,b),isoFix(b,a)])ctx.lineTo(pt.x,pt.y);
        ctx.closePath();
      }
      ctx.fillStyle=TB.outZone;ctx.fill('evenodd');
    }
    drawCorpses();
  }
  if(enabled){
    // The coordinate signs and fan sections are painted for the starting
    // view. Keep that view even when the player takes Cassius or hands
    // Aulus to the CPU. All other boards retain their own rotation policy.
    const orientation=rot89Want;
    rot89Want=function(){return practice()?3:orientation.apply(this,arguments)};
    // Seating can spend a regular's ticket before the editor save guard.
    // Keep the ordinary cache intact and restore by identity even on error.
    const seat=seatSpectators,offDuty=seatOffDuty;
    seatSpectators=function(n,cfg){
      if(!chosen()||cfg?.ev!=='__e94t')return seat.apply(this,arguments);
      const keep=CROWD_CACHE;CROWD_CACHE=[];
      try{return seat.apply(this,arguments)}finally{CROWD_CACHE=keep}
    };
    seatOffDuty=function(){if(!chosen())return offDuty.apply(this,arguments)};
    const view=ar91View,prebake=zb101Allowed,base=drawLayers93,box=flavXY89;
    ar91View=function(mob){
      if(!active())return view.apply(this,arguments);
      return {kw:(mob?14.2:16.4)/14.91,kh:10.9/10.28,dy:602/101.4-3.25-2.3,hd:()=>Math.ceil(TW*1041/101.4)};
    };
    zb101Allowed=function(){return !active()&&prebake.apply(this,arguments)};
    flavXY89=function(){
      if(!active())return box.apply(this,arguments);
      return {cx:OX,cy:OY+N*TH/2-508*TW/101.4,w:1.24*TW,h:.7*TW};
    };
    drawLayers93=function(layers){
      if(!active()||!Array.isArray(layers))return base.apply(this,arguments);
      // Keep the native front-to-back stack, including 445/447's zoom paths,
      // the live event, damage, highlights, cursor, props and fighter renderer.
      return base.call(this,layers.filter(([n])=>!['rim','stands','tiles'].includes(n))
        .map(l=>l[0]==='walls'?['walls',scene]:l[0]==='flavius'?['flavius',bbFlavSync]:l));
    };
    if(typeof cv!=='undefined'&&cv){
      cv.addEventListener('click',e=>{
        if(!active()||CUR_MODAL)return;
        const sp=spectAt91(e);
        if(!sp)return;
        const p=session;
        p.selected=sp;p.until=performance.now()+2200;
        clearTimeout(p.selectionTimer);
        p.selectionTimer=setTimeout(()=>{
          p.selected=null;
          if(session===p&&active())draw();
        },2200);
        mToast(spectLine91(sp));draw();
      });
    }
  }
  return {enter,leave,picker,warmPicker,active,close,seats:()=>active()?session.seen.slice():[]};
})();
