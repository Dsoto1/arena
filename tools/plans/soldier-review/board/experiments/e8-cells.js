/* EXPERIMENT E8 · C3-perf · not part of the game (EXP=…,e8-cells.js).
   Classic beasts. 312 cuts a beast from its whole sheet for every new zoom size. On a Mac a sheet is 8 to 36 MiB unpacked. WebKit keeps at most 128 MB of
   unpacked pictures and may drop one that was not drawn for a second, so a zoom step unpacks the sheets again, all of them in one frame.
   Here a cell that was drawn once is kept at the sheet's own size (0.2 to 1 MiB each, 12 MiB in all, oldest out first), and every zoom size is cut from
   that copy. The copy starts on a multiple of 16 pixels of the sheet and has a margin: Chromium scales down in halving steps, and only then do the steps
   fall on the same pixels as with the whole sheet. Off: localStorage flavius_e8off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e8off')==='1'}catch{}
/* Safari's path only: in WebKit for Linux the pixels are the same. On Apple's build they are not where width and height shrink by exactly the same factor
   (about 3 zoom sizes in 100: it scales the whole sheet then); the module made from this, 451-cells on wip/claude-zoom18a, cuts those from the file at rest. Chromium scales a picture file and a canvas differently (up to 54 of 255 on the beasts' outlines). */
if(!off&&typeof bst100CellCanvas==='function'&&typeof P107S!=='undefined'&&P107S.webkit){const E8=window.E8={on:true,max:12*2**20,min:5e5 /* smaller sheets unpack in no time */,bytes:0,cells:new Map(),cut:0,hit:0,out:0};
  const size=c=>c.width*c.height*4,base=bst100CellCanvas;
  bst100CellCanvas=function(im,me,face,row,s){
    if(!E8.on||!im||typeof im.src!=='string'||!im.complete||!(im.naturalWidth*im.naturalHeight>E8.min))return base.apply(this,arguments);
    const key=im.src+'#'+face+','+row;let c=E8.cells.get(key);
    if(c){E8.cells.delete(key);E8.cells.set(key,c);E8.hit++}
    else{const x=face*me[0],y=row*me[1],lo=v=>Math.max(0,(Math.floor(v/16)-1)*16),hi=(v,m)=>Math.min(m,(Math.ceil(v/16)+1)*16),X=lo(x),Y=lo(y),w=hi(x+me[0],im.naturalWidth)-X,h=hi(y+me[1],im.naturalHeight)-Y;
      c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,X,Y,w,h,0,0,w,h);c.fx=(x-X)/me[0];c.ry=(y-Y)/me[1];
      c.src=key /* 312 names its own cache entries by the source */;E8.cells.set(key,c);E8.bytes+=size(c);E8.cut++;
      while(E8.bytes>E8.max&&E8.cells.size>1){const [k,o]=E8.cells.entries().next().value;E8.cells.delete(k);E8.bytes-=size(o);o.width=o.height=0;E8.out++}}
    return base.call(this,c,me,c.fx,c.ry,s)};
  E8.clear=()=>{for(const c of E8.cells.values())c.width=c.height=0;E8.cells.clear();E8.bytes=0};
}})(); /* a function scope: a helper declared in a bare block would replace a game function of the same name */
