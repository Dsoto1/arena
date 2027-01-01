// 480 · Fitted injury poses. A page is one class and one actual loss mask,
// never a player ID. Every frame is rendered on the offline rig at eight
// headings. The small extra rectangles are only the exposed, bloodied folds
// of each cuff, with the same depth test as the corresponding gold wrap.
const Wounds480=(()=>{
  const treated=new WeakMap(),entered=new WeakSet(),builds=new WeakMap();
  const bits={larm:1,rarm:2,lleg:4,rleg:8};
  const cap=9*1024*1024, books=new Map(), sockets=new Map(), cuts=new Map();
  let game,controller,chain,bytes=0,kept=0,pending=0,failures=0;
  const stats=()=>({cap,bytes,kept,pending,failures,books:books.size});
  function mask(p){
    const h=p?.hp;
    return h?((h.larm!=null&&h.larm<=0?1:0)|(h.rarm!=null&&h.rarm<=0?2:0)|
      (h.lleg!=null&&h.lleg<=0?4:0)|(h.rleg!=null&&h.rleg<=0?8:0)):0;
  }
  function close(book){
    if(!book.image)return;
    bytes-=book.image.width*book.image.height*4;
    book.image.close?.();
    book.image=null;
  }
  function reset(next){
    if(game===next)return;
    controller?.abort();
    for(const book of books.values())close(book);
    books.clear();sockets.clear();cuts.clear();
    bytes=kept=pending=failures=0;
    chain=Promise.resolve();
    game=next;
    controller=next?new AbortController():null;
    // Initial loss is the only source of a dressing. A regenerated limb
    // cannot regain the dressing by being lost a second time in this event.
    for(const p of next?.players||[])if(!treated.has(p))treated.set(p,mask(p));
  }
  // Manager/Missio apply seat.severed during the asynchronous opening.
  // event.start may already have run when that happens.
  BUS.on('turn.begin',e=>{
    if(!game||game!==S||e?.sim)return;
    for(const p of game.players)if(!entered.has(p)){
      treated.set(p,mask(p));entered.add(p);
    }
  });
  function observe(p){
    if(!game||!p)return;
    if(!entered.has(p)){treated.set(p,mask(p));return}
    const old=treated.get(p);
    if(old)treated.set(p,old&mask(p));
  }
  function fresh(p){
    return mask(p)&~(treated.get(p)||0);
  }
  BUS.on('hit',e=>{
    if(!game||game!==S||!e||e.sim||!bits[e.loc]||!(e.before?.hp>0&&e.after?.hp<=0))return;
    const p=an100P(e.target);
    if(p){entered.add(p);treated.set(p,(treated.get(p)||0)&~bits[e.loc])}
  });

  // Slightly different proportions within each sex. The same transform
  // applies to the body, grip, shield, blade, trail and release coordinates.
  // Profiles use a persistent identity, never a seat, current weapon or RNG.
  const looks=[
    {name:'rangy',width:.955,height:1.046},{name:'heavy',width:1.103,height:.977},
    {name:'lithe',width:.961,height:1.035},{name:'powerful',width:1.086,height:.981}
  ];
  function build(p,f){
    const id=p.mgrGid||p.saved;
    if(!id||!f?.cls)return null;
    if(builds.has(p))return builds.get(p);
    const i=parseInt(an100Fnv(String(id)),36)&1;
    const look=looks[(f.cls==='amazonia'?2:0)+i];
    builds.set(p,look);
    return look;
  }
  function scale(look,x,y){
    ctx.translate(x,y);ctx.scale(look.width,look.height);ctx.translate(-x,-y);
  }

  function changed(){
    if(typeof S1_111!=='undefined'&&S1_111.D)S1_111.D.tok=null;
    Fitted437.refresh();
  }
  function validate(b){
    if(!(b.width>0&&b.width<=2048&&b.height>0&&b.height<=2048&&b.unit>110&&b.unit<220&&
      b.rows?.f7&&(b.rows[0]||b.rows.f1)))throw Error('Invalid injury sheet');
    for(const row of Object.values(b.rows)){
      if(row.length!==8)throw Error('Missing injury facing');
      for(const r of row){
        if(!Array.isArray(r)||r.length%7!==6||r.length>34||!r.every(Number.isInteger))throw Error('Invalid injury frame');
        for(let i=0;i<r.length;i+=7){
          const [x,y,w,h]=r.slice(i);
          if(x<0||y<0||w<1||h<1||w>300||h>300||x+w>b.width||y+h>b.height)throw Error('Injury frame outside page');
        }
      }
    }
    return b;
  }
  async function read(url,signal,blob=false){
    const r=await fetch(url,{signal});
    if(!r.ok)throw Error('Injury art unavailable');
    return blob?r.blob():r.json();
  }
  async function bitmap(blob){
    if(typeof createImageBitmap==='function')return createImageBitmap(blob);
    const image=new Image(),url=URL.createObjectURL(blob);
    try{image.src=url;await image.decode();return image}
    finally{URL.revokeObjectURL(url)}
  }
  // Own-size cuts reuse the decoded pixels on Safari zoom. Idle and fallen
  // poses may be needed again after their moving sheet has been released.
  function cut(b,key,face,blood){
    const id=b.id+':'+key+':'+face+':'+blood;
    let c=cuts.get(id);
    if(c){cuts.delete(id);cuts.set(id,c);return c}
    if(!b.image)return null;
    const r=b.meta.rows[key][face],[sx,sy,w,h,ax,ay]=r;
    c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    g.drawImage(b.image,sx,sy,w,h,0,0,w,h);
    for(let i=6;i<r.length;i+=7)if(r[i]&blood){
      const [,x,y,w,h,u,v]=r.slice(i);
      g.drawImage(b.image,x,y,w,h,ax-u,ay-v,w,h);
    }
    cuts.set(id,c);kept+=w*h*4;
    while(kept>3*1024*1024){
      const [k,old]=cuts.entries().next().value;
      kept-=old.width*old.height*4;cuts.delete(k);
    }
    return c;
  }
  async function open(b,signal){
    if(!b.meta){
      const {f,id}=b,dir=FighterPages.wounds.pack;
      let hands=sockets.get(f.id);
      if(!hands){
        hands=read(Fitted437.asset(f.pack+'/grips1',f.id+'-sockets.json'),signal);
        sockets.set(f.id,hands);
        hands.catch(()=>{if(!signal.aborted)sockets.delete(f.id)});
      }
      const [meta,blob,mounts]=await Promise.all([
        read(Fitted437.asset(dir,id+'.json'),signal),
        read(Fitted437.asset(dir,id+'.webp'),signal,true),hands]);
      if(signal.aborted)return;
      b.meta=validate(meta);b.blob=blob;b.mounts=mounts;
    }
    // Limit simultaneous decoded sheets even when several wounded
    // gladiators enter together. A static seat only needs its last crop.
    const decode=async()=>{
      if(signal.aborted)return;
      const n=b.meta.width*b.meta.height*4;
      while(bytes+n>cap){
        let old;
        for(const v of books.values())if(v.image&&(!old||v.used<old.used))old=v;
        if(!old)break;
        close(old);
      }
      const im=await bitmap(b.blob);
      if(signal.aborted){im.close?.();return}
      if(im.width!==b.meta.width||im.height!==b.meta.height){
        im.close?.();b.meta=b.blob=null;throw Error('Injury sheet dimensions');
      }
      b.image=im;bytes+=n;b.used=performance.now();
      // Remember the requested poses before the next decode, even when
      // there are more wounded seats than fit in the moving page budget.
      const warmed=new Set();
      for(const [key,face,blood] of b.wait.values()){
        const still=key==='f7'?'f7':b.meta.rows[0]?0:'f1';
        if(!warmed.has(blood)){
          if(still===0)for(let i=0;i<8;i++)cut(b,still,i,blood);
          else cut(b,still,face,blood);
          warmed.add(blood);
        }
        if(b.meta.rows[key])cut(b,key,face,blood);
      }
      b.wait.clear();changed();
    };
    const task=chain.then(decode);
    chain=task.catch(()=>{});
    await task;
  }
  function demand(b,key,face,blood){
    b.wait.set(face+':'+blood,[key,face,blood]);
    if(b.busy||b.retry>performance.now())return;
    const {signal}=controller;
    b.busy=true;pending++;
    open(b,signal).catch(()=>{
      if(signal.aborted)return;
      failures++;
      b.retry=performance.now()+5000;
      setTimeout(()=>{if(!signal.aborted)changed()},5100);
    }).finally(()=>{if(!signal.aborted){pending--;b.busy=false}});
  }
  function book(f,m){
    const id=f.id+'-'+m;
    let b=books.get(id);
    if(!b){
      b={id,f,wait:new Map()};
      books.set(id,b);
      // Keep compressed data for the current conditions only. Even a long
      // campaign with repeated regeneration cannot accumulate every page.
      if(books.size>16){
        for(const [old,v] of books)if(old!==id&&!v.busy){
          close(v);books.delete(old);break;
        }
      }
    }
    return b;
  }
  // Retain the exact wind-up, contact and follow-through sockets of 437
  // and 460, including the two separate spear contacts and stone release.
  const sword=[0,45,45,49,49,51,52,53,53,56,56,61,61,0,0];
  const axe=[0,15,15,18,18,19,20,20,22,22,27,27,27,0,0];
  function pose(f,m,P,at){
    if(P.name==='fall')return [(m&3)===3?'f1':0,'f3','f5','f7'][P.i]??'f7';
    if((m&3)===3)return 'f1';
    const i=P.i;
    if(P.name==='attack'){
      if(m&2)return i>=4&&i<=8?'jab':0;
      return (f.style==='axe'?axe:sword)[at]??0;
    }
    if(P.name==='block'&&!(m&1)){
      return i<2||i>=12?0:f.style==='axe'?(i<4||i>=9?47:52):(i<4||i>=9?15:20);
    }
    if(P.name==='hit')return i>0&&i<6?'h3':0;
    if(P.name==='walk')return m&12?['g4','g8','g8',0][i%4]:['w0','w2','w4','w6'][i>>1];
    if((m&12)&&P.name==='launch'&&i>1)return 'g4';
    return 0;
  }
  function frame(p,f,m,P,at,face){
    if(!controller||S!==game)return null;
    const blood=SETTINGS.gore===false?0:fresh(p)&m;
    const b=book(f,m);
    let key=pose(f,m,P,at);
    let image=cut(b,key,face,blood);
    if(!image){
      demand(b,key,face,blood);
      key=P.name==='fall'?'f7':0;
      image=cut(b,key,face,blood);
      if(!image)return null;
    }
    b.used=performance.now();
    const {rows,unit,offset,jab}=b.meta;
    const [,,,,ax,ay]=rows[key][face];
    const leg=m&12;
    const hop=leg&&P.name==='walk'?[0,.049,.028,0][P.i%4]*(leg===12?.38:1):0;
    return {image,key,unit,ax,ay,blood,hop,dy:offset[key]||0,sockets:b.mounts,
      socket:key==='jab'?jab:b.mounts[key]};
  }
  return {mask,build,scale,reset,observe,fresh,stats,frame,validate};
})();
