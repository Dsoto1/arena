/* 461 · The same painted looks on the rolls, in Manager and on match panels.
   Keep the existing portrait and accessibility tree under each painting.
   Never ask the board renderer, saved record or online packet for new data. */
(()=>{
  const paint=window.PAINT458;
  if(!paint||!window.customElements||!window.IntersectionObserver||!HTMLElement.prototype.attachShadow)return;
  const full=()=>face99Detail()==='full'&&!FACE2.vec;
  const cache=new Map(),waiting=new Map(),visible=new Set();
  const stats={cached:0,bytes:0,renders:0,hits:0,queued:0,active:0,visible:0,errors:0};
  window.PAINT461={stats};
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
    if(!waiting.size||!full())return;
    const [el,job]=pick();
    stats.active=1;
    try{
      renderer??=await import(new URL(assetURL('paint458-render.js'),document.baseURI).href);
      if(waiting.get(el)!==job)return;
      const data=job.data;
      const image=await renderer.portrait({...data,...renderer.unpack(data.fx)});
      currentBase=data.id;
      stats.renders++;
      if(!full()||!visible.size)return;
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
      el.size=px<=128?128:px<=240?240:418;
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
        // Only advisor hosts have light DOM. Restore their fallback when
        // scrolled away or recycled, until show() replaces the slot again.
        if(this.firstElementChild)this.shadowRoot.replaceChildren(document.createElement('slot'));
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
      if(!full()||!this.dataset.look||waiting.has(this)||this.canvas)return;
      const look=this.dataset.look,key=this.size+'|'+look;
      const hit=cache.get(key);
      if(hit){
        cache.delete(key);cache.set(key,hit);stats.hits++;
        this.show(hit.image);return;
      }
      let data;
      try{data=JSON.parse(look);if(!data)return}
      catch{this.dataset.p461='error';stats.errors++;return}
      waiting.set(this,{key,data,size:this.size,detail:!!this.closest('.rc1pp')});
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
      if(full())el.enqueue();
      else el.clear();
    }
  });

  function layer(data,inline=false,fallback=''){
    const pos=inline?'':'position:absolute;inset:0;';
    return '<fr-paint461 aria-hidden="true" data-p461="pending" data-look="'+esc(JSON.stringify(data))+
      '" style="'+pos+'display:block;width:100%;height:100%;pointer-events:none">'+fallback+'</fr-paint461>';
  }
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
  // Several room decorators parse and serialize the whole room. Carry
  // short references through those passes, then put back the exact Classic
  // fallback URLs before the result reaches the DOM or Manager's patcher.
  const wrap=r99Wrap,room=mgrHTML;
  r99Wrap=function(e,frame,opt){
    if(!market)return wrap.apply(this,arguments);
    market.urls.set(e.id,e.url);
    return wrap({...e,url:'data:,fr461-'+e.id},frame,opt);
  };
  mgrHTML=function(){
    if(market||MGR.tab!=='recruit'||MGR.view||!full())return room.apply(this,arguments);
    const opening=renderer?.stats.worker&&!stats.active&&visible.size&&
      document.querySelector('#modal:not([hidden]) #mgrBody')&&!document.getElementById('recTable');
    market={rows:new Map(),urls:new Map(),opening};
    try{
      const html=room.apply(this,arguments);
      if(!market.urls.size||typeof html!=='string')return html;
      return html.replace(/href="data:,fr461-(f\d+)"/g,(match,id)=>
        market.urls.has(id)?'href="'+market.urls.get(id)+'"':match);
    }finally{market=null}
  };
  mgrPortrait=identify(mgrPortrait,false);
  pArt=identify(pArt,true);
  bf100Seat=identify(bf100Seat,true);
  function dataFor(who){
    let source=person||who;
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
  const original=portraitHTML;
  portraitHTML=function(who,size){
    const html=original.apply(this,arguments);
    if(!full()||!who||who.portrait?.bg==='flag:c:__draft'||(ST?.tab==='chars'&&who===ST.draft))return html;
    try{
      const data=dataFor(who);
      if(!data)return html;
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
      return html.replace('style="width:','style="position:relative;width:').replace(/<\/span>$/,()=>layer(data)+'</span>');
    }catch{return html}
  };
  const oldClass=classArt;
  classArt=function(key,size){
    if(full()&&BASE_CLS.includes(key)){
      const c=CLASSES[key];
      return portraitHTML({name:c.hero,cls:key,color:c.color,portrait:paint.recipe(key)},size);
    }
    return oldClass.apply(this,arguments);
  };

  // Ludus, Road, advisors and online patrons consume SVG fragments instead
  // of .portrait wrappers. Use their existing crop, including its exact
  // width and height. Keep static class cards and Summa Rudis exports SVG.
  function inside(svg,frame,data){
    if(!data)return svg;
    const [x,y,w,h]=FACE99.FRAMES[frame].split(' ');
    return svg.slice(0,-6)+'<foreignObject x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+
      '" pointer-events="none">'+layer(data,true)+'</foreignObject></svg>';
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
    const svg=bust.apply(this,arguments);
    if(!full()||card||!p||p.bg==='flag:c:__draft'||(ST?.tab==='chars'&&p===ST.draft?.portrait))return svg;
    try{return inside(svg,'bust',paint.translate(p,{color}))}
    catch{return svg}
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
    const svg=chip.apply(this,arguments);
    if(!full())return svg;
    const px=opt?.px||20;
    // The 20px spectators in the live event stay on the light cache.
    if(px<24&&!inspecting){
      const panel=document.querySelector('#modal:not([hidden])');
      if(!panel?.querySelector('#mgrBody')&&!(ST?.tab==='spect'&&panel?.querySelector('#studio')))return svg;
    }
    try{
      const p=opt.spec||fromSpect99(look,opt.mantle,opt.city);
      const data=paint.translate(p,{});
      // Safari can composite a canvas inside foreignObject at the SVG
      // viewBox offset, outside the advisor's ring. Use the HTML host as
      // the frame. Its shadow canvas replaces the SVG in the rendered tree.
      if(opt.advisor&&data){
        const fallback=svg.replace('<svg ','<svg style="display:block;width:100%;height:100%" ');
        return layer(data,true,fallback);
      }
      return inside(svg,px>=FACE99.CHIP_PX?'chip':'head',data);
    }catch{return svg}
  };
})();
