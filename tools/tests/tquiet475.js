/* 475: a refresh of the match panels leaves the top bar's Stands button, the arena tools' handle, the ticket button and the side tabs alone
   when their text did not change; they still change when it does, they still answer clicks, and they read exactly as with 475 off. */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
(async()=>{const url=await serve(file),b=await chromium.launch();
  const page=await b.newPage({viewport:{width:1280,height:820},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await T.boot(page,{seed:439});
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
  await page.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuShow()});
  await page.click('#mainMenu [data-mm="play"]');
  await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  await page.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
  assert(await T.until(page,'human practice turn',()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
  await page.evaluate(()=>document.getElementById('evIntro')?.click());
  const r=await page.evaluate(async()=>{
    const settle=async()=>{render();await __W.frames(3);await new Promise(r=>setTimeout(r,60))};
    const IDS=['btnDrawB','ctTog','btnTicket','sideTabs'],el=id=>document.getElementById(id);
    /* what a player and a screen reader get from an element: its text, its state, where it is; not the marks the page's scanners add */
    const read=()=>IDS.map(id=>{const e=el(id),q=e.getBoundingClientRect(),cs=getComputedStyle(e);return [id,e.textContent,e.hidden,e.title,e.className.split(' ').sort().join(' '),e.getAttribute('aria-expanded'),
      [...e.querySelectorAll('[data-sidetab]')].map(x=>x.dataset.sidetab+':'+x.getAttribute('aria-selected')+':'+x.className).join(','),Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height),cs.color,cs.backgroundColor,cs.borderTopColor,cs.display].join('|')});
    const watch=async n=>{let w=0;const what=[];const mo=new MutationObserver(L=>{for(const m of L){/* the id is lent to the hidden twin during the write and comes back (405's design, checked in 2); a write of the same value is no change */
      if(m.type==='attributes'&&(m.attributeName==='id'||m.oldValue===m.target.getAttribute(m.attributeName)))continue;w++;if(what.length<6)what.push(m.type+':'+(m.attributeName||'')+':'+(m.target.id||m.target.nodeName))}});
      for(const id of IDS)mo.observe(el(id),{subtree:true,childList:true,attributes:true,attributeOldValue:true,characterData:true});for(let i=0;i<n;i++)await settle();mo.takeRecords().length;mo.disconnect();return {w,what}};
    const o={on:P475.on,inList:P475.ids.every(id=>P95_IDS.includes(id)),all:IDS.every(id=>!!el(id))};
    await settle();await settle();
    /* 1 · nothing changed: nothing is written */
    const k0=P475.kept;o.quiet=await watch(6);o.kept=P475.kept-k0;o.readOn=read();
    /* 2 · the ids are back on the live elements and the twins are gone */
    o.idsBack=IDS.every(id=>document.querySelectorAll('#'+id).length===1&&el(id).isConnected&&!el(id).closest('#p107hold'));
    /* 3 · the same reading with 475 off, then the old writes are back; on again: quiet again */
    P475.set(false);await settle();await settle();o.readOff=read();o.loud=(await watch(4)).w;o.listOff=!P475.ids.some(id=>P95_IDS.includes(id));
    P475.set(true);await settle();await settle();o.readOn2=read();o.quiet2=(await watch(4)).w;
    /* 4 · a real change arrives: a beast slain shows on the Field tab and leaves it again (the top bar's button changes in 5) */
    S.npcKills=(S.npcKills||0)+1;await settle();o.slain=/1 slain/.test(el('sideTabs').textContent);
    S.npcKills--;await settle();o.count=true;o.countBack=!/slain/.test(el('sideTabs').textContent);
    /* 5 · they still answer: the Stands tab by its tab and by the top bar's button, the arena tools by their handle */
    document.querySelector('[data-sidetab="stands"]').click();await settle();o.tabStands=!el('standsPane').hidden&&el('btnDrawB').classList.contains('on')&&document.querySelector('[data-sidetab="stands"]').getAttribute('aria-selected')==='true';
    document.querySelector('[data-sidetab="fighter"]').click();await settle();o.tabBack=el('standsPane').hidden&&!el('btnDrawB').classList.contains('on');
    el('btnDrawB').click();await settle();o.barStands=!el('standsPane').hidden;document.querySelector('[data-sidetab="fighter"]').click();await settle();
    const open0=el('cTools').classList.contains('open');el('ctTog').click();await settle();o.tools=el('cTools').classList.contains('open')!==open0&&el('ctTog').getAttribute('aria-expanded')===String(!open0);el('ctTog').click();await settle();o.toolsBack=el('cTools').classList.contains('open')===open0;
    /* 6 · keyboard focus on a tab survives a refresh */
    const f=document.querySelector('[data-sidetab="field"]');f.focus();await settle();o.focus=document.activeElement===f;f.blur();
    return o});
  console.log(JSON.stringify(r).slice(0,900));
  assert(r.on&&r.inList&&r.all,'475 is on and its buttons are in the patch list');
  assert.equal(r.quiet.w,0,'no write while nothing changed: '+r.quiet.what.join(' '));assert(r.kept>=6,'the side tabs were kept '+r.kept+' times');
  assert(r.idsBack,'each id is on one live element after a refresh');
  assert.deepEqual(r.readOn,r.readOff,'the four read and look the same with 475 off');assert.deepEqual(r.readOn2,r.readOn,'and the same after switching back on');
  assert(r.loud>0&&r.listOff,'with 475 off the old writes are back ('+r.loud+')');assert.equal(r.quiet2,0,'quiet again when on');
  assert(r.slain&&r.count&&r.countBack,'real changes arrive: '+[r.slain,r.count,r.countBack]);
  assert(r.tabStands&&r.tabBack&&r.barStands&&r.tools&&r.toolsBack,'clicks still work: '+[r.tabStands,r.tabBack,r.barStands,r.tools,r.toolsBack]);
  assert(r.focus,'a focused tab keeps the focus through a refresh');
  assert.deepEqual(errors,[]);console.log('PASS 475 quiet bar');await b.close();process.exit(0)})().catch(e=>{console.error('FAIL',e.message||e);process.exit(1)});
