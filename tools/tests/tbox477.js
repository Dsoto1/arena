/* 477 (C18): in Safari's engine each match panel paints inside its own box. Chromium by default: off (nothing changes). Forced on: the panels carry the
   rule on the wide layout only, nothing a panel shows reaches outside its box and nothing inside is fixed to the window (either would be cut or moved),
   every panel and every child keeps its place and size to the pixel grid (under 1 px), the switch at runtime takes it away again; the kill switch wins. */
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('./_browser');const T=require('./_wait');
(async()=>{const page=process.argv[2]||'flavius-arena.html',url=/^https?:/.test(page)?page:pathToFileURL(path.resolve(page)).href;const b=await chromium.launch();const errs=[],bad=[];
  const ok=(name,cond,info)=>{console.log((cond?'ok  ':'FAIL')+' '+name+(info!==undefined?' '+JSON.stringify(info):''));if(!cond)bad.push(name)};
  const open=async(ls,w,h)=>{const c=await b.newContext({viewport:{width:w||1440,height:h||900}}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:477,ls});await p.goto(url,{waitUntil:'domcontentloaded'});await T.ready(p,90000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,60));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&!cur().cpu&&i>25)break}});
    return {c,p}};
  const state=p=>p.evaluate(()=>({wk:typeof P107S!=='undefined'&&P107S.webkit&&!P107S.off,on:P477.on,style:!!document.getElementById('p477'),contain:[...document.querySelectorAll('main.layout>*>*')].map(e=>getComputedStyle(e).contain)}));
  const scanOf=p=>p.evaluate(()=>{const out=[];for(const P of document.querySelectorAll('main.layout>*>*')){const pr=P.getBoundingClientRect();if(!pr.width||!pr.height)continue;const name=P.id||P.className.split(' ')[0];
        /* a child already cut by a scrolling or clipping parent inside the panel cannot be cut again by the panel */
        const cut=e=>{for(let x=e.parentElement;x&&x!==P;x=x.parentElement){const c=getComputedStyle(x);if(c.overflowX!=='visible'||c.overflowY!=='visible')return true}return false};
        if(getComputedStyle(P).overflow!=='visible')continue;
        for(const e of P.querySelectorAll('*')){if(e.namespaceURI!=='http://www.w3.org/1999/xhtml'&&e.tagName!=='svg')continue;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)continue;
          if(c.position==='fixed'){out.push(name+' holds a fixed '+e.tagName+'.'+e.className);continue}
          const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;const o=Math.max(pr.left-r.left,r.right-pr.right,pr.top-r.top,r.bottom-pr.bottom);
          if(o>1&&!cut(e))out.push(name+' > '+e.tagName.toLowerCase()+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).split(' ').slice(0,2).join('.')+' out by '+Math.round(o))}}
      return [...new Set(out)]});
  /* 1. default in Chromium: off */
  {const {c,p}=await open({});const s=await state(p);ok(s.wk?'Safari engine by default: on':'not Safari\'s engine, by default: no rule, no panel boxed',s.wk?s.on&&s.style&&s.contain.every(x=>/layout/.test(x)&&/paint/.test(x)):!s.on&&!s.style&&s.contain.every(x=>x==='none'),{n:s.contain.length});await c.close()}
  /* 2. the kill switch wins over the force */
  {const {c,p}=await open({flavius_box477force:'1',flavius_box477off:'1'});const s=await state(p);ok('kill switch: off even when forced',!s.on&&!s.style);await c.close()}
  /* 3. forced on, wide layout */
  {const {c,p}=await open({flavius_box477force:'1'});const s=await state(p);ok('forced on: every panel of the match is boxed',s.on&&s.contain.length>=4&&s.contain.every(x=>/layout/.test(x)&&/paint/.test(x)),s.contain);
    /* nothing reaches out, nothing is fixed: sampled while the human may act, with the three side tabs opened, with pointers over the bar and the board, then while the computers play */
    const scan=()=>scanOf(p);
    let found=[];const add=async tag=>{for(const x of await scan())found.push(tag+': '+x)};
    await add('human turn');
    for(const i of [2,3,1]){const t=p.locator('#sideTabs>*:nth-child('+i+')');if(await t.count()){await t.click().catch(()=>{});await p.waitForTimeout(150);await add('side tab '+i)}}
    for(const sel of ['#actions button','#board .statrow','#board .pieces *','#board .avatar','#turnInd']){const e=p.locator(sel).first();if(await e.count()&&await e.isVisible().catch(()=>false)){await e.hover({timeout:2000}).catch(()=>{});await p.waitForTimeout(250);await add('pointer on '+sel)}}
    /* same place and size with the box on and off (the human's turn stands still) */
    await p.mouse.move(3,3);await p.waitForTimeout(200);
    const geo=()=>p.evaluate(()=>[...document.querySelectorAll('main.layout>*>*, main.layout>*>*>*, main.layout>*>*>*>*')].filter(e=>e.tagName!=='CANVAS').map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}));
    const g1=await geo();await p.evaluate(()=>P477.set(false));const s0=await state(p),g0=await geo();await p.evaluate(()=>P477.set(true));
    let worst=0;if(g0.length===g1.length)g0.forEach((a,i)=>a.forEach((v,k)=>{worst=Math.max(worst,Math.abs(v-g1[i][k]))}));
    ok('runtime switch takes the rule away and puts it back',!s0.on&&!s0.style&&s0.contain.every(x=>x==='none')&&(await state(p)).on);
    ok('every panel and child keeps its place and size (under 1 px)',g0.length===g1.length&&g0.length>40&&worst<1,{boxes:g0.length,worst:+worst.toFixed(3)});
    /* the computers play */
    await p.evaluate(()=>{const me=cur();me.cpu=true;SPEED='fast';try{endTurn()}catch(e){}});
    for(let i=0;i<10;i++){await p.waitForTimeout(400);await p.evaluate(()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)});await add('computers play')}
    found=[...new Set(found.map(x=>x.replace(/^[^:]+: /,'')))];
    ok('nothing a panel shows reaches outside its box, nothing in it is fixed to the window',found.length===0,found.slice(0,12));await c.close()}
  {const {c,p}=await open({flavius_box477force:'1',flavius_box477what:'layout'});const s=await state(p);ok('flavius_box477what=layout: the layout box alone',s.on&&s.contain.every(x=>x==='layout'),s.contain.slice(0,2));await c.close()}
  /* 3b. v1.20: the same in Roma Practice, over http (its pictures need it): the fan's card, the side tabs, the arena tools, then computer turns */
  {const serve=require('../perf95/serve'),U=await serve(path.resolve(page)),c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:439,ls:{flavius_box477force:'1'}});await p.goto(U,{waitUntil:'domcontentloaded'});await T.ready(p,90000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;await seedEmpireCrowd();menuShow()});
    await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();await p.selectOption('#duel439arena','night');await p.locator('#mBtns .pick439').first().click();
    const inRoma=await T.until(p,'Roma',()=>ROMA471.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000);
    let found=await scanOf(p);const more=async()=>{await p.waitForTimeout(250);found.push(...await scanOf(p))};
    for(let i=0;i<3;i++){const at=await p.evaluate(i=>{const r=cv.getBoundingClientRect(),s=ROMA471.seats()[i*9];return [r.left+s.x,r.top+s.y-TW*.225]},i);await p.mouse.click(...at);await more()}
    for(const i of [2,3,1]){const t=p.locator('#sideTabs>*:nth-child('+i+')');if(await t.count()){await t.click().catch(()=>{});await more()}}
    await p.evaluate(()=>seatToggle(S.players[0]));for(let i=0;i<8;i++){await p.waitForTimeout(300);await more()}
    if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/box-roma.png'});
    found=[...new Set(found)];ok('Roma: nothing reaches outside its panel, nothing in it is fixed',inRoma&&found.length===0,found.slice(0,12));await c.close()}
  /* 4. narrow layout: the rule does not apply */
  {const {c,p}=await open({flavius_box477force:'1'},900,800);const s=await state(p);ok('1000 px and under: no panel boxed',s.on&&s.contain.every(x=>x==='none'),{n:s.contain.length});await c.close()}
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(bad.length||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
