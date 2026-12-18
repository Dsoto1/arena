// node check.js http://127.0.0.1:3000/panel/ [optional screenshot directory]
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]);
if(!base.pathname.endsWith('/'))throw Error('Use the review directory including the final slash');
const dir=process.argv[3];
if(dir)fs.mkdirSync(dir,{recursive:true});
const shot=(p,name)=>!dir||p.screenshot({path:path.join(dir,name+'.png'),fullPage:true});
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({viewport:{width:1280,height:1020}});
  p.setDefaultTimeout(125000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base.href))errors.push(r.url())});
  await p.goto(base.href);
  await p.waitForFunction(()=>document.querySelector('#feedback.ready'));
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('iframe')].map(f=>f.contentDocument.fonts.ready)));
  await p.waitForTimeout(200);
  await shot(p,'desktop');
  assert(await p.evaluate(()=>{
    const panels=[...document.querySelectorAll('iframe')].map(f=>f.contentDocument.querySelector('#board'));
    return panels[1].offsetHeight<=panels[0].offsetHeight;
  }));
  await p.evaluate(()=>{
    const win=document.querySelector('#new').contentWindow;
    const prev=win.Element.prototype.animate;
    win.moves=[];
    win.Element.prototype.animate=function(frames,opts){
      win.moves.push([this.tagName,opts.duration]);return prev.apply(this,arguments);
    };
  });
  for(const fighter of ['Aulus','Cassius']){
    await p.click('[data-lead='+fighter+']');
    // Gray code exercises each combination with one equipment change.
    for(const bit of [1,2,1,4,1,2,1,4]){
      await p.click('[data-equip="'+bit+'"]');
      const views=await p.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>{
        const d=f.contentDocument;
        return {name:d.querySelector('.pname').textContent,stats:[...d.querySelectorAll('.nums')].map(n=>n.textContent),
          art:[...d.querySelectorAll('#board .avatar image')].map(el=>el.outerHTML),
          pieces:[...d.querySelectorAll('#board .armpc')].map(el=>el.getAttribute('transform')),
          cells:d.querySelectorAll('.loc').length};
      }));
      assert.equal(views[1].name,fighter);assert.equal(views[1].cells,6);
      assert.deepEqual(views[0],views[1]);
    }
  }
  await p.waitForTimeout(350);
  const anim=()=>p.evaluate(()=>document.querySelector('#new').contentWindow.moves);
  const motions=await anim();
  assert(motions.some(([k,ms])=>k==='g'&&ms===230));
  assert(motions.some(([k,ms])=>k==='svg'&&ms===205));
  assert(motions.some(([k,ms])=>k==='svg'&&ms===245));
  assert(motions.some(([k,ms])=>k==='g'&&ms===155));
  assert.equal(await p.evaluate(()=>document.querySelector('#new').contentDocument.querySelectorAll('body>svg').length),0);
  console.log('PASS 16 matching loadouts, all transitions and transient layer cleanup');
  const row=p.frameLocator('#new').locator('.loc').nth(1);
  await row.hover();
  assert.equal(await p.frameLocator('#new').locator('[data-avloc=chest].linked').count(),1);
  await p.mouse.move(0,0);await row.focus();
  assert.equal(await p.frameLocator('#new').locator('[data-avloc=chest].linked').count(),1);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.click('[data-equip="1"]');
  assert.equal((await anim()).length,motions.length);
  await p.click('#reset');
  console.log('PASS pointer, keyboard and reduced motion');
  for(const width of [1024,844,720,414,390,360,320]){
    await p.setViewportSize({width,height:844});
    await p.waitForTimeout(165);
    for(const id of ['old','new']){
      if(width<=720)await p.click('[data-view='+id+']');
      await p.waitForTimeout(60);
      const dims=await p.evaluate(id=>{
        const f=document.getElementById(id),doc=f.contentDocument,box=doc.getElementById('board');
        const frame=box.querySelector('.avatar').getBoundingClientRect(),svg=box.querySelector('.avatar svg').getBoundingClientRect();
        return {screen:document.documentElement.scrollWidth,inside:box.scrollWidth-box.clientWidth,
          feet:(svg.top-frame.top+svg.height*306/332)/frame.height,clipped:box.offsetHeight>f.clientHeight};
      },id);
      assert(dims.screen<=width+1&&!dims.clipped&&dims.inside<=2,[id,width,JSON.stringify(dims)].join(' '));
      if(id==='new')assert(Math.abs(dims.feet-.896)<.025,[id,width,JSON.stringify(dims)].join(' '));
    }
    if([390,320].includes(width))await shot(p,'phone-'+width);
  }
  console.log('PASS both frames at seven widths, 320–1024 with feet on the base');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.setViewportSize({width:1440,height:900});
  await p.click('[data-lead=Aulus]');
  await p.click('#practice');
  await p.waitForFunction(()=>window.reviewMounted&&Fitted437.stats().quality==='enhanced');
  await p.waitForTimeout(3500);
  await shot(p,'practice');
  const test=await p.evaluate(async()=>{
    const p=cur(),signature=()=>JSON.stringify([S.turnNo,S.phase,p.hp,p.pieces,p.mv,RNG.s]);
    const board=document.querySelector('#board');
    const unchanged=signature(),before=board.querySelector('.avatar image').getAttribute('href');
    render();render();
    await new Promise(requestAnimationFrame);
    const stable=unchanged===signature(),initial=board.querySelectorAll('#board .armpc').length;
    const box=board.getBoundingClientRect();
    // This is an unrecorded CPU practice in an in-memory browser context.
    // Exercise the game's real equipment functions with no dice or combat mocks.
    const seen=[],native=Element.prototype.animate;
    Element.prototype.animate=function(f,o){if(this.closest('#board')||this.parentNode===document.body)seen.push(o.duration);return native.apply(this,arguments)};
    try{
      equipPiece(p,'galea','head');render();await new Promise(requestAnimationFrame);
      const equipped=board.querySelectorAll('#board .armpc').length;
      render();await new Promise(requestAnimationFrame);
      unequipPiece(p,'head',p.pieces.head[0]);render();await new Promise(requestAnimationFrame);
      return {live:e94Testing(),name:p.name,stable,original:before==='assets/avatar.png',
        inside:box.right<=innerWidth+1&&board.scrollWidth<=board.clientWidth+1,
        initial,equipped,removed:board.querySelectorAll('#board .armpc').length,seen};
    }finally{Element.prototype.animate=native}
  });
  console.log('Practice',JSON.stringify(test));
  assert(test.live&&test.name==='Aulus'&&test.stable&&test.original&&test.inside);
  assert.equal(test.equipped,test.initial+1);assert.equal(test.removed,test.initial);
  assert.equal(test.seen.filter(n=>n===230).length,1);
  assert.equal(test.seen.filter(n=>n===205).length,1);
  await p.close();
  const phone=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  phone.setDefaultTimeout(125000);
  phone.on('pageerror',e=>errors.push(e.message));
  await phone.goto(new URL('practice.html',base).href);
  await phone.waitForSelector('#duel439beasts',{state:'attached'});
  await phone.locator('#mBtns button').filter({hasText:/Cassius/}).first().tap();
  await phone.waitForFunction(()=>window.reviewMounted);
  await phone.locator('#ppTabs [data-pp=side]').tap();
  await phone.locator('#board .avatar').waitFor();
  await phone.evaluate(()=>document.fonts.ready);
  await phone.waitForTimeout(850);
  await shot(phone,'practice-phone');
  const fit=await phone.evaluate(()=>{
    const panel=document.getElementById('board'),rect=panel.querySelector('.boardgrid').getBoundingClientRect();
    return {name:panel.querySelector('.pname').innerText,bottom:rect.bottom,height:innerHeight,
      fits:rect.top>0&&rect.bottom<=innerHeight&&panel.scrollWidth===panel.clientWidth&&document.body.scrollWidth<=innerWidth};
  });
  console.log('Fighter drawer',JSON.stringify(fit));
  assert(fit.name==='Cassius'&&fit.fits);
  assert.deepEqual(errors,[]);
  console.log('PASS live practice and original assets, no browser errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
