#!/usr/bin/env node
// node check-zoom-picture.cjs REFERENCE_URL CANDIDATE_URL
// Use identical viewports and a paused timeline. No readbacks in the timed test.
// WIDTH=1280 HEIGHT=800 DPR=1 selects desktop. Default is 390x844 at 2x.
// Exact by default. MAX_DELTA sets the maximum allowed absolute channel error.
'use strict';
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
const [base='http://127.0.0.1:3000/roma-cast/',trial='http://127.0.0.1:3000/roma-motion/']=process.argv.slice(2);
const width=Number(process.env.WIDTH||390),height=Number(process.env.HEIGHT||844);
const dpr=Number(process.env.DPR||2),limit=Number(process.env.MAX_DELTA||0);
assert(Number.isInteger(limit)&&limit>=0&&limit<=255);
const shots=[
  ['day',4],['night',4],['zoom-in',4,4],['near-stands',4,6],['zoom-out',4,-5],['fit',4,-5],
  ['old-band',4],['fresh-leg',4],['seated',4],['winning-salute',4],
  ['shield-contact',2],['shield-broken',2],['open-sling',3],['stone',3],['eagle',3],['spear',3],
  ['trident',1],['last-arm',0],['tracker',0]
];
function prepare(){
  if(!isCast||!ctx.gpu)throw Error('Requires the WebGL cast replay');
  // Keep normal-motion particles and camera shake, without using wall time.
  pause(true);ringside(false);focus(WIDTH/2,HEIGHT/2,1,true);
  show.reset();toggleNight(false);select(house.people[0]);render();
  const f=house.people.find(s=>s.tier===1&&s.x<WIDTH/2&&s!==chosen&&!s.gone);
  if(!f)throw Error('Missing near-tier spectator');
  const b=view.getBoundingClientRect();
  return {id:f.k,x:b.left+f.x*b.width/WIDTH,y:b.top+(f.y-15)*b.height/HEIGHT};
}
async function capture([[name,pair,notches],tap]){
  const check=(v,msg)=>{if(!v)throw Error(name+' · '+msg)};
  if(show.pair!==pair)await show.choose(pair);
  check(show.pair===pair&&settings.paused&&!lost,'unavailable or moving replay');
  const all=house.people;
  check(all.length===32&&all.every(f=>!f.gone&&house.pick(f.x,f.y-.215*f.h)===f),'spectator targets');
  if(name==='day')check(chosen.k===tap.id&&$('patron').textContent===chosen.name,'seat tap');
  if(name==='night')toggleNight(true);
  if(notches){
    // Apply every wheel tick and every pose change. Read back only the selected steps.
    const b=view.getBoundingClientRect();
    for(let i=0;i<Math.abs(notches);i++){
      view.dispatchEvent(new WheelEvent('wheel',{clientX:tap.x,clientY:tap.y,
        deltaY:-56*Math.sign(notches),bubbles:true,cancelable:true,deltaMode:0}));
      show.advance(32);camera(32);render();
      check(view.getBoundingClientRect().width===b.width,'layout changed while zooming');
    }
    if(name==='near-stands'){
      check(cam.z>3&&cam.z<3.6,'zoom range');
      const x=cam.x+(tap.x-b.left-b.width/2)*WIDTH/(b.width*cam.z);
      const y=cam.y+(tap.y-b.top-b.height/2)*HEIGHT/(b.height*cam.z);
      check(house.pick(x,y)===chosen,'spectator drift');
    }
    if(name==='fit')check(Math.abs(cam.z-1)<.001,'did not zoom back out');
  }else if(name!=='day'&&name!=='night'){
    toggleNight(pair===3);
    show.reset();ringside(true);
    const events=show.record.events;
    function seek(index){
      check(index>=0&&index<events.length,'missing event');
      while(show.index<index+1)show.advance(show.job.total-show.elapsed);
      check(show.job.event===events[index],'wrong event');
    }
    const first=test=>seek(events.findIndex(test));
    const last=test=>seek(events.findLastIndex(test));
    const injury=e=>e.after.players[0].fresh;
    if(pair===4&&name!=='winning-salute'){
      first(injury);
      show.advance(show.job.wind+({'old-band':-1,'fresh-leg':139,'seated':670})[name]);
      check(show.state.players[0].mask===(name==='old-band'?9:13),'wrong recruit injury');
      check(show.state.players[0].alive,'premature elimination');
    }else if(name==='winning-salute'||name==='tracker'){
      first(e=>e.type==='end');show.advance(735);
      check(show.figure(1-show.job.side).n===7,'missing final collapse pose');
    }else if(pair===2){
      last(e=>e.block);show.advance(show.job.wind+(name==='shield-contact'?38:250));
      check(!!show.figure(0).frame.shield===(name==='shield-contact'),'shield state');
    }else if(name==='open-sling'||name==='stone'){
      first(e=>e.weapon==='sling');
      show.advance(show.job.launch+(name==='stone'?201:2));
      check(show.figure(show.job.side).n>=6,'sling still closed');
    }else if(name==='eagle'){
      first(e=>e.kind==='zora');show.advance(show.job.wind-117);
    }else if(name==='last-arm'){
      first(injury);show.advance(show.job.wind+162);
      check(!show.state.players[0].alive,'last arm still intact');
    }else{
      first(e=>e.weapon===(pair===1?'trident':'hasta')&&!e.miss);
      show.advance(show.job.wind+21);
      check(show.figure(show.job.side).n===5,'wrong strike key');
    }
    show.center();
  }
  const gl=view.getContext('webgl');
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,data=new Uint8Array(w*h*4);
  check(w>0&&h>0,'empty buffer');
  render();
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
  check(gl.getError()===gl.NO_ERROR,'WebGL readback');
  let lo=255,hi=0;
  for(let k=0;k<data.length;k+=4*137){lo=Math.min(lo,data[k]);hi=Math.max(hi,data[k])}
  check(hi-lo>20,'flat frame');
  let rgba;
  if(data.toBase64)rgba=data.toBase64();
  else{
    const parts=[];
    for(let k=0;k<data.length;k+=8192)parts.push(String.fromCharCode(...data.subarray(k,k+8192)));
    rgba=btoa(parts.join(''));
  }
  return {name,w,h,hash:show.record.hash,event:show.index,now:show.now,night:settings.night,
    camera:[cam.x,cam.y,cam.z].map(n=>+n.toFixed(4)),spectator:chosen.k,rgba};
}
function compare(a,b){
  assert.equal(a.length,b.length);
  let changed=0,above2=0,peak=0,sum=0;
  for(let k=0;k<a.length;k+=4){
    let max=0;
    for(let i=k;i<k+4;i++){
      const d=Math.abs(a[i]-b[i]);
      if(d>max)max=d;
      sum+=d;
    }
    if(max>0)changed++;
    if(max>2)above2++;
    if(max>peak)peak=max;
  }
  return {pixels:a.length/4,changed,above2,peak,meanAbs:+(sum/a.length).toFixed(6)};
}
async function read(browser,root,visit){
  const site=new URL(root),errors=[];
  site.searchParams.set('renderer','gpu');site.searchParams.set('cast','4');
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:true,
    reducedMotion:'no-preference'});
  page.setDefaultTimeout(90000);
  try{
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    await page.goto(site.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
    const tap=await page.evaluate(prepare);
    await page.touchscreen.tap(tap.x,tap.y);
    for(const shot of shots){
      const {rgba,...state}=await page.evaluate(capture,[shot,tap]);
      const bytes=Buffer.from(rgba,'base64');
      assert.equal(bytes.length,state.w*state.h*4);
      visit(state,bytes);
    }
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}
(async()=>{
  const browser=await webkit.launch(),frames=new Map(),rows=[];
  try{
    await read(browser,base,(state,bytes)=>frames.set(state.name,{state,bytes}));
    await read(browser,trial,(state,bytes)=>{
      const expected=frames.get(state.name);
      assert.deepEqual(state,expected.state,state.name+' · different camera, time or game state');
      rows.push({name:state.name,...compare(expected.bytes,bytes)});
      frames.delete(state.name);
    });
    assert.equal(frames.size,0);
    const pass=rows.every(s=>s.peak<=limit);
    console.log(JSON.stringify({engine:'webkit',version:browser.version(),viewport:[width,height,dpr],
      frames:rows.length,pixels:rows.reduce((a,s)=>a+s.pixels,0),maxDelta:limit,rows,pass}));
    assert(pass,'Pixel mismatch, see per-frame values above');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
