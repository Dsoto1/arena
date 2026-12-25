/* 451 · Classic: a beast is cut out of its picture file once (2026-12-25, owner: "Build the three fixes"; measured as
   experiment E8, docs/audits/claude/perf-c3/REPORT.md 4.7 and 6.2 on wip/opus-fighter-perf).
   CAUSE: 312 scales a beast from its whole sheet for every size that is new, and a zoom is a row of new sizes. On a
   Retina screen a sheet unpacks to 8 to 36 MiB, the one with the fallen beasts to as much as 80. WebKit keeps at most
   128 MB of unpacked pictures and drops one that was not drawn for a second, so a zoom step unpacked the sheets again,
   those of all beasts in the same frame.
   FIX: the first cut keeps the beast's cell at the sheet's own size, and every later size is scaled from that copy.
   312 asks for a cut (bst100Cut) only when it has no scaled copy, so a drawing that has one costs nothing more.
   THE SAME PICTURE AT REST:
     · Skia (WebKit for Linux) scales down in halving steps. The copy starts on a multiple of 16 sheet pixels and has a
       margin, so the steps fall on the same pixels as with the whole sheet.
     · Apple's build cuts the cell out first and scales it alone, except when width and height shrink by exactly the same
       factor (about 3 zoom sizes in 100): then it scales the whole sheet and shows the cell's part of it (WebKit,
       GraphicsContextCG::drawNativeImage, shouldUseSubimage). No copy repeats that pixel grid: a third of the beast's
       pixels come out a little different (found by the lead, Mac run 51801523143). So at rest such a size is cut from the
       file, as before. While the view moves the copy serves, and what it made is thrown away when the view rests (loose).
   Safari's path only (406: Safari on a Mac, an iPhone or an iPad). Chromium scales a picture file and a canvas differently
   (one pixel in 500 of a beast by more than 24 of 255), and it keeps the original cut.
   Memory: 12 MiB at most (0.1 to 0.9 a cell). The beast that was not drawn for the longest time goes first. 312's own
   list of scaled copies is kept in that order, so a fighting lion cannot push out the beasts that stand or lie around it.
   Kill switch: localStorage flavius_cells451off=1 (before load). Stats Cells451.stats. Test tcells451. */
var Cells451=(()=>{
  let on=true;
  try{on=localStorage.getItem('flavius_cells451off')!=='1'}catch{}
  return {on,max:12*2**20,min:5e5 /* smaller sheets unpack in no time */,bytes:0,cells:new Map(),loose:new Set(),stats:{cut:0,hit:0,out:0,file:0}};
})();
if(typeof bst100Cut==='function'&&P107S.webkit&&!P107S.off&&!HEADLESS){
  const C=Cells451,G=16,file=bst100Cut;
  const drop=id=>{const e=C.cells.get(id);C.cells.delete(id);C.bytes-=e.bytes;e.c.width=e.c.height=0;C.stats.out++};
  /* 312's key is sheet|facing|row|size: without the size it names the cell */
  const cell=key=>key.slice(0,key.lastIndexOf('|'));
  C.clear=()=>{for(const id of [...C.cells.keys()])drop(id)};   /* gives all the memory back; the next cut of a beast reads its file */
  const trim=keep=>{
    if(C.bytes<=C.max)return;
    const last=new Map();let n=0;
    for(const key of BST100.cc.keys())last.set(cell(key),++n);
    for(const id of [...C.cells.keys()].sort((a,b)=>(last.get(a)||0)-(last.get(b)||0))){
      if(C.bytes<=C.max)return;
      if(id!==keep)drop(id);
    }
  };
  const make=(id,im,x,y,w,h)=>{
    const lo=v=>Math.max(0,(Math.floor(v/G)-1)*G),hi=(v,max)=>Math.min(max,(Math.ceil(v/G)+1)*G);
    const l=lo(x),t=lo(y),c=document.createElement('canvas');
    c.width=hi(x+w,im.naturalWidth)-l;c.height=hi(y+h,im.naturalHeight)-t;
    c.getContext('2d').drawImage(im,l,t,c.width,c.height,0,0,c.width,c.height);
    const e={c,l,t,bytes:c.width*c.height*4};
    C.cells.set(id,e);C.bytes+=e.bytes;C.stats.cut++;trim(id);
    return e;
  };
  /* a zoom, a glide or the zoom button's flight. 444 ends every zoom with a resting frame, and a glide's last frame is one */
  const moves=()=>!Z100.force&&(zoom444Active()||!!(CAM.raf||DUEL.raf||Z101.raf||Z100.st));
  bst100Cut=(g,im,x,y,cw,ch,w,h,key)=>{
    if(!C.on||!key||!(im.naturalWidth*im.naturalHeight>C.min))return file(g,im,x,y,cw,ch,w,h,key);
    const id=cell(key);let e=C.cells.get(id);
    if(e)C.stats.hit++;else e=make(id,im,x,y,cw,ch);   /* for a size with equal factors too: the next step of a zoom needs it */
    if(w<cw&&w*ch===h*cw){
      if(!moves()){C.stats.file++;return file(g,im,x,y,cw,ch,w,h,key)}
      C.loose.add(key);
    }
    g.drawImage(e.c,x-e.l,y-e.t,cw,ch,0,0,w,h);
  };
  const scaled=bst100CellCanvas;
  bst100CellCanvas=function(){
    if(C.loose.size&&!moves()){for(const key of C.loose)BST100.cc.delete(key);C.loose.clear()}
    return scaled.apply(this,arguments);
  };
}
