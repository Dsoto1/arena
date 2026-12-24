// Which step of preparing poses makes the browser miss frames? Each step alone, on the study's own sheets, with an empty page that only counts frames.
//   PW_BROWSER=webkit WK_EXE=… node hitch.cjs <study folder> [runs=5]
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium',{[engine]:type}=require('playwright'),dir=path.resolve(process.argv[2]),runs=+process.argv[3]||5;
(async()=>{
  const s=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url));if(q.url==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!doctype html><body style="margin:0"><canvas id=v width=780 height=1100 style="width:390px"></canvas>')}
    if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('webp')?'image/webp':'application/json'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+s.address().port+'/',out={};
  for(let i=0;i<runs;i++){const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});
    try{const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();await p.goto(url);
      const r=await p.evaluate(async()=>{
        const ix=await(await fetch('/art/index.json')).json(),ids=Object.keys(ix.pages).filter(k=>ix.pages[k].w*ix.pages[k].h>3e5).slice(0,30),v=document.getElementById('v').getContext('2d');
        const wait=ms=>new Promise(r=>setTimeout(r,ms)),file=k=>'/art/'+ix.pages[k].file;let k=0;const next=n=>ids.slice(k,k+=n);
        const blob=async a=>Promise.all(a.map(id=>fetch(file(id)).then(r=>r.blob()))),out={};
        const go=async(name,fn)=>{await wait(500);const g=[];let l=performance.now(),on=true;(function f(){requestAnimationFrame(()=>{const n=performance.now();g.push(n-l);l=n;v.fillRect(n%300,20,4,4);if(on)f()})})();
          await wait(250);g.length=0;const t=performance.now();await fn();const ms=performance.now()-t;await wait(250);on=false;out[name]={ms:Math.round(ms),longest:Math.round(Math.max(...g)),over34:g.filter(x=>x>34).length}};
        await go('nothing (control)',()=>wait(300));
        const B=await blob(next(4));await go('4 × <img>.decode()',async()=>{for(const b of B){const i=new Image();i.src=URL.createObjectURL(b);await i.decode()}});
        const B1=await blob(next(4)),I=[];for(const b of B1){const i=new Image();i.src=URL.createObjectURL(b);await i.decode();I.push(i)}
        const C=[];await go('4 decoded images → CPU canvas',async()=>{for(const i of I){const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d',{willReadFrequently:true}).drawImage(i,0,0);C.push(c);await new Promise(requestAnimationFrame)}});
        const pose=(src,rf)=>{const c=document.createElement('canvas');c.width=300;c.height=330;const g=c.getContext('2d',{willReadFrequently:rf});for(let j=0;j<12;j++)g.drawImage(src,j*20,0,160,160,j*10,j*12,160,160);return c};
        await go('25 poses from CPU canvases, no yield',async()=>{for(let i=0;i<25;i++)pose(C[i%4],true)});
        const P=[];for(let i=0;i<25;i++)P.push(pose(C[i%4],true));
        await go('25 finished CPU poses first drawn, 1 a frame',async()=>{for(const c of P){v.drawImage(c,100,300);await new Promise(requestAnimationFrame)}});
        const Q=[];for(let i=0;i<25;i++)Q.push(pose(C[i%4],false));
        await go('25 finished plain poses first drawn, 1 a frame',async()=>{for(const c of Q){v.drawImage(c,100,300);await new Promise(requestAnimationFrame)}});
        const B2=await blob(next(4));await go('4 × createImageBitmap, page',async()=>{for(const b of B2)await createImageBitmap(b)});
        const W=new Worker(URL.createObjectURL(new Blob([`let P=[];onmessage=async({data:m})=>{if(m.d){for(const b of m.d)P.push(await createImageBitmap(b))}else{for(let i=0;i<25;i++){const c=new OffscreenCanvas(300,330),g=c.getContext('2d',{willReadFrequently:true});for(let j=0;j<12;j++)g.drawImage(P[i%P.length],j*20,0,160,160,j*10,j*12,160,160);const b=c.transferToImageBitmap();postMessage({b},[b])}}postMessage({ok:1})}`]))),got=[];
        const ask=m=>new Promise(r=>{W.onmessage=({data})=>{if(data.b)got.push(data.b);else r()};W.postMessage(m)});await ask({d:[]});
        const B3=await blob(next(4));await go('4 × createImageBitmap, worker',()=>ask({d:B3}));
        await go('25 poses in the worker',()=>ask({}));
        await go('25 worker poses first drawn, 1 a frame',async()=>{for(const b of got){v.drawImage(b,100,300);await new Promise(requestAnimationFrame)}});
        return out});
      for(const k in r)(out[k]||(out[k]=[])).push(r[k])}finally{await b.close()}}
  const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];console.log(`== ${engine} · ${runs} fresh browsers`);
  for(const k in out)console.log(k.padEnd(48),`takes ${String(med(out[k].map(x=>x.ms))).padStart(4)} ms · longest frame med ${String(med(out[k].map(x=>x.longest))).padStart(3)} worst ${String(Math.max(...out[k].map(x=>x.longest))).padStart(3)} · frames over 34 ms: ${out[k].map(x=>x.over34).join(',')}`);
  s.close();
})().catch(e=>{console.error(e);process.exit(1)});
