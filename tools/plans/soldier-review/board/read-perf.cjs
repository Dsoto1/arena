// Reads the flavius-perf-*.json files the frame meter's recorder saves, on any device: one line a file, then what stood out.
//   node read-perf.cjs <file or folder> …
const fs=require('node:fs'),path=require('node:path');
const files=process.argv.slice(2).flatMap(f=>fs.statSync(f).isDirectory()?fs.readdirSync(f).filter(n=>n.endsWith('.json')).map(n=>path.join(f,n)):[f]);
const q=(a,p)=>a.length?Math.round(a[Math.min(a.length-1,Math.floor(a.length*p))]):0;
const who=u=>{const v=/Version\/([\d.]+)/.exec(u)?.[1]||/Chrome\/([\d]+)/.exec(u)?.[1]||'';const d=/iPad/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Macintosh/.test(u)?'Mac (or iPad)':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':'Linux';return `${d} ${/Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'?'} ${v}`};
console.log('| File | Device | Screen | Board | frames in 10 s | median / 95th / worst ms | over 33 ms | over 50 ms | figures |\n|---|---|---|---|---|---|---|---|---|');
const notes=[];
for(const f of files){let r;try{r=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log(`| ${path.basename(f)} | cannot be read: ${e.message} |`);continue}if(r.kind!=='flavius-perf')continue;
  const a=[...r.frames.intervals].sort((x,y)=>x-y),n=a.length,over=v=>a.filter(x=>x>v).length;
  console.log(`| ${path.basename(f)} | ${who(r.ua)}${r.gpu?.renderer?' · '+String(r.gpu.renderer).slice(0,40):''} | ${r.view.w}×${r.view.h} @${r.dpr} | ${r.canvas?.w}×${r.canvas?.h} | ${n} | ${q(a,.5)} / ${q(a,.95)} / ${q(a,1)} | ${over(33.4)} (${Math.round(100*over(33.4)/n)} %) | ${over(50)} (${Math.round(100*over(50)/n)} %) | ${r.event?.players??'?'} |`);
  // a slow frame whose script time is short was spent outside JavaScript: copying, rasterising, uploading
  const slow=r.slowFrames||[],js=s=>Math.max(0,...Object.values(s.areas||{})),out=slow.filter(s=>js(s)<s.ms/2);
  notes.push(`${path.basename(f)}: ${slow.length} frames over 50 ms${slow.length?`, ${out.length} of them mostly outside JavaScript (raster, upload, compositing)`:''}; most script time: ${Object.entries(r.areas||{}).sort((x,y)=>y[1].ms-x[1].ms).slice(0,3).map(([k,v])=>`${k} ${v.ms} ms in ${v.calls} calls, longest ${v.max}`).join(' · ')}; canvases made ${r.counts?.newCanvas?.n||0}, read back ${r.counts?.['readback?']?.n||0}, images decoded ${Object.entries(r.counts||{}).filter(([k])=>/^createImageBitmap/.test(k)).reduce((s,[,v])=>s+v.n,0)}; game ${r.game}, zoom at the end ${r.zoom}, lighting ${r.light}`)}
console.log('\n'+notes.map(n=>'- '+n).join('\n'));
