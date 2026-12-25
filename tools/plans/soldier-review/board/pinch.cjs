// A pinch with two real fingers (Chromium takes them through its own input, CDP): it begins with a pointerdown, and 445 and 447 throw their pictures away at every one
// (REPORT 4.2). Which steps are painted live (L) and which come from a stored picture (.)?   node pinch.cjs <page> [screens]   EXP=…
const L=require('./_lib.cjs'),{SCREENS}=L;
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(L.path.resolve(process.argv[2]||"flavius-arena.html"));
 try{for(const sk of (process.argv[3]||"phone,ipad").split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:true,init:[[L.GESTURES]]});
  await L.duel(p,{detail:'enhanced'});await L.crowd(p,2,true);const cdp=await cx.newCDPSession(p);
  const box=await p.evaluate(()=>{const r=cv.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,sy:scrollY}});
  await p.evaluate(()=>{window.__ev=[];for(const n of ['pointerdown','touchstart','pointercancel','touchcancel','pointerup','touchend'])addEventListener(n,()=>__ev.push(n),true);window.__live=0;window.__log=[];const rec=layers93Rec;layers93Rec=function(){__live=1;return rec.apply(this,arguments)};const d=draw;draw=function(){__live=0;const t=performance.now(),r=d.apply(this,arguments);__log.push((__live?'L':'.')+(CAM.z||1).toFixed(2));return r}});
  for(let k=0;k<3;k++){await p.evaluate(async()=>{await __G.home();await __G.idle(2000);__ev.length=0;__log.length=0});
    const at=d=>[{x:box.x-d/2,y:box.y,id:1},{x:box.x+d/2,y:box.y,id:2}];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(90)});
    for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(90*Math.pow(1.09,i))});await p.waitForTimeout(16)}
    await p.waitForTimeout(60);const r=await p.evaluate(()=>({ev:__ev.join(' '),log:__log.join(' '),z:CAM.z}));await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});console.log(SCREENS[sk].name,JSON.stringify(r));await p.evaluate(async()=>{await __G.quiet(5000)})}
  await cx.close()}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
