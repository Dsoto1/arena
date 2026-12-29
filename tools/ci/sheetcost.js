/* sheetcost.js — the owner's recording of 29 December (real Mac, Safari 26.6, 1545x992 board, zoom 1.4, Quality High): the script draws a board
   in 3 to 6 ms, the frame takes 45 to 300. Which picture source costs the browser that time? Same page, same still camera, one redraw a frame, in
   turn: as shipped, each prop cut once to its own canvas (same pixels at the same size),
   no props from the sheet, and no layer picture above 1.4 million pixels. Prints the time between frames. A report, never a pass or fail. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
(async()=>{console.log('REPORT sheetcost on '+engine);const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));const b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1920,height:990},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(60000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});await p.goto(url);await T.ready(p,60000);
  console.log('SCENE '+JSON.stringify(await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';applySettings(false);menuHide();
    startEvent({ev:'democritus',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0},seats:['hero','soldier','royalty','venatore'].map(cls=>({cls,cpu:true}))});
    for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&i>25)break}
    SPEED='pause';CAM.z=null;S.zoomIn=true;for(let i=0;i<20;i++){draw();await new Promise(r=>setTimeout(r,100))}
    const P=CanvasRenderingContext2D.prototype,o=P.drawImage,X=window.__X={mode:'ship',n:0,img:0,cv:0,whole:null,cells:new Map()};
    P.drawImage=function(im,...a){if(this===ctx&&im instanceof HTMLImageElement&&/arena463/.test(im.src)){X.n++;
        if(X.mode==='copy'){if(!X.whole){X.whole=document.createElement('canvas');X.whole.width=im.naturalWidth;X.whole.height=im.naturalHeight;o.call(X.whole.getContext('2d'),im,0,0)}return o.call(this,X.whole,...a)}
        if(X.mode==='cells'){const [sx,sy,w,h]=a,k=[sx,sy,w,h].join();let q=X.cells.get(k);if(!q){q=document.createElement('canvas');q.width=w;q.height=h;o.call(q.getContext('2d'),im,sx,sy,w,h,0,0,w,h);X.cells.set(k,q)}return o.call(this,q,0,0,w,h,...a.slice(4))}
        if(X.mode==='none')return}
      if(X.mode==='nobig'&&this===ctx&&im instanceof HTMLCanvasElement&&im.width*im.height>1.4e6){X.big=(X.big||0)+1;return}
      return o.call(this,im,...a)};
    return {tw:TW,cv:cv.width+'x'+cv.height,tier:typeof Q110!=='undefined'?Q110.rung:null}}))); 
  const run=m=>p.evaluate(async m=>{const X=__X;X.mode=m;X.n=0;const raf=()=>new Promise(r=>requestAnimationFrame(r)),F=[],D=[];for(let i=0;i<6;i++){draw();await raf()}X.n=0;let last=await raf();
    for(let i=0;i<60;i++){const t=performance.now();draw();D.push(performance.now()-t);const n=await raf();F.push(n-last);last=n}
    /* and with the pixels read back: work the browser puts off is counted */
    const R=[];for(let i=0;i<25;i++){const t=performance.now();draw();ctx.getImageData(0,0,1,1);R.push(performance.now()-t);await raf()}
    const q=(a,k)=>+a.slice().sort((x,y)=>x-y)[Math.floor(k*(a.length-1))].toFixed(1);return {frame50:q(F,.5),frame95:q(F,.95),js50:q(D,.5),read50:q(R,.5),read95:q(R,.95),sheet:+(X.n/85).toFixed(1)}},m);
  const M=['ship','cells','none','nobig'];for(let k=0;k<3;k++)for(let i=0;i<4;i++){const m=M[(i+k)%4];console.log('READY '+m.padEnd(5)+' '+JSON.stringify(await run(m)))}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
