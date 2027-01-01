// A38, two builds at a single loopback origin. Run at the root of the
// v1.20 beta checkout with the old Git objects available. Do not use page.route,
// which disables HTTP caching. Only the disposable context owns the saved career.
const {chromium,webkit}=require('playwright'),T=require(process.cwd()+'/tools/tests/_wait'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto');
const before='1b012a81a90791111c9d2922ee54fcb6d18e53b1';
const git=(...args)=>cp.execFileSync('git',args,{maxBuffer:20e6});
const changed=git('diff','--name-only','--diff-filter=M',before,'HEAD','--','assets').toString().trim().split('\n');
const oldFiles=Object.fromEntries([...changed,'flavius-arena.html','version.json'].map(f=>[f,git('show',before+':'+f)]));
const assets=changed.filter(f=>f.endsWith('.webp')).map(f=>f.slice(7));
assert.equal(assets.length,53);let version=119,events=[],miss=[];
const fixture=http.createServer((req,res)=>{
 const {pathname,search}=new URL(req.url,'http://127.0.0.1');
 let f=pathname.replace(/^\/play-beta\//,'');
 if(f==='index')f='flavius-arena.html';
 if(!(/^(assets\/[\w./-]+|flavius-arena.html|version.json)$/.test(f))||f.includes('..')||!fs.existsSync(f)||!fs.statSync(f).isFile()){
   if(!pathname.includes('favicon.ico'))miss.push(pathname);
   res.writeHead(404);res.end();return;
 }
 const b=(version===119&&oldFiles[f])||fs.readFileSync(f);
 if(assets.includes(f.slice(7)))events.push(f+search);
 const type=({html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'})[f.split('.').pop()]||'application/octet-stream';
 res.writeHead(200,{'Content-Type':type,'Content-Length':b.length,'Last-Modified':new Date(Date.now()-(version===119?66000000:3600000)).toUTCString(),'ETag':'"'+crypto.createHash('md5').update(b).digest('hex')+'"', ...(/html|javascript|json/.test(type)?{'Cache-Control':'no-cache'}:{}),'Content-Security-Policy':"connect-src 'self';font-src 'self' data:; style-src 'self' 'unsafe-inline'"});
 res.end(b);
});
(async()=>{
  await new Promise(r=>fixture.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+fixture.address().port+'/play-beta/index';
  const eng=process.argv[2]==='webkit'?webkit:chromium;const browser=await eng.launch();
  const errors=[];
  try{
    const ctx=await browser.newContext({viewport:{width:1440,height:930},serviceWorkers:'block'});
    let previous=null,postFare=null;
    for(let i=0;i<3;i++){
      events=[];version=i===0?119:120;
      const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('!',e.message.slice(0,130))});p.setDefaultTimeout(135000);
      await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});await p.goto(url,{waitUntil:'domcontentloaded',timeout:155000});await T.ready(p,120000);
      const result=await p.evaluate(async keys=>{
        const version=MILESTONES[0].v;
        const sizes=await Promise.all(keys.map(async key=>{const im=new Image();im.src=assetURL(key);await im.decode();return [im.width,im.height]}));
        while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(3)}
        menuHide();openManager();
        return {version,sizes};
      },assets);
      assert.equal(result.version,i?'1.20':'1.19');
      let diff=0;
      for(const [idx,f] of assets.entries()){
        const b=fs.readFileSync('assets/'+f),str=b.toString('ascii',12,16);
        const dim=str==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:str==='VP8L'?[1+(b.readUInt32LE(21)&16383),1+(b.readUInt32LE(21)>>14&16383)]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
        if(result.sizes[idx].join()!=dim.join())diff++;
      }
      console.log(eng.name(),i,result.version,'different from latest dimensions',diff,'changed art requests',new Set(events).size,'rev',new Set(events.filter(f=>f.includes('?v=120'))).size);
      if(i)assert.equal(diff,0);
      if(i===1)assert.equal(new Set(events.filter(f=>f.includes('?v=120'))).size,53);
      assert(await T.mgrDrawn(p,'#mgrBody',95000));
      if(!i){
        await p.evaluate(async()=>{newWorld({type:'pre',key:'crispus'});W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW();if(!await saveWorld(true))throw Error('No save')});
      }else{
        await p.waitForSelector('#mgrBody [data-mg="load"]',{state:'attached',timeout:25000});
        const target=p.locator('#mgrBody [data-mg="load"]').first();
        await target.evaluate(el=>el.click());
        if(i===1){
           const ask=p.locator('.verask');
           await ask.waitFor({state:'visible',timeout:90000});
           const message=await ask.innerText();
           assert.match(message,/1[.]19/);assert.match(message,/1[.]20/);
           await ask.locator('[data-verask=yes]').evaluate(el=>el.click());
           console.log('  Confirmed the in-game 1.19 to 1.20 upgrade');
        }
      }
      await p.waitForFunction(()=>!!W_()&&!!me(),null,{timeout:90000});
      assert.equal(await p.evaluate(()=>W_().ver),result.version);
      const now=await p.evaluate(async()=>{
         const w=W_(),m=me();
         const snap={id:w.id,week:w.week,season:w.season,ludus:m.ludus,coins:m.coin,roster:rosterOf(m).map(g=>[g.id,g.name,g.inj,g.severed]),lineups:w.night.bouts.map(b=>b.ents)};
         MGR.tab='night';MGR_REDRAW();return snap;
      });
      console.log('before visiting the card',now.ludus,now.coins);
      if(!i)previous=now;else assert.deepEqual(now,i===1?previous:postFare);
      await p.waitForSelector('.bill472 .field472');
      const fare=await p.evaluate(()=>({coins:me().coin,paid:W_().night.travel.paid,cost:W_().night.travel.cost}));
      console.log('after visiting the card',fare);
      if(i===0){
        assert.equal(fare.paid,true);
        assert.equal(fare.coins,now.coins-fare.cost);
        postFare={...previous,coins:fare.coins};
      }else assert.equal(fare.coins,postFare.coins);
      if(i){
        await p.waitForFunction(()=>getComputedStyle(document.querySelector('.games472'),'::before').backgroundImage.includes('vista478_'));
        await p.evaluate(()=>document.querySelector('.field472').scrollIntoView({block:'center'}));
        await p.waitForFunction(()=>[...document.querySelectorAll('.field472 fr-paint461')].length>0&&[...document.querySelectorAll('.field472 fr-paint461')].every(e=>e.dataset.p461==='ready'));
        if(i===1&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/upgrade-'+eng.name()+'.jpg',quality:89});
      }
      console.log('  Match Week',now.ludus,now.week,now.roster.length,'fighters',now.lineups.length,'bouts');
      if(i)assert.equal(await p.evaluate(()=>saveWorld(true)),true);
      await p.close();
    }
    console.log('missing',miss.slice(0,4),'errors',errors.slice(0,3));assert.deepEqual(errors,[]);assert.deepEqual(miss,[]);
    console.log('PASS',eng.name(),'1.19 career -> 1.20 -> reopen');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fixture.close());
