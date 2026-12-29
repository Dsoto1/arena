/* The board must not pay for Winter Quarters. Exercise all eleven rooms in a
   disposable Manager world, with the same end-of-season fixture as tv109b. */
const assert=require('node:assert/strict'),{chromium,engine}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
const rooms=['over','awards','books','council','renown','fac','staff','market','camp','classic','next'];
const art={over:'court',awards:'laurel',books:'ledger',renown:'laurel',classic:'classic',next:'court'};
const focus={str:'iron',wpn:'spar',mend:'rest',bond:'table'};
const reused={council:'council',fac:'school',staff:'team',market:'recruit',camp:'practice'};

async function season(){
  while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
  menuHide();openManager();await __W.mgrDrawn('#mgrBody');
  newWorld({type:'pre',key:MGR_PRE[0].key});MGR.view=null;
  const w=W_();w.welc99=1;me().coin=2000;MGR_REDRAW();await __W.mgrDrawn('#mgrBody');
  w.mgrs.forEach((m,i)=>{const s=msp(m,1);s.pts=m.isPlayer?31:40-i*3;s.w=12-i;s.b=14;s.ev=14});
  const P=po104New(w),[a,b,c,d]=P.seeds;
  P.sf=[{k:[a,d],adv:[a],pl:null},{k:[b,c],adv:[b],pl:null}];P.fin={k:[a,b],pl:null};
  P.champ=a;P.phase='fin';P.paid={r1:1,sf:1,fin:1};w.po104=P;w.night.po104='fin';
  w.night.bouts=[];w.special=null;w.week=12;
  await __W.frames(2);
}
async function inspect(){
  await __W.frames(2);await document.fonts.ready;
  const root=document.querySelector('.wq109'),ban=root.querySelector('.wq109ban'),title=ban.querySelector('.roomttl b');
  // Marcellus can extend beyond its line box in Chromium. Measure the actual
  // text against the clipping banner and the next line, including descenders.
  const range=document.createRange();range.selectNodeContents(title);
  const bounds=range.getBoundingClientRect(),box=ban.getBoundingClientRect();
  const sub=title.nextElementSibling.getBoundingClientRect();
  const vertical=[...root.querySelectorAll('*')].filter(e=>e.clientHeight&&e.scrollHeight>e.clientHeight+1&&
    /auto|scroll/.test(getComputedStyle(e).overflowY)).map(e=>e.className);
  const scenes=[];
  for(const el of [ban,...root.querySelectorAll('.wqt,.wqcf')]){
    const style=getComputedStyle(el,'::before');
    const key=el===ban?root.dataset.wq109step:(el.dataset.wq109||el.dataset.wq109a).split('|')[1];
    const m=style.backgroundImage.match(/url\(["']?([^"')]+\.webp)/);
    scenes.push([key,m&&m[1]]);
  }
  return {scenes,vertical,step:root.querySelector('.wqs.cur[aria-current=step]').dataset.wq109,
    full:bounds.width>0&&bounds.height>0&&title.scrollWidth<=title.clientWidth+1&&bounds.bottom<=sub.top+1&&
      (getComputedStyle(title).overflowY==='visible'||title.scrollHeight<=title.clientHeight+1)&&
      bounds.left>=box.left-1&&bounds.right<=box.right+1&&bounds.top>=box.top-1&&bounds.bottom<=box.bottom+1,
    fits:document.scrollingElement.scrollWidth<=innerWidth+1&&root.scrollWidth<=root.clientWidth+1};
}

(async()=>{
  const url=await serve(process.argv[2]||'flavius-arena.html'),browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:1440,height:940},serviceWorkers:'block'}),errors=[],hits=[],urls=new Set();
    pg.on('pageerror',e=>errors.push(e.message));
    pg.on('request',r=>{if(/\/winter464_/.test(r.url()))hits.push(r.url())});
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:1,ls:{flavius_v106b1off:'1'}});
    await pg.goto(url,{timeout:90000});await T.ready(pg,90000);await pg.evaluate(season);
    assert.deepEqual(hits,[],'No winter images during boot or a regular match week');
    await pg.evaluate(()=>{const w=W_();po104OffStart(w,w.po104);MGR.tab='night';MGR_REDRAW()});
    const wait=k=>pg.locator('.wq109[data-wq109step="'+k+'"]').waitFor({state:'visible'});
    const ledger=pg.locator('.wqt[data-wq109="go|books"] small');
    for(const width of [1440,390]){
      if(width===390){
        await pg.locator('.wqs.ov').click();await wait('over');
        await pg.setViewportSize({width,height:844});
      }
      for(const [i,k] of rooms.entries()){
        if(i)await pg.locator('.wq109nav [data-wq109="go|'+k+'"]').click();
        await wait(k);
        const r=await pg.evaluate(inspect),note=width+' '+k;
        assert.equal(r.step,'go|'+k,note+' active step');
        assert(r.full,note+' heading clipped');
        assert(r.fits,note+' horizontal overflow');
        assert.deepEqual(r.vertical,[],note+' nested vertical scroll');
        const cards=k==='camp'?[k,...Object.keys(focus)]:i?[k]:rooms;
        assert.deepEqual(r.scenes.map(([room])=>room),cards,note+' banner and tiles');
        for(const [room,src] of r.scenes){
          assert(src,note+' missing scene '+room);
          const small=k==='over'&&room!=='over'&&room!=='next';
          const prefix=small||art[room]?'winter464_':focus[room]?'ludus457_':'ludus456_';
          const scene=prefix+(art[room]||reused[room]||focus[room])+(small?'-sm':'')+'.webp';
          assert(src.endsWith('/'+scene),note+' expected '+scene+' got '+src);
          urls.add(src);
        }
        if(k==='camp'){
          const active=pg.locator('.wqcf.on[aria-pressed=true]'),choice=width===390?'mend':'wpn';
          const key='focus|'+choice;
          assert.notEqual(await active.getAttribute('data-wq109a'),key);
          await pg.locator('.wqcf[data-wq109a="'+key+'"]').click();
          assert.equal(await active.getAttribute('data-wq109a'),key,note+' focus changed');
          assert.equal(await pg.evaluate(()=>W_().wq109a.camp),null,'Changing focus does not hold camp');
        }
        if(!i){
          assert.doesNotMatch(await ledger.innerText(),/[<>]/,'Unreadable estimate');
          assert.match(await ledger.innerText(),/\+\d+/, 'Estimated amount');
          if(width===1440)assert(!hits.some(x=>/winter464_(ledger|laurel|classic)\.webp/.test(x)),'Overview loads only thumbnails for later paintings');
        }
      }
      assert(await pg.locator('.wq109nav [data-wq109="begin"]').isVisible(),'Begin season in room 10');
    }
    await pg.locator('.wqs.ov').click();await wait('over');await ledger.click();await wait('books');
    await pg.locator('[data-wq109="seal"]').click();
    const paid=await pg.evaluate(()=>W_().wq109.sealed.t);
    await pg.locator('.wqs.ov').click();await wait('over');
    assert.doesNotMatch(await ledger.innerText(),/[<>]/,'Unreadable sealed amount');
    assert((await ledger.innerText()).includes(String(paid)),'Room tile reflects actual Ledger amount');
    await pg.evaluate(list=>Promise.all(list.map(async src=>{const image=new Image();image.src=src;await image.decode()})),[...urls]);
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'Winter Quarters, all 11 rooms at 1440 and 390px, art, navigation, ledger, scroll and loading');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
