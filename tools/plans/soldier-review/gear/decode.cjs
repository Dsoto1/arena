// How long the browser takes to decode the same sheet in different encodings (files written by parts.py), and whether it can at all.
//   PW_BROWSER=webkit WK_EXE=… node decode.cjs <dir with enc-*>
const fs=require('node:fs'),path=require('node:path'),engine=process.env.PW_BROWSER==='webkit'?'webkit':'chromium',{[engine]:type}=require('playwright'),dir=process.argv[2];
(async()=>{const s=require('node:http').createServer((q,r)=>{if(q.url==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!doctype html>')}const f=path.join(dir,decodeURIComponent(q.url));r.writeHead(200,{'content-type':f.endsWith('avif')?'image/avif':'image/webp'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await type.launch(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{});
  try{const p=await b.newPage();await p.goto('http://127.0.0.1:'+s.address().port+'/');const files=fs.readdirSync(dir).filter(f=>f.startsWith('enc-')).sort();
    const r=await p.evaluate(async files=>{const out=[],g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=g.canvas.height=64;
      for(const f of files){const u='/'+f,blob=await(await fetch(u)).blob(),t=[];let bad='';for(let i=0;i<9;i++){const a=performance.now();try{const m=await createImageBitmap(blob);g.drawImage(m,0,0,64,64,0,0,64,64);g.getImageData(0,0,1,1);t.push(performance.now()-a);m.close()}catch(e){bad=String(e);break}}
        t.sort((x,y)=>x-y);out.push([f,Math.round(blob.size/1000),bad||t[4].toFixed(1)+' ms median, '+t[8].toFixed(1)+' worst'])}return out},files);
    console.log(`== ${engine} ${b.version()}`);for(const [f,k,t] of r)console.log('  '+f.padEnd(28),String(k).padStart(4)+' kB',t)}finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exit(1)});
