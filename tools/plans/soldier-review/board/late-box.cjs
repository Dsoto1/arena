// E3: a home picture taken before the border was there loses Flavius's box as soon as the border is ready.
const L=require('./_lib.cjs');const {SCREENS,engine}=L;
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(L.path.resolve(process.argv[2]||'flavius-arena.html'));
  try{for(const k of (process.argv[3]||'phone,ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[k],{safari:true,init:[[L.GESTURES]]});await L.duel(p);
    const r=await p.evaluate(async()=>{const G=__G,o={};await G.home();await G.idle(1500);
      const see=()=>{const P=E3.pictures();return {home:!!P.home,box:!!P.home?.box,border:!!P.border,state:E3.state(),z:+(CAM.z||1).toFixed(2)}};
      E3.clear();await G.frame();draw(); /* no border, no pictures: as right after the scenery changed */
      for(let i=0;i<8;i++){G.wheel(-100);await G.frame()}o.zoomedInEarly=see();
      await G.idle(4000);o.atRest=see();
      const n0=E3.stats.steps,l0=E3.stats.live;G.wheel(100);await G.frame();o.firstStepOut=see();
      const pic=()=>ctx.getImageData(0,0,cv.width,cv.height).data;
      for(let i=0;i<12&&TW/Z100.u.tw>1.15;i++){G.wheel(100);await G.frame()}o.steps=E3.stats.steps-n0;o.live=E3.stats.live-l0;
      /* Flavius's spot just before 1.05x, where it is in view: the step against a live painting of the same view */
      const a=pic(),z=TW/Z100.u.tw;E3.hold(()=>{Z100.force=true;Z101.budget=99;draw()});Z100.force=false;const F=ar91Anchor(),d=devicePixelRatio;o.z=+z.toFixed(2);
      const b=pic(),x0=Math.max(0,Math.floor((F.cx-F.w*.6)*d)),x1=Math.min(cv.width,Math.ceil((F.cx+F.w*.6)*d)),y0=Math.max(0,Math.floor((F.cy-F.h*.5)*d)),y1=Math.min(cv.height,Math.ceil((F.cy+F.h*1.4)*d));let big=0,n=0;
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*cv.width+x)*4;n++;if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>120)big++}o.spot={px:n,differClearly:big,box:[x0,y0,x1,y1]};return o});
    console.log(engine,k,JSON.stringify(r),r.spot.px>0&&r.spot.differClearly<r.spot.px*.02&&r.firstStepOut.box?'OK':'LOOK');await cx.close()}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
