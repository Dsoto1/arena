'use strict';
// node check-zoom-pair.cjs REFERENCE_URL CANDIDATE_URL
// WIDTH=1280 HEIGHT=800 DPR=1 CAST=3 selects the second layout in the notes.
// Alternate the order. No screenshots, GL queries or console I/O in the sweep.
const assert=require('node:assert/strict'),{webkit}=require('playwright');
const {zoom}=require('./check-cast-perf.cjs');
const [a='http://127.0.0.1:3000/roma-cast/',b='http://127.0.0.1:3000/roma-motion/']=process.argv.slice(2);
const width=+(process.env.WIDTH||390),height=+(process.env.HEIGHT||844),dpr=+(process.env.DPR||2);
const cast=+(process.env.CAST||4),round=n=>+n.toFixed(1);
function watch(){
  const gl=view.getContext('webgl');
  if(!gl||!ctx.gpu||gl.getError()||house.people.length!==32)throw Error('Expected a full GPU arena');
  const stats=window.traffic={writes:0,draws:0,bytes:0,frames:0,uploads:ctx.stats().uploads,rects:0};
  const write=gl.bufferSubData,draw=gl.drawArrays,paint=render,measure=view.getBoundingClientRect;
  gl.bufferSubData=function(target,offset,arr){
    stats.writes++;stats.bytes+=arr.byteLength;
    write.call(this,target,offset,arr);
  };
  gl.drawArrays=function(mode,start,size){stats.draws++;draw.call(this,mode,start,size)};
  view.getBoundingClientRect=function(){stats.rects++;return measure.call(this)};
  render=()=>{stats.frames++;paint()};
  return {canvas:[view.width,view.height],hash:show.record.hash};
}
function summarize(times,n){
  const t=times.slice().sort((a,b)=>a-b),ms=t.reduce((s,v)=>s+v,0);
  return {samples:t.length,redraws:n,redrawsPerSec:round(1000*n/ms),
    p50ms:round(t[Math.ceil(.5*t.length)-1]),p95ms:round(t[Math.ceil(.95*t.length)-1]),
    over50:t.filter(v=>v>50).length};
}
// Run AFTER zoom, on the paused board. Add the same synthetic request
// latency on top of localhost. This is a workload, not a deployment estimate.
async function swap(delay){
  pause(true);
  const request=window.fetch;
  let total=0,active=0,peak=0;
  window.fetch=async(...args)=>{
    total++;peak=Math.max(peak,++active);
    try{
      await new Promise(r=>setTimeout(r,delay));
      return await request(...args);
    }finally{active--}
  };
  try{
    const target=show.pair===0?4:0,start=performance.now();
    await show.choose(target);
    if(show.pair!==target)throw Error('Bout swap failed');
    render();
    return {target,delay,total,peak,ms:Math.round(performance.now()-start)};
  }finally{window.fetch=request}
}
async function run(browser,label){
  const url=new URL(label==='before'?a:b);
  url.searchParams.set('renderer','gpu');url.searchParams.set('cast',cast);
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,deviceScaleFactor:dpr});
  const errors=[];
  try{
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(90000);
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>loaded||$('loader').textContent.includes('Unable'));
    await page.evaluate(()=>{if(!loaded)throw Error('Load failed');pause(true);render()});
    const scene=await page.evaluate(watch);
    const sample=await page.evaluate(zoom);
    const io=await page.evaluate(()=>{
      if(lost||view.getContext('webgl').getError()||ctx.stats().uploads!==traffic.uploads)
        throw Error('Unexpected upload, reset or GL error');
      return traffic;
    });
    const change=await page.evaluate(swap,100);
    assert.deepEqual(errors,[]);
    assert.equal(sample.times.length,120);
    assert(sample.redraws>0&&sample.max>3&&sample.min<1.05&&sample.end<1.05);
    assert(io.frames>=sample.redraws&&io.draws>io.frames&&io.bytes>0);
    if(label==='after')assert(change.peak>1&&io.rects<sample.times.length,'Missing concurrent art or bounds reuse');
    return {label,scene,...summarize(sample.times,sample.redraws),
      writesPerFrame:round(io.writes/io.frames),drawsPerFrame:round(io.draws/io.frames),
      measuredRects:io.rects,change,times:sample.times};
  }finally{await page.close()}
}
(async()=>{
  const browser=await webkit.launch(),rows=[];
  try{
    for(const label of ['before','after','after','before']){
      const row=await run(browser,label);
      if(rows.length)assert.deepEqual(row.scene,rows[0].scene);
      rows.push(row);
      const {times,...report}=row;
      console.error(JSON.stringify(report));
    }
    const pooled=label=>{
      const r=rows.filter(v=>v.label===label);
      return summarize(r.flatMap(v=>v.times),r.reduce((s,v)=>s+v.redraws,0));
    };
    console.log(JSON.stringify({engine:'webkit',version:browser.version(),viewport:[width,height,dpr],
      cast,rows,before:pooled('before'),after:pooled('after')}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
