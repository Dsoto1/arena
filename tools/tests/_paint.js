/* _paint.js — "is there a face here?", whichever renderer is live. require('./_paint')(pageOrContext) before goto, then in the page
   await __faces(selector | elements) -> {n hosts, ok hosts with a good face, why[], px[] canvas widths}. Painter live (http,
   461-painted-game): exactly one <fr-paint461> in the host, no old svg / img under it, and its shadow canvas holds a picture (painting
   is lazy: the face is scrolled into view and waited for). Painter off (file://): the host's own vector face. */
module.exports=target=>target.addInitScript(()=>{
  const one=async(h,px)=>{
    if(!window.PAINT461)return h.querySelector('svg,img')?'':'no vector face';
    const f=h.querySelectorAll('fr-paint461');if(f.length!==1)return f.length+' painted faces';
    if(h.querySelector('svg,img'))return 'an old face under the painting';
    const el=f[0],t0=Date.now();el.scrollIntoView({block:'nearest',inline:'nearest'});
    let c;
    for(;;){c=el.shadowRoot&&el.shadowRoot.querySelector('canvas');if(c&&c.width)break; /* the canvas, not data-p461: an online redraw writes the template's 'pending' back over a painted face */
      if(!el.isConnected)return 'redrawn while waiting';if(el.dataset.p461==='error'||Date.now()-t0>20000)return 'never painted ('+el.dataset.p461+')';
      await new Promise(r=>setTimeout(r,50))}
    const box=el.getBoundingClientRect();if(!box.width||!box.height)return 'zero size';
    const s=document.createElement('canvas');s.width=s.height=32;const x=s.getContext('2d');x.drawImage(c,0,0,32,32);
    const d=x.getImageData(0,0,32,32).data,seen=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3]>200)seen.add((d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4);
    if(seen.size<20)return 'blank canvas ('+seen.size+' colours)';
    px.push(c.width);return ''};
  window.__faces=async hosts=>{
    if(typeof hosts==='string')hosts=[...document.querySelectorAll(hosts)];
    const out={n:hosts.length,ok:0,why:[],px:[]};
    for(const h of hosts){const w=h?await one(h,out.px):'no host';if(w)out.why.push(w);else out.ok++}
    return out};
});
