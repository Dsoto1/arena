// A13-perf: the combined build (Astra's cast, menus, Manager paintings and actions) against its baseline, the frozen beta's page, in one browser, page after page.
// A report with no assertion on time. Diagnostics only: nothing here is loaded by the game and nothing is changed.
//   [PW_BROWSER=webkit] PART=zoom|match|panels|load|memory|cast|work node tools/ci/a13perf.js [page]
//   PART    zoom    your own turn: wheel in, wheel out, two fingers. WHO=four (Soldier, Amazonia, Slave, Hero) | familia (eight in two teams)
//           match   eight or four computer players at normal speed: frames a second, then a zoom in while they act
//           panels  the match stopped at its first computer action: the same panel update again and again. Then the match goes on without any panel update: frames a second
//           load    requests, bytes and time to the menu, desktop and (Chromium) 390 px, Slow 4G, processor four times slower (the profile of tv116load)
//           memory  pictures, canvases and fighter pages after the start, a match with five Enhanced fighters, the menu, every Manager room, and a match again
//           cast    the page cache of the Enhanced fighters with two, three and five of them (also with a higher limit, for this measurement only)
//           work    what runs while the board zooms and while computer players act: style, layout, observers, timers, DOM changes (Chromium for the style figures)
//   DETAIL=classic,enhanced · SCREEN=retina|ipad|phone|desktop · ORDER=base,comb,comb,base (also ui452off = the combined page with flavius_ui452off=1) · ROUNDS · SECONDS=390
//   BASE_PAGE=file (otherwise read from the commit below, fetched when the clone is shallow). Both pages use the same assets folder: the integration only added files to it.
//   In Chromium the board runs on the Safari code path (flavius_v107safariforce): the path, NOT the engine. PATHX=own for Chromium's own.
const os=require('node:os'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),zlib=require('node:zlib'),crypto=require('node:crypto'),{execFileSync:sh}=require('node:child_process');
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait');
const BASE='44433f90',E=process.env,ROOT=path.resolve(__dirname,'../..'),comb=path.resolve(process.argv[2]||path.join(ROOT,'flavius-arena.html')),PART=E.PART||'zoom',WHO=E.WHO||'four',ROUNDS=+(E.ROUNDS||2),t00=Date.now(),left=()=>+(E.SECONDS||390)-(Date.now()-t00)/1000;
const SCREENS={ipad:['iPad 820x1180@2',820,1180,2,true],retina:['Mac 1440x900@2',1440,900,2],phone:['phone 390x844@3',390,844,3,true],desktop:['PC 1440x900@1',1440,900,1]},sc=SCREENS[E.SCREEN||'retina'],forced=engine!=='webkit'&&E.PATHX!=='own';
const git=(...a)=>sh('git',['-C',ROOT,...a],{maxBuffer:1<<28,stdio:['ignore','pipe','ignore']});
function baseline(){if(E.BASE_PAGE)return fs.readFileSync(E.BASE_PAGE);const show=()=>git('show',FULL+':flavius-arena.html');try{return show()}catch{git('fetch','--depth=1','origin',FULL);return show()}}
const FULL='44433f9056c4b44a86ef716e377745bdc69f011d';
const at=(a,f)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*f))]:NaN},r0=x=>Number.isFinite(x)?String(Math.round(x)):'-',mb=n=>(n/2**20).toFixed(1);
const PAGES={base:baseline(),comb:fs.readFileSync(comb)},gz={},sha=k=>crypto.createHash('sha256').update(PAGES[k]).digest('hex').slice(0,16);
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),k=u.slice(1,-5);
  if(PAGES[k]){r.writeHead(200,{'content-type':TYPES['.html'],'content-encoding':'gzip'});return r.end(gz[k]||(gz[k]=zlib.gzipSync(PAGES[k])))}
  const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','content-length':fs.statSync(f).size});fs.createReadStream(f).pipe(r)});

/* ---- in the page ---- */
const HELP=()=>{
  const time=()=>performance.now(),frame=()=>new Promise(requestAnimationFrame),idle=ms=>new Promise(r=>setTimeout(r,ms));
  const close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)},moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||(typeof zoom444Active==='function'&&zoom444Active()));
  const quiet=async(ms=6000)=>{const t=time();let calm=t;do{await frame();if(moving())calm=time()}while(time()-t<ms&&time()-calm<400)};
  const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
  const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
  const home=async()=>{CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await quiet()};
  const art=async()=>{for(let i=0;i<400;i++){const s=Fitted437.stats();if(!s.loading&&!s.pending)break;await idle(50)}draw()};
  const start=async({who,human,detail,five,pair})=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await frame()}
    SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail=detail;applySettings(false);menuHide();SPEED='normal';
    const cls=who==='familia'?['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio']:pair?['amazonia','slave']:five?['soldier','amazonia','slave','hero','royalty']:['soldier','amazonia','slave','hero'];
    startEvent({ev:who==='familia'?'familia':'democritus',loc:who==='familia'?5:6,seed:4242,order:cls.map((_,i)=>i),seats:cls.map((c,i)=>({cls:c,cpu:!(human&&!i),diff:'normal',...(who==='familia'?{team:i%2?'B':'A'}:{})})),opts:{spect:0}});
    for(let i=0;i<2400;i++){close();if(S&&S.players?.length===cls.length&&!S.over&&!CUR_MODAL&&['choice','action'].includes(S.phase)&&time()-CURTAIN.t0>CURTAIN.dur+200&&(!human||humanTurn()&&!S.busy))break;await idle(25)}
    if(!S||S.players?.length!==cls.length)throw Error('the match did not start');
    if(five){[[3,'axe','thracian'],[4,'gladius','achilles']].forEach(([i,r,l])=>{S.players[i].wR=mkW(r);S.players[i].wL=mkW(l)});SETTINGS.fighterDetail='classic';applySettings(false);SETTINGS.fighterDetail=detail;applySettings(false)}
    await art();return S.players.map(p=>p.name+'='+(Fitted437.sample(p)?.role||'classic')).join(', ')};
  /* one gesture with a step in every frame, then the frames until the board rests */
  const gesture=async steps=>{const f=[];let live=0,seen=0;const rec=layers93Rec;layers93Rec=function(n){if(n==='stands')seen=1;return rec.apply(this,arguments)};
    try{await frame();let t0=time();for(const s of steps){seen=0;s();await frame();const t=time();f.push(t-t0);t0=t;live+=seen}
      const e=time();let calm=e,tail=0;while(time()-e<6000&&time()-calm<300){await frame();const t=time();tail=Math.max(tail,t-t0);if(moving()||t-t0>50)calm=t;t0=t}return {f,live,tail}}finally{layers93Rec=rec}};
  const frames=async ms=>{const a=[];await frame();const t0=time();let t=t0;while(time()-t0<ms){await frame();const u=time();a.push(u-t);t=u}return a};
  window.__P={time,frame,idle,close,quiet,wheel,touch,home,art,start,gesture,frames,IN:Array(10).fill(()=>wheel(-100)),OUT:Array(10).fill(()=>wheel(100)),PINCH:Array.from({length:10},(_,i)=>()=>touch('touchmove',200-12*(i+1)))};
};
const ZOOM=async([who,detail,rounds])=>{const P=__P,roles=await P.start({who,human:1,detail}),out={},add=(k,r)=>(out[k]=out[k]||[]).push(r);
  if(S.phase==='choice')await takeChoice(cur(),'coin');for(let i=0;i<400&&(S.busy||CUR_MODAL||S.phase!=='action');i++){P.close();await P.frame()}SPEED='pause';S.mode='move';render();await P.idle(2500);await P.home();
  const q0=Fitted437.stats().requests||0;
  for(let k=0;k<rounds;k++){render();await P.idle(1200);add('wheel in',await P.gesture(P.IN));await P.idle(1200);add('wheel out',await P.gesture(P.OUT));await P.home();for(let i=0;i<8;i++){P.wheel(-100);await P.frame()}await P.quiet();await P.idle(1000);
    cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));P.touch('touchstart',200);add('two fingers out',await P.gesture(P.PINCH));P.touch('touchend',0);await P.quiet();await P.home()}
  return {roles,out,loaded:(Fitted437.stats().requests||0)-q0,errors:LAYERS93.orderErr||0}};
const MATCH=async([who,detail,secs,rounds])=>{const P=__P,roles=await P.start({who,detail}),plain=[],zoom=[];await P.idle(3000);
  for(let k=0;k<rounds&&!S.over;k++){plain.push(await P.frames(secs*1000));if(S.over)break;zoom.push(await P.gesture(P.IN));await P.home()}
  return {roles,plain,zoom,over:!!S.over,turn:S.turnNo}};
const PANELS=async([who,n,secs])=>{const P=__P,roles=await P.start({who,detail:'classic'});for(let i=0;i<800&&!(cur()?.cpu&&S.phase==='action');i++)await P.idle(10);SPEED='pause';let c=0;const d=draw;draw=function(){c++;return d.apply(this,arguments)};
  for(let i=0;i<30;i++){c=0;await P.idle(400);if(!c)break}draw=d;const a=0,b=1,A=S.players[a],C=S.players[2],hp=[A.hp,C.hp],mv=A.mv,o={rest:[],arena:[],small:[],turn:[],js:[]};S.cur=a;render();let k=0;
  const bump=h=>typeof h==='object'&&h?{...h,chest:Math.max(1,h.chest-(k&1))}:h-(k&1);
  const one=async kind=>{await P.idle(110);await P.frame();await P.frame();k++;const t=P.time();if(kind==='small'){A.hp=bump(hp[0]);C.hp=bump(hp[1]);A.mv=Math.max(0,mv-(k&1))}else if(kind==='turn')S.cur=S.cur===a?b:a;
    if(kind==='arena')draw();else if(kind!=='rest')render();const js=P.time()-t;for(let i=0;i<5;i++)await P.frame();if(kind==='small')o.js.push(js);o[kind].push(P.time()-t)};
  for(let i=0;i<2;i++){await one('small');await one('turn');await one('turn')}for(const q of ['small','turn','js'])o[q]=[];
  for(let i=0;i<n;i++)for(const q of ['rest','arena','small','turn','small','turn'])await one(q);
  A.hp=hp[0];C.hp=hp[1];A.mv=mv;S.cur=a;const real=render;render=function(){};SPEED='normal';await P.idle(600);o.still=[];for(let i=0;i<2;i++)o.still.push(await P.frames(secs*1000));o.over=!!S.over;render=real;return {roles,...o}};
/* installed before the game: what is alive and what runs */
const HOOKS=()=>{const W=window.__W13={mo:0,ro:0,io:0,interval:0,timeout:0,raf:0,dom:0,css:0,canv:[],bmp:[]};
  for(const [k,n] of [['MutationObserver','mo'],['ResizeObserver','ro'],['IntersectionObserver','io']]){const B=window[k];if(B)window[k]=class extends B{constructor(f){super(function(){W[n]++;return f.apply(this,arguments)})}}}
  for(const [k,n] of [['setInterval','interval'],['setTimeout','timeout'],['requestAnimationFrame','raf']]){const b=window[k];window[k]=function(f,...a){return b.call(window,typeof f==='function'?function(){W[n]++;return f.apply(this,arguments)}:f,...a)}}
  W.nativeMO=Object.getPrototypeOf(MutationObserver);
  const ce=Document.prototype.createElement;Document.prototype.createElement=function(n){const e=ce.apply(this,arguments);if(String(n).toLowerCase()==='canvas')W.canv.push(new WeakRef(e));return e};
  if(window.OffscreenCanvas){const O=OffscreenCanvas;window.OffscreenCanvas=class extends O{constructor(...a){super(...a);W.canv.push(new WeakRef(this))}}}
  const cb=window.createImageBitmap;if(cb)window.createImageBitmap=function(){return cb.apply(window,arguments).then(b=>{W.bmp.push(new WeakRef(b));return b})}};
/* cast: how often are fighter pages thrown out and loaded again, and how often is a pose not there when it is drawn */
const CAST=async([n,cap,secs])=>{const P=__P,make=FighterPages.cache;let seen=new Map(),again=0;if(cap)FighterPages.limits.enhanced=cap;
  FighterPages.cache=function(name,tier,decode){if(name!=='wild'){seen=new Map();again=0} /* a new cache starts empty: not an eviction */
    return make.call(this,name,tier,(info,abort)=>{const k=info.file;if(name!=='wild'){if(seen.has(k))again++;seen.set(k,4*info.w*info.h)}return decode(info,abort)})};
  const roles=await P.start({who:'four',five:n===5,detail:'enhanced',pair:n===2}),m0=Fitted437.stats().misses;const f=await P.frames(secs*1000),s=Fitted437.stats();
  return {roles:[...roles.matchAll(/=(\w+)/g)].map(x=>x[1]).filter(x=>x!=='classic').join(', '),again,files:seen.size,all:[...seen.values()].reduce((a,b)=>a+b,0),misses:s.misses-m0,draws:s.draws,ev:s.evictions,peak:s.peak,limit:s.limit,fps:1000*f.length/f.reduce((a,b)=>a+b,0),over:!!S.over}};
const HOLD=async()=>{const W=__W13,sum=a=>a.reduce((n,r)=>{const e=r.deref();return n+(e?4*e.width*e.height:0)},0),seen=new Set(performance.getEntriesByType('resource').map(r=>r.name).filter(u=>/\.(webp|png|jpe?g)(\?|$)/.test(u))),img=new Map();
  for(const i of document.images)if(i.complete&&i.naturalWidth)img.set(i.currentSrc||i.src,4*i.naturalWidth*i.naturalHeight);
  const f=Fitted437.stats();return {canvas:sum(W.canv),bitmaps:sum(W.bmp),inPage:[...img.values()].reduce((a,b)=>a+b,0),files:[...seen].map(u=>new URL(u).pathname),fighters:{bytes:f.bytes||0,peak:f.peak||0,limit:f.limit||0,requests:f.requests||0,pages:f.pages||0,misses:f.misses||0,draws:f.draws||0,evictions:f.evictions||0,errors:f.errors||0,failures:f.failures||0}}};

(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));server.unref();const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch(),errors=[];
  console.log(`REPORT a13perf · ${PART}${/zoom|match|panels|work/.test(PART)?' · '+(WHO==='familia'?'Familia, eight in two teams':'Soldier, Amazonia, Slave, Hero'):''} · ${engine} ${browser.version()}${engine==='webkit'?'':forced?', Safari path':', own path'} · ${PART==='load'?'':sc[0]+' · '}${os.platform()} ${os.release()} · ${os.cpus()[0].model} ×${os.cpus().length} · base ${BASE} ${sha('base')} · comb ${sha('comb')}`);
  const open=async(mode,{hooks,screen=sc,firstrun}={})=>{const cx=await browser.newContext({viewport:{width:screen[1],height:screen[2]},deviceScaleFactor:screen[3],hasTouch:!!screen[4],isMobile:!!screen[4]}),p=await cx.newPage();p.setDefaultTimeout(180000);
    p.on('pageerror',e=>errors.push(mode+': '+String(e.message).slice(0,160)));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},{...(forced&&PART!=='load'?{flavius_v107safariforce:'1'}:{}),...(mode==='ui452off'?{flavius_ui452off:'1'}:{}),...(firstrun?{flavius_firstrun:'shown'}:{})});
    if(hooks)await p.addInitScript(HOOKS);return {cx,p,url:origin+(mode==='base'?'/base.html':'/comb.html')}};
  const boot=async(mode,o)=>{const q=await open(mode,o);await T.boot(q.p,{seed:444});await q.p.goto(q.url,{timeout:180000});await T.ready(q.p,120000);await q.p.evaluate(HELP);return q};
  const all={},put=(mode,k,v)=>((all[k]=all[k]||{})[mode]=all[k][mode]||[]).push(v),order=(E.ORDER||(PART==='panels'?'base,comb,ui452off,ui452off,comb,base':PART==='memory'||PART==='work'?'base,comb':'base,comb,comb,base')).split(',');
  const each=async f=>{let took=0;for(const mode of order){if(left()<took*1.1+8){console.log(`\n${mode}: SKIPPED, no time left`);continue}const t=Date.now();console.log('\n== '+mode);await f(mode);took=(Date.now()-t)/1000}};
  const g=x=>`median ${r0(at(x.flatMap(q=>q.f),.5))} · 95th ${r0(at(x.flatMap(q=>q.f),.95))} · worst ${r0(at(x.flatMap(q=>q.f),1))} ms · over 50 ms ${x.flatMap(q=>q.f).filter(v=>v>50).length} of ${x.flatMap(q=>q.f).length} · live ${x.reduce((n,q)=>n+q.live,0)} · then worst ${r0(at(x.map(q=>q.tail),1))} ms`;
  const fps=a=>a.map(x=>(1000*x.length/x.reduce((p,q)=>p+q,0)));
  try{
    if(PART==='zoom')await each(async mode=>{for(const d of (E.DETAIL||'classic,enhanced').split(',')){const {cx,p}=await boot(mode),r=await p.evaluate(ZOOM,[WHO,d,ROUNDS]);console.log(`  ${d}: ${r.roles} · fighter pages loaded by the zooms ${r.loaded} · layer order ${r.errors}`);for(const [k,x] of Object.entries(r.out)){console.log(`    ${k.padEnd(16)} ${g(x)}`);for(const q of x)put(mode,d+' · '+k,q)}await cx.close()}});
    if(PART==='match')await each(async mode=>{for(const d of (E.DETAIL||'classic,enhanced').split(',')){const {cx,p}=await boot(mode),r=await p.evaluate(MATCH,[WHO,d,+(E.SECS||5),ROUNDS]);console.log(`  ${d}: ${r.roles} · turn ${r.turn}${r.over?' · match over':''}\n    frames a second  ${fps(r.plain).map(x=>x.toFixed(1)).join(', ')} · 95th ${r0(at(r.plain.flat(),.95))} · worst ${r0(at(r.plain.flat(),1))} ms\n    zoom in          ${g(r.zoom)}`);for(const x of fps(r.plain))put(mode,d+' · frames a second',x);for(const q of r.zoom)put(mode,d+' · zoom while they act',q);await cx.close()}});
    if(PART==='panels')await each(async mode=>{const {cx,p}=await boot(mode),r=await p.evaluate(PANELS,[WHO,+(E.N||5),+(E.SECS||4)]),rest=at(r.rest,.5);for(const k of ['arena','small','turn']){const v=r[k].map(x=>x-rest);for(const x of v)put(mode,'update · '+k,x);console.log(`  ${k.padEnd(6)} ${r0(at(v,.5))} ms (${r0(at(v,.1))} to ${r0(at(v,.9))}, worst ${r0(at(v,1))})${k==='small'?` · script ${at(r.js,.5).toFixed(1)}`:''}`)}
      for(const x of fps(r.still))put(mode,'frames a second, no update',x);console.log(`  no panel update at all: ${fps(r.still).map(x=>x.toFixed(1)).join(', ')} frames a second · five frames at rest ${r0(rest)} ms${r.over?' · match over':''}`);await cx.close()});
    if(PART==='load')for(const phone of engine==='chromium'?[false,true]:[false]){if(E.LOAD&&E.LOAD!==(phone?'phone':'desktop'))continue;await each(async mode=>{const {cx,p,url}=await open(mode,{screen:phone?SCREENS.phone.with(3,2):SCREENS.desktop,firstrun:true});
      await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});const Q=window.__L={};const t=setInterval(()=>{const n=performance.now();if(!Q.ready&&window.FLAVIUS_READY)Q.ready=n;if(!Q.menu){const e=document.querySelector('#mainMenu [data-mm="play"]');if(e&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]'))Q.menu=n}const c=document.getElementById('boot');if(!Q.open&&Q.menu&&(!c||c.classList.contains('out')||getComputedStyle(c).visibility==='hidden'))Q.open=n;if(Q.ready&&Q.menu&&Q.open)clearInterval(t)},25)});
      const got=[];p.on('response',r=>got.push(new URL(r.url()).pathname));let bytes=0;if(engine==='chromium'){const c=await cx.newCDPSession(p);await c.send('Network.enable');c.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength});if(phone){await c.send('Emulation.setCPUThrottlingRate',{rate:4});await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:2e5,uploadThroughput:93750})}}
      await p.goto(url,{waitUntil:'commit',timeout:180000});await p.waitForFunction(()=>window.__L&&__L.ready&&__L.menu&&__L.open,null,{timeout:180000});let n=-1;for(let i=0;i<40&&n!==got.length;i++){n=got.length;await p.waitForTimeout(phone?2500:1200)}
      const q=await p.evaluate(()=>__L),k=phone?'phone, Slow 4G':'desktop';put(mode,k+' · the cover is gone, menu usable',q.open);put(mode,k+' · menu there, under the cover',q.menu);put(mode,k+' · ready',q.ready);const own=got.filter(u=>!/html$/.test(u));console.log(`  ${k}: ready ${r0(q.ready)} · menu ${r0(q.menu)} · cover gone ${r0(q.open)} ms · ${got.length} requests · ${mb(bytes)} MB on the wire · new art: ${own.filter(u=>/menu452|alegreya|marcellus|ludus45|cast1|grips1/.test(u)).map(u=>u.split('/').pop()).join(', ')||'none'}`);if(E.LIST)console.log('   '+own.join('\n   '));await cx.close()})}
    if(PART==='memory')await each(async mode=>{const {cx,p}=await boot(mode,{hooks:1}),c=engine==='chromium'?await cx.newCDPSession(p):null;const sizes={};let before=new Set();
      const show=async name=>{await p.waitForTimeout(1500);if(c){await c.send('HeapProfiler.collectGarbage');await p.waitForTimeout(300)}const h=await p.evaluate(HOLD);const fresh=h.files.filter(f=>!before.has(f));before=new Set([...before,...h.files]);
        const heap=c?(await c.send('Runtime.getHeapUsage')).usedSize:0;let rss=0;if(c&&os.platform()==='linux')try{const pid=(await (await browser.newBrowserCDPSession()).send('SystemInfo.getProcessInfo')).processInfo.filter(x=>x.type==='renderer').map(x=>x.id);rss=Math.max(...pid.map(i=>+/VmRSS:\s+(\d+)/.exec(fs.readFileSync(`/proc/${i}/status`,'utf8'))[1]*1024))}catch{}
        console.log(`  ${name.padEnd(28)} canvases ${mb(h.canvas).padStart(6)} · bitmaps ${mb(h.bitmaps).padStart(5)} · pictures in the page ${mb(h.inPage).padStart(6)} MiB · fighter pages ${mb(h.fighters.bytes)} (peak ${mb(h.fighters.peak)} of ${mb(h.fighters.limit)}, ${h.fighters.pages} pages, asked for ${h.fighters.requests}, thrown out ${h.fighters.evictions}, drawn ${h.fighters.draws}, pose not there yet ${h.fighters.misses}, errors ${h.fighters.errors+h.fighters.failures}) · new picture files ${fresh.length}${heap?` · script heap ${mb(heap)}`:''}${rss?` · renderer process ${mb(rss)} MiB`:''}`);if(E.LIST)console.log('     '+fresh.join('\n     '))};
      const out=()=>p.evaluate(async()=>{for(let i=0;i<40&&CUR_MODAL;i++){__P.close();await __P.frame()}SPEED='pause';S.over=true;if(typeof menuShow==='function')menuShow();await __P.idle(500)});
      await show('after the start');
      const match=async()=>{const roles=await p.evaluate(async ms=>{const r=await __P.start({who:'four',five:1,detail:'enhanced'});await __P.idle(ms);await __P.gesture(__P.IN);await __P.gesture(__P.OUT);await __P.home();return r},+(E.SECS||12)*1000);console.log('    '+roles)};
      await match();await show(`match, five fighters, ${E.SECS||12} s`);await out();await show('back in the menu');
      const rooms=await p.evaluate(async()=>{const P=__P,done=[];while(CUR_MODAL){CUR_MODAL.done(null);await P.frame()}menuHide();openManager();for(let i=0;i<200&&!document.querySelector('#mgrBody [data-mg=create]');i++)await P.idle(50);newWorld({type:'pre',key:'crispus'});W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW();await P.idle(1500);
        for(const k of ['ludus','roster','armory','recruit','infirm','practice','night','exch','news','league','sched','imp','trophy','me']){MGR.view=null;MGR.tab=k;MGR_REDRAW();for(let i=0;i<60&&!document.querySelector('#mgrBody .railmain .roomhd');i++)await P.idle(50);await P.idle(900);if(document.querySelector('#mgrBody .railmain .roomhd'))done.push(k)}return done});
      console.log(`    rooms opened: ${rooms.length} (${rooms.join(', ')})`);await show('Manager, every room');await p.evaluate(async()=>{for(let i=0;i<40&&CUR_MODAL;i++){CUR_MODAL.done(null);await __P.frame()}});await match();await show('match again, five fighters');await cx.close()});
    if(PART==='cast')for(const [n,cap] of (E.CAST?JSON.parse(E.CAST):[[2,0],[3,0],[5,0],[5,32],[5,0],[5,32]])){if(left()<+(E.SECS||30)+40){console.log('  SKIPPED, no time left');continue}const {cx,p}=await boot('comb'),r=await p.evaluate(CAST,[n,cap,+(E.SECS||30)]);console.log(`  ${n} Enhanced fighters${cap?`, limit raised to ${cap} MiB for this measurement`:''}: ${r.files} different pages asked for (${mb(r.all)} MiB in all), ${r.again} loaded again, ${r.ev} thrown out · peak ${mb(r.peak)} of ${mb(r.limit)} · drawn ${r.draws}, pose not there yet ${r.misses} (${(100*r.misses/r.draws).toFixed(1)} %) · ${r.fps.toFixed(1)} frames a second${r.over?' · match over':''} · ${r.roles}`);await cx.close()}
    if(PART==='work')await each(async mode=>{const {cx,p}=await boot(mode,{hooks:1}),c=engine==='chromium'?await cx.newCDPSession(p):null;if(c)await c.send('Performance.enable');const read=async()=>({...(c?Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value])):{}),...await p.evaluate(()=>{const {mo,ro,io,interval,timeout,raf,dom}=__W13;return {mo,ro,io,interval,timeout,raf,dom}})});
      const span=async(name,f)=>{const a=await read(),t=Date.now(),r=await f(),b=await read(),s=(Date.now()-t)/1000,d=k=>(b[k]||0)-(a[k]||0);console.log(`  ${name.padEnd(26)} ${s.toFixed(1)} s · ${c?`style ${d('RecalcStyleCount')} times, ${(1000*d('RecalcStyleDuration')).toFixed(0)} ms · layout ${d('LayoutCount')}, ${(1000*d('LayoutDuration')).toFixed(0)} ms · script ${(1000*d('ScriptDuration')).toFixed(0)} ms · `:''}changes of the page ${d('dom')} · observers called ${d('mo')}/${d('ro')}/${d('io')} · intervals ${d('interval')} · timeouts ${d('timeout')} · frames ${d('raf')}${r?' · '+r:''}`)};
      await p.evaluate(()=>{const N=__W13.nativeMO;new N(m=>{__W13.dom+=m.length}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})});
      console.log('  '+await p.evaluate(who=>__P.start({who,human:1,detail:'enhanced'}),WHO));await p.evaluate(async()=>{if(S.phase==='choice')await takeChoice(cur(),'coin');for(let i=0;i<400&&(S.busy||CUR_MODAL||S.phase!=='action');i++){__P.close();await __P.frame()}SPEED='pause';S.mode='move';render();await __P.idle(3000);await __P.home()});
      await span('at rest, 4 s',()=>p.evaluate(()=>__P.idle(4000)));for(let i=0;i<2;i++){await span('zoom in, 10 steps',()=>p.evaluate(async()=>{await __P.gesture(__P.IN)}));await p.waitForTimeout(800);await span('zoom out, 10 steps',()=>p.evaluate(async()=>{await __P.gesture(__P.OUT)}));await p.evaluate(()=>__P.home())}
      await span('30 panel updates',()=>p.evaluate(async()=>{for(let i=0;i<30;i++){S.players[0].mv=i&1;render();await __P.idle(110)}}));await p.evaluate(who=>__P.start({who,detail:'enhanced'}),WHO);
      for(let i=0;i<2;i++)await span('computer turns, 8 s',()=>p.evaluate(async()=>{const a=S.turnNo,n=S.logLines.length;await __P.idle(8000);return `${S.turnNo-a} turns, ${S.logLines.length-n} lines`}));await cx.close()});
  }finally{await browser.close().catch(()=>{})}
  if(Object.keys(all).length){console.log('\n== together');for(const [k,m] of Object.entries(all)){console.log('  '+k);for(const mode of ['base','comb','ui452off'])if(m[mode])console.log(`    ${mode.padEnd(9)} ${typeof m[mode][0]==='object'?g(m[mode]):`middle ${at(m[mode],.5).toFixed(1)} (${at(m[mode],0).toFixed(1)} to ${at(m[mode],1).toFixed(1)}, ${m[mode].length} values)`}`)}}
  console.log(`\n${((Date.now()-t00)/1000).toFixed(0)} s in all\nERRS ${JSON.stringify([...new Set(errors)])}`);process.exit(errors.length?1:0);
})().catch(e=>{console.log(String(e.stack||e).slice(0,700));console.log('ERRS '+JSON.stringify([String(e.message||e).slice(0,200)]));process.exit(1)});
