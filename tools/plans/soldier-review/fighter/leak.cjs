// Which way of decoding a sheet leaves memory behind? The same 12 sheets decoded over and over, one at a time, every result dropped at once.
//   PW_BROWSER=webkit WK_EXE=… node leak.cjs <study folder> [times=180]
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium',{[engine]:type}=require('playwright'),dir=path.resolve(process.argv[2]),times=+process.argv[3]||180,only=process.env.ONLY?new RegExp(process.env.ONLY):/./;
const pss=()=>{const kids=new Map();let r=0,o=0;for(const d of fs.readdirSync('/proc'))if(/^\d+$/.test(d))try{const st=fs.readFileSync(`/proc/${d}/stat`,'utf8'),pp=+st.slice(st.lastIndexOf(')')+2).split(' ')[1];(kids.get(pp)||kids.set(pp,[]).get(pp)).push(+d)}catch{}
  const walk=id=>{for(const k of kids.get(id)||[]){try{const m=/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${k}/smaps_rollup`,'utf8')),c=fs.readFileSync(`/proc/${k}/cmdline`,'utf8');if(m)/type=renderer|WebProcess/.test(c)?r+=m[1]/1024:o+=m[1]/1024}catch{}walk(k)}};walk(process.pid);return [r,o]};
const WAYS={
  '<img> src, decode(), dropped':'const i=new Image();i.src=u;await i.decode();i.removeAttribute("src")',
  '<img> decode() → CPU canvas, dropped (the study)':'const i=new Image();i.src=u;await i.decode();const c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext("2d",{willReadFrequently:true}).drawImage(i,0,0);T.drawImage(c,0,0,64,64,0,0,64,64);c.width=c.height=1;i.removeAttribute("src")',
  '<img> decode() → CPU canvas, raster finished before dropping':'const i=new Image();i.src=u;await i.decode();const c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0);g.getImageData(0,0,1,1);T.drawImage(c,0,0,64,64,0,0,64,64);T.getImageData(0,0,1,1);c.width=c.height=1;i.removeAttribute("src")',
  '<img> reused, one element per sheet':'const i=(P[u]||(P[u]=new Image()));if(!i.src)i.src=u;await i.decode();T.drawImage(i,0,0,64,64,0,0,64,64)',
  'fetch → blob → createImageBitmap, close()':'const b=await createImageBitmap(await(await fetch(u)).blob());T.drawImage(b,0,0,64,64,0,0,64,64);b.close()',
  'blob kept → createImageBitmap, close()':'const f=P[u]||(P[u]=await(await fetch(u)).blob());const b=await createImageBitmap(f);T.drawImage(b,0,0,64,64,0,0,64,64);b.close()',
  'blob kept → <img> object URL, decode() → CPU canvas':'const f=P[u]||(P[u]=URL.createObjectURL(await(await fetch(u)).blob()));const i=new Image();i.src=f;await i.decode();const c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(i,0,0);g.getImageData(0,0,1,1);c.width=c.height=1;i.removeAttribute("src")',
};
(async()=>{
  const s=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url));if(q.url==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!doctype html><canvas id=v width=300 height=300></canvas>')}if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
    r.writeHead(200,{'content-type':f.endsWith('webp')?'image/webp':'application/json','cache-control':'max-age=3600'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));console.log(`== ${engine} · ${times} decodes of 12 sheets each way · MiB of the page's process / of all others, change since the page opened`);
  for(const [name,code] of Object.entries(WAYS).filter(([n])=>only.test(n))){
    const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});
    try{const cx=await b.newContext(),p=await cx.newPage();await p.goto('http://127.0.0.1:'+s.address().port+'/');await p.waitForTimeout(500);const a=pss(),row=[];
      const run=n=>p.evaluate(async([code,n])=>{window.P=window.P||{};window.T=window.T||document.getElementById('v').getContext('2d');if(!window.U){const ix=await(await fetch('/art/index.json')).json();window.U=Object.values(ix.pages).filter(p=>p.w*p.h>3.4e5).slice(0,12).map(p=>'/art/'+p.file);window.MP=Object.values(ix.pages).filter(p=>p.w*p.h>3.4e5).slice(0,12).reduce((s,p)=>s+p.w*p.h*4,0)/2**20/12}
        const f=new (async()=>{}).constructor('u','P','T',code);const t=performance.now();for(let i=0;i<n;i++){await f(U[i%12],P,T);if(i%4===3)await new Promise(requestAnimationFrame)}return [MP,(performance.now()-t)/n]},[code,n]);
      let avg,ms;for(let k=0;k<3;k++){[avg,ms]=await run(times/3);const m=pss();row.push(`${Math.round(m[0]-a[0])}/${Math.round(m[1]-a[1])}`)}
      await p.waitForTimeout(5000);let m=pss();row.push(`at rest ${Math.round(m[0]-a[0])}/${Math.round(m[1]-a[1])}`);
      if(engine==='chromium'){const c=await cx.newCDPSession(p);await c.send('HeapProfiler.collectGarbage');await p.waitForTimeout(1200);m=pss();row.push(`forced GC ${Math.round(m[0]-a[0])}/${Math.round(m[1]-a[1])}`)}
      console.log(name.padEnd(64),row.join(' · '),`(${ms.toFixed(1)} ms each, sheet ${avg.toFixed(2)} MiB)`)}finally{await b.close()}}
  s.close();
})().catch(e=>{console.error(e);process.exit(1)});
