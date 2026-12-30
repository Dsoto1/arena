#!/usr/bin/env node
// node check-zoom-pinch.cjs [webkit|chromium|both] [http://127.0.0.1:3000/roma-motion/]
// Browser touchscreen taps bracket the exceptional pointer sequences on both
// engines. Chromium also exercises a two-finger pinch through its touch driver.
'use strict';
const assert=require('node:assert/strict'),pw=require('playwright');
const [engine='both',root='http://127.0.0.1:3000/roma-motion/']=process.argv.slice(2);
assert(['webkit','chromium','both'].includes(engine),'Specify webkit, chromium or both');

async function seatTap(page,near){
  const t=await page.evaluate(near=>{
    const f=house.people.find(f=>!f.gone&&f!==chosen&&(near?f.tier===1:f.tier===-1));
    if(!f||cam.z!==1)throw Error('No seat at fit');
    const b=view.getBoundingClientRect();
    return {x:b.left+f.x*b.width/WIDTH,y:b.top+(f.y-.215*f.h)*b.height/HEIGHT,id:f.k};
  },near);
  await page.touchscreen.tap(t.x,t.y);
  await page.waitForFunction(k=>chosen.k===k&&$('patron').textContent===chosen.name,t.id,{timeout:3000});
  return t.id;
}

function interruptions(){
  // An untrusted PointerEvent has no browser capture ID. Model only capture
  // bookkeeping while dispatching the real listener path on the canvas.
  const seen=new Set(),before=new Map();
  const methods={
    setPointerCapture:id=>seen.add(id),hasPointerCapture:id=>seen.has(id),
    releasePointerCapture:id=>seen.delete(id)
  };
  const initial=chosen,rect=view.getBoundingClientRect();
  const target=house.people.find(f=>!f.gone&&f!==initial&&f.tier===1&&f.x<WIDTH*.37&&f.x>WIDTH*.12);
  if(!target)throw Error('Missing near-tier anchor');
  const x=Math.round(rect.left+target.x*rect.width/WIDTH);
  const y=Math.round(rect.top+(target.y-.215*target.h)*rect.height/HEIGHT);
  const report=[];
  let label;
  const check=(ok,msg)=>{if(!ok)throw Error(label+' · '+msg+' '+JSON.stringify(cam))};
  const fit=()=>{$('fitview').click();check(cam.z===1&&!cam.follow,'fit')};
  const onSeat=(dx=0)=>house.pick(
    cam.x+((x+dx-rect.left)/rect.width-.5)*WIDTH/cam.z,
    cam.y+((y-rect.top)/rect.height-.5)*HEIGHT/cam.z
  )===target;
  function send(type,id,dx=0,dy=0){
    if(type==='lostpointercapture')seen.delete(id);
    const down=type==='pointerdown'||type==='pointermove';
    view.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',isPrimary:id===101,
      bubbles:true,cancelable:true,clientX:x+dx,clientY:y+dy,buttons:down?1:0,
      button:type==='pointermove'?-1:0}));
    check(chosen===initial&&!cam.follow,'spurious seat or fighter selection on '+type);
  }
  function end(type,id,dx,dy=0){
    send(type,id,dx,dy);
    if(type!=='lostpointercapture')send('lostpointercapture',id,dx,dy);
  }
  function pinch(){
    fit();check(onSeat(),'start point');
    send('pointerdown',101);send('pointerdown',102,60);
    send('pointermove',102,96);send('pointermove',102,144);
    check(Math.abs(cam.z-2.4)<.025&&onSeat(),'anchored pinch');
  }
  function pan(){
    const {x:x0,y:y0,z}=cam;
    send('pointermove',101,18);
    const expected=x0-18*WIDTH/(rect.width*z);
    check(Math.abs(cam.x-expected)<2&&Math.abs(cam.y-y0)<2&&Math.abs(cam.z-z)<.001,'remaining finger pan');
    check(onSeat(18),'finger detached from seat');
    end('pointerup',101,18);
    report.push({test:label,zoom:+z.toFixed(3),pan:+(x0-cam.x).toFixed(2)});
  }
  try{
    for(const [key,fn] of Object.entries(methods)){
      before.set(key,Object.getOwnPropertyDescriptor(view,key));
      Object.defineProperty(view,key,{configurable:true,value:fn});
    }
    for(const reason of ['pointerup','pointercancel','lostpointercapture']){
      label=reason;pinch();end(reason,102,144);pan();
      if(reason==='lostpointercapture')send('pointerup',102,144);
    }
    // If a third finger is ignored or parked, the original pair must
    // continue smoothly when it leaves. A stale pinch origin causes jumps.
    for(const reason of ['pointerup','pointercancel','lostpointercapture']){
      label='third finger '+reason;pinch();
      send('pointerdown',103,47,-53);send('pointermove',103,95,-39);
      end(reason,103,95,-39);
      check(Math.abs(cam.z-2.4)<.025&&onSeat(),'third finger moved the arena');
      send('pointermove',102,162);
      check(Math.abs(cam.z-2.7)<.025&&onSeat(),'pair did not resume');
      end('pointerup',102,162);pan();
      if(reason==='lostpointercapture')send('pointerup',103,95,-39);
    }
    // Original pair interrupted in the opposite order, then one contact
    // remains. Check that the survivor still owns its pan.
    label='second lost before third';pinch();
    send('pointerdown',103,47,-53);end('pointercancel',102,144);
    end('pointerup',103,47,-53);pan();
    for(const reason of ['pointercancel','lostpointercapture']){
      label='single '+reason;fit();
      send('pointerdown',101);end(reason,101,0);send('pointerup',101);
      check(onSeat()&&cam.z===1,'cancelled tap affected the board');
      report.push({test:label});
    }
    fit();
    return report;
  }finally{
    for(const [key,d] of before)if(d)Object.defineProperty(view,key,d);else delete view[key];
  }
}

async function nativePinch(page){
  const c=await page.context().newCDPSession(page);
  const r=await page.locator('#view').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.54;
  const send=(type,...points)=>c.send('Input.dispatchTouchEvent',{type,
    touchPoints:points.map(([dx,id])=>({x:x+dx,y,id}))});
  const sample=()=>page.evaluate(()=>({z:cam.z,x:cam.x,seat:chosen.k,time:show.now}));
  try{
    await page.evaluate(()=>pause(false));
    const start=await sample();
    await send('touchStart',[-33,0],[33,1]);
    for(let d=43;d<=93;d+=10)await send('touchMove',[-d,0],[d,1]);
    await page.waitForFunction(()=>cam.z>2.6,null,{timeout:4000});
    const pinched=await sample();
    await send('touchEnd',[93,1]);
    await send('touchMove',[-70,0]);await send('touchMove',[-60,0]);
    await page.waitForFunction(v=>cam.x<v.x-8&&show.now>v.time,pinched,{timeout:4000});
    await send('touchEnd');
    const panned=await sample();
    assert(pinched.z<3.1&&Math.abs(pinched.z-panned.z)<.01,'native pinch or release drift');
    assert.equal(panned.seat,start.seat,'native pinch selected a seat');
    await page.evaluate(()=>pause(true));
    await page.locator('#fitview').click();
    assert.equal((await sample()).z,1,'native Fit');
    return {zoom:pinched.z,pan:pinched.x-panned.x,advanced:panned.time-start.time};
  }finally{await c.detach()}
}

async function run(name){
  const options=name==='chromium'&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{};
  const browser=await pw[name].launch(options),errors=[];
  try{
    const url=new URL(root);
    url.searchParams.set('cast','4');
    if(name==='chromium'&&!url.searchParams.has('renderer'))url.searchParams.set('renderer','canvas');
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,
      hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded,null,{timeout:90000});
    await p.evaluate(()=>{pause(true);ringside(false);show.reset()});
    const before=await seatTap(p,false);
    const synthetic=await p.evaluate(interruptions);
    const after=await seatTap(p,true);
    assert.notEqual(before,after);
    const native=name==='chromium'?await nativePinch(p):undefined;
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine:name,version:browser.version(),touchscreenSeats:[before,after],
      synthetic,nativePinch:native,pass:true}));
  }finally{await browser.close()}
}
(async()=>{for(const name of engine==='both'?['webkit','chromium']:[engine])await run(name)})()
  .catch(e=>{console.error(e);process.exitCode=1});
