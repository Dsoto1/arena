/* Where a painted board's time goes on a phone view (390 x 844 at 3), by Auto quality step: the whole board, then the same without the plate,
   the fans or the raised rails, with plain smoothing, and with the kept copy (471 ground). Painting included (a one-pixel read waits for it),
   and frames a second while every frame is painted. Report only. */
const path=require('path'),R=path.resolve(__dirname,'../..');const {chromium,engine}=require(R+'/tools/tests/_browser'),T=require(R+'/tools/tests/_wait'),serve=require(R+'/tools/perf95/serve');
(async()=>{const url=await serve(R+'/flavius-arena.html'),b=await chromium.launch();const errs=[];console.log('REPORT parts of a painted board on a phone view, '+engine+': median ms (frames a second)');
const open=async ls=>{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(90000);
 await T.boot(p,{seed:5,ls:{flavius_v110autorun:'0',...ls}});await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
 await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
  startEvent({ev:'democritus',loc:6,seed:777,opts:{spect:32,mods:false},seats:['soldier','hero','royalty','venatore'].map(cls=>({cls,cpu:false}))})});
 await T.until(p,'turn',()=>{document.getElementById('evIntro')?.click();return __W.isTurnReady(true)},null,60000);await p.waitForTimeout(1200);
 await p.evaluate(()=>{const real=ctx.drawImage.bind(ctx);window.__skip='';ctx.drawImage=(im,...a)=>{const s=__skip;if(s&&im){if(s==='plate'&&im.width===1511)return;if(s==='fans'&&im.width===1920)return;
    if(s==='rails'&&im.width<700&&im.tagName==='CANVAS'&&a.length===2&&ROMA471.active()&&im.height<400&&im.width>60&&im.width!==cv.width)return}return real(im,...a)};
  const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'imageSmoothingQuality');window.__plain=false;
  Object.defineProperty(ctx,'imageSmoothingQuality',{configurable:true,get(){return d.get.call(ctx)},set(v){if(!__plain)d.set.call(ctx,v)}});
  window.__rate=async(skip,plain)=>{__skip=skip;__plain=plain;for(let i=0;i<6;i++){draw();await new Promise(requestAnimationFrame)}const t=[];
   for(let i=0;i<14;i++){const a=performance.now();draw();ctx.getImageData(0,0,1,1);t.push(performance.now()-a);if(i%5===4)await new Promise(requestAnimationFrame)}t.sort((x,y)=>x-y);
   let n=0;const t0=performance.now();while(performance.now()-t0<1100){draw();await new Promise(requestAnimationFrame);n++}__skip='';__plain=false;return [+t[7].toFixed(1),Math.round(n/((performance.now()-t0)/1000))]}});return p};
const on=await open({}),off=await open({flavius_roma471copyoff:'1'}),std=await open({flavius_roma471off:'1'});
const step=(p,g,z)=>p.evaluate(async([g,z])=>{Zoom444.manual(z,true);Q110.rung=g;Q110.refresh();await __W.frames(4);return cv.width+'x'+cv.height},[g,z]);
const rate=async(p,s='',l=false)=>{await p.bringToFront();const r=await p.evaluate(([s,l])=>__rate(s,l),[s,l]);return r[0]+' ('+r[1]+')'};
for(let round=1;round<=2;round++)for(const g of [1,2,3]){for(const p of [on,off,std])await step(p,g,1);
  const o={};o.standard=await rate(std);o.before=await rate(off);o.copy=await rate(on);o.noPlate=await rate(off,'plate');o.noFans=await rate(off,'fans');o.noRails=await rate(off,'rails');o.plainSmooth=await rate(off,'',true);
  console.log('round '+round+' step '+g+' '+await on.evaluate(()=>cv.width)+' px: '+Object.entries(o).map(([k,v])=>k+' '+v).join(' · '))}
console.log('ERRS '+JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
