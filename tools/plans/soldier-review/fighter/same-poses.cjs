// Are the poses made by experiments/ready.js the study's own poses, pixel for pixel? Every distinct frame × 8 facings × 3 kits.
//   READY=worker+copy node same-poses.cjs <study folder>        PW_BROWSER=webkit WK_EXE=…
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium',{[engine]:type}=require('playwright'),dir=path.resolve(process.argv[2]);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2'};
(async()=>{
  const s=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});
  try{const p=await b.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.goto('http://127.0.0.1:'+s.address().port+'/');await p.waitForFunction(()=>enabled&&visible.length===1);
    await p.evaluate(f=>{window.READY=f},process.env.READY||'worker');await p.addScriptTag({path:path.join(__dirname,'experiments/ready.js')});
    const r=await p.evaluate(async()=>{
      await ensureIndex(art);const worker=__READY.flags.includes('worker');
      const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=g.canvas.height=900;
      const px=o=>{g.clearRect(0,0,900,900);g.drawImage(o.c,0,0);return g.getImageData(0,0,o.c.width,o.c.height).data};
      const kits=[{who:0,gear:{weapon:'gladius',helmet:true,belt:true,wraps:true,tassets:true,greaves:false,shield:false}},{who:1,gear:{weapon:'pugio',helmet:false,belt:true,wraps:true,tassets:true,greaves:true,shield:true}},{who:2,gear:{weapon:'gladius',helmet:false,belt:false,wraps:false,tassets:false,greaves:false,shield:false}}];
      /* the study's own compose, from its own prepare: the reference (ready.js has replaced prepare only for its own flags) */
      let views=0,same=0,max=0,diff=0,geo=0;
      for(const a of ['walk','attack','block'])for(let dir=0;dir<8;dir++)for(const k of kits){
        const u={...k,dir,action:a},frames=[...new Set(art.clips[a])],seen=new Set(),A=[];
        poses.clear();if(!worker)pages.clear();await prepare(art,[u],sequence);for(const f of frames){const o=compose(art,u,f);A.push([f,px(o),o.x,o.y,o.c.width,o.c.height])}
        poses.clear();if(worker)await __READY.bake(art,u,frames);else{pages.clear();await prepare(art,[u],sequence);for(const f of frames)compose(art,u,f)}
        for(const [f,d,x,y,w,h] of A){const key=poseKey(art,u,f);if(seen.has(key))continue;seen.add(key);const o=poses.get(key);views++;if(!o){geo++;continue}
          if(o.x!==x||o.y!==y||o.c.width!==w||o.c.height!==h){geo++;continue}const e=px(o);let m=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]-e[i]);if(v){diff++;if(v>m)m=v}}if(!m)same++;max=Math.max(max,m)}
      }
      return {views,identical:same,'missing or other size':geo,'channels that differ':diff,max,errors:__READY.errors}});
    console.log(engine,b.version(),process.env.READY||'worker',JSON.stringify(r))}finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exit(1)});
