/* Live navigation with a disposable career. Covers decorative painting requests,
   compact layouts and the original identity, status and action elements. */
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const path=require('node:path'),assert=require('node:assert/strict');
const art='ludus456_',rooms=['ludus','roster','armory','recruit','infirm','practice','night','exch','news','league','sched','imp','trophy','me'];
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1440,height:940}}),errors=[],files=new Set();
    // Software WebKit can spend longer than the standard 15 s settling
    // accessibility focus after opening a career. Still wait for the real sync.
    const drawn=selector=>T.mgrDrawn(p,selector,engine==='webkit'?90000:undefined);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{
      const file=new URL(r.url()).pathname.split('/').pop();
      if(file.startsWith(art))files.add(file.slice(art.length,-5));
    });
    await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(p,{seed:1});
    await p.goto(url,{timeout:120000});await T.ready(p,95000);
    assert.equal(files.size,0,'Manager art should not load on boot');
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();openManager();
    });
    assert(await drawn('#mgrBody [data-mg=create]'));
    const check=async key=>{
      const state=await p.evaluate(async key=>{
        const intro=key==='start';
        const el=document.querySelector(intro?'#mgrBody>p:first-child':'#mgrBody .railmain .roomhd');
        const layer=key==='ludus'?el.querySelector('.lu100sh'):el;
        const pseudo=intro||key==='ludus'?null:key==='night'?'::before':'::after';
        const css=getComputedStyle(layer,pseudo),root=document.getElementById('mgrBody');
        const picture=async style=>{
          const src=style.backgroundImage.match(/url\("([^"]*(?:ludus456|vista478|travel466)_[^"]+)"\)/)?.[1];
          if(!src)return {missing:key};
          const img=new Image();img.src=src;await img.decode();
          return {src:src.split('/').pop(),w:img.naturalWidth};
        };
        // Match Week moved the arena below the festival standard.
        const field=key==='night'&&root.querySelector('.bill472 .mw105b.open .field472');
        const backdrop=field&&await picture(getComputedStyle(field));
        const title=el.querySelector('.roomttl b,.roomttl h2');
        return {...await picture(css),backdrop,night:field&&night91Bout(W_(),W_().night.bouts[+field.closest("article").dataset.mw105b]),
          host:key==="night"&&mw105City(W_()).toLowerCase().split(" ")[0],road:!el.classList.contains("ticket478")&&el.dataset.road466,h:el.offsetHeight,over:root.scrollWidth-root.clientWidth,
          clipped:title&&title.scrollWidth>title.clientWidth+2,hit:pseudo&&css.pointerEvents};
      },key);
      const label=JSON.stringify(state);
      if(key==='night'){
        assert.equal(state.src,state.road?'travel466_'+state.road+'.webp':'vista478_'+state.host+'.webp',label);
        assert.equal(state.backdrop?.src,state.night?art+'night.webp':'vista478_daylight.webp',label);
        assert(state.backdrop.w>=1000,label);
      }else assert.equal(state.src,art+key+'.webp',label);
      assert(state.w>=1000&&state.over<=2,label);
      if(state.hit)assert.equal(state.hit,'none',label);
      if(key==='infirm')assert(!state.clipped,label);
      if(p.viewportSize().width===1440&&!['start','night','ludus'].includes(key))assert(Math.abs(state.h-74)<=2,label);
    };
    await check('start');assert.deepEqual([...files],['start']);
    await p.evaluate(()=>{newWorld({type:'pre',key:'crispus'});W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW()});
    assert(await drawn('#desk99 .bt470 .bo470'));
    // On a wide screen the week banner's painting reaches the end of its shade: no hard edge, no old drawing beside it.
    await p.setViewportSize({width:2000,height:993});
    const reach=await p.evaluate(async()=>{
      const el=document.querySelector('#mgrBody .lu100ban .lu100sh'),css=getComputedStyle(el),im=new Image();
      im.src=css.backgroundImage.match(/url\("([^"]*ludus456_ludus[^"]+)"\)/)[1];await im.decode();
      const [w,h]=css.backgroundSize.split(/,(?![^(]*\))/).pop().trim().split(/ (?![^(]*\))/);
      const probe=document.createElement('i');probe.style.cssText='position:absolute;'+(w==='auto'?'height:'+h:'width:'+w);el.append(probe);
      const wide=w==='auto'?probe.offsetHeight*im.naturalWidth/im.naturalHeight:probe.offsetWidth;probe.remove();
      return {part:wide/el.offsetWidth,tall:wide*im.naturalHeight/im.naturalWidth/el.offsetHeight};
    });
    assert(reach.part>=.59&&reach.tall>=1,'week banner '+JSON.stringify(reach));
    for(const width of [1440,390]){
      await p.setViewportSize({width,height:width===1440?940:844});
      for(const key of rooms){
        await p.evaluate(key=>{
          if(MGR.tab===key)return;
          const group=key==='sched'?'.railmain .wd101sea':'.mtabs button';
          const b=document.querySelector('#mgrBody '+group+'[data-mg=tab][data-id="'+key+'"]');
          if(!b||b.disabled)throw Error('Unavailable tab '+key);
          b.click();
        },key);
        await p.waitForFunction(k=>MGR.tab===k,key,{timeout:engine==='webkit'?90000:30000});
        assert(await drawn('#mgrBody .railmain .roomhd'));
        await check(key);
        // The undercard now has its own daylight painting. Open the actual
        // torchlit bout as well, so both backgrounds must be served.
        if(key==='night'&&width===1440){
          await p.evaluate(()=>{MW105.open=new Set([1]);MGR_REDRAW()});
          await p.waitForSelector('.mw105b.open .field472.night472');
          await check(key);
        }
        if(key==='ludus'){
          const desk=await p.evaluate(async()=>{
            const pics=[...document.querySelectorAll('.lu100tiles img.sc100')];
            await Promise.all(pics.map(i=>i.decode()));
            return {files:pics.map(i=>i.src.split('/').pop()).sort(),
              people:document.querySelectorAll('#council83 .c83p').length,
              house:document.querySelector('.house456')?.textContent===SC100H().replace('&#183;','·'),
              pips:!!document.querySelector('.k-school .pips i')};
          });
          assert.deepEqual(desk.files,['armory','promote','school','team'].map(k=>art+k+'.webp'));
          assert(desk.people&&desk.pips&&desk.house,JSON.stringify(desk));
          if(width===1440)assert(!files.has('roster'),'Unvisited departments should stay unloaded');
        }
      }
    }
    assert.deepEqual(files,new Set([...rooms,'start','council','school','promote','team']));
    assert.deepEqual(errors,[]);
    console.log('PASS 19 paintings, live weekly cards, 14 destinations at desktop and phone widths, lazy requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
