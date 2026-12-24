/* EXPERIMENT E2 · C3-perf · not part of the game. Loaded after it by the bench (EXP=e2-settle.js).
   After a wheel or pinch zoom rests, 321 repaints one whole stale layer a frame: frames of 50-270 ms (Chromium here), and it paints over
   the home layers, so the way back repaints them too. 330 can already paint every one of those layers in small bands into a second slot
   and swap it in, but its target is empty while a free zoom (CAM.z) is on.
   Here 330 gets the resting free zoom as its target, a few ms a frame while the scaled picture stays up; then ONE draw swaps everything
   in. A new input stops it at once. The home layers, their wear and shadow are kept while zoomed.
   Same layers, same paint functions; a band differs from one paint by 330's known edge anti-aliasing.
   Memory: the 1.4x set of the zoom button is let go when a free zoom rests (it comes back while idle at home).
   Off: localStorage flavius_e2off=1 */
{let off=false;try{off=localStorage.getItem('flavius_e2off')==='1'}catch{}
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
  const stop=()=>{if(!E2.run)return;cancelAnimationFrame(E2.run.raf);E2.run=null;ZB101.job=null;if(ZB101.ric===-1)ZB101.ric=0;st.stops++};
  const finish=()=>{E2.run=null;if(ZB101.ric===-1)ZB101.ric=0;Z101.budget=99;Z101.iter=0;Z100.force=true;try{draw()}finally{Z100.force=false}};
  const slice=()=>{
    const R=E2.run;if(!R)return;
    if(!S||S!==R.S||CUR_MODAL||document.hidden||zoom444Active()||!CAM.z||TW!==R.G.TW||OX!==R.G.OX||OY!==R.G.OY){stop();if(S&&!zoom444Active())z100Settle();return}
    const t=performance.now();ZB101.G=R.G;ZB101.K=R.J.K;ZB101.ric=-1;ZB101.job=R.J;
    zb101Work(R.J,t,E2.budget);ZB101.ric=-1;const ms=performance.now()-t;st.slices++;st.maxSlice=Math.max(st.maxSlice,ms);
    if(R.J.P.length)R.raf=requestAnimationFrame(slice);else finish();
  };
  const begin=()=>{
    const G=zb101Target();if(!G||!G.zoomed||!CAM.z)return false;
    const K=zb101Keys(G),J={sig:'free',G,K,P:zb101Plan(G,K),at:performance.now()};
    /* the button's 1.4x set is no use in a free zoom: its canvases go before the new ones come */
    for(const n of NAMES){const A=ZB101.alt[n];if(A&&A!==AR91.L[n]&&A.key!==K[n]){if(home(A)){free(E2.home[n]);E2.home[n]=A}else free(A);delete ZB101.alt[n]}}
    st.bakes++;E2.run={S,G,J,raf:0};E2.run.raf=requestAnimationFrame(slice);return true;
  };
  /* the timer of 294/321, with the baker behind it */
  {const base=z100Settle;let timer=0;z100Settle=function(){
    if(!E2.on||!CAM.z||!plain())return base.apply(this,arguments);
    if(E2.run&&!zoom444Active())return;
    if(Z100.st&&zoom444Active())return;
    stop();if(Z100.st)clearTimeout(Z100.st);
    Z100.st=setTimeout(()=>{Z100.st=0;let ok=false;try{ok=begin()}catch(e){console.error(e);stop()}if(!ok)base()},Z100.hold)}}
  {const base=Zoom444.manual;Zoom444.manual=function(){stop();return base.apply(this,arguments)}}
  BUS.on('event.start',()=>{stop();for(const n in E2.home){free(E2.home[n]);delete E2.home[n]}E2.wear=null;E2.shadows?.clear()});
}}
