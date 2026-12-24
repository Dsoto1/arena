/* EXPERIMENT E1 · C3-perf · not part of the game. Loaded after it by the bench (EXP=e1-amph.js).
   419 composes the amphitheatre at half size while a tile is under 80 device px and at full size above. A phone and an iPad cross that
   line on every zoom, and only one composite is kept: 14 full-frame blends on the way in and again on the way out.
   Here both sizes are kept once made, and the one the close-up needs is made ahead, one blend at a time, while the board is idle at home.
   Same pictures (the steps are 419's own, in its order).
   Memory: + the half-size composite (4.1 MiB) while zoomed, + the full one (16 MiB) while back home on a phone or iPad.
   Off: localStorage flavius_e1off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e1off')==='1'}catch{}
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
  /* ---- the close-up's composite, ahead of the first zoom ---- */
  const tiny=document.createElement('canvas');tiny.width=tiny.height=1;const tg=tiny.getContext('2d',{willReadFrequently:true});
  let can=true;const done=c=>{if(!can)return;try{tg.drawImage(c,0,0,1,1,0,0,1,1);tg.getImageData(0,0,1,1)}catch{can=false}}; /* a page opened from disk taints the canvas */
  function* make(k){
    const M=AMPH111.meta,t=amphTints(),I=AMPH111.img,W=Math.round(M.w*k),H=Math.round(M.h*k),mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return [c,c.getContext('2d')]};
    const [c,g]=mk(),[a,q]=mk();g.globalCompositeOperation='lighter';
    for(const n of ['stone','bench','cloth']){
      q.globalCompositeOperation='copy';q.drawImage(I[n],0,0,W,H);done(a);yield;q.globalCompositeOperation='multiply';q.fillStyle=t[n];q.fillRect(0,0,W,H);done(a);yield;
      q.globalCompositeOperation='destination-in';q.drawImage(I[n],0,0,W,H);done(a);yield;g.drawImage(a,0,0);done(c);yield}
    g.drawImage(I.fixed,0,0,W,H);done(c);yield;g.drawImage(I.fire,0,0,W,H);done(c);yield;
    const cx=M.xl*M.tw0*k,cy=(M.yt+3.25)*M.tw0*k,r0=9*M.tw0*k,r1=16*M.tw0*k;
    const grad=(v,rgb)=>{const gr=g.createRadialGradient(cx,cy,r0,cx,cy,r1);gr.addColorStop(0,`rgba(${rgb},0)`);gr.addColorStop(1,`rgba(${rgb},${v})`);return gr};
    for(const [op,rgb] of [['saturation','128,120,110'],['source-atop','22,14,8']]){g.save();g.translate(cx,cy);g.scale(1,.62);g.translate(-cx,-cy);g.globalCompositeOperation=op;g.fillStyle=grad(.3,rgb);g.fillRect(-W,-H,W*3,H*4);g.restore();done(c);yield}
    q.globalCompositeOperation='copy';q.drawImage(I.stone,0,0,W,H);q.globalCompositeOperation='source-over';for(const n of ['bench','cloth','fixed','fire']){q.drawImage(I[n],0,0,W,H);done(a);yield}
    g.globalCompositeOperation='destination-in';g.drawImage(a,0,0);done(c);a.width=a.height=0;
    const key=[t.stone,t.bench,t.cloth,k].join('|');if(E1.on&&!slot[k]&&AMPH111.key!==key&&AMPH111.key?.split('|').slice(0,-1).join('|')===key.split('|').slice(0,-1).join('|')){slot[k]={comp:c,key,ec:null,ek:'',fc:null,fk:''};E1.made=(E1.made||0)+1}
  }
  let job=null,timer=0;
  const other=()=>{const d=window.devicePixelRatio||1,h=Z100.u?.tw;return h&&h*d<80&&h*CAM_MAX*d>=80?1:0};
  const tick=()=>{timer=0;if(!E1.on||!S||S.over||HEADLESS)return;const k=other();
    if(!k||slot[k]||at()===k||!at()){job=null;return}
    if(!document.hidden&&!CUR_MODAL&&!S.busy&&!zoom444Active()&&!Z100.st&&!Z101.raf&&!window.E2?.run&&!CAM.raf&&!DUEL.raf&&performance.now()-(PERF92.lastInput||0)>400){if(!job)job=make(k);if(job.next().done)job=null}
    timer=setTimeout(tick,job?24:300)};
  {const base=draw;draw=function(){const r=base.apply(this,arguments);if(!timer&&other()&&!slot[1]&&at()&&at()!==1)timer=setTimeout(tick,300);return r}}
  BUS.on('event.start',()=>{for(const k in slot)delete slot[k];job=null});
}})(); /* a function scope: a helper declared in a bare block would replace a game function of the same name */
