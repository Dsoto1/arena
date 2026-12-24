// How much canvas work does one board draw really submit? An engine-independent count, not a timing:
// the owner's own Safari recordings (420-v111safari header) show 3-15 ms of JS but 40-150 ms in Safari's GPU process per
// draw, so pixels blitted, blend modes and calls per draw are the numbers that travel to a Mac or an iPhone.
//   node work.cjs <page> [screens] [out.json]     CROWD=8 → eight fighters + eleven NPCs     SAFARI=0 → Chromium's own path
const L=require('./_lib.cjs');
const {path,fs,engine,SCREENS}=L;
const page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'retina').split(',').map(k=>SCREENS[k]),out=process.argv[4];

// Installed before the game script: 420's recorder wraps these, so a recorded (not executed) call is not counted.
const COUNT=()=>{
  const W=window.__WK={on:null,all:[]};
  const zero=()=>({board:{img:0,px:0,big:0,blend:0,blendPx:0,path:0,rect:0,text:0},side:{img:0,px:0,calls:0},ms:0});
  W.begin=()=>{W.on=zero()};
  // for DETAIL: the zoom, which reuse path served the draw, and the layers that took over 3 ms
  W.end=ms=>{const r=W.on;W.on=null;if(!r)return;r.ms=ms;
    try{const s=[WK445.stats.blits,Wide447.stats.blits,Wide447.stats.made,Cover448.stats.painted,Z99.stats.builds,TILES96.builds,WEAR91.bakes,L106.st.builds];
      const o=W.prev||s,n=['445 blit','447 blit','447 home draw','448 paint','tiles zoomed','tiles flat','wear','shadow layer'];r.why=n.filter((_,i)=>s[i]>o[i]);W.prev=s;
      r.z=+(AR91.z||1).toFixed(2);r.top=Object.entries(LAYERS93.stats).map(([k,v])=>[k,+v.last.toFixed(0)]).filter(x=>x[1]>3).sort((a,b)=>b[1]-a[1]).slice(0,5);
      const m=LAYERS93.cache;r.miss=Object.keys(m).filter(k=>m[k].misses>((W.pm||{})[k]||0));W.pm=Object.fromEntries(Object.keys(m).map(k=>[k,m[k].misses]));}catch{}
    W.all.push(r)};
  const P=CanvasRenderingContext2D.prototype;
  const area=(g,x,y,w,h)=>{const m=g.getTransform(),c=g.canvas;const X=[x,x+w,x,x+w].map((a,i)=>m.a*a+m.c*(i<2?y:y+h)+m.e),Y=[x,x+w,x,x+w].map((a,i)=>m.b*a+m.d*(i<2?y:y+h)+m.f);
    const l=Math.max(0,Math.min(...X)),r=Math.min(c.width,Math.max(...X)),t=Math.max(0,Math.min(...Y)),b=Math.min(c.height,Math.max(...Y));return r>l&&b>t?(r-l)*(b-t):0};
  const isBoard=g=>g.canvas.id==='cv';
  const di=P.drawImage;P.drawImage=function(im,...a){const w=W.on;if(w){try{
      let x,y,ww,h;if(a.length<=2){[x,y]=a;ww=im.width;h=im.height}else if(a.length===4)[x,y,ww,h]=a;else [,,,,x,y,ww,h]=a;
      const px=area(this,x,y,ww,h);if(isBoard(this)){w.board.img++;w.board.px+=px;const c=this.canvas.width*this.canvas.height;if(px>c*.5)w.board.big++;
        if(this.globalCompositeOperation!=='source-over'){w.board.blend++;w.board.blendPx+=px}}else{w.side.img++;w.side.px+=px;w.side.calls++}}catch{}}return di.call(this,im,...a)};
  for(const k of ['fill','stroke'])  {const f=P[k];P[k]=function(){const w=W.on;if(w){if(isBoard(this))w.board.path++;else w.side.calls++}return f.apply(this,arguments)}}
  for(const k of ['fillRect','clearRect','strokeRect']){const f=P[k];P[k]=function(x,y,ww,h){const w=W.on;if(w){if(isBoard(this)){w.board.rect++;try{const px=area(this,x,y,ww,h);w.board.px+=px;if(px>this.canvas.width*this.canvas.height*.5)w.board.big++}catch{}}else w.side.calls++}return f.apply(this,arguments)}}
  for(const k of ['fillText','strokeText']){const f=P[k];P[k]=function(){const w=W.on;if(w){if(isBoard(this))w.board.text++;else w.side.calls++}return f.apply(this,arguments)}}
};
// run in the page after the game is up: wrap the outermost draw()
const HOOK=()=>{const base=draw;let deep=0;draw=function(){if(deep||!__WK.rec)return base.apply(this,arguments);deep=1;__WK.begin();const t=performance.now();try{return base.apply(this,arguments)}finally{__WK.end(performance.now()-t);deep=0}}};

(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page),report=[];
  try{for(const sc of only){
    const {cx,p}=await L.open(browser,url,sc,{safari:process.env.SAFARI!=='0',init:[[COUNT],[L.GESTURES]]});
    await L.duel(p);
    if(process.env.CROWD)await L.crowd(p,+process.env.CROWD,true);
    await p.evaluate(HOOK);
    const res=await p.evaluate(async()=>{
      const G=__G,out={};const cpx=()=>cv.width*cv.height;
      const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0},mx=a=>a.length?Math.max(...a):0;
      const rec=async(name,fn)=>{__WK.all.length=0;__WK.rec=true;const t=performance.now();await fn();const secs=(performance.now()-t)/1000;__WK.rec=false;
        const A=__WK.all.slice(),c=cpx(),f=k=>A.map(k);
        out[name]={draws:A.length,perSec:+(A.length/secs).toFixed(1),
          screens:[+(med(f(r=>r.board.px))/c).toFixed(1),+(mx(f(r=>r.board.px))/c).toFixed(1)],
          sideScreens:[+(med(f(r=>r.side.px))/c).toFixed(1),+(mx(f(r=>r.side.px))/c).toFixed(1)],
          big:[med(f(r=>r.board.big)),mx(f(r=>r.board.big))],blend:[med(f(r=>r.board.blend)),+(med(f(r=>r.board.blendPx))/c).toFixed(1)],
          calls:[med(f(r=>r.board.img+r.board.path+r.board.rect+r.board.text)),mx(f(r=>r.board.img+r.board.path+r.board.rect+r.board.text))],
          jsMs:[+med(f(r=>r.ms)).toFixed(1),+mx(f(r=>r.ms)).toFixed(1)],
          rows:A.map(r=>({z:r.z,screens:+(r.board.px/c).toFixed(1),side:+(r.side.px/c).toFixed(1),big:r.board.big,calls:r.board.img+r.board.path+r.board.rect+r.board.text,sideCalls:r.side.calls,ms:+r.ms.toFixed(0),why:r.why,miss:r.miss,top:r.top}))}};
      await G.home();await G.idle(3000);
      await rec('rest at home, 4 s',()=>G.idle(4000));
      await rec('forced redraw at home ×10',async()=>{for(let i=0;i<10;i++){draw();await G.frame()}});
      await rec('wheel in ×10',async()=>{for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}});
      await rec('settle after zoom in',()=>G.quiet(3000));await G.idle(4000);
      await rec('rest at 2.4×, 4 s',()=>G.idle(4000));
      await rec('forced redraw at 2.4× ×10',async()=>{for(let i=0;i<10;i++){draw();await G.frame()}});
      await rec('wheel out ×10',async()=>{for(let i=0;i<10;i++){G.wheel(100);await G.frame()}});
      await rec('settle after zoom out',()=>G.quiet(3000));
      for(let i=0;i<6;i++){G.wheel(-100);await G.frame()}await G.quiet(4000);await G.idle(1500);
      await rec('12 reversals',async()=>{for(const d of [100,100,100,-100,-100,-100,100,100,100,-100,-100,-100]){G.wheel(d);await G.frame()}});
      await G.quiet(4000);
      const u=cur(),r0=u.r,c0=u.c;
      await rec('camera follows a step at 1.8×',async()=>{u.r=Math.min(12,u.r+1);for(let i=0;i<24;i++){draw();await G.frame()}u.r=r0;u.c=c0});
      await G.home();
      return {cv:[cv.width,cv.height],dpr:devicePixelRatio,webkit:P107S.webkit,night:typeof night91On==='function'&&night91On(),light:l106Mode(),players:S.players.length,npcs:S.npcs.filter(n=>n.alive).length,out};
    });
    report.push({engine,screen:sc.name,safari:process.env.SAFARI!=='0',...res,errors:p.errors});
    console.log(`\n== ${engine} · ${sc.name} · board ${res.cv.join('x')} · Safari path ${res.webkit} · light ${res.light} · ${res.players} fighters ${res.npcs} NPCs${p.errors.length?' · ERRORS '+JSON.stringify(p.errors):''}`);
    console.log('   screens = board areas painted per draw (median, max) · side = into other canvases · big = calls over half a board · blend = non source-over calls, areas');
    for(const [k,v] of Object.entries(res.out))console.log(`  ${k.padEnd(32)} ${String(v.draws).padStart(3)} draws ${String(v.perSec).padStart(5)}/s  screens ${v.screens.join('/').padEnd(10)} side ${v.sideScreens.join('/').padEnd(10)} big ${v.big.join('/').padEnd(6)} blend ${v.blend.join(', ').padEnd(8)} calls ${v.calls.join('/').padEnd(10)} js ${v.jsMs.join('/')} ms`);
    if(process.env.DETAIL)for(const [k,v] of Object.entries(res.out))if(new RegExp(process.env.DETAIL).test(k)){console.log('  -- '+k);
      for(const r of v.rows)console.log(`     z${r.z} ${String(r.ms).padStart(4)} ms  board ${String(r.screens).padStart(5)} side ${String(r.side).padStart(5)}  calls ${r.calls}+${r.sideCalls}  ${r.why?.join(', ')||''}${r.miss?.length?'  repainted: '+r.miss.join(' '):''}  ${JSON.stringify(r.top||[])}`)}
    await cx.close();
  }}finally{await browser.close()}
  if(out)fs.writeFileSync(out,JSON.stringify(report,null,1));
})().catch(e=>{console.error(e);process.exitCode=1});
