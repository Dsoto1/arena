/* A30 · live generated entrants, real route buttons, travel locks, disclosure,
   team grouping, the Studio flag renderer and three Match Week viewports. */
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
async function run(){
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({hasTouch:true,serviceWorkers:'block',viewport:{width:1440,height:1000}});
    p.setDefaultTimeout(90000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});
    await p.goto(url,{timeout:180000,waitUntil:'domcontentloaded'});
    await T.ready(p,120000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();openManager();
    });
    assert(await T.mgrDrawn(p,'#mgrBody [data-mg=create]'));
    await p.evaluate(()=>{
      newWorld({type:'pre',key:'crispus'});W_().welc99=1;
      MGR.view=null;MGR.tab='night';MGR.confirmEnd=false;MGR_REDRAW();
    });
    const bill='.bill472 .mw105b.open',field=bill+' .field472';
    await p.waitForSelector(field);
    const state=()=>p.evaluate(()=>[me().coin, W_().night.travel, W_().night.bouts.map(b=>[b.ents,b.bets,b.done])]);
    // Render a later season in a detached template without advancing the career.
    assert.equal(await p.evaluate(()=>{
      const t=document.createElement('template');
      t.innerHTML=mgrHTML();
      const hd=t.content.querySelector('.games472 .roomttl span');
      if(!hd)throw Error('Missing Match Week header');
      const w=W_(),week=w.week;
      try{
        w.week=13;
        const next=document.createElement('template');next.innerHTML=mgrHTML();
        return next.content.querySelector('.games472 .roomttl span')?.textContent.trim();
      }finally{w.week=week}
    }),'Week 1  ·  Match Week');
    const before=await state();
    // Match Week can display several events at the same venue. Each info
    // button opens that row's printed card, independent of the active game.
    const showCard=async (row,action)=>{
      const info=p.locator(row+' .info472').first();
      const prior=await info.evaluate(button=>{
        const article=button.closest('article'),b=W_().night.bouts[+article.dataset.mw105b];
        return {key:b.ev,name:EVENTS[b.ev].n,city:mw105City(W_()),open:article.classList.contains('open')};
      });
      assert.equal(await info.getAttribute('data-info472'),'e:'+prior.key);
      if(action==='key')await info.press('Enter');
      else if(action==='tap')await info.tap();
      else await info.click();
      const dialog=p.locator('dialog.folio472[open]');
      await dialog.waitFor({timeout:10000});
      const art=await dialog.evaluate((d,key)=>{
        const img=d.querySelector('.print472 .cimg'),r=img.getBoundingClientRect();
        const src=getComputedStyle(img).backgroundImage;
        const pic=new Image();pic.src=src.slice(5,-2);
        return pic.decode().then(()=>({
          title:d.querySelector('h2').textContent,venue:d.querySelector('header small').textContent,
          correct:img.getAttribute('aria-label')===cardLabel('e:'+key),w:r.width,h:r.height,
          fits:r.x>=0&&r.right<=innerWidth+1&&d.scrollWidth<=d.clientWidth+1,
          tip:!!d.querySelector('[data-card]'),rounds:d.querySelectorAll('li').length===EVENTS[key].rounds.length
        }));
      },prior.key);
      assert.equal(art.title,prior.name);
      assert(art.venue.includes(prior.city)&&art.correct&&art.fits&&art.rounds&&!art.tip,JSON.stringify(art));
      assert(art.w>=240&&Math.abs(art.w/art.h-240/346)<.01,'card framing '+JSON.stringify(art));
      if(action==='key')await p.keyboard.press('Escape');
      else if(action==='tap')await dialog.locator('button').tap();
      else await p.mouse.click(2,2);
      await dialog.waitFor({state:'detached',timeout:5000});
      await p.evaluate(()=>__W.frames(5));
      assert(await info.evaluate((btn,open)=>document.activeElement===btn&&btn.closest('article').classList.contains('open')===open,prior.open),'focus or bout changed');
    };
    await showCard(bill,'key');
    await showCard('.bill472 .mw105b:not(.open)','click');
    assert(await p.locator(bill+' .bar472 [data-mg=sim][data-bt106]').count(),'road lock');
    const toggle=p.locator(bill+' .odds472');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.click();
    await p.waitForSelector(bill+' .market472 table');
    await p.evaluate(()=>MGR_REDRAW());
    await p.waitForSelector(bill+' .market472 table');
    await toggle.click();
    assert(await p.locator(bill+' .market472').isHidden());
    assert.deepEqual(await state(),before,'disclosure spent money or changed a booking');
    // The special varies across engines. Use a detached six-seat booking
    // like tv102a where the career has no team event. Restore before play.
    await p.evaluate(()=>{
      const w=W_(),n=w.night;
      let i=n.bouts.findIndex(b=>mw105Sp(b)&&any100Team(b));
      if(i<0){
        const b={tier:'spc100',ev:'naumachia',purse:100,special:true,fee:0,ents:[],done:false,res:null,bets:[],
          any100:{fee:20,src:'ed',day:1,rx:null,side:{},paid:{},hire:{},ed:{}}};
        const used=any100Used(w);
        for(const g of w.glads.filter(g=>g.alive&&!used.has(g.id)&&!any100Own(g.id,me())).slice(0,6))any100Put(b,g.id);
        window.testTeam472=b;i=n.bouts.push(b)-1;
      }
      MW105.open=new Set([i]);MGR_REDRAW();
    });
    await p.waitForSelector(field+'.sides472');
    assert(await p.evaluate(()=>{
      const a=document.querySelector('.bill472 .mw105b.open'),b=W_().night.bouts[+a.dataset.mw105b];
      const rows=[...a.querySelectorAll('.row472')];
      return rows.length===2&&rows.every((e,i)=>{
        const expected=b.ents.filter(id=>any100SideOf(b,id)===(i?'B':'A'));
        return JSON.stringify([...e.querySelectorAll('.entry472')].map(x=>x.dataset.fighter472))===JSON.stringify(expected);
      });
    }),'team sides or seat order');
    // A closed special event with the longest texts (German, road paid): the
    // name keeps whole words and nothing slides under the entry button.
    await p.evaluate(()=>{
      const i=W_().night.bouts.findIndex(b=>mw105Sp(b)&&any100Team(b));
      MW105.open=new Set([i?0:1]);MGR_REDRAW();
    });
    for(const width of [1440,1024,390]){
      await p.setViewportSize({width,height:900});
      const bad=await p.evaluate(async()=>{
        await document.fonts.ready;await __W.frames(4);
        const row=document.querySelector('.bill472 .mw105b.spc:not(.open)>.a1ev');
        if(!row)return ['no closed special'];
        const out=[],name=row.querySelector('.a1nm'),fee=[...row.querySelectorAll('.a1mon b')].pop(),label=fee?.parentElement.querySelector('span');
        name.textContent='Naumachia';if(fee)fee.textContent='−25 ein Platz';if(label)label.textContent='Anmeldung';
        const note=row.querySelector('.a1st .a1note')||row.querySelector('.a1st').lastElementChild;
        if(note)note.textContent='voll · du kannst noch einen freien Lückenfüller verdrängen (25 Münzen)';
        await __W.frames(2);
        const lines=name.getBoundingClientRect().height/parseFloat(getComputedStyle(name).lineHeight);
        if(lines>1.5)out.push('name broken over '+lines.toFixed(1)+' lines');
        const box=row.getBoundingClientRect(),act=row.querySelector('.a1act').getBoundingClientRect();
        for(const e of row.querySelectorAll('.a1nm,.a1mon b,.a1mon span')){
          const r=e.getBoundingClientRect();
          if(r.right>box.right+1||(r.right>act.left+1&&r.left<act.right-1&&r.bottom>act.top+1&&r.top<act.bottom-1))out.push('overlap '+e.className+' '+e.textContent);
        }
        return out;
      });
      assert.deepEqual(bad,[],width+'px closed special: '+bad.join(', '));
    }
    await p.setViewportSize({width:1440,height:1000});
    await p.evaluate(async()=>{
      const w=W_();
      if(window.testTeam472){
        w.night.bouts.splice(w.night.bouts.indexOf(window.testTeam472),1);
        delete window.testTeam472;
      }
      travelClick('travelpay');mw105Go(w);
      for(const i of mw105Seq(w.night)){
        if(w.night.bouts[i].tier==='feature')break;
        await runBoutSim(i);
      }
      const b=w.night.bouts.find(b=>b.tier==='feature');
      // A pre-booked fighter is not guaranteed on every platform.
      if(!b.ents.some(id=>any100Own(id,me()))){
        const own=rosterOf(me()).find(g=>g.alive&&!g.inj&&!any100Used(w).has(g.id));
        if(!own)throw Error('No free starter for feature fixture');
        b.ents.splice(3,1,own.id);
      }
      console.log('Feature seats',b.ents.length);
      MGR_REDRAW();
    });
    await p.waitForSelector('.bill472 .done .mw105tg');
    await p.waitForSelector(field+' .profile472');
    assert.equal(await p.locator(field+' .entry472').count(),4);
    assert.equal(await p.locator(bill+' .bar472 [data-bt106]').count(),0);
    for(const action of ['fight','watch','sim'])assert(await p.locator(bill+' .bar472 [data-mg='+action+']').isVisible(),action);
    const travelChoice=p.locator('.ask76bg [data-ask76="0"]').first();
    if(await travelChoice.isVisible())await travelChoice.click();
    const booked=await state();
    for(const [width,height] of [[1440,1000],[1024,800],[390,844]]){
      await p.setViewportSize({width,height});
      await p.evaluate(async()=>{await document.fonts.ready;await __W.frames(5)});
      await p.locator(field).evaluate(e=>e.scrollIntoView({block:'center'}));
      await p.waitForFunction(()=>[...document.querySelectorAll('.field472 fr-paint461')].every(e=>e.dataset.p461==='ready'));
      if(width===390)await showCard(bill,'tap');
      const issues=await p.evaluate(()=>{
        const a=document.querySelector('.bill472 .mw105b.open'),b=W_().night.bouts[+a.dataset.mw105b];
        const issues=[];
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
        const box=document.querySelector('.games472').getBoundingClientRect();
        for(const n of document.querySelectorAll('.games472 :is(.mw105wk,.mw105chip,[data-bt85])')){
          const r=n.getBoundingClientRect();
          if(r.width&&(r.right>box.right+1||r.left<box.left-1))issues.push('banner overflow '+n.className);
        }
        // Check the live week box, then stress the same slots with long labels
        // and concurrent open/settled bets. Only change text, never a career.
        const week=document.querySelector('.games472.mw105slim .mw105wk');
        const cells=[...week.querySelectorAll('.mw105ti div')];
        if(cells.length!==6)issues.push('missing week total');
        const checkWeek=()=>{
          for(const n of week.querySelectorAll('.mw105wh b,.mw105wh span,.mw105ti i,.mw105ti b,.mw105nt,button')){
            if(!n.offsetWidth||n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)issues.push('week label clipped '+n.textContent);
          }
          for(const n of document.querySelectorAll('.games472 .walk96b,.games472 span.mw105chip:only-child')){
            if(n.offsetWidth&&n.scrollWidth>n.clientWidth+1)issues.push('banner label clipped '+n.textContent);
          }
          const columns=cells.filter(e=>e.offsetTop===cells[0].offsetTop).length;
          if(columns!==(innerWidth<=760?3:6))issues.push('week columns '+columns);
        };
        checkWeek();
        const saved=new Map();
        function replace(el,text){saved.set(el,el.textContent);el.textContent=text}
        ['Gemeldet','Gebühren','Dein Anteil','Wetten','Urteile','Gekämpft'].forEach((label,i)=>replace(cells[i].querySelector('i'),label));
        const walk=document.querySelector('.games472 .walk96b');
        if(walk)replace(walk,'Passeggia per la piazza della città');
        replace(cells[3].querySelector('b'),'1250 gesetzt · +250');
        replace(cells[4].querySelector('b'),'3 wartend');
        replace(week.querySelector('.mw105nt'),'Wochenende simuliert die 2 verbleibenden Kämpfe.');
        checkWeek();
        for(const [el,text] of saved)el.textContent=text;
        if(innerWidth<500)for(const n of document.querySelectorAll('.games472 .mw105ba .btn')){const h=n.getBoundingClientRect().height;if(h&&h<34)issues.push('thumb size '+n.textContent.trim()+' '+h)}
        if(a.querySelector('.a1ev .a1art,.a1ev [data-card]')||!(a.querySelector('.a1ev .info472')?.offsetWidth>=44))issues.push('event info button');
        for(const n of a.querySelectorAll('.entry472,.bar472 button,.arch472,.name472,.crest472,.profile472')){
          const r=n.getBoundingClientRect();
          if(r.width<1||r.left< -1||r.right>innerWidth+1)issues.push(n.className+' outside');
        }
        const entries=[...a.querySelectorAll('.entry472')];
        for(const [i,e] of entries.entries()){
          const g=gById(b.ents[i]),paint=e.querySelector('fr-paint461'),crest=e.querySelector('.crest472 img');
          if(!paint||e.dataset.fighter472!==g.id||e.querySelector('.name472').textContent!==g.name)issues.push('identity '+i);
          else if(g.look?.likeness&&g.look.likeness!==JSON.parse(paint.dataset.look).likeness)issues.push('likeness '+i);
          if(!(crest?.naturalWidth>0))issues.push('crest '+i);
          const r=e.querySelector('.portrait').getBoundingClientRect();
          if(Math.abs(r.width-r.height)>1||r.width<75)issues.push('portrait '+i);
        }
        return issues;
      });
      assert.deepEqual(issues,[],width+'px '+issues.join(', '));
    }
    assert.deepEqual(await state(),booked,'resize changed career');
    // A deliberately multicolour Studio flag must survive unchanged.
    await p.evaluate(()=>{
      me().flag={v:2,c1:'#175242',c2:'#a41321',fg:'#ffda64',emb:'boar',pat:'pale',ins:'CP'};
      MGR_REDRAW();
    });
    await p.waitForSelector('.flag472:not(.stamp472) img');
    assert(await p.evaluate(()=>{
      const match=(sel,type,n)=>document.querySelector(sel).getAttribute('src')===insignia100(me().flag,type,n);
      return match('.flag472 img','vexillum',240)&&match('.owned472 .crest472 img','parma',96);
    }),'Studio design was substituted');
    assert.deepEqual(errors,[]);
    console.log('PASS tmatch472',engine,'· event cards, travel, wagers, teams, results, active four, custom flag, week totals, 1440/1024/390');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
