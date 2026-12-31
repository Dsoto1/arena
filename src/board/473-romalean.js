/* 473 • Roma keeps only what it shows (C15, the performance pass on Astra's 471).
   A previous Standard match can leave behind baked layers and full-size night lighting sheets.
   Drop them once when Roma draws. The regular renderer recreates them if needed.
   localStorage flavius_roma473off=1 before load keeps them (for comparing). */
const ROMA473=(()=>{
  const st={on:true,times:0,freedMiB:0};
  try{if(localStorage.getItem('flavius_roma473off')==='1')st.on=false}catch{}
  let armed=false;
  function release(){
    let px=0;
    const drop=c=>{if(c&&c.width){px+=c.width*c.height;c.width=c.height=0}};
    for(const k in AR91.L){const L=AR91.L[k];try{z99Drop(L)}catch(e){}drop(L.cv);L.key=''}
    /* 330's second copies (a pre-bake that slipped in before the paintings arrived) */
    try{px+=zb101Px();ZB101.drop()}catch(e){}
    /* 448's home copies, and the list it warms from (filled again by the next ordinary frame) */
    try{for(const n in Cover448.home){drop(Cover448.home[n].cv);delete Cover448.home[n]}Cover448.want={}}catch(e){}
    if(AMPH111.comp){drop(AMPH111.comp);AMPH111.comp=null;AMPH111.key=''}
    drop(AMPH111.gc?.c);AMPH111.gc=null;AMPH111.gk='';
    drop(NIGHT91.cache?.gc);drop(NIGHT91.cache?.sc);
    NIGHT91.cache=null;NIGHT91.key='';NIGHT91.torches=[];
    drop(V108.ng?.c);V108.ng=null;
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
