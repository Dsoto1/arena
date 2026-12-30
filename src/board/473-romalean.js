/* 473 • Roma keeps only what it shows (C15, the performance pass on Astra's 471).
   A Roma match opens on the ordinary arena while its paintings load, so the opening frames bake the ordinary
   arena's stone layers (192/208), the amphitheatre composite (419) and the floor cache (235). Once Roma is on
   screen 471 removes those layers from the frame, but the canvases stayed: at 1920 x 990 @2 about 89 MiB held
   and never drawn (measured, tools/ci/roma471.js). They are released ONCE each time Roma takes the board;
   their own code rebuilds them the first time the ordinary arena is drawn again. No drawn pixel changes.
   localStorage flavius_roma473off=1 before load keeps them (for comparing). */
const ROMA473=(()=>{
  const st={on:true,times:0,freedMiB:0};
  try{if(localStorage.getItem('flavius_roma473off')==='1')st.on=false}catch{}
  let armed=false;
  function release(){
    let px=0;
    const drop=c=>{if(c&&c.width){px+=c.width*c.height;c.width=c.height=0}};
    for(const k in AR91.L){const L=AR91.L[k];drop(L.cv);L.key=''}
    if(AMPH111.comp){drop(AMPH111.comp);AMPH111.comp=null;AMPH111.key=''}
    drop(TILES96.cv);drop(TILES96.tmp);TILES96.key=TILES96.last=null;
    st.times++;st.freedMiB=+(px*4/1048576).toFixed(1);
  }
  if(!HEADLESS&&typeof ROMA471!=='undefined'){
    const base=draw;
    draw=function(){
      const r=base.apply(this,arguments);
      try{
        if(st.on&&ROMA471.active()){if(!armed){armed=true;release()}}
        else armed=false;
      }catch(e){console.error(e)}
      return r;
    };
  }
  return st;
})();
