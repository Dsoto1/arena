// Smoke the generated offline review. Use a private route so file:// policies
// and internet connectivity have no bearing on this check.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check() {
  const input=path.resolve(process.argv[2] || path.join(__dirname,'out'),'review/index.html');
  const browser=await chromium.launch();
  try {
    for (const width of [1440,390]) {
      const errors=[];
      const pg=await browser.newPage({viewport:{width,height:width===390?844:900}});
      pg.on('pageerror',e=>errors.push(e.message));
      const url='http://review.local/';
      await pg.route('**/*',r=>r.request().url()===url?r.fulfill({path:input}):r.abort());
      await pg.goto(url);
      const click=s=>pg.locator(s).click({timeout:10000});
      const fits=async()=>assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const human=await pg.locator('#duo').count()>0;
      if(human){
        for(const mode of ['art','old','body','face','grip']){
          const tab='[data-mode='+mode+']';
          if(!await pg.locator(tab).isVisible()){
            assert(['art','old'].includes(mode));
            continue;
          }
          await click(tab);
          const first=await pg.locator('#angle').innerText();
          await pg.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('#duo img'))
            .filter(i=>i.offsetHeight).map(i=>i.decode())));
          for(let i=0;i<(['face','grip'].includes(mode)?4:8);i++){
            await click('#next');
            await pg.locator('#hero').evaluate(img=>img.decode());
            if(mode!=='art')await pg.locator('#other').evaluate(img=>img.decode());
            if(mode==='grip'){
              assert.equal(await pg.locator('#angle').innerText(),['39°','79°','315°','0°'][i]);
              assert(await pg.evaluate(()=>document.querySelector('#hero').src!==document.querySelector('#other').src));
            }
            if(i===0)assert.notEqual(await pg.locator('#angle').innerText(),first);
          }
          await click('#reset');
          assert.equal(await pg.locator('#angle').innerText(),first);
          await fits();
        }
        await click('[data-mode=body]');
        if(width===390){
          await click('#expand');
          assert(!await pg.locator('#left').isVisible());
          await fits();
          await click('#expand');
        }
        await pg.keyboard.press('ArrowLeft');
        assert.equal(await pg.locator('#angle').innerText(),'315°');
        await click('[data-mode=arena]');
        await click('#mark');
        assert(!await pg.locator('#board span').isVisible());
        await pg.locator('#sheet').evaluate(img=>img.decode());
      }else{
        for(let i=0;i<8;i++){
          await click('#next');
          assert.equal(await pg.locator('#degree').innerText(),((i+2)%8)*45+'°');
          await pg.evaluate(()=>Promise.all(['#soldier','#aulus','#sheet'].map(s=>document.querySelector(s).decode())));
        }
        await fits();
        await click('[data-view=solo]');
        await pg.keyboard.press('ArrowLeft');
        assert.equal(await pg.locator('#degree').innerText(),'0°');
        await fits();
        await click('[data-view=arena]');
      }
      for(const w of [1440,390]) for(const z of [1,2.4]){
        await click('[data-w="'+w+'"]');
        await click('[data-z="'+z+'"]');
        await click('[data-id="soldier"]');
        await pg.locator('#match').evaluate(e=>e.decode());
        await click('#match');
        await pg.locator('#match').evaluate(e=>e.decode());
        assert((await pg.locator('#caption').innerText()).toLowerCase().includes('aulus · '+w));
        await fits();
      }
      assert.deepEqual(errors,[]);
      console.log(width,'passed');
      await pg.close();
    }
  } finally {await browser.close();}
}
check().catch(e=>{console.error(e);process.exitCode=1});
