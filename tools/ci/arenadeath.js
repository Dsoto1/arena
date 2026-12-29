// C13: does Safari's engine survive pictures handed to a worker? The pattern of 423 (sharpen) and 412 alone, on an empty page, without the game.
// Diagnostics only. [PW_BROWSER=webkit] [SECS=40] [CASES=handed,pixels,none] [ROUNDS=2] node tools/ci/arenadeath.js
//   handed  createImageBitmap(canvas) on the page, transferred to a worker, drawn there on an OffscreenCanvas, closed there (what the game does)
//   pixels  the same work, but the page sends the pixels and no picture changes threads
//   open    as handed, but the worker never closes the picture        back  the worker sends the picture back and the page closes it
//   copied  no transfer: the page posts a clone and closes its own
//   none    the page draws the same, no worker at all
'use strict';
const {chromium,engine}=require('../tests/_browser'),http=require('http'),os=require('os');
const SECS=+(process.env.SECS||40),ROUNDS=+(process.env.ROUNDS||2),CASES=(process.env.CASES||'handed,pixels,none').split(',');
(async()=>{const server=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end('<!doctype html><canvas id=c width=1440 height=900></canvas>')});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let first=true;for(let round=1;round<=ROUNDS;round++)for(const kind of round%2?CASES:[...CASES].reverse()){const b=await chromium.launch();if(first){console.log('REPORT arenadeath · '+engine+' '+b.version()+' · '+os.platform()+' '+os.release());first=false}
    const p=await (await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:+(process.env.DPR||2)})).newPage();let dead=0,done=0;const t0=Date.now();p.on('crash',()=>{dead=dead||Date.now()-t0});
    try{await p.goto('http://127.0.0.1:'+server.address().port+'/');
      await p.evaluate(kind=>{const src='self.onmessage=e=>{const q=e.data,oc=new OffscreenCanvas(q.W,q.H),g=oc.getContext("2d",{willReadFrequently:true});if(q.bm){g.drawImage(q.bm,0,0);if(q.kind==="handed"||q.kind==="copied")q.bm.close()}else g.putImageData(new ImageData(new Uint8ClampedArray(q.px),q.W,q.H),0,0);const d=g.getImageData(0,0,q.W,q.H);for(let i=0;i<d.data.length;i+=4)d.data[i]^=1;const L=[d.data.buffer],back=q.kind==="back"?q.bm:null;if(back)L.push(back);self.postMessage({id:q.id,buf:d.data.buffer,W:q.W,H:q.H,back},L)}';
        const g=document.getElementById('c').getContext('2d'),w=kind==='none'?null:new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));const jobs=new Map(),cells=[];let id=0;window.__n=0;
        const make=()=>{const c=document.createElement('canvas');c.width=120+Math.random()*200|0;c.height=160+Math.random()*240|0;const x=c.getContext('2d');x.fillStyle='hsl('+(Math.random()*360|0)+',60%,50%)';x.beginPath();x.arc(c.width/2,c.height/2,c.width/2.2,0,7);x.fill();return c};
        if(w)w.onmessage=e=>{const m=e.data;if(m.back)m.back.close();const c=jobs.get(m.id);jobs.delete(m.id);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.buf),m.W,m.H),0,0);window.__n++};
        const tick=()=>{g.clearRect(0,0,1440,900);while(cells.length<48)cells.push(make());cells.splice(0,4);
          for(const c of cells)g.drawImage(c,Math.random()*1200,Math.random()*600);
          for(const c of cells.slice(-4)){if(!w){window.__n++;continue}if(jobs.size>=24)break;const k=++id,W=c.width,H=c.height;jobs.set(k,c);if(kind!=='pixels')createImageBitmap(c,{premultiplyAlpha:'premultiply'}).then(bm=>{w.postMessage({id:k,bm,W,H,kind},kind==='copied'?[]:[bm]);if(kind==='copied')bm.close()});else{const px=c.getContext('2d').getImageData(0,0,W,H).data.buffer;w.postMessage({id:k,px,W,H},[px])}}
          requestAnimationFrame(tick)};tick()},kind);
      while(!dead&&Date.now()-t0<SECS*1000){await new Promise(r=>setTimeout(r,500));done=await p.evaluate(()=>window.__n)}}catch(e){if(!dead){dead=Date.now()-t0;console.log('  '+String(e.message).split('\n')[0])}}
    console.log(`${kind.padEnd(7)} round ${round}: ${dead?'PAGE DIED after '+(dead/1000).toFixed(1)+' s':'alive after '+SECS+' s'} · ${done} pictures`);await b.close().catch(()=>{})}
  console.log('ERRS []');server.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
