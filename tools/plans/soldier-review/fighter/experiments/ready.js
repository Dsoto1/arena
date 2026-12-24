// Experiments on Astra's Soldier study: make a first action ready sooner and without a long frame. The study's files stay as they are; this
// replaces prepare() and play() of the loaded page only. READY=<flags joined by +> picks the parts, so that each can be measured alone:
//   flush    finish the raster of a sheet where it is decoded, not inside the first pose that uses it
//   bitmap   decode with createImageBitmap instead of <img> → canvas (no second copy, decoded off the main thread where the engine can)
//   fetchall ask for every file of the action at once (still decoded one at a time, so the 7 MiB pool holds)
//   yield    between slices of poses give way to the browser without waiting for the next screen refresh
//   worker   fetch, decode, tint and compose in a Worker; the page only receives finished poses (same drawing steps in the same order)
//   copy     (with worker) keep each decoded sheet as a CPU canvas instead of an ImageBitmap: WebKit draws small cuts out of a bitmap slowly
//   reuse    (with worker) one canvas for all poses and the compressed files kept (bounded by their size), so that nothing waits for the garbage collector
//   settle   finish the raster of every pose as it is made: a recorded, never drawn pose keeps the whole sheets it was cut from alive
//   warm     while the player thinks, make the likely next actions ready: the walk in this direction, then the exchange
(()=>{
  const F=new Set((window.READY||'').split('+').filter(Boolean)),R=window.__READY={flags:[...F],warmed:0,errors:[]};
  const tiny=document.createElement('canvas');tiny.width=tiny.height=1;const tg=tiny.getContext('2d',{willReadFrequently:true});
  const flush=c=>{tg.drawImage(c,0,0,1,1,0,0,1,1);tg.getImageData(0,0,1,1)};
  /* the study's stores free an entry by setting width = 1: for a bitmap that means close() */
  const own=(b,w,h)=>{for(const [k,v] of [['width',w],['height',h]])Object.defineProperty(b,k,{configurable:true,get:()=>v,set(){b.close()}});return b};
  const blobs=new Map(),grab=(set,key,page)=>{if(!blobs.has(key)){const p=fetch(set.folder+'/'+page.file).then(r=>r.blob());p.catch(()=>blobs.delete(key));blobs.set(key,p)}return blobs.get(key)};
  const count=(key,page)=>{if(!debug.requested.has(key)){debug.requested.add(key);debug.bytes+=page.bytes}};
  const chan=new MessageChannel(),waiting=[];chan.port1.onmessage=()=>waiting.shift()?.();
  const breathe=()=>F.has('yield')?new Promise(r=>{waiting.push(r);chan.port2.postMessage(0)}):new Promise(requestAnimationFrame);

  if(F.has('flush')||F.has('bitmap')||F.has('fetchall'))prepare=function(set,units,ticket){
    const task=async()=>{
      if(sequence!==ticket)return;
      await ensureIndex(set);
      const need=collect(set,units);
      if(F.has('fetchall'))for(const [key,page] of need)if(!pages.get(key))grab(set,key,page);
      for(const [key,page] of need){
        if(ticket!==sequence)return;
        if(pages.get(key))continue;
        const bytes=4*page.w*page.h,surface=document.createElement('canvas');
        pages.put(key,surface,bytes,need);debug.sourcePeak=Math.max(debug.sourcePeak,pages.used+(F.has('bitmap')?0:bytes));count(key,page);
        try{
          if(F.has('bitmap')){
            const b=await createImageBitmap(await grab(set,key,page));blobs.delete(key);
            if(b.width!==page.w||b.height!==page.h)throw Error('Wrong page size');
            if(F.has('flush'))flush(b);
            const e=pages.entries.get(key);if(e)e.value=own(b,page.w,page.h);else b.close();
          }else{
            const img=new Image();let u='';
            if(F.has('fetchall')){u=URL.createObjectURL(await grab(set,key,page));blobs.delete(key);img.src=u}else img.src=set.folder+'/'+page.file;
            await img.decode();surface.width=page.w;surface.height=page.h;
            surface.getContext('2d',{willReadFrequently:set===art}).drawImage(img,0,0);if(F.has('flush'))flush(surface);
            img.removeAttribute('src');if(u)URL.revokeObjectURL(u);
          }
        }catch(e){pages.entries.delete(key);pages.used-=bytes;throw e}
      }
    };
    const result=pending.then(task);pending=result.catch(()=>{});return result;
  };

  if(F.has('settle')){const base=compose;compose=function(){const r=base.apply(this,arguments);if(!r.done){flush(r.c);r.done=true}return r}}

  /* ---- the worker ---- */
  const CODE=()=>{
    const pages=new Map();let used=0,peak=0;const one=new OffscreenCanvas(1,1),oneg=one.getContext('2d',{willReadFrequently:true});const LIMIT=7*1048576,mask=new OffscreenCanvas(1,1);const mg=()=>mask.getContext('2d',{willReadFrequently:true});let cancelled=0;
    const soon=new Map(),blob=u=>{if(!soon.has(u)){const p=fetch(u).then(r=>r.blob());p.catch(()=>soon.delete(u));soon.set(u,p)}return soon.get(u)};
    const page=async(p,keep)=>{const e=pages.get(p.url);if(e){pages.delete(p.url);pages.set(p.url,e);return e}
      const bytes=4*p.w*p.h;for(const [k,v] of pages){if(used+bytes<=LIMIT)break;if(keep.has(k))continue;v.b.close();used-=v.bytes;pages.delete(k)}
      let b=await createImageBitmap(await blob(p.url));if(!REUSE)soon.delete(p.url);if(b.width!==p.w||b.height!==p.h)throw Error('Wrong page size');
      if(COPY){const c=new OffscreenCanvas(p.w,p.h);c.getContext('2d',{willReadFrequently:true}).drawImage(b,0,0);b.close();c.close=()=>{c.width=c.height=1};b=c}
      used+=bytes;peak=Math.max(peak,used);const v={b,bytes};pages.set(p.url,v);return v};
    onmessage=async({data:m})=>{
      if(m.cancel){cancelled=Math.max(cancelled,m.cancel);return}
      try{
        const keep=new Set(m.pages.map(p=>p.url));for(const p of m.pages)if(!pages.has(p.url))blob(p.url).catch(()=>{});
        const at={};for(const p of m.pages){if(cancelled>=m.id)break;at[p.id]=(await page(p,keep)).b}
        for(const j of m.poses){
          if(cancelled>=m.id)break;
          let c,g;if(REUSE){c=one;g=oneg;if(c.width!==j.w)c.width=j.w;if(c.height!==j.h)c.height=j.h;g.clearRect(0,0,j.w,j.h)}else{c=new OffscreenCanvas(j.w,j.h);g=c.getContext('2d',{willReadFrequently:true})}
          for(const [id,x,y,w,h,dx,dy,tint] of j.items){
            if(!tint){g.drawImage(at[id],x,y,w,h,dx,dy,w,h);continue}
            if(mask.width<w||mask.height<h){mask.width=Math.max(mask.width,w);mask.height=Math.max(mask.height,h)}
            const q=mg();q.clearRect(0,0,w,h);q.drawImage(at[id],x,y,w,h,0,0,w,h);q.globalCompositeOperation='multiply';q.fillStyle=tint;q.fillRect(0,0,w,h);
            q.globalCompositeOperation='destination-in';q.drawImage(at[id],x,y,w,h,0,0,w,h);q.globalCompositeOperation='source-over';g.drawImage(mask,0,0,w,h,dx,dy,w,h);
          }
          const b=c.transferToImageBitmap();postMessage({id:m.id,key:j.key,b,x:j.x,y:j.y},[b]);
        }
        postMessage({id:m.id,done:true,peak});
      }catch(e){postMessage({id:m.id,error:String(e)})}
    };
  };
  let W=null,job=0;const jobs=new Map();
  const worker=()=>{if(W)return W;W=new Worker(URL.createObjectURL(new Blob(['const COPY='+F.has('copy')+',REUSE='+F.has('reuse')+';('+CODE+')()'],{type:'text/javascript'})));
    W.onmessage=({data:m})=>{const j=jobs.get(m.id);
      if(m.b){if(!j||j.dead)return m.b.close();const {b}=m,w=b.width,h=b.height;if(!poses.get(m.key))poses.put(m.key,{c:own(b,w,h),x:m.x,y:m.y,ppm:j.ppm},4*w*h,j.pins);else b.close();j.got++;return}
      R.workerPeak=m.peak||R.workerPeak;jobs.delete(m.id);m.error?j?.no(Error(m.error)):j?.ok()};
    W.onerror=e=>R.errors.push(e.message);return W};
  const bake=(set,unit,frames)=>{ /* the list of drawing steps of compose(), sent instead of done here */
    const {dir,who,gear}=unit,used=new Map(),list=[],pins=new Set();
    for(const f of frames){const key=poseKey(set,unit,f);pins.add(key);if(poses.get(key))continue;
      const items=Object.entries(set.cells[f][dir]).filter(([k])=>layer(k,unit));let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;
      for(const [,[,,,w,h,x,y]] of items){x0=Math.min(x0,x);x1=Math.max(x1,x+w);y0=Math.min(y0,y);y1=Math.max(y1,y+h)}
      list.push({key,x:x0,y:y0,w:x1-x0,h:y1-y0,items:items.map(([k,[id,x,y,w,h,dx,dy]])=>{used.set(id,set.pages[id]);
        return [id,x,y,w,h,Math.round(dx-x0),Math.round(dy-y0),k==='skin'?[null,'#925f46','#fff3e6'][who]:k==='tunic'?[null,'#467f87','#98322b'][who]:null]})})}
    if(!list.length)return Promise.resolve();
    const id=++job,base=new URL(set.folder+'/',location.href).href;for(const [pid,p] of used)count(keyOf(set,pid),p);
    return new Promise((ok,no)=>{jobs.set(id,{ok,no,got:0,ppm:set.ppm*set.scale,pins});worker().postMessage({id,poses:list,pages:[...used].map(([pid,p])=>({id:pid,url:base+p.file,w:p.w,h:p.h}))})});
  };
  R.bake=bake;
  const dropJobs=()=>{for(const [id,j] of jobs){j.dead=true;W?.postMessage({cancel:id});jobs.delete(id);j.ok()}};

  const need=(units,set)=>units.map(u=>[...new Set(set.clips[u.action])].filter(f=>!poses.get(poseKey(set,u,f))));
  const make=async(set,units,ticket,idle)=>{
    const work=need(units,set);
    if(F.has('fetchall')&&!F.has('worker'))for(const [key,page] of collect(set,units.filter((u,i)=>work[i].length)))if(!pages.get(key))grab(set,key,page);
    for(const [i,u] of units.entries()){
      if(!work[i].length)continue;
      if(F.has('worker')&&!idle){await bake(set,u,work[i]);if(ticket!==sequence)return false;continue}
      await prepare(set,[u],ticket);if(ticket!==sequence)return false;
      let slice=performance.now();
      for(const f of work[i]){compose(set,u,f);if(!idle&&performance.now()-slice>=4){await breathe();if(ticket!==sequence)return false;slice=performance.now()}}
    }
    return true};
  let warm=0;
  const warmUp=ticket=>{clearTimeout(warm);if(!F.has('warm'))return;warm=setTimeout(async()=>{
    try{await ensureIndex(art);const u=party();
      const plan=u.length>1?[[{...u[0],action:'attack'},{...u[1],gear:{...u[1].gear},action:'block'}]]:[[{...u[0],action:'walk'}],[{...u[0],dir:2,action:'attack'},{who:(u[0].who+1)%3,dir:6,action:'block',gear:{...defaults(),shield:true,helmet:false,greaves:true}}]];
      for(const units of plan){if(ticket!==sequence)return;if(await make(art,units,ticket,false))R.warmed++}}catch(e){R.errors.push(String(e))}},120)};

  play=async function(move){
    if(!enabled)return;
    const ticket=++sequence;animating=false;clearTimeout(warm);if(F.has('worker')&&move!=='idle'&&!need(party(),art.clips?art:detail).some(w=>w.length))dropJobs();
    if(move==='block')kit[UI.who].shield=true;if(move==='walk')UI.pair=false;
    UI.move=move;controls();
    const set=move==='idle'?detail:art,units=party(),start=performance.now();
    $('message').textContent='';
    try{
      if(!set.clips)await ensureIndex(set);
      if(ticket!==sequence||!await make(set,units,ticket,move==='idle'))return;
      lastDraw='';
      if(move==='idle'){current={ticket,set,units,index:0,travel:0,impact:0};draw(current);warmUp(ticket)}
      else{sample(debug.starts,performance.now()-start);animate(set,units,ticket)}
    }catch(e){if(ticket===sequence)fail(e)}
  };
  warmUp(sequence);
})();
