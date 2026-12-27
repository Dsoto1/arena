// Serve public/ over loopback after make.sh. Optionally write review captures.
const pw=require('playwright'),assert=require('node:assert/strict');
const {join}=require('node:path');
const [url,engine='chromium',out]=process.argv.slice(2);
assert(['localhost','127.0.0.1'].includes(new URL(url).hostname));
async function verify(){
  const browser=await pw[engine].launch();
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:910}});
    page.setDefaultTimeout(60000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push(r.url())});
    page.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(url))errors.push(r.url())});
    const done=()=>page.waitForFunction(()=>window.eval('ready'));
    const click=async selector=>{await page.click(selector);await done()};
    const snap=async name=>{
      if(!out)return;
      await page.evaluate(()=>document.fonts.ready);
      await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
      await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:94,fullPage:true});
    };
    await page.goto(url);await done();
    await snap('lineup');
    const data=await page.evaluate(()=>{
      let layers=0;
      const pages=new Set();
      for(const [id,sheets] of Object.entries(book)){
        if(Object.keys(sheets).length!==70)throw Error(id);
        for(const [key,faces] of Object.entries(sheets)){
          if(faces.length!==8)throw Error(key);
          for(const cell of faces){
            if(!cell.base.length)throw Error('Missing '+id+' '+key);
            for(const parts of Object.values(cell))for(const [path,sx,sy,w,h] of parts){
              if(!(path&&w>0&&h>0&&sx>=0&&sy>=0))throw Error(path);
              pages.add(path);layers++;
            }
          }
        }
      }
      return [Object.keys(book).length,pages.size,layers,positions.size];
    });
    assert.equal(data[0],5);assert.equal(data[3],5);
    console.log(engine, browser.version(), data[1],'pages,',data[2],'layer placements');
    const testLayout=async()=>{
      const good=await page.evaluate(()=>{
        const tags=[...document.querySelectorAll('.name:not([hidden])')].map(n=>n.getBoundingClientRect());
        const area=document.querySelector('#stage').getBoundingClientRect();
        return document.documentElement.scrollWidth<=innerWidth+1&&tags.every((t,i)=>
          t.left>=area.left&&t.right<=area.right&&t.bottom<=area.bottom&&(!i||t.left>=tags[i-1].right-1));
      });
      assert(good,JSON.stringify(page.viewportSize()));
    };
    await testLayout();
    await page.goto(url+'?printed&strike');await done();await snap('contact');
    await page.goto(url+'?board');await done();await snap('board');
    assert.equal(await page.locator('.name:visible').count(),0);
    await click('#closeView');
    await click('#printKit');await snap('printed');
    for(const id of ['tullia','don']){
      await click('#pick-'+id);
      assert.equal(await page.locator('.name:visible').count(),1);
      await snap(id);
      await click('#exit');
    }
    for(let i=1;i<=8;i++){
      await click('#forward');assert.equal(await page.textContent('#direction'),i%8*45+'°');
    }
    for(const kit of ['print','game']){
      await click('#'+kit+'Kit');
      for(const [motion,count,index] of [['walk',32,9],['attack',25,6],['block',25,7],['hit',18,3],['plant',32,31]]){
        await click('[data-action='+motion+']');
        await page.evaluate(k=>{
          const el=document.querySelector('#scrub');
          el.value=k;el.dispatchEvent(new Event('input'));
        },index);
        assert.equal(Number(await page.getAttribute('#scrub','max')),count-1);
        const result=await page.evaluate(()=>window.eval('[playing,which,positions.size]'));
        assert.deepEqual(result,[false,index,5]);
        if(kit==='print')await snap(motion);
        if(motion==='plant'){
          assert.equal(await page.textContent('#direction'),'45°');
          await click('#back');assert.equal(await page.textContent('#direction'),'0°');
        }
      }
    }
    await click('#speed');assert.equal(await page.textContent('#speed'),'0.5×');
    await click('#play');
    await page.waitForFunction(()=>window.eval('!playing&&which===24'));
    await click('[data-action=idle]');
    for(const [width,height] of [[1366,640],[1024,768],[844,390],[668,390],[390,844],[320,568]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(()=>{
        const canvas=document.querySelector('#board');
        const dpr=Math.min(devicePixelRatio||1,2.5);
        return canvas.width===Math.round(canvas.clientWidth*dpr)&&canvas.height===Math.round(canvas.clientHeight*dpr);
      });
      await testLayout();
      if(width===390){
        await snap('phone');
        await click('#zoom-don');await testLayout();await snap('phone-don');await click('#exit');
      }
    }
    await page.goto(url+'?fighter=don&strike');await done();
    assert.deepEqual(await page.evaluate(()=>window.eval('[state.focus,state.dir,state.move,which]')),['don',6,'attack',6]);
    await page.goto(url+'?fighter=tullia&printed');await done();
    assert.deepEqual(await page.evaluate(()=>window.eval('[state.focus,state.kit,localStorage.length,sessionStorage.length]')),['tullia','print',0,0]);
    assert.deepEqual(errors,[]);
    console.log('PASS • both kits, idle rotations, focus, movement, guard, strike, impact, playback, pivot and layout');
  }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
