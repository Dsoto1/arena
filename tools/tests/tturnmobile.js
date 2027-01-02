/* A39 · Roma Night at the zoom that put the old turn label on Cassius.
   Rotate the same live Practice match. Only the fighter's name may shorten. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');

async function check(page,width,height,longName){
  const portrait=width<height;
  await page.setViewportSize({width,height});
  await page.waitForFunction(p=>document.body.classList.contains('phoneP2')===p&&
    document.body.classList.contains('phoneL')===!p,portrait);
  await page.evaluate(async name=>{
    if(name)cur().name=name;
    await document.fonts.ready;
    render();Zoom444.manual(2.25,true);await __W.frames(3);draw();await __W.frames(2);
  },longName);
  const issues=await page.evaluate(p=>{
    const bad=[],test=(v,k)=>{if(!v)bad.push(k)};
    const q=s=>document.querySelector(s),box=q('#turnInd'),info=box.querySelector('.qi');
    const phase=box.querySelector('.phtag'),name=box.querySelector('.tiname');
    const rect=e=>e.getBoundingClientRect(),b=rect(box);
    const hit=e=>{const r=rect(e);return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)};
    test(ROMA471.active()&&CAM.z>2.2&&S.phase==='action','zoomed Roma turn');
    test(b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,'on screen');
    test(box.getAttribute('role')==='status'&&box.getAttribute('aria-live')==='polite','live status');
    for(const el of [phase,name,info]){
      const r=rect(el);
      test(r.width>0&&r.height>0&&r.left>=b.left-1&&r.right<=b.right+1&&
        r.top>=b.top-1&&r.bottom<=b.bottom+1,el.className+' inside badge');
    }
    test(phase.classList.contains('ph-action')&&phase.textContent.trim()&&phase.scrollWidth<=phase.clientWidth+1,'phase');
    test(name.textContent===cur().name&&info.dataset.tip.includes(cur().name),'complete name');
    test(name.scrollWidth<=name.clientWidth+1||getComputedStyle(name).textOverflow==='ellipsis','name fit');
    test(info.contains(hit(info)),'info target');
    if(p){
      test(b.top>=rect(q('#cv')).bottom-1,'badge clear of board');
      const toggle=q('#ctTog');
      test(rect(toggle).right<=b.left+1&&toggle.contains(hit(toggle)),'arena tools');
    }else{
      const dock=q('#plDock'),zoom=dock.querySelector('[data-pl=zoom]');
      test(rect(dock).right<=b.left+1&&zoom.contains(hit(zoom)),'landscape dock');
      test(!box.contains(hit(name)),'board taps pass through');
    }
    return bad;
  },portrait);
  assert.deepEqual(issues,[],width+'×'+height+' '+issues.join(', '));
}
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000);
    await T.boot(p,{seed:439});await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;menuShow();
    });
    await p.click('#mainMenu [data-mm=play]');
    await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await p.selectOption('#duel439arena','night');await p.locator('#duel439beasts').check();
    await p.locator('#mBtns .pick439').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>DUEL439.active()&&ROMA471.active()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase));
    await p.evaluate(async()=>{
      document.getElementById('evIntro')?.click();
      if(S.phase==='choice')await act(()=>takeChoice(cur(),'coin'));
    });
    await check(p,390,844);
    await check(p,320,568,'Aulus Valerius Maximus of Brundisium');
    await p.tap('#ctTog');await p.waitForSelector('#cTools.open #btnStands');
    await p.tap('#ctTog');await p.waitForSelector('#cTools:not(.open)');
    await check(p,844,390);await check(p,568,320);await check(p,390,844);
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'Roma Night mobile turn indicator, long name, toolbar, rotation and zoom\nERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
