/* EXPERIMENT E1 · C3-perf · not part of the game. Loaded after it by the bench (EXP=e1-amph.js).
   419 composes the amphitheatre at half size while a tile is under 80 device px and at full size above. A phone and an iPad cross that
   line on every zoom, and only one composite is kept: 14 full-frame blends on the way in and again on the way out.
   Here both sizes are kept once made. Same pictures, same moment of use.
   Memory: + the half-size composite (4.1 MiB) while zoomed, + the full one (16 MiB) while back home on a phone or iPad.
   Off: localStorage flavius_e1off=1 */
{let off=false;try{off=localStorage.getItem('flavius_e1off')==='1'}catch{}
if(!off&&typeof AMPH111!=='undefined'&&AMPH111.on&&AMPH111.under){
  const F=['comp','key','ec','ek','fc','fk'],slot={},E1=window.E1={on:true,swaps:0,slot};
  const at=()=>AMPH111.key?+AMPH111.key.split('|').at(-1):0,want=()=>TW*(window.devicePixelRatio||1)<80?.5:1;
  const use=()=>{
    if(!E1.on)return;const a=at(),k=want();if(!a||a===k)return;
    slot[a]=Object.fromEntries(F.map(f=>[f,AMPH111[f]]));
    const s=slot[k];if(!s)return;                         /* never made: 419 makes it, the other stays in its slot */
    /* another arena's colours: let 419 make it again */
    if(s.key.split('|').slice(0,-1).join('|')!==AMPH111.key.split('|').slice(0,-1).join('|')){delete slot[k];return}
    for(const f of F)AMPH111[f]=s[f];E1.swaps++;
  };
  {const base=AMPH111.under;AMPH111.under=function(){use();return base.apply(this,arguments)}}
  {const base=ar91DecoPaint;ar91DecoPaint=function(){use();return base.apply(this,arguments)}}
  {const base=ar91Blit;ar91Blit=function(L){if((L===AR91.L.under||L===AR91.L.deco)&&!zoom444Active())use();return base.apply(this,arguments)}}
  BUS.on('event.start',()=>{for(const k in slot)delete slot[k]});
}}
