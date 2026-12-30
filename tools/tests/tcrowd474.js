/* 474: with a crowd in the stands the old, always hidden crowd list is left empty; the Stands tab and the stands drawer show
   exactly what they showed before; switching 474 off brings the old behaviour back. The real Practice duel with 32 fans
   (the art refused: the ordinary arena, so this needs no Roma picture). */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
(async()=>{const url=await serve(file),b=await chromium.launch();
  const page=await b.newPage({viewport:{width:1280,height:820},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await page.route(/roma471-/,r=>r.fulfill({status:503,body:''}));
  await T.boot(page,{seed:439});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
  await page.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuShow()});
  await page.click('#mainMenu [data-mm="play"]');
  await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  await page.selectOption('#duel439arena','day');
  await page.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
  assert(await T.until(page,'human practice turn',()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
  await page.evaluate(()=>document.getElementById('evIntro')?.click());
  const r=await page.evaluate(async()=>{
    const settle=async()=>{render();await __W.frames(3);await new Promise(r=>setTimeout(r,60))};
    const cp=document.getElementById('crowdPanel'),pane=()=>document.getElementById('standsPane');
    const o={fans:S.spect.length,on:CROWD474.on,side:cp.classList.contains('sidehide')};
    /* 1 · the Fighter tab (the default): the hidden list is empty and nothing is written into it */
    await settle();o.emptyOn=cp.childNodes.length===0&&cp.hidden;
    let writes=0;o.what=[];const mo=new MutationObserver(L=>{writes+=L.length;for(const m of L)if(o.what.length<8)o.what.push(m.type+':'+(m.attributeName||'')+':'+(m.target.id||m.target.className||m.target.nodeName)+':'+m.addedNodes.length+'/'+m.removedNodes.length)});mo.observe(cp,{subtree:true,childList:true,attributes:true,characterData:true});
    const s0=CROWD474.skipped;for(let i=0;i<5;i++)await settle();o.writesOn=writes;o.skipped=CROWD474.skipped-s0;
    /* 2 · the Stands tab and the drawer: the same text and the same number of rows, on and off */
    const tab=t=>document.querySelector('[data-sidetab="'+t+'"]').click();
    const look=async()=>{tab('stands');await settle();const p=pane();return {hidden:p.hidden,rows:p.querySelectorAll('.crow').length,text:p.textContent.replace(/\s+/g,' ').trim(),drawer:standsDrawerHTML({noChron:1}).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().length}};
    const A=await look();
    CROWD474.on=false;await settle();const B=await look();o.fullOff=cp.querySelectorAll('.crow').length;writes=0;for(let i=0;i<3;i++)await settle();o.writesOff=writes;
    CROWD474.on=true;await settle();const C=await look();mo.disconnect();
    o.rows=[A.rows,B.rows,C.rows];o.same=A.text===B.text&&B.text===C.text;o.drawer=[A.drawer,B.drawer,C.drawer];o.paneShown=!A.hidden;o.len=A.text.length;
    if(!o.same){let i=0;while(i<A.text.length&&A.text[i]===B.text[i])i++;o.at=[A.text.slice(Math.max(0,i-40),i+60),B.text.slice(Math.max(0,i-40),i+60)]}
    tab('fighter');await settle();o.emptyAgain=cp.childNodes.length===0&&cp.hidden;return o});
  console.log(JSON.stringify(r));
  assert.equal(r.fans,32);assert(r.on&&r.side,'474 on, the old list hidden by the side tabs');
  assert(r.emptyOn,'the hidden list is empty');assert.equal(r.writesOn,0,'and nothing is written into it');assert(r.skipped>=5,'every refresh skipped it');
  assert(r.paneShown,'the Stands tab shows its pane');assert.deepEqual(r.rows,[32,32,32],'32 fans listed, on and off');
  assert(r.same&&r.len>400,'the Stands tab reads the same, on and off');assert(r.drawer[0]===r.drawer[1]&&r.drawer[1]===r.drawer[2]&&r.drawer[0]>400,'so does the drawer');
  assert.equal(r.fullOff,32,'off: the old list is built as before');assert(r.writesOff>0);assert(r.emptyAgain,'on again: empty again');
  assert.deepEqual(errors,[]);await b.close();console.log('ERRS []');
})().catch(e=>{console.error(e);process.exit(1)});
