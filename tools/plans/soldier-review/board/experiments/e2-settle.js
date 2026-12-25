/* EXPERIMENT E2 · C3-perf · not part of the game. Loaded after it by the bench (EXP=e2-settle.js).
   After a wheel or pinch zoom rests, 321 repaints one whole stale layer a frame: frames of 50-270 ms (Chromium here), and it paints over
   the home layers, so the way back repaints them too. 330 can already paint every one of those layers in small bands into a second slot
   and swap it in, but its target is empty while a free zoom (CAM.z) is on.
   Here 330 gets the resting free zoom as its target, a few ms a frame while the scaled picture stays up; then ONE draw swaps everything
   in. A new input stops it at once. The home layers, their wear and shadow are kept while zoomed.
   Same layers, same paint functions; a band differs from one paint by 330's known edge anti-aliasing.
   Memory: the 1.4x set of the zoom button is let go when a free zoom rests (it comes back while idle at home).
   Off: localStorage flavius_e2off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e2off')==='1'}catch{}
if(!off&&zb101Ok()&&Z101.on&&Zoom444.on){
  const NAMES=['under','deco','top','light'],E2=window.E2={on:true,budget:9,run:null,home:{},wear:null,stats:{bakes:0,slices:0,maxSlice:0,stops:0,homeHits:0}};
  const st=E2.stats,home=h=>!!(h&&h.key&&h.cv&&h.cv.width&&h.tw&&Z100.u&&Math.abs(h.tw-Z100.u.tw)<1e-6);
  const free=h=>{if(!h)return;try{z99Drop(h)}catch{}if(h.cv)h.cv.width=h.cv.height=0};
  const plain=()=>S&&!S.over&&!S.ed94&&!S.pen76&&!S.exhib&&!(typeof ar91Lud==='function'&&ar91Lud())&&!isNaum()&&!isChariot()&&!(typeof duelZoneOn==='function'&&duelZoneOn());
  /* the resting free zoom, exactly as the last draw set it */
  {const base=zb101Target;zb101Target=function(){
    if(E2.on&&CAM.z&&plain()&&Z100.u?.tw){
      if(!((AR91.z||1)>1.001)||CAM.raf||DUEL.raf)return null;
      const d=window.devicePixelRatio||1;
      return {zoomed:true,z:AR91.z,TW,TH,OX,OY,det:ar91On(),Wd:cv.parentElement?.clientWidth||cv.width/d,Hd:parseFloat(cv.style.height)||cv.height/d}}
    return base.apply(this,arguments)}}
  /* the home set stays: its references too */
  {const base=zb101RefIds;zb101RefIds=function(){const ids=base.apply(this,arguments);for(const n in E2.home){const m=/\|r(\d+)\|/.exec(E2.home[n].key);if(m)ids.add(+m[1])}return ids}}
  {const base=ar91Layer;ar91Layer=function(name,key){
    if(E2.on&&!ZB101.inB&&NAMES.includes(name)){
      const L=AR91.L[name],H=E2.home[name];
      if(H&&H.key===key&&L!==H){if(L&&L.key!==key){free(ZB101.alt[name]===L?null:L)}AR91.L[name]=H;delete E2.home[name];st.homeHits++}
      else if(home(L)&&L.key!==key&&!z100Moving()&&TW>Z100.u.tw*1.001){free(E2.home[name]);E2.home[name]=L;delete AR91.L[name]}
    }
    return base.apply(this,arguments)}}
  {const base=wear91Layer;wear91Layer=function(rubble){
    if(E2.on&&!ZB101.inB&&S){
      if(home(WEAR91_C)&&TW>Z100.u.tw*1.001&&!z100Moving())E2.wear=zb101WearSwap({cv:document.createElement('canvas'),key:''});
      else if(E2.wear&&TW<Z100.u.tw*1.001){try{if(zb101WearKey(rubble)===E2.wear.key&&WEAR91_C.key!==E2.wear.key){zb101WearSwap(E2.wear);E2.wear=null;st.homeHits++}}catch{}}
    }
    return base.apply(this,arguments)}}
  /* 399's static shadows: the last two scales */
  if(typeof l106Build==='function'){const base=l106Build,kept=new Map();E2.shadows=kept;l106Build=function(md,night,key){
    if(!E2.on)return base.apply(this,arguments);
    if(kept.has(key)){const v=kept.get(key);kept.delete(key);kept.set(key,v);L106.layer=v;st.homeHits++;return v}
    L106.layer=null;const r=base.apply(this,arguments);kept.set(key,r);while(kept.size>2)kept.delete(kept.keys().next().value);return r}}
  /* while the bake runs, any other draw keeps the scaled picture */
  {const base=z100Moving;z100Moving=function(){return E2.run&&!Z100.force?(base.apply(this,arguments),true):base.apply(this,arguments)}}
  const stop=()=>{if(!E2.run)return;cancelAnimationFrame(E2.run.raf);if(Z101.raf===E2.run.raf)Z101.raf=0;E2.run=null;ZB101.job=null;if(ZB101.ric===-1)ZB101.ric=0;st.stops++};
  const finish=()=>{E2.run=null;Z101.raf=0;if(ZB101.ric===-1)ZB101.ric=0;const b=Z101.budget;Z101.budget=99;Z101.iter=0;Z100.force=true;try{draw()}finally{Z100.force=false;Z101.budget=Math.min(b,1)}};
  /* A band's cost cannot be read off the clock here: Chromium records canvas commands and WebKit hands them to its GPU process, so 500 rows
     "take" 1 ms and the raster lands in the frame after. The budget is therefore painted AREA (in screens), and it follows the real frame
     interval: longer frames halve it, calm ones raise it.
     Every band also costs a fixed amount, whatever its height: the light layer's wide blur is computed anew for each band (16 bands take four
     times as long as one), the others walk their whole paint. On a slow machine (GitHub's, WebKit 26.0) that was 50 to 100 ms a band, and ever
     smaller bands made the wait 5 to 8 s instead of 2 to 3. So: the light in at most 4 bands, the others in at most 8, no small band to use up
     a rest, and what counts as a long frame grows with the wait: 26 ms at first, 60 after 0.4 s, 120 after 0.8 s. */
  const wide=pc=>pc.H0?.cv.width||pc.ch?.[pc.i]?.cv.width||cv.width,W8={under:1.2,top:.5,deco:.1,light:3};
  const cost=pc=>(pc.k==='ar'?W8[pc.name]:.6)*wide(pc)/(cv.width*cv.height);
  {const base=zb101Rows;zb101Rows=function(pc){
    if(!E2.inSlice)return base.apply(this,arguments);
    const c=cost(pc),low=Math.ceil(pc.H/(pc.name==='light'?4:8)),want=Math.floor(E2.left/c),rows=Math.max(low,Math.min(pc.H,want));E2.low=want<=low;E2.left-=rows*c;return rows}}
  E2.area=.35;
  const tiny=document.createElement('canvas');tiny.width=tiny.height=1;const tg=tiny.getContext('2d',{willReadFrequently:true});
  let can=true;const done=c=>{if(!can||!c.width)return;try{tg.drawImage(c,0,0,1,1,0,0,1,1);tg.getImageData(0,0,1,1)}catch{can=false}};
  /* 399's static shadow layer for the resting zoom gets a slice of its own: else the draw that swaps the layers in builds it (a third of that draw) */
  const shade=R=>{R.shade=1;if(!E2.shadows||typeof l106Mode!=='function'||l106Mode()==='off')return;const keep=L106.layer;
    try{zb101With(R.G,()=>{const md=l106Mode(),night=l106Night(),ds=l106DS(),key=l106Key(md,night,ds);if(E2.shadows.has(key))return;const v=l106Build(md,night,key,ds);if(v){v.tw=TW;v.sid=sid91();if(v.c)done(v.c);st.shades=(st.shades||0)+1}})}catch(e){console.error(e)}finally{L106.layer=keep}};
  const slice=now=>{
    const R=E2.run;if(!R)return;
    if(!S||S!==R.S||CUR_MODAL||document.hidden||zoom444Active()||!CAM.z||TW!==R.G.TW||OX!==R.G.OX||OY!==R.G.OY){stop();if(S&&!zoom444Active())z100Settle();return}
    if(R.at){const dt=now-R.at;st.frames=(st.frames||0)+1;st.maxFrame=Math.max(st.maxFrame||0,dt);const ago=now-R.t0,lim=ago<400?26:ago<800?60:120;E2.area=Math.max(.1,Math.min(1.5,E2.area*(dt>lim?(E2.low?1:.5):dt<lim*.73?1.3:1)))}R.at=now;
    if(!R.J.P.length){shade(R);Z101.raf=R.raf=requestAnimationFrame(finish);return}
    const J=R.J,t=performance.now();ZB101.G=R.G;ZB101.K=J.K;ZB101.ric=-1;ZB101.job=J;E2.left=E2.area;E2.inSlice=true;const touched=new Set();
    try{zb101With(R.G,()=>{if(J.K.ref)AR92.ref=J.K.ref;
      while(J.P.length&&E2.left>E2.area*.25&&performance.now()-t<E2.budget){const pc=J.P[0],y=pc.y??pc.yc??0,t1=performance.now();
        const r=zb101Step(pc,E2.budget);const cv1=pc.H0?.cv||pc.ch?.[Math.min(pc.i,pc.ch.length-1)]?.cv;if(cv1)touched.add(cv1);if(pc.ch)for(const o of pc.ch.slice(0,pc.i))touched.add(o.cv);if(pc.k==='wear')E2.left=0;
        if(ZB101.trace)ZB101.trace.push(pc.k+(pc.name?':'+pc.name:'')+':'+(pc.rows|0)+':'+(performance.now()-t1).toFixed(1));
        if(r!=='more')J.P.shift()}})}finally{E2.inSlice=false}
    /* finish the raster of this slice now (a one-pixel read): else all of it lands in the draw that swaps the layers in */
    for(const c of touched)done(c);
    const ms=performance.now()-t;st.slices++;st.maxSlice=Math.max(st.maxSlice,ms);
    Z101.raf=R.raf=requestAnimationFrame(slice); /* 321's own 'settle running' flag: everything that waits for a settle waits for this one */
  };
  const begin=()=>{
    const G=zb101Target();if(!G||!G.zoomed||!CAM.z)return false;
    const K=zb101Keys(G),J={sig:'free',G,K,P:zb101Plan(G,K),at:performance.now()};
    /* the button's 1.4x set is no use in a free zoom: its canvases go before the new ones come */
    for(const n of NAMES){const A=ZB101.alt[n];if(A&&A!==AR91.L[n]&&A.key!==K[n]){if(home(A)){free(E2.home[n]);E2.home[n]=A}else free(A);delete ZB101.alt[n]}}
    st.bakes++;E2.area=.4;E2.run={S,G,J,raf:0,t0:performance.now()};Z101.raf=E2.run.raf=requestAnimationFrame(slice);return true;
  };
  /* the timer of 294/321, with the baker behind it */
  {const base=z100Settle;let timer=0;z100Settle=function(){
    if(!E2.on||!CAM.z||!plain())return base.apply(this,arguments);
    if(E2.run&&!zoom444Active())return;
    if(Z100.st&&zoom444Active())return;
    stop();if(Z100.st)clearTimeout(Z100.st);
    Z100.st=setTimeout(()=>{Z100.st=0;if(CAM.raf&&window.E3?.glide){z100Settle();return}/* the view still glides to its fighter: the sharp picture is made where it stops */let ok=false;try{ok=begin()}catch(e){console.error(e);stop()}if(!ok)base()},Z100.hold)}}
  {const base=Zoom444.manual;Zoom444.manual=function(){stop();return base.apply(this,arguments)}}
  BUS.on('event.start',()=>{stop();for(const n in E2.home){free(E2.home[n]);delete E2.home[n]}E2.wear=null;E2.shadows?.clear()});
}})(); /* a function scope: a helper declared in a bare block would replace a game function of the same name */
