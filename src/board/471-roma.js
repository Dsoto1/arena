/* 471 • The Living Arena, opt-in local Practice only. A26 supplies the
   architecture, seats and box. Everything on the sand is the live board.
   No simulator, parallel event stream, persistent setting or new draw loop.
   localStorage flavius_roma471off=1 before load removes the option. */
const ROMA471=(()=>{
  let enabled=!HEADLESS && typeof location!=='undefined' && /^https?:$/.test(location.protocol);
  try{if(localStorage.getItem('flavius_roma471off')==='1')enabled=false}catch{}
  let session=null;
  const chosen=()=>!!(enabled&&DUEL439.active()&&E94T.snap.arena);
  const active=()=>!!(session?.ready&&chosen()&&S&&S.e94test&&STANDS&&ar91On()&&N===13&&ROT89.k===3);
  const picker=()=>!enabled||!AR91.on||!STANDS?'':'<label class="cpu439 roma471">'+_T('Arena')+
    ' <select id="duel439arena"><option value="">'+_T('Standard')+'</option>'+
    '<option value="day">Roma · '+_T('Day')+' · 32</option><option value="night">Roma · '+_T('Night')+' · 32</option></select></label>';
  function close(){
    const p=session;
    if(!p)return;
    session=null;p.abort.abort();clearTimeout(p.selectionTimer);
    for(const tile of p.rails)tile.bitmap.width=tile.bitmap.height=0;
    for(const bitmap of p.art)bitmap.close?.();
    p.art.length=0;p.rails.length=0;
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
  async function prepare(light){
    close();
    const p=session={abort:new AbortController(),art:[],rails:[],order:[],ready:false,seen:[]};
    const {signal}=p.abort;
    const load=async f=>{
      const res=await fetch(assetURL('roma471-'+f),{signal});
      if(!res.ok)throw Error(f);
      return f.endsWith('.json')?res.json():res.blob();
    };
    const timer=setTimeout(()=>p.abort.abort(),30000);
    try{
      const [map,...files]=await Promise.all(['v1.json',light+'.webp','seats.webp','box.webp'].map(load));
      clearTimeout(timer);
      if(map.size!==120||map.places.length!==8||map.places.some(a=>a.length!==4)||
          map.meta.length!==32||map.meta.some(a=>a.length!==15||a.some(b=>b.length!==8))||
          map.box.count!==54||map.box.indices.length!==4||map.box.indices.some(row=>!row.length)||
          map.rails.length!==10)throw Error('atlas');
      const sizes=[[1511,1041],[1920,1731],[1848,924]];
      // Download together and decode sequentially. Only the selected light.
      for(const f of files){
        if(signal.aborted)return;
        let im;
        if(typeof createImageBitmap==='function')im=await createImageBitmap(f);
        else{
          im=new Image();const url=URL.createObjectURL(f);
          try{im.src=url;await im.decode()}finally{URL.revokeObjectURL(url)}
        }
        if(signal.aborted){im.close?.();return}
        const [width,height]=sizes[p.art.length];
        p.art.push(im);
        if(im.width!==width||im.height!==height)throw Error('plate dimensions');
      }
      p.map=map;p.rails=map.rails.map(r=>rail(p.art[0],r));
      FLAG101.hk=null;FLAG101.hold=null;FLAG101.des={};FLAG101.im={};
      p.ready=true;
      if(active())requestAnimationFrame(()=>{if(session===p&&active())draw()});
    }catch(e){
      // Missing or undecodable optional artwork must never strand a turn.
      if(session===p){
        console.warn('Roma artwork unavailable',e?.message);
        close();
      }
    }finally{clearTimeout(timer);if(signal.aborted&&session===p)close()}
  }
  // Section order follows rot89 for both human starts in 439. Keep real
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
    const groups=Array.from({length:8},()=>[]);
    for(const sp of S.spect)if(!sp.gone)groups[sp.sec].push(sp);
    p.order.length=0;p.signature=[];
    for(const sp of S.spect)p.signature.push([sp,sp.sec,sp.gone]);
    for(let s=0;s<8;s++){
      const list=groups[s],n=list.length;
      for(let j=0;j<n;j++){
        const sp=list[j],[x,y,tier=-1]=place(s,j,n,p.map);
        const h=(98+(sp.id*7)%6)*Math.max(.72,Math.min(1,1-(n-8)*.031));
        p.order.push({x,y,tier,h,sp,seed:4*s+j%4,flip:s>=2&&s<6,cheering:false});
      }
    }
    p.order.sort((a,b)=>a.tier-b.tier||a.y-b.y);
    FLAG101.hk=null;
  }
  function visitors(p,ox,oy,k,now,moving){
    if(!p.signature||p.signature.length!==S.spect.length||
      p.signature.some(([sp,sec,gone],i)=>sp!==S.spect[i]||sec!==sp.sec||gone!==sp.gone))arrange(p);
    CR91.T=ctx.getTransform();CR91.seen=p.seen;p.seen.length=0;
    for(const f of p.order){
      const {sp,x,y,tier}=f;
      sp._x=ox+x*k;sp._y=oy+y*k;
      const o=look91(sp,tier>=0),at={x:sp._x,y:sp._y,walking:false};
      DRAWN91.set(sp,at);
      p.seen.push({...at,id:sp.id,sec:sp.sec,human:!!sp.human,back:tier>=0,mood:o.mood,laurel:o.laurel});
      const up=moving&&!!(o.up||o.st);
      if(up&&!f.cheering)f.start=now;
      f.cheering=up;f.flag=-1;
    }
    for(const h of flag101Holders()){
      const f=p.order.find(f=>f.sp===h.sp);
      if(f)f.flag=h.si;
    }
  }
  function person(p,f,time,now){
    const {x,y,h,flip,seed,sp}=f;
    const phase=(time+sp.id*719)%2600;
    const frame=f.cheering?3+Math.floor((time-f.start)%1060*12/1060):phase<650?1:phase>1950?2:0;
    const [sx,sy,w,ht,u,v,hx,hy]=p.map.meta[seed][frame],k=h/200;
    if(HOV91.sp===sp||p.selected===sp&&now<p.until){
      ctx.fillStyle='#ffd87575';ctx.beginPath();ctx.ellipse(x,y-18,h*.27,h*.38,0,0,Math.PI*2);ctx.fill();
    }
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    ctx.drawImage(p.art[1],sx,sy,w,ht,u*k,v*k,w*h/p.map.size,ht*h/p.map.size);
    ctx.restore();
    if(f.flag>=0){
      const fx=x+(flip?-hx:hx)*k,fy=y+hy*k;
      const banner=flag101Img(f.flag,42,56,2,now);
      ctx.strokeStyle='#603814';ctx.lineWidth=2.6;ctx.beginPath();
      ctx.moveTo(fx,fy+5);ctx.lineTo(fx,fy-51);ctx.stroke();
      if(banner)ctx.drawImage(banner,fx-17,fy-53,34,46);
    }
  }
  function balcony(p,now){
    if(SETTINGS.flavius===false)return;
    const {w,h,pad,columns,indices}=p.map.box;
    const mood=now&&FLAV.until>now?FLAV.mood:'calm';
    const action=mood==='calm'?0:mood==='cheer'||mood==='laugh'?1:mood==='pleased'||mood==='smug'?2:3;
    const row=indices[action],i=row[Math.floor((now%(action?1450:3050))*row.length/(action?1450:3050))];
    ctx.drawImage(p.art[2],i%columns*(w+2*pad)+pad,Math.floor(i/columns)*(h+2*pad)+pad,w,h,692,58.44,126,70.56);
  }
  function scene(){
    const p=session,k=TW/101.4,ox=OX-755*k,oy=OY+N*TH/2-602*k;
    const dpr=window.devicePixelRatio||1,w=cv.width/dpr,h=cv.height/dpr;
    const time=performance.now(),motion=night91Flick(),t=motion?time:0;
    visitors(p,ox,oy,k,time,motion);
    ctx.save();
    try{
      ctx.fillStyle='#120f0d';ctx.fillRect(0,0,w,h);
      ctx.translate(ox,oy);ctx.scale(k,k);
      const visible=(x,y,a,b)=>ox+(x+a)*k>=0&&oy+(y+b)*k>=0&&ox+(x-a)*k<=w&&oy+(y-b)*k<=h;
      // On a small 1× screen the fitted painting can be less than a
      // third of its native size. Filter the fine edges of the marble.
      if(k*dpr<.5)ctx.imageSmoothingQuality='medium';
      ctx.drawImage(p.art[0],0,0);
      if(visible(755,94,64,37))balcony(p,t);
      if(motion)for(const [x,y] of [[60,506],[1450,506],[87,266],[1424,266],[626,972],[886,972]]){
        if(!visible(x,y,20,42))continue;
        const f=t*.006+x;
        night91Fire(x,y,31,6,1+.14*Math.sin(f),4*Math.sin(f*1.5));
      }
      const mask=between=>{
        for(const r of p.rails)if(r.between===between&&visible(r.x,r.y,r.w,r.h))ctx.drawImage(r.bitmap,r.x,r.y);
      };
      let rear=true;
      for(const f of p.order){
        if(rear&&f.tier===1){mask(true);rear=false}
        if(visible(f.x,f.y,70,150))person(p,f,t,time);
      }
      mask(false);
    }finally{ctx.restore()}
    // The plate replaces 07-ui's ordinary tile fill. Retain the gameplay
    // warning around each living untamed bear in optional beast practice.
    for(const n of S.npcs){
      if(!n.zone||!n.alive||n.tamedBy!=null)continue;
      const [r0,r1,c0,c1]=n.zone;
      ctx.fillStyle=ZONE_TINT[n.t];
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
        tilePath(r,c);ctx.fill();
      }
    }
    drawCorpses();
  }
  if(enabled){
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
      return base.call(this,layers.filter(([n])=>!['rim','stands','tiles','flavius'].includes(n))
        .map(l=>l[0]==='walls'?['walls',scene]:l));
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
  return {picker,prepare,active,close,seats:()=>active()?session.seen.slice():[]};
})();
