// C9-zoom18a before and after: the same built page with one of its three modules on, off, off and on again (its own kill switch, a fresh page each time).
// A report with no assertion on time; the tests are tfirst450, tcells451 and tsharp452. Needs nothing but this branch.
//   PW_BROWSER=webkit node tools/ci/zoom18a.js [page]      PART=450|451|452 · SCREEN=ipad|retina|phone|desktop · ROUNDS=3 · ORDER=on,off,off,on · SECONDS=390
//   In Chromium 450 and 451 are measured on the Safari code path (flavius_v107safariforce): the path, NOT the engine. 452 works in every browser and is measured on Chromium's own path (PATHX=safari: the other one).
//   450  Enhanced, two fighters and eleven beasts: the zoom in after a real move, before coin or card, while aiming, and two fingers that zoom in from the whole view (a touch comes first)
//   451  Classic, the same crowd, both lions fallen: zoom in, zoom out, pinch. A hand never stops at the same sizes twice, so 312's scaled copies are thrown away before each. "cuts" = beasts cut out of their picture file, "slow" = pictures of any kind that took over 15 ms to draw (WebKit unpacks a file then)
//   452  Classic, two fighters and two bears: paints for eight notches of a mouse wheel, and for the zoom button's own zoom
// Frame = from one animation frame to the next. live = steps that painted the scenery instead of laying a stored picture.
const os=require('node:os'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');
const E=process.env,PART=E.PART||'450',page=path.resolve(process.argv[2]||path.join(__dirname,'../../flavius-arena.html')),ROUNDS=+(E.ROUNDS||3),t00=Date.now(),left=()=>+(E.SECONDS||390)-(Date.now()-t00)/1000;
const SCREENS={ipad:['iPad 820x1180@2',820,1180,2,true],retina:['Mac 1440x900@2',1440,900,2],phone:['phone 390x844@3',390,844,3,true],desktop:['PC 1440x900@1',1440,900,1]},SW={450:'flavius_first450off',451:'flavius_cells451off',452:'flavius_sharp452off'}[PART],sc=SCREENS[E.SCREEN||(PART==='450'?'ipad':'retina')],forced=engine!=='webkit'&&(E.PATHX||(PART==='452'?'own':'safari'))==='safari';
const sort=a=>[...a].sort((x,y)=>x-y),at=(a,f)=>{a=sort(a);return a.length?Math.round(a[Math.min(a.length-1,Math.floor(a.length*f))]):'-'};

const SETUP=async part=>{
  while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
  SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail=part==='450'?'enhanced':'classic';applySettings(false);menuShow();playNowMenu();
};
const RUN=async([part,rounds])=>{
  const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now(),idle=ms=>new Promise(r=>setTimeout(r,ms)),moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active());
  const quiet=async(ms=6000)=>{const t=time();let calm=t;do{await frame();if(moving())calm=time()}while(time()-t<ms&&time()-calm<400)};
  const close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)},wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
  const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
  const home=async()=>{CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await quiet()};
  SPEED='pause';if(S.phase==='choice')await takeChoice(cur(),'coin');for(let i=0;i<400&&(S.busy||CUR_MODAL||S.phase!=='action');i++){close();await frame()}S.mode='move';render();
  if(part!=='452'){
    S.npcs=[['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus'],['snake','Glykon'],['snake','Arenosus'],['lion','Leo'],['lion','Leaena'],['tholo','Tholo'],['commodus','Commodus'],['zora','Zora']].map(([t,n],i)=>mkNPC(t,n,[3,5,8][Math.floor(i/4)],3+i%4*2));
    if(part==='451')for(const n of S.npcs)if(n.type==='lion'){n.alive=false;n.hp=0}
    draw();for(let i=0;i<240&&part==='450'&&S.npcs.some(v=>!Wild438.sample(v));i++)await frame();
  }
  await idle(2500);await home();
  const R={live:0,paints:0,cuts:0,slow:0,on:false},rec=layers93Rec,lay=drawLayers93,P=CanvasRenderingContext2D.prototype,di=P.drawImage;
  layers93Rec=function(n){if(n==='stands')R.live=1;return rec.apply(this,arguments)};
  drawLayers93=function(){if(R.on)R.paints++;return lay.apply(this,arguments)};
  P.drawImage=function(im){if(!R.on||!(im instanceof HTMLImageElement))return di.apply(this,arguments);const t=time();try{return di.apply(this,arguments)}finally{if(Object.values(BST100.img).includes(im))R.cuts++;if(time()-t>15)R.slow++}};
  /* one gesture, a step in every frame (or a notch every ms milliseconds), then the frames until the board has come to rest */
  const go=async(steps,ms=0)=>{const f=[],o={live:0};if(part==='451')BST100.cc.clear();R.paints=R.cuts=R.slow=0;R.on=true;await frame();let t0=time();
    for(const s of steps){const a=time();R.live=0;s();await frame();let t=time();f.push(t-t0);t0=t;o.live+=R.live;while(ms&&time()-a<ms-4){await frame();t0=time()}}
    o.paints=R.paints;const e=time();let calm=e,tail=0;while(time()-e<6000&&time()-calm<300){await frame();const t=time();tail=Math.max(tail,t-t0);if(moving()||t-t0>50)calm=t;t0=t}
    R.on=false;return {...o,f,cuts:R.cuts,slow:R.slow,tail,rest:calm-e}};
  const IN=Array(10).fill(()=>wheel(-100)),OUT=Array(10).fill(()=>wheel(100)),PINCH=Array.from({length:10},(_,i)=>()=>touch('touchmove',200-12*(i+1))),APART=Array.from({length:10},(_,i)=>()=>touch('touchmove',100+12*(i+1))),out={},add=(k,r)=>(out[k]=out[k]||[]).push(r);
  const zoomed=async n=>{for(let i=0;i<n;i++){wheel(-100);await frame()}await quiet();await idle(1200)};
  const calm=async()=>{for(let i=0;i<200&&S.busy;i++){close();await idle(50)}};
  /* two fingers: apart from the whole view (450), together from a close-up (451) */
  const pinch=async(k,apart)=>{if(apart)await idle(1200);else await zoomed(8);cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));touch('touchstart',apart?100:200);add(k,await go(apart?APART:PINCH));touch('touchend',0);await quiet()};
  for(let k=0;k<rounds;k++){
    if(part==='450'){
      const me=cur();SPEED='normal';await calm();me.mv=4;S.mode='move';render();
      const t=[...HL].filter(([q,h])=>h.t==='move').map(([q])=>[Math.floor(q/N),q%N]).sort((x,y)=>Math.abs(x[0]-me.r)+Math.abs(x[1]-me.c)-Math.abs(y[0]-me.r)-Math.abs(y[1]-me.c))[0];
      onTile(t[0],t[1]);await idle(300);await calm();SPEED='pause';await idle(1500);add('after a move',await go(IN));await home();await idle(1200);
      S.phase='choice';render();draw();await idle(1200);add('before coin or card',await go(IN));S.phase='action';await home();
      const a=attackSources(cur())[0];if(a){S.mode='atk'+a.arm+(a.thr?'T':'');render();draw();await idle(1200);add('while aiming',await go(IN));S.mode='move';render();await home()}
      await pinch('two fingers apart',true);await home();
    }else if(part==='451'){
      await idle(1800);add('zoom in',await go(IN));await idle(1800);add('zoom out',await go(OUT));await home();await pinch('pinch');await home();
    }else{
      const b=document.getElementById('btnZoom'),one=async()=>{R.paints=0;R.on=true;b.click();const t=time();do await frame();while(DUEL.raf&&time()-t<5000||time()-t<400);R.on=false;const n=R.paints;await quiet();return {f:[],paints:n,live:0,cuts:0,slow:0,tail:0,rest:0}};
      await idle(900);add('mouse wheel in',await go(IN.slice(0,8),100));await idle(900);add('mouse wheel out',await go(OUT.slice(0,8),100));await home();await idle(900);add('zoom button in',await one());await idle(900);add('zoom button out',await one());await home();
    }
  }
  layers93Rec=rec;drawLayers93=lay;P.drawImage=di;
  return {out,stats:{First450:window.First450?.stats,Cells451:{...Cells451.stats,MiB:+(Cells451.bytes/2**20).toFixed(1)},Sharp452:Sharp452.stats},order:LAYERS93.orderErr};
};
(async()=>{
  const browser=await chromium.launch(),url=await serve(page),all={on:{},off:{}};
  console.log(`REPORT zoom18a · module ${PART} · ${engine} ${browser.version()}${engine==='webkit'?'':forced?', Safari path':', own path'} · ${sc[0]} · ${os.platform()} ${os.release()} · ${os.cpus()[0].model} ×${os.cpus().length} · page sha256 ${crypto.createHash('sha256').update(fs.readFileSync(page)).digest('hex').slice(0,16)} · ${ROUNDS} rounds a page`);
  try{let took=0;for(const mode of (E.ORDER||'on,off,off,on').split(',')){
    if(left()<took*1.1+10){console.log(`\n${mode}: SKIPPED, no time left`);continue}
    const t=Date.now(),cx=await browser.newContext({viewport:{width:sc[1],height:sc[2]},deviceScaleFactor:sc[3],hasTouch:!!sc[4],isMobile:!!sc[4]}),p=await cx.newPage(),errs=[];p.setDefaultTimeout(180000);
    p.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},{...(forced?{flavius_v107safariforce:'1'}:{}),...(mode==='off'?{[SW]:'1'}:{})});
    await T.boot(p,{seed:444});await p.goto(url,{timeout:180000});await T.ready(p,120000);await p.evaluate(SETUP,PART);
    await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();if(PART==='452')await p.check('#duel439beasts');await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
    if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase)&&performance.now()-CURTAIN.t0>CURTAIN.dur+200,null,120000))throw Error('practice did not start');
    const r=await p.evaluate(RUN,[PART,ROUNDS]);console.log(`\n== module ${PART} ${mode}   ${JSON.stringify(r.stats)}`);
    for(const [k,g] of Object.entries(r.out)){const f=g.flatMap(x=>x.f),n=f.length;(all[mode][k]=all[mode][k]||[]).push(...g);
      console.log(`  ${k.padEnd(20)} ${n?`frame median ${at(f,.5)} · worst of each ${g.map(x=>Math.round(Math.max(...x.f))).join(', ')} ms · over 50 ms ${f.filter(v=>v>50).length} of ${n} · live ${g.map(x=>x.live).join(', ')} · `:''}paints ${g.map(x=>x.paints).join(', ')}${PART==='451'?` · cuts ${g.map(x=>x.cuts).join(', ')} · slow ${g.map(x=>x.slow).join(', ')}`:''}${n?` · then worst ${g.map(x=>Math.round(x.tail)).join(', ')} ms · at rest after ${g.map(x=>Math.round(x.rest)).join(', ')} ms`:''}`)}
    if(errs.length||r.order)console.log('  page errors',JSON.stringify(errs.slice(0,3)),'layer order',r.order||0);await cx.close();took=(Date.now()-t)/1000}
  console.log('\n== all pages together, module on against off');
  for(const k of Object.keys(all.on)){const s=m=>{const g=all[m][k];if(!g)return '-';const f=g.flatMap(x=>x.f),sum=q=>g.reduce((n,x)=>n+x[q],0);return f.length?`median ${at(f,.5)}, 95th ${at(f,.95)}, worst ${at(f,1)} ms, over 50 ms ${f.filter(v=>v>50).length} of ${f.length}, live ${sum('live')}, paints ${sum('paints')}${PART==='451'?`, cuts ${sum('cuts')}, slow ${sum('slow')}`:''}, then worst ${at(g.map(x=>x.tail),1)}, at rest after ${at(g.map(x=>x.rest),.5)}`:`paints ${sum('paints')}`};console.log(`  ${k.padEnd(20)} on:  ${s('on')}\n  ${''.padEnd(20)} off: ${s('off')}`)}
  }finally{await browser.close()}
  console.log(`\n${((Date.now()-t00)/1000).toFixed(0)} s in all\nERRS []`);
})().catch(e=>{console.error(e);process.exitCode=1});
