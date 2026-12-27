// Exercise the editable links as well as the visible gallery canvases.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=new URL('gallery.html',process.argv[2]||'http://127.0.0.1:3976/tools/plans/portraits/');
(async()=>{
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage({viewport:{width:1120,height:1030}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
    p.setDefaultTimeout(75000);
    for(const [id,count] of [['',16],['vibius',40],['felix',40],['lucia',35],['valeria',35]]){
      url.search=id?'?colors='+id:'';
      await p.goto(url.href);
      await p.waitForFunction(total=>document.querySelectorAll('a[data-ready]').length===total,count);
      assert(await p.evaluate(async id=>{
        const {fromToken,token,modelOf}=await import('./catalog.js');
        return [...document.querySelectorAll('section a')].every(a=>{
          const code=a.hash.slice(1),d=fromToken(code);
          return d&&(!id||d.id===id)&&token(d)===code&&(!modelOf(d.id).female||!('beard' in d))
            &&a.firstElementChild.getContext('2d').getImageData(151,146,1,1).data[3]===255;
        });
      },id));
      for(const width of [320,375,1120]){
        await p.setViewportSize({width,height:840});
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      }
      const link=p.locator('section a').nth(id==='vibius'||id==='felix'?3:1);
      const code=(await link.getAttribute('href')).split('#')[1];
      await link.click();
      await p.waitForSelector('#face[data-look]');
      assert.equal(await p.locator('#face').getAttribute('data-look'),code);
      console.log('PASS',id||'gallery',count);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
