/* A14 · Recruiting on a disposable league, with the actual portrait worker.
   Measure a cold tab and a return. Assert work and pixels, never a wall-clock budget. */
const {chromium}=require('./_browser'),T=require('./_wait');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const file=path.resolve(process.argv[2]||'flavius-arena.html'),assets=path.join(path.dirname(file),'assets');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css',
  '.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
// File-based regression workers need a same-origin page for imports and Workers.
const server=http.createServer((req,res)=>{
  const absent=()=>{res.writeHead(404);res.end()};
  const url=req.url.split('?')[0];
  let target;
  if(url==='/flavius-arena.html')target=file;
  else if(url.startsWith('/assets/')){
    try{target=path.resolve(assets,decodeURIComponent(url.slice(8)))}catch{return absent()}
    if(!target.startsWith(assets+path.sep)||target.includes('\0'))return absent();
  }else return absent();
  fs.stat(target,(err,st)=>{
    if(err||!st.isFile())return absent();
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});
    fs.createReadStream(target).on('error',()=>res.destroy()).pipe(res);
  });
});

(async()=>{
  const browser=await chromium.launch();
  try{
    await new Promise((ok,no)=>server.once('error',no).listen(0,'127.0.0.1',ok));
    const origin='http://127.0.0.1:'+server.address().port;
    const pg=await browser.newPage({viewport:{width:1440,height:980},serviceWorkers:'block'}),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.context().route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    await T.boot(pg,{seed:1,ls:{flavius_tok93auto:'0'}});
    await pg.goto(origin+'/flavius-arena.html',{timeout:240000});
    await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();MM.fromMenu=true;openManager();
    });
    assert(await T.mgrDrawn(pg,'#mgrBody [data-mg=create]',60000));
    await pg.evaluate(()=>{
      newWorld({type:'pre',key:'crispus',tutorial:true});W_().welc99=1;
      MGR.view=null;MGR.tab='roster';MGR_REDRAW();
    });
    assert(await T.mgrDrawn(pg,'#mgrBody .railmain',60000));

    const result=await pg.evaluate(async()=>{
      const stats=PAINT461.stats,find=s=>document.querySelector('#mgrBody '+s);
      const switchTo=tab=>{MGR.tab=tab;MGR_REDRAW()};
      const check=(condition,label)=>{if(!condition)throw Error(label+' '+JSON.stringify(stats))};
      const idle=()=>!stats.active&&!stats.queued;
      const pixels=el=>{
        const c=el.shadowRoot?.querySelector('canvas');
        check(c?.width&&c.height,'Missing portrait canvas');
        const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        check(a[4*((c.height>>1)*c.width+(c.width>>1))+3]===255,'Transparent portrait centre');
        return a;
      };
      const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
      async function settled(){
        await document.fonts.ready;
        await __W.frames(2);
        check(await __W.until(idle,'portrait queue drained',120000),'Stalled painter');
        check(!stats.errors&&stats.cached>0&&stats.cached<=48&&stats.bytes>0&&stats.bytes<=3*1024*1024,'Cache bound or painting error');
      }
      // Use real intersections so clipped rows below the fold may remain lazy.
      async function visit(){
        const start=performance.now(),renders=stats.renders,hits=stats.hits;
        switchTo('recruit');
        await settled();
        check(!find('image[href^="data:,fr461-"]'),"Unresolved fallback artwork");
        const faces=[...document.querySelectorAll('#recTable tr[data-mg="sel"] fr-paint461')];
        check(faces.length>1,'No market rows');
        const rows=await new Promise(resolve=>{
          const io=new IntersectionObserver(entries=>{
            io.disconnect();
            resolve(entries.filter(e=>e.intersectionRect.width&&e.intersectionRect.height).map(e=>e.target));
          });
          faces.forEach(el=>io.observe(el));
        });
        const ms=Math.round(performance.now()-start);
        const byId=new Map(rows.map(el=>[el.closest('tr').dataset.id,{look:el.dataset.look,data:pixels(el)}]));
        check(byId.size>=3&&new Set([...byId.values()].map(x=>x.look)).size>=3,'Missing or identical recruits');
        return {byId,info:{ms,rows:byId.size,renders:stats.renders-renders,hits:stats.hits-hits}};
      }
      await settled();
      const roster='[data-mg="lsel"][data-id] .portrait fr-paint461';
      const original=pixels(find(roster)),look=find(roster).dataset.look;
      const first=await visit();
      switchTo('roster');await settled();
      const again=await visit();
      check(again.info.renders===0&&again.info.hits>0,'Warm market should reuse portraits');
      check(first.byId.size===again.byId.size,'Visible recruit count changed');
      for(const [id,{look,data}] of first.byId){
        const warm=again.byId.get(id);
        check(warm?.look===look&&same(warm.data,data),'Wrong cached pixels for '+id);
      }

      const profile=()=>find('.rc1pp fr-paint461');
      const prior=profile().dataset.look;
      const [id,expected]=[...again.byId].find(([,x])=>x.look!==prior);
      find('#recTable tr[data-id="'+CSS.escape(id)+'"]').click();
      await settled();
      check(MGR.sel===id&&profile().dataset.look===expected.look,'Card did not follow selection');
      // Local selection can rebuild the card after the room's queue
      // drains. Wait for the replacement to reach the intersection observer.
      check(await __W.until(()=>profile()?.shadowRoot?.querySelector('canvas')?.width,
        'selected recruit portrait',12000),'No card painting '+JSON.stringify(profile()?.getBoundingClientRect()));
      const card=pixels(profile());
      if(card.length===expected.data.length)check(same(card,expected.data),'Card differs from matching row');

      // Reveal uncached rows, leave while the list is painting, and make sure
      // late completions cannot overwrite a recycled slot in the roster.
      const list=find('#recTable');
      list.scrollTop=list.scrollHeight;
      await __W.frames(2);
      const busy=!idle();
      switchTo('roster');await settled();
      check(!find('#recTable')&&find(roster)?.dataset.look===look,'Market still mounted or roster changed');
      check(same(original,pixels(find(roster))),'Late market paint corrupted roster');
      return {first:first.info,again:again.info,busy};
    });
    console.log('Recruiting',JSON.stringify(result));
    await pg.evaluate(()=>CUR_MODAL.done(null));
    await pg.locator('#modal').waitFor({state:'hidden'});
    await pg.waitForFunction(()=>{
      const s=PAINT461.stats;
      return !s.active&&!s.queued&&!s.visible&&!s.bytes&&!s.cached;
    },null,{timeout:30000});
    assert.equal(await pg.evaluate(()=>PAINT461.stats.errors),0);
    assert.deepEqual(errors,[]);
    console.log('PASS marketpaint · visible rows, cached pixels, selected profile, tab return and cleanup');
  }finally{await browser.close();server.close();server.closeAllConnections?.()}
})().catch(e=>{console.error('FAIL',e);process.exitCode=1});
