/* 461 · The same painted looks on the rolls, in Manager and on match panels.
   Reserve the frame and accessible name, without mounting a legacy face.
   Never ask the board renderer, saved record or online packet for new data. */
(()=>{
  const paint=window.PAINT458;
  if(!paint||!window.customElements||!window.IntersectionObserver||!HTMLElement.prototype.attachShadow)return;
  // Detail chooses resolution, never a different identity. Vector exports
  // explicitly opt out because they cannot use a live canvas.
  const live=()=>!FACE2.vec;
  const cache=new Map(),waiting=new Map(),visible=new Set();
  const stats={cached:0,bytes:0,renders:0,hits:0,queued:0,active:0,visible:0,errors:0};
  window.PAINT461={stats,feature};
  let renderer,idle,release,currentBase;
  // The shared painter already owns its five full-sized canvases. Keep a
  // separate bounded set of small copies for repeat visits and long lists.
  function remember(key,image){
    const bytes=image.width*image.height*4;
    if(cache.has(key))stats.bytes-=cache.get(key).bytes;
    cache.set(key,{image,bytes});
    stats.bytes+=bytes;
    while(cache.size>48||stats.bytes>3*1024*1024){
      const oldest=cache.keys().next().value;
      stats.bytes-=cache.get(oldest).bytes;
      cache.delete(oldest);
    }
    stats.cached=cache.size;
  }
  function reduce(image,size){
    if(image.width<=size)return image;
    const c=document.createElement('canvas');c.width=c.height=size;
    const x=c.getContext('2d');x.imageSmoothingQuality='high';
    x.drawImage(image,0,0,size,size);return c;
  }
  function unused(){
    if(visible.size||release)return;
    release=setTimeout(()=>{
      release=null;
      if(visible.size)return;
      cache.clear();currentBase=null;stats.cached=stats.bytes=0;
      // The full-size designer owns the same session while it is editing.
      if(!document.querySelector('#modal:not([hidden]) #studio fr-portrait'))renderer?.reset();
    },2000);
  }
  function renderSoon(){
    if(idle||stats.active||!waiting.size)return;
    // Give an active worker its next row without a timer between jobs.
    // Keep idle scheduling when composition would run on the UI thread.
    if(renderer?.stats.worker){idle=true;queueMicrotask(next)}
    else if(window.requestIdleCallback)idle=requestIdleCallback(next,{timeout:120});
    else idle=setTimeout(next,16);
  }
  // The composer holds tiles for one base at a time. Paint the largest
  // visible portrait first, then finish its base before decoding another.
  function pick(){
    let chosen,score=0;
    for(const pair of waiting){
      const job=pair[1];
      const priority=job.size+(job.detail?1000:0)+(job.data.id===currentBase?500:0);
      if(priority>score){score=priority;chosen=pair}
    }
    return chosen;
  }
  // No speculative queue on the worker. A row scrolled away or replaced by
  // a Manager patch may be discarded before any decoding or composition.
  async function next(){
    idle=null;
    if(!waiting.size||!live())return;
    const [el,job]=pick();
    stats.active=1;
    try{
      renderer??=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
      if(waiting.get(el)!==job)return;
      const data=job.data;
      const image=await renderer.portrait({...data,...renderer.unpack(data.fx)});
      currentBase=data.id;
      stats.renders++;
      if(!live()||!visible.size)return;
      const small=reduce(image,job.size);
      remember(job.key,small);
      for(const [node,item] of waiting){
        if(item.key===job.key)node.show(small);
      }
    }catch(error){
      // Studio can close during a panel transition, resetting the worker.
      if(waiting.get(el)===job&&(error.name!=='AbortError'||job.retried)){
        waiting.delete(el);el.dataset.p461='error';stats.errors++;
      }else job.retried=true;
    }finally{
      stats.active=0;stats.queued=waiting.size;renderSoon();
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      if(!entry.isIntersecting||!el.isConnected){el.leave();continue}
      clearTimeout(release);release=null;
      visible.add(el);stats.visible=visible.size;
      const r=entry.boundingClientRect;
      const px=Math.max(r.width,r.height)*Math.min(2,window.devicePixelRatio||1);
      el.resolution=px<=128?128:px<=240?240:418;
      el.enqueue();
    }
  });
  // A shadow canvas survives Manager's node-by-node redraw. The observed
  // attribute is part of its template, so a changed look never inherits the
  // last record's painting, even when the same row element is recycled.
  class WorldPortrait extends HTMLElement {
    static get observedAttributes(){return ['data-look']}
    connectedCallback(){
      if(this.closest('#stPortrait'))return;
      observer.observe(this);
    }
    disconnectedCallback(){
      observer.unobserve(this);
      this.leave();
    }
    attributeChangedCallback(_,before,after){
      if(before===after||!this.isConnected)return;
      this.clear();
      if(visible.has(this))this.enqueue();
    }
    clear(){
      if(this.canvas){
        this.canvas.width=this.canvas.height=0;
        this.canvas.remove();this.canvas=null;
      }
      this.dataset.p461='pending';
      waiting.delete(this);stats.queued=waiting.size;
    }
    leave(){
      if(!visible.delete(this))return;
      this.clear();
      stats.visible=visible.size;
      unused();
    }
    enqueue(){
      if(!live()||!this.dataset.look||waiting.has(this)||this.canvas)return;
      const detail=face99Detail();
      const size=detail==='off'?96:detail==='light'?128:this.resolution;
      const look=this.dataset.look,key=size+'|'+look;
      const hit=cache.get(key);
      if(hit){
        cache.delete(key);cache.set(key,hit);stats.hits++;
        this.show(hit.image);return;
      }
      let data;
      try{data=JSON.parse(look);if(!data)return}
      catch{this.dataset.p461='error';stats.errors++;return}
      waiting.set(this,{key,data,size,detail:!!this.closest('.rc1pp,#lnPortrait,#nmPortrait')});
      stats.queued=waiting.size;
      renderSoon();
    }
    show(image){
      if(!this.isConnected||!visible.has(this))return;
      const root=this.shadowRoot||this.attachShadow({mode:'open'});
      const c=document.createElement('canvas');c.width=c.height=image.width;
      c.style.cssText='width:100%;height:100%;display:block;object-fit:cover;object-position:50% 36%';
      c.getContext('2d').drawImage(image,0,0);
      root.replaceChildren(c);this.canvas=c;
      this.dataset.p461='ready';
      waiting.delete(this);stats.queued=waiting.size;
    }
  }
  customElements.define('fr-paint461',WorldPortrait);
  // A detail change can leave existing panels mounted under the settings
  // dialog. Respect it there too, without waiting for the next redraw.
  document.addEventListener('click',event=>{
    if(!event.target.closest?.('[data-face99]'))return;
    for(const el of visible){
      el.clear();el.enqueue();
    }
  });

  function layer(data,inline=false){
    const pos=inline?'':'position:absolute;inset:0;';
    return '<fr-paint461 aria-hidden="true" data-p461="pending" data-look="'+esc(JSON.stringify(data))+
      '" style="'+pos+'display:block;width:100%;height:100%;pointer-events:none"></fr-paint461>';
  }
  // The two Lanista designers use the same look data as the eventual
  // career. Only visible choices enter the existing bounded portrait queue.
  function option(d,fx){
    return paint.translate({...d.portrait,fx},d);
  }
  function feature(d,fx){
    if(!d||!(d===ST?.lnd||d===NEWMGR))return null;
    return '<i class="preview461">'+layer(option(d,fx),true)+'</i>';
  }
  // Accessory edits replace just the large portrait. Update the six small
  // samples in place so keyboard focus and the selected part survive.
  function withSamples(refresh,ctx){
    return function(){
      const result=refresh.apply(this,arguments),d=fx99Draft(ctx);
      if(!d)return result;
      const parts=fx99Parts(d.portrait||{});
      for(const host of document.querySelectorAll('[data-fx99ctx="'+ctx+'"] .preview461 fr-paint461')){
        const [part,value]=host.closest('[data-fx99o]').dataset.fx99o.split(':');
        const look=JSON.stringify(option(d,fx99Pack({...parts,[part]:value})));
        if(host.dataset.look!==look)host.dataset.look=look;
      }
      return result;
    };
  }
  nmLookRefresh=withSamples(nmLookRefresh,'lanM');
  lnRefreshFace=withSamples(lnRefreshFace,'lanS');
  // Keep the source identity through existing adapters that pass only a
  // name and a look to portraitHTML. The scope ends with the synchronous
  // HTML builder. No identity is stored in the cache or in the save.
  let person,seat;
  function identify(build,isSeat){
    return function(who){
      const prev=person,prior=seat;
      person=who;seat=isSeat;
      try{return build.apply(this,arguments)}
      finally{person=prev;seat=prior}
    };
  }
  // Recruiting builds a basic list, then enriches its rows. Reuse a
  // fighter's small portrait within that one synchronous draw only.
  const glad=identify(gArt,false);
  let market;
  gArt=function(fighter,size='xs'){
    if(!market||size!=='xs'||!fighter)return glad.apply(this,arguments);
    if(!market.rows.has(fighter))market.rows.set(fighter,glad.apply(this,arguments));
    return market.rows.get(fighter);
  };
  // No old raster data URLs in painted rows. Decorators can now move
  // these small HTML hosts without parsing a second portrait per fighter.
  const room=mgrHTML;
  mgrHTML=function(){
    if(market||MGR.tab!=='recruit'||MGR.view||!live())return room.apply(this,arguments);
    const opening=renderer?.stats.worker&&!stats.active&&visible.size&&
      document.querySelector('#modal:not([hidden]) #mgrBody')&&!document.getElementById('recTable');
    market={rows:new Map(),opening};
    try{return room.apply(this,arguments)}
    finally{market=null}
  };
  mgrPortrait=identify(mgrPortrait,false);
  pArt=identify(pArt,true);
  bf100Seat=identify(bf100Seat,true);
  function dataFor(who){
    // classArt passes the designed character. The Manager record wrapped
    // around it can have an unrelated generated sex flag from gladFromCustom.
    let source=person?.src==='custom'&&CLASSES[person.cls]?.custom?who:person||who;
    let p=portraitOf(who);
    if(seat&&!source._onlLook&&!CLASSES[source.cls]?.custom){
      if(source.mgrGid){
        // gLook supplies the visible city banner. Its underlying look and
        // age must match the manager roster even when the banner changes.
        source=mgrWorldAny()?.glads?.find(g=>g.id===source.mgrGid)||source;
      }else if(source.saved){
        const record=LUDUS_CACHE.find(r=>r.id===source.saved);
        if(record?.portrait){source=record;p=portraitOf(record)}
      }else if(BASE_CLS.includes(source.cls)&&source.name===CLASSES[source.cls].hero&&!p.paintId&&
               !!(p.fem||source.fem)===(source.cls==='amazonia')){
        return paint.printed(source.cls);
      }
    }
    if(!p.fem&&(source.fem||(source.cls==='amazonia'&&p.fem==null)))p={...p,fem:true};
    return paint.translate(p,source);
  }
  // Damage received belongs to a bout, never to a saved look. The night
  // recap stores damage dealt, so retain only this week's cosmetic stage
  // in memory. Injuries already have persistent stamps and care rules.
  const recent=new WeakMap();
  const wear=n=>n>=6?3:n>=3?2:n>0?1:0;
  const settle=applyBout;
  applyBout=function(index,result){
    const world=W_(),bout=world?.night?.bouts?.[index],done=bout?.done;
    const output=settle.apply(this,arguments);
    if(!done&&bout?.done&&world===W_()){
      for(const row of result?.rows||[]){
        const g=gById(row.mgrId);
        if(g?.alive)recent.set(g,{week:world.week,level:wear(row.taken),inj:g.inj});
      }
    }
    return output;
  };
  function aftermath(g){
    if(!g||g.retired)return 0;
    // Exposed damage only, independent of any concealed Thumb verdict.
    if(seat)return S?.over&&S.players?.includes(g)?wear(g.stats?.dmgTaken):0;
    if(!g.alive||g.inj?.war)return 0;
    const week=W_()?.week,seen=recent.get(g);
    if(seen&&(seen.week!==week||seen.inj!==g.inj))recent.delete(g);
    const level=recent.get(g)?.level||0;
    if(!g.inj||week==null)return level;
    const age=Math.max(0,week-j102Wk(g.inj));
    return Math.max(level,1,(j102Ser(g)?3:2)-age);
  }
  const original=portraitHTML;
  portraitHTML=function(who,size){
    if(!live()||!who||who.portrait?.bg==='flag:c:__draft'||(ST?.tab==='chars'&&who===ST.draft))return original.apply(this,arguments);
    const [w,h]=PORTRAIT_SIZES[size]||PORTRAIT_SIZES.md;
    const frame='<span class="portrait" style="position:relative;width:'+w+'px;height:'+h+'px" role="img" aria-label="'+esc(who.name||_T('Custom gladiator'))+'">';
    try{
      const look=dataFor(who),level=aftermath(person);
      const data=level?{...look,aftermath:level}:look;
      // The selected recruit appears in the card and list. Hand that one
      // request to the existing worker during a tab change. The visible
      // views use the very same pending promise or completed canvas.
      if(market?.opening&&MGR.sel&&person?.id===MGR.sel){
        market.opening=false;
        const key=JSON.stringify(data);
        if(![128,240,418].some(px=>cache.has(px+'|'+key))){
          renderer.portrait({...data,...renderer.unpack(data.fx)}).catch(()=>{});
        }
      }
      return frame+layer(data)+'</span>';
    }catch{return frame+layer(null)+'</span>'}
  };
  const oldClass=classArt;
  classArt=function(key,size){
    if(live()&&BASE_CLS.includes(key)){
      const c=CLASSES[key];
      return portraitHTML({name:c.hero,cls:key,color:c.color,portrait:paint.recipe(key)},size);
    }
    return oldClass.apply(this,arguments);
  };

  // The Road embeds a bust in an SVG map. Keep its original viewBox
  // for nesting, without an underlying face visible through the painting.
  function inside(data){
    return '<svg viewBox="'+FACE99.FRAMES.bust+'" aria-hidden="true"><foreignObject width="100" height="140" pointer-events="none">'+layer(data,true)+'</foreignObject></svg>';
  }
  let card=false;
  const asCard=classCardSVG;
  classCardSVG=function(){
    const prior=card;card=true;
    try{return asCard.apply(this,arguments)}
    finally{card=prior}
  };
  const bust=portraitSVG;
  portraitSVG=function(p,color){
    if(!live()||card||p?.bg==='flag:c:__draft'||(ST?.tab==='chars'&&p===ST.draft?.portrait))return bust.apply(this,arguments);
    try{return inside(paint.translate(p||{},{color}))}
    catch{return inside(null)}
  };
  // The inspector enlarges its nominal 20px chip to a profile portrait.
  let inspecting=false;
  const profile=spectInspectorHTML;
  spectInspectorHTML=function(){
    const prior=inspecting;inspecting=true;
    try{return profile.apply(this,arguments)}
    finally{inspecting=prior}
  };
  const chip=face99Spect;
  face99Spect=function(look,opt={}){
    if(!live())return chip.apply(this,arguments);
    const px=Number(opt?.px)||20;
    const p=opt.spec||fromSpect99(look,opt.mantle,opt.city);
    // A crowded stand must not start hundreds of portrait jobs. Use the
    // same painted base sheet as Studio, only at tiny spectator size.
    const size='width:'+px+'px;height:'+px+'px;';
    const start='<span class="sface" aria-hidden="true" style="display:inline-block;overflow:hidden;'+size;
    if(px<24&&!inspecting&&!opt.advisor){
      const panel=document.querySelector('#modal:not([hidden])');
      if(!panel?.querySelector('#mgrBody')&&!(ST?.tab==='spect'&&panel?.querySelector('#studio'))){
        const slot=(p.fem?0:2)+(SKINS.indexOf(p.skin)>7?1:0);
        return start+'background-image:url(&quot;'+esc(assetURL('paint458-faces.webp'))+'&quot;);background-size:400% 100%;background-position:'+slot*100/3+'% center"></span>';
      }
    }
    // Put advisor paintings directly in their HTML rings. No displaced
    // SVG foreignObject in Safari and no secondary face while loading.
    const host=layer(paint.translate(p,{}),true);
    return opt.advisor?host:start+'">'+host+'</span>';
  };
})();
