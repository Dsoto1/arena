'use strict';
// node check-cast-study.cjs both http://127.0.0.1:3000/roma-cast/
// node check-cast-study.cjs chromium http://127.0.0.1:3000/roma-cast/ --quick
// ACTORS=decimus,thraex MASKS=0,3,13,14 node check-cast-study.cjs webkit URL
// Run against the isolated study build. No changes are made to the saved game.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const args=process.argv.slice(2),quick=args.includes('--quick');
const [target='both',address='http://127.0.0.1:3000/roma-cast/']=args.filter(x=>x!=='--quick');
const names=['decimus','tullia','don','varinius','thraex','cato','trajan','damnatio'];
const classes=['soldier','amazonia','slave','royalty','hero','veteranus','venatore','damnatio'];
const weapons=['gladius','axe','trident','pugio','sica','rudis','hasta','sling'];
function indices(value,fallback,size){
  const list=value?value.split(',').map(s=>s.trim()).map(s=>
    /^\d+$/.test(s)?Number(s):size===8?names.indexOf(s.toLowerCase()):-1):fallback;
  assert(list.every(i=>Number.isInteger(i)&&i>=0&&i<size),'Invalid subset '+value);
  return [...new Set(list)];
}
const actors=indices(process.env.ACTORS,names.map((_,i)=>i),8);
// A Gray-code walk toggles one real limb button at a time. Reverse the walk
// on alternating fighters so a change of fighter preserves the current mask.
const masks=indices(process.env.MASKS,quick?[0,3,13,14]:Array.from({length:16},(_,i)=>i^(i>>1)),16);
const cases=actors.flatMap((i,k)=>(k%2?[...masks].reverse():masks).map(mask=>
  ({i,mask,name:names[i],cls:classes[i],weapon:weapons[i]})));
const engines=target==='both'?['chromium','webkit']:[target];
assert(engines.every(e=>['chromium','webkit'].includes(e)),'Expected chromium, webkit or both');

// Playwright serializes this function into the page. Check the active art and
// controller independently of the move permissions reported by the study.
async function inspect({i,mask,name,cls,weapon}){
  const id=name+'-'+mask;
  function check(ok,what){if(!ok)throw Error(id+' · '+what)}
  const pageBefore=show.page,delta=show.mask^mask;
  if(show.actor===i&&[1,2,4,8].includes(delta))await $('bit'+delta).onclick();
  else if(show.actor!==i&&show.mask===mask){
    const picker=$('castFighter');picker.value=String(i);await picker.onchange();
  }else await show.choose(i,mask);
  pause(true);
  check(!lost&&!show.busy&&!$('study').hasAttribute('aria-busy'),'busy or lost graphics');
  check(show.actor===i&&show.side===(i&1)&&show.mask===mask,'incorrect selection');
  check(!show.picker.disabled&&show.picker.value===String(i),'selection did not settle');
  check(show.row.cls===cls&&show.record.initial.players[i&1].actor===name,'wrong class or fighter');
  check($('castMatch').getAttribute('href')==='?cast='+(i>>1)+'&view=ringside','wrong duel link');
  const page=show.page,clips=page.clips;
  check(page.image==='cast/'+id+'.webp','wrong art '+page.image);
  if(page!==pageBefore)check(Object.values(pageBefore.clips).flat().every(f=>!f.sprite),'retained old sprites');
  const steady=()=>{
    const s=sprites.stats();
    check(s.bytes>0&&s.pages.length===4&&s.pages.includes('fans.webp')&&s.pages.includes('box.webp')&&s.pages.includes('player-tracker.png')&&
      s.pages.includes(id+'.webp'),'expected one pose page, tracker and two spectator sheets, found '+s.pages);
    return s.bytes;
  };
  const bytes=steady();
  show.reset();
  const left=!(mask&1),right=!(mask&2),alive=left||right;
  const shield=left&&name==='thraex',feet=2-Number(!!(mask&4))-Number(!!(mask&8));
  check(show.row.alive===alive&&show.job.type===(alive?'idle':'collapse'),'wrong injury outcome');
  check(show.row.R===(right?weapon:null)&&show.row.L===(shield?'thracian':null),'equipment');
  for(const bit of [1,2,4,8]){
    const b=$('bit'+bit);
    check(b.getAttribute('aria-pressed')===String(!!(mask&bit))&&
      b.querySelector('small').textContent===(mask&bit?'Lost':'Intact'),'limb control '+bit);
  }
  const expected={collapse:8};
  if(alive){
    Object.assign(expected,{idle:4,move:feet===2?4:5,hit:5,salute:5});
    if(right)expected.attack=11;
    if(left)expected[shield?'block':'punch']=7;
    // The current studio bakes a single movement track. A separate sprint
    // may only be offered to living fighters with both legs intact.
    if(clips.sprint&&feet===2)expected.sprint=clips.sprint.length;
  }
  const controls=[...document.querySelectorAll('#study [data-motion]')];
  const visible=controls.filter(b=>!b.hidden).map(b=>b.dataset.motion).sort().join();
  check(visible===Object.keys(expected).sort().join(),'unexpected motion controls '+visible);
  if(!alive)check($('reason').textContent.includes('eliminated')&&
    Object.keys(clips).join()==='collapse','both arms lost must end in the fall alone');
  if(feet<2||!alive)check(!clips.sprint,'sprint after leg loss or elimination');
  for(const [key,n] of Object.entries(expected))check(n>0&&clips[key]?.length===n,key+' frame count');
  const point=p=>Array.isArray(p)&&p.length>=2&&p.every(Number.isFinite);
  let frames=0;
  for(const [key,seq] of Object.entries(clips)){
    const alt=key==='close'||key==='reach';
    check(expected[key]||alt&&alive&&right&&seq.length,'unsupported clip '+key);
    check(!alt||!controls.some(b=>b.dataset.motion===key&&!b.hidden),'alternate attack in UI');
    for(const [n,f] of seq.entries()){
      const label=key+'['+n+']';
      check(f.sprite&&f.w>0&&f.h>0&&f.unit>0&&f.x>=0&&f.y>=0&&
        f.x+f.w<=page.width&&f.y+f.h<=page.height,'invalid sprite '+label);
      check(point(f.head)&&point(f.chest)&&Number.isFinite(f.ax+f.ay),'missing anchor '+label);
      check((left?point(f.left):f.left==null)&&(right?point(f.right):f.right==null),'arm mismatch '+label);
      check(f.feet.length===feet&&f.feet.every(point),'foot mismatch '+label);
      check(shield?point(f.shield):f.shield==null,'shield mismatch '+label);
      if(key==='attack'||alt||key==='punch'&&n===3)
        check(point(f.grip)&&point(f.tip),'attack without grip or tip '+label);
      frames++;
    }
  }
  // Exercise actual buttons, including hit, salute and punch, so a valid
  // sheet with an unwired motion or stale play duration fails the check.
  for(const key of Object.keys(expected)){
    const b=$('act-'+key);b.click();pause(true);
    check(show.job.type===key&&show.duration>0&&b.getAttribute('aria-pressed')==='true','play '+key);
    const t=key==='collapse'?1:key==='move'?.75:key==='attack'?6.5/11:.5;
    show.advance(show.duration*t);
    const p=show.figure();
    check(p.name===key&&p.frame===clips[key][p.n]&&p.frame.sprite&&Number.isFinite(p.x+p.y),'pose '+key);
    if(key==='collapse')check(p.n===7,'fall stopped before tracker');
    if(key==='move')check((p.x-CX)*(i%2?-1:1)>0,'movement faces the wrong way');
    if(key==='attack')check(p.n===6&&!!p.ranged===(weapon==='sling'),'wrong attack or sling trail');
  }
  if(!alive){
    for(const key of ['idle','move','sprint','attack','hit','block','punch','salute'])show.play(key);
    check(show.job.type==='collapse'&&show.figure().n===7,'eliminated fighter can act');
  }else{
    show.play(right?'attack':shield?'block':'punch');
    show.advance(show.duration*(right?6.5/11:.5));
  }
  // One full board draw per mask. Check the actual camera and resident set
  // after the actions, with both the Canvas and the WebGL renderers.
  camera(1000);render();
  const pose=show.figure(),f=pose.frame,s=HUMAN/f.unit;
  check(Math.abs(pose.x+(f.w/2-f.ax)*s-cam.x)+f.w*s/2<=WIDTH/(2*cam.z)+1&&
        Math.abs(pose.y+(f.h/2-f.ay)*s-cam.y)+f.h*s/2<=HEIGHT/(2*cam.z)+1,'clipped actor');
  check(steady()===bytes,'sprite memory changed during playback');
  check(document.documentElement.scrollWidth<=innerWidth+1,'viewport overflow');
  if(ctx.gpu)check(ctx.stats().draws>0&&!view.getContext('webgl').getError(),'WebGL error');
  return {frames,bytes,fallen:!alive,shield,motions:Object.keys(expected).length};
}

async function recover(p,start){
  // Deny a new WebP once, after its JSON has resolved. Two simultaneous
  // requests must leave the previous sheet usable, then retry cleanly.
  const to=cases[1]||{...start,mask:start.mask^1};
  const file='cast/'+to.name+'-'+to.mask+'.webp';
  let blocked=0;
  await p.route('**/'+file,route=>{
    blocked++;return route.fulfill({status:503,body:'Intentional atlas load failure'});
  },{times:1});
  await p.evaluate(async ({i,mask})=>{
    pause(true);
    const old=show.page,before=JSON.stringify(sprites.stats()),actor=show.actor,m=show.mask;
    await Promise.all([show.choose(i,mask),show.choose(i,mask)]);
    if(show.page!==old||show.actor!==actor||show.mask!==m||show.busy||show.picker.disabled||
       show.picker.value!==String(actor)||JSON.stringify(sprites.stats())!==before||
       !show.figure().frame.sprite||!$('reason').textContent.includes('try again'))
      throw Error('Failed swap lost the current fighter or left controls locked');
    render();
    await Promise.all([show.choose(i,mask),show.choose(i,mask)]);
    const current=show.page;
    await show.choose(i,mask);
    if(show.page!==current||current===old||show.actor!==i||show.mask!==mask||show.busy||
       Object.values(old.clips).flat().some(f=>f.sprite)||!show.figure().frame.sprite||
       sprites.stats().pages.length!==4||$('reason').textContent.includes('try again'))
      throw Error('Retry did not replace the failed sheet exactly once');
    render();
  },to);
  assert.equal(blocked,1,'The test never exercised the failed request');
}

async function run(engine){
  const site=new URL(address),start=cases[0];
  const renderer=process.env.RENDERER||(engine==='chromium'?'canvas':'gpu');
  assert(['canvas','gpu'].includes(renderer));
  site.searchParams.set('renderer',renderer);
  site.searchParams.set('roster',start.i);site.searchParams.set('mask',start.mask);
  const browser=await (engine==='chromium'?chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'}):webkit.launch());
  try{
    const p=await browser.newPage({viewport:{width:+(process.env.WIDTH||390),height:+(process.env.HEIGHT||844)},
      reducedMotion:'no-preference',hasTouch:true});
    p.setDefaultTimeout(120000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const denied=cases[1]||{...start,mask:start.mask^1};
    const failureURL=new URL('cast/'+denied.name+'-'+denied.mask+'.webp',site).href;
    let injected=false;
    p.on('response',r=>{
      if(!injected&&r.status()===503&&r.url()===failureURL){injected=true;return}
      if(r.status()>=400)errors.push(r.status()+' '+r.url());
    });
    await p.goto(site.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>globalThis.document.getElementById('loader')?.hidden||
      document.getElementById('loader')?.textContent.includes('Unable'));
    const boot=await p.evaluate(()=>{
      if(!loaded||!isGallery||!(show instanceof CastStudy))throw Error('Study failed to load');
      pause(true);
      return {renderer:ctx.gpu?'gpu':'canvas',actor:show.actor,mask:show.mask,options:show.picker.options.length};
    });
    assert.deepEqual(boot,{renderer,actor:start.i,mask:start.mask,options:8});
    const totals={states:0,fallen:0,shield:0,motions:0,frames:0},seen=new Set();
    let peak=0;
    for(const [k,c] of cases.entries()){
      const row=await p.evaluate(inspect,c);
      totals.states++;totals.fallen+=+row.fallen;totals.shield+=+row.shield;
      totals.motions+=row.motions;totals.frames+=row.frames;
      peak=Math.max(peak,row.bytes);seen.add(c.name+'-'+c.mask);
      if(k===0)await recover(p,start);
      assert.deepEqual(errors,[]);
    }
    assert.equal(seen.size,actors.length*masks.length);
    if(seen.size===128){assert.equal(totals.fallen,32);assert.equal(totals.shield,8)}
    assert(injected,'Missing intentional HTTP 503');
    console.log(JSON.stringify({engine,version:browser.version(),renderer,...totals,
      peakSteadySpriteMiB:+(peak/1048576).toFixed(2),recovery:true,pass:true}));
  }finally{await browser.close()}
}
(async()=>{for(const engine of engines)await run(engine)})().catch(err=>{console.error(err);process.exitCode=1});
