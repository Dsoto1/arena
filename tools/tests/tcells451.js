/* tcells451 — 451-cells: a Classic beast is cut out of its picture file once; every zoom size is scaled from that copy. Counted, never timed.
   A Mac screen at 2 (the double-size sheets), Safari's path, Classic, all eleven beasts and NPCs, a lion among them fallen.
   1 a zoom in, out and a pinch cut nothing from a file while the view moves; with the kill switch they do (proves that the count sees it).
     At rest only a size with the same factor in width and height is cut from its file: Apple's build scales the whole sheet there
   2 the scaled beasts are the same pictures, those sizes included: in WebKit pixel by pixel; in Chromium (Safari's code path, not the engine)
     within the known difference on outlines, at most a tenth of what a cell cut one pixel off shows
   3 such a size, needed while the view moves, comes from the copy, and at rest from the file
   4 the cap holds, and a walking lion does not push out those that stand or lie: the next zoom still cuts nothing from a file
   5 Chromium's own path keeps the original cut. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html'),WK=process.env.PW_BROWSER==='webkit';
const RUNS=[{name:'on',ls:{}},{name:'kill switch',ls:{flavius_cells451off:'1'},off:true}];
(async()=>{
 const browser=await chromium.launch();
 try{
  const url=await require('../perf95/serve')(page),errs=[];
  const open=async ls=>{
   const cx=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:2});const p=await cx.newPage();
   p.on('pageerror',e=>errs.push(e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
   return {cx,p};
  };
  for(const run of RUNS){
   const {cx,p}=await open({flavius_v107safariforce:'1',...run.ls});
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='classic';applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
   /* all eleven, the second lion fallen: its body is a cell of the sheet with the actions, the biggest file of all */
   await p.evaluate(()=>{
     SPEED='pause';
     const kinds=[['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus'],['snake','Glykon'],['snake','Arenosus'],['lion','Leo'],['lion','Leaena'],
       ['tholo','Tholo'],['commodus','Commodus'],['zora','Zora']];
     S.npcs=kinds.map(([t,n],i)=>mkNPC(t,n,[3,5,8][Math.floor(i/4)],3+i%4*2));
     S.npcs[7].alive=false;draw();
   });
   assert(await T.until(p,'sheets',()=>{draw();const a=Object.values(BST100.img);return a.length>11&&a.every(im=>im._ok||im._bad)&&CV107.stats.d3>0},null,60000));
   const r=await p.evaluate(async on=>{
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
     const quiet=async()=>{const t=time();do{await frame()}while(time()-t<8000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||time()-t<400))};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});
       Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
     const sig=()=>JSON.stringify([S.phase,S.turnNo,S.cur,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv]),S.npcs.map(n=>[n.r,n.c,n.hp,n.alive]),RNG?.s]);
     /* every picture taken from one of 312's sheets, whatever takes it; even = scaled down by the same factor in width and height */
     let files=0,even=0;const P=CanvasRenderingContext2D.prototype,di=P.drawImage;
     P.drawImage=function(im,x,y,cw,ch,l,t,w,h){
       if(im instanceof HTMLImageElement&&Object.values(BST100.img).includes(im)){if(w<cw&&w*ch===h*cw&&!zoom444Active())even++;else files++}
       return di.apply(this,arguments)};
     const zoom=async()=>{
       files=0;
       for(let i=0;i<7;i++){wheel(-100);await frame()}await quiet();
       for(let i=0;i<9;i++){wheel(100);await frame()}await quiet();
       for(let i=0;i<5;i++){wheel(-100);await frame()}await quiet();
       touch('touchstart',200);for(let i=0;i<8;i++){touch('touchmove',200-14*(i+1));await frame()}touch('touchend',0);await quiet();
       for(let i=0;i<9;i++){wheel(100);await frame()}await quiet();
       return files;
     };
     const C=Cells451,before=sig(),o={on:C.on,sheets:Object.values(BST100.img).filter(im=>im._ok).length,big:Math.max(...Object.values(BST100.img).map(im=>im.naturalWidth*im.naturalHeight*4/2**20))};
     await quiet();draw();
     even=0;const byFile=C.stats.file;
     o.zoom=await zoom();o.even=even;o.evenBy451=C.stats.file-byFile;o.cells=C.cells.size;o.mib=+(C.bytes/2**20).toFixed(1);o.first={...C.stats};
     if(on){
       /* 2: the same cell scaled from the file and from the copy, read before 346 sharpens either */
       const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,odd=0;
       const tally=()=>({max:0,diff:0,over:0,all:0}),same=tally(),off=tally();
       const add=(q,a,b)=>{if(a.length!==b.length){odd++;return}q.all+=a.length/4;
         for(let i=0;i<a.length;i+=4){const A=a[i+3],B=b[i+3];let d=Math.abs(A-B);
           for(let k=0;k<3;k++)d=Math.max(d,Math.abs(a[i+k]*A-b[i+k]*B)/255); /* as it is laid on the board: the colour of an almost clear pixel says nothing */
           if(d){q.diff++;if(d>q.max)q.max=d;if(d>24)q.over++}}};
       o.loose=[];const share=q=>({max:+q.max.toFixed(1),differ:+(q.diff/q.all).toFixed(5),over24:+(q.over/q.all).toFixed(5)}),file=bst100Cut;
       for(const k of Object.keys(BEAST100_META))for(const act of [0,1]){
         const im=BST100.img[k+(act?'_act':'')],M=BEAST100_META[k],me=act?M.aw:M.iw,rows=(act?M.ar:M.ir)?.length;
         if(!im?._ok||!(im.naturalWidth*im.naturalHeight>C.min))continue;
         /* 312 makes its copies at exp(q/33) of the cell: the largest such size below the cell's own that has equal factors, if there is one */
         const ds=ds103(),size=q=>me.slice(0,2).map(v=>Math.max(1,Math.round(v*Math.exp(q/33))));let q=-1;
         while(q>-50&&!(([w,h])=>w<me[0]&&w*me[1]===h*me[0])(size(q)))q--;
         const sizes=[1,1.37,2.1].map(z=>bst100Scale(M)*z);if(q>-50)sizes.push(Math.exp(q/33)/ds);
         for(const [face,row] of [[0,0],[3,rows-1],[7,4]])for(const s of sizes){
           const one=copy=>{C.on=copy;BST100.cc.clear();return px(bst100CellCanvas(im,me,face,row,s).c)},a=one(false);n++;add(same,a,one(true));
           if(s===sizes[3]&&!face){
             /* 3: a glide of the camera under way, then its end */
             C.on=true;BST100.cc.clear();const cut=()=>{const f=files+even,c=bst100CellCanvas(im,me,face,row,s).c;return {c,file:files+even-f,loose:C.loose.size}};
             CAM.raf=1;let go,rest,again;try{go=cut()}finally{CAM.raf=0}rest=cut();again=cut();
             o.loose.push(go.file===0&&go.loose===1&&rest.file===1&&!rest.loose&&rest.c!==go.c&&again.c===rest.c&&!again.file);
           }
           /* and what a cell cut one pixel off would show */
           if(s===sizes[0]){bst100Cut=(g,im,x,y,...r)=>file(g,im,x+1,y,...r);try{add(off,a,one(false))}finally{bst100Cut=file}}
         }
       }
       C.on=true;BST100.cc.clear();draw();await quiet();o.pixels={cells:n,odd,copy:share(same),oneOff:share(off)};
       /* 4: a lion walks in every direction between two zooms; the others are drawn all the time */
       const im=BST100.img.leo,M=BEAST100_META.leo;let top=0;const out=C.stats.out;
       for(let row=4;row<10;row++)for(let face=0;face<8;face++){bst100CellCanvas(im,M.iw,face,row,bst100Scale(M));top=Math.max(top,C.bytes);if(face%4===3)draw()}
       o.walk={out:C.stats.out-out,top:+(top/2**20).toFixed(2),cap:C.max/2**20,sum:[...C.cells.values()].reduce((t,e)=>t+e.c.width*e.c.height*4,0)===C.bytes};
       await quiet();o.after=await zoom();
       C.clear();o.cleared=!C.cells.size&&!C.bytes;draw();
     }
     P.drawImage=di;o.same=before===sig();o.errors=LAYERS93.orderErr;return o;
   },!run.off);
   console.log(run.name,JSON.stringify(r));
   assert(r.same,'the match state is untouched');assert(!r.errors);assert(r.sheets>=12&&r.big>30,'the double-size sheets are in use');
   if(run.off){assert(!r.on&&r.cells===0);assert(r.zoom>50,'without 451 the count sees the sheets cut again for every size: '+r.zoom)}
   else{
     assert.equal(r.zoom,0,'a zoom cuts nothing from a beast file');assert.equal(r.even,r.evenBy451,'but the sizes with equal factors, at rest');
     assert(r.loose.length>=5&&r.loose.every(Boolean),'such a size comes from the copy while the view moves, from the file at rest');
     assert(r.cells>=11&&r.mib<=12);
     assert(r.pixels.cells>90&&!r.pixels.odd);if(WK)assert.equal(r.pixels.copy.max,0,'WebKit: the same pixels');
     assert(r.pixels.copy.over24*10<r.pixels.oneOff.over24,'only the known difference on outlines, a tenth of a cut one pixel off at most');
     assert(r.walk.out>0&&r.walk.top<=r.walk.cap&&r.walk.sum,'the cap holds and the count of bytes is right');
     assert.equal(r.after,0,'the standing and the fallen kept their cells');assert(r.cleared,'clear() gives the memory back');
   }
   await cx.close();
  }
  if(!WK){
   const {cx,p}=await open({});
   const own=await p.evaluate(async()=>{const im=()=>bst100Img('leo',0);im();await __W.until(()=>im(),'leo',30000);const M=BEAST100_META.leo;return {drawn:!!bst100CellCanvas(im(),M.iw,0,0,.4)?.c.width,cells:Cells451.cells.size}});
   console.log('own path',JSON.stringify(own));assert(own.drawn&&own.cells===0,"Chromium's own path keeps the original cut");await cx.close();
  }
  assert.deepEqual(errs,[]);
  console.log('PASS Classic beasts are cut from their file once; the kill switch shows the old cuts');
  console.log('ERRS []');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
