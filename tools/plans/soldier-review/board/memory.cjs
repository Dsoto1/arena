// What does the board keep in canvases and ImageBitmaps, who made it, and what does one gesture allocate?
//   node memory.cjs <page> [phone,ipad,retina,desktop,big] [out.json]     PW_BROWSER=webkit for WebKit · PATHX=own for Chromium's own path · EXP=… as in frames.js
// Use the READABLE page (sh build.sh --readable → flavius-arena.src.html) to name the owning module.
// Sizes are 4 × width × height of every canvas / ImageBitmap still referenced after a requested GC. They are the
// pixels the page asks for, not process or GPU memory: a browser may add a second (GPU) copy or padding.
const L=require('./_lib.cjs');
const {path,fs,engine,SCREENS}=L;
const page=path.resolve(process.argv[2]||'flavius-arena.html');
const only=(process.argv[3]||'phone,ipad,retina,desktop').split(',').map(k=>SCREENS[k]);
const out=process.argv[4];

const TRACK=()=>{
  const A=window.__A={refs:[],imgs:[],ev:null,readback:0};
  const at=()=>{const s=String(new Error().stack).split('\n').map(l=>/:(\d+):(\d+)\)?$/.exec(l.trim())).filter(Boolean).map(m=>[+m[1],+m[2]]);return s};
  const add=(o,kind)=>{A.refs.push({ref:new WeakRef(o),kind,at:at()});return o};
  const make=Document.prototype.createElement;
  Document.prototype.createElement=function(n){const el=make.apply(this,arguments);if(String(n).toLowerCase()==='canvas')add(el,'canvas');else if(String(n).toLowerCase()==='img')A.imgs.push(new WeakRef(el));return el};
  {const I=window.Image;window.Image=new Proxy(I,{construct(t,a){const o=new t(...a);A.imgs.push(new WeakRef(o));return o}})}
  if(window.OffscreenCanvas){const O=window.OffscreenCanvas;window.OffscreenCanvas=new Proxy(O,{construct(t,a){return add(new t(...a),'offscreen')}});
    const tr=O.prototype.transferToImageBitmap;O.prototype.transferToImageBitmap=function(){return add(tr.apply(this,arguments),'bitmap')}}
  const cib=window.createImageBitmap;if(cib)window.createImageBitmap=function(){const a=at();return cib.apply(this,arguments).then(b=>{A.refs.push({ref:new WeakRef(b),kind:'bitmap',at:a});if(A.ev)A.ev.bitmaps.push(b.width*b.height);return b})};
  // each time a canvas gets a new backing store of a real size
  for(const k of ['width','height']){const d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,k);
    Object.defineProperty(HTMLCanvasElement.prototype,k,{...d,set(v){const w=this.width,h=this.height;d.set.call(this,v);const a=this.width*this.height;
      if(A.ev&&a>4096&&(k==='height'||this.width!==w))A.ev.stores.push({px:a,board:this===window.cv||this.id==='cv',at:at()})}})}
  const g=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(x,y,w,h){A.readback++;if(A.ev)A.ev.reads.push(w*h);return g.apply(this,arguments)};
};
const SNAP=()=>{const rows=[];for(const e of __A.refs){const o=e.ref.deref();if(!o)continue;const px=o.width*o.height;if(px)rows.push({kind:e.kind,w:o.width,h:o.height,dom:!!o.isConnected,at:e.at})}return rows};
// picture files the page still holds: once decoded they are 4 bytes a pixel. A browser may drop and re-decode them, so this is the most they can take.
const FILES=()=>{const seen=new Map();for(const r of __A.imgs){const o=r.deref();if(o&&o.complete&&o.naturalWidth)seen.set(o.currentSrc||o.src,o.naturalWidth*o.naturalHeight)}
  const g={};for(const [u,px] of seen){const f=u.startsWith('data:')?'drawn as data':u.split('/').pop().split('?')[0],k=/^data/.test(f)||f==='drawn as data'?'made in the page (faces, icons)':/^anim100x2_/.test(f)?'Classic figure sheets 2x':/^anim100_/.test(f)?'Classic figure sheets 1x':/^anim106/.test(f)?'Classic figure shadows':f.replace(/\d+(?=\.)/,'');(g[k]||(g[k]={n:0,px:0}));g[k].n++;g[k].px+=px}return g};

(async()=>{
  const mods=(()=>{try{const m=JSON.parse(fs.readFileSync(path.join(path.dirname(page),'flavius-arena.mods.json'),'utf8'));
    const src=fs.readFileSync(page,'utf8'),start=src.indexOf('<script>\n',src.lastIndexOf('</style>'))+9;
    const lines=[0];for(let i=0;i<src.length;i++)if(src.charCodeAt(i)===10)lines.push(i+1);
    return {find([line,col]){const at=(lines[line-1]??-1)+col-1-start;const r=m.mods.find(x=>at>=x[1]&&at<x[2]);return r?r[0]:null}}}catch{return null}})();
  const owner=e=>{if(!mods)return '?';for(const f of e.at){const m=mods.find(f);if(m)return m.replace(/^src\//,'')}return 'other'};
  const group=rows=>{const g={};for(const r of rows){const k=owner(r);(g[k]||(g[k]={n:0,px:0}));g[k].n++;g[k].px+=r.w*r.h}
    return Object.fromEntries(Object.entries(g).sort((a,b)=>b[1].px-a[1].px).map(([k,v])=>[k,{n:v.n,MiB:+(v.px*4/1048576).toFixed(2)}]))};
  const total=rows=>+(rows.reduce((t,r)=>t+r.w*r.h,0)*4/1048576).toFixed(1);
  const browser=await L.chromium.launch(),url=await L.serve(page),report=[];
  try{for(const sc of only){
    const {cx,p}=await L.open(browser,url,sc,{safari:process.env.PATHX!=='own',init:[[TRACK],[L.GESTURES]]});
    await L.duel(p);
    const states={};
    const snap=async name=>{await p.requestGC();await p.waitForTimeout(150);await p.requestGC();const rows=await p.evaluate(SNAP);const files=await p.evaluate(FILES);
      states[name]={MiB:total(rows),n:rows.length,by:group(rows),files:Object.fromEntries(Object.entries(files).sort((a,b)=>b[1].px-a[1].px).map(([k,v])=>[k,{n:v.n,MiB:+(v.px*4/1048576).toFixed(2)}]))}};
    const gesture=async(name,fn)=>{await p.evaluate(()=>{__A.ev={stores:[],bitmaps:[],reads:[]}});await p.evaluate(fn);
      const ev=await p.evaluate(()=>{const e=__A.ev;__A.ev=null;return e});
      const by={};for(const s of ev.stores){const k=s.board?'board canvas':owner(s);(by[k]||(by[k]={n:0,px:0}));by[k].n++;by[k].px+=s.px}
      states[name]={newStores:ev.stores.length,newMiB:+(ev.stores.reduce((t,s)=>t+s.px,0)*4/1048576).toFixed(1),bitmaps:ev.bitmaps.length,bitmapMiB:+(ev.bitmaps.reduce((t,s)=>t+s,0)*4/1048576).toFixed(1),
        readbacks:ev.reads.length,readPx:ev.reads.reduce((t,s)=>t+s,0),by:Object.fromEntries(Object.entries(by).sort((a,b)=>b[1].px-a[1].px).map(([k,v])=>[k,{n:v.n,MiB:+(v.px*4/1048576).toFixed(2)}]))}};
    const info=await p.evaluate(async()=>{await __G.home();await __G.idle(4000);return {cv:[cv.width,cv.height],dpr:devicePixelRatio,webkit:P107S.webkit,fighters:Fitted437.stats().quality}});
    await snap('home, at rest');
    await gesture('gesture: wheel in ×10',async()=>{for(let i=0;i<10;i++){__G.wheel(-100);await __G.frame()}});
    await p.evaluate(async()=>{await __G.quiet(4000);await __G.idle(6000)});
    await snap('close-up 2.4×, at rest');
    await gesture('gesture: wheel out ×10',async()=>{for(let i=0;i<10;i++){__G.wheel(100);await __G.frame()}});
    await p.evaluate(async()=>{await __G.quiet(4000);for(let i=0;i<6;i++){__G.wheel(-100);await __G.frame()}await __G.quiet(4000);await __G.idle(3000)});
    await gesture('gesture: 12 reversals',async()=>{for(const d of [100,100,100,-100,-100,-100,100,100,100,-100,-100,-100]){__G.wheel(d);await __G.frame()}});
    await snap('right after reversals (gesture still warm)');
    await p.evaluate(async()=>{await __G.quiet(4000);await __G.home();await __G.idle(6000)});
    await snap('back home, at rest');
    await p.evaluate(async()=>{S.zoomIn=true;if(typeof duelUI==='function')duelUI();draw();await __G.quiet(4000);await __G.idle(8000)});
    await snap('button zoom 1.4×, at rest');
    await L.crowd(p,8,true);await p.evaluate(async()=>{await __G.home();await __G.idle(5000)});
    await snap('8 fighters + 11 NPCs, home, at rest');
    const fighters=await p.evaluate(()=>({human:Fitted437.stats(),wild:Wild438.stats(),cover:Cover448.stats,wide:Wide447.stats}));
    await L.leave(p,4000);
    await snap('menu after the match');
    report.push({engine,version:browser.version(),screen:sc.name,...info,mp:+(info.cv[0]*info.cv[1]/1e6).toFixed(2),states,fighters,errors:p.errors});
    const r=report.at(-1);
    console.log(`\n== ${engine} ${r.version} · ${r.screen} · board ${r.cv.join('x')} (${r.mp} MP)${r.errors.length?' · ERRORS '+JSON.stringify(r.errors):''}`);
    for(const [k,v] of Object.entries(states)){
      if(v.MiB!=null)console.log(`  ${k.padEnd(44)} ${String(v.MiB).padStart(6)} MiB in ${v.n}   `+Object.entries(v.by).slice(0,7).map(([m,x])=>`${m} ${x.MiB}`).join(' · '));
      if(v.files)console.log(`  ${''.padEnd(44)} picture files if all decoded ${Object.values(v.files).reduce((t,x)=>t+x.MiB,0).toFixed(1)} MiB: `+Object.entries(v.files).slice(0,8).map(([m,x])=>`${m} ${x.n}×/${x.MiB}`).join(' · '));
      if(v.MiB==null)console.log(`  ${k.padEnd(44)} ${v.newStores} new stores ${v.newMiB} MiB · ${v.bitmaps} bitmaps ${v.bitmapMiB} MiB · ${v.readbacks} readbacks   `+Object.entries(v.by).slice(0,6).map(([m,x])=>`${m} ${x.n}×/${x.MiB}`).join(' · '));
    }
    await cx.close();
  }}finally{await browser.close()}
  if(out)fs.writeFileSync(out,JSON.stringify(report,null,1));
})().catch(e=>{console.error(e);process.exitCode=1});
