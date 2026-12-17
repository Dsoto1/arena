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
