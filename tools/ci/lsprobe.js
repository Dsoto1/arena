/* lsprobe.js — does a page see its localStorage after a reload when something touched storage at the very start of the document?
   (2026-12-24, finding R6 of the health review.) Measurement only: exit code 0 always.
   Run by .github/workflows/lsprobe.yml (Playwright 1.56.1, ubuntu-24.04) and by hand:
     NODE_PATH=/tmp/ci/node_modules node tools/ci/lsprobe.js      (LSPROBE_N = tries per case, default 60)
     LSPROBE_HEADED=1 xvfb-run -a node tools/ci/lsprobe.js        (the full browser with a window, not the headless shell)

   What was seen on a development machine (Playwright 1.63, headless Chromium 158): a page opened from file:// whose FIRST script of the
   document touches localStorage (a Playwright init script, or the page's own first script; reading is enough) could find the store EMPTY
   after a reload, in 10 to 40 % of tries. Over http://127.0.0.1 it never happened, and never when nothing touched storage until well after
   load. Every regression test boots the game with an init script that writes localStorage, and until now opened the page from a file.

   Each try is a fresh context: load 1 puts 40 keys in, then a reload; on load 2 NOTHING writes, and the keys are counted twice:
     early = what the first script of load 2 saw (this is what a test's init script, and the game's boot code, see)
     late  = what a script 250 ms after load 2 saw (are the keys gone, or only not yet visible to the first script?)
   Load 2 is told apart by window.name (it survives a reload in the same tab and is not storage).
   Cases:
     1 file · an init script touches storage first (it wrote the keys on load 1) · the page reloads itself
     2 file · the same · the test reloads
     3 file · an init script only READS storage first · the page itself wrote the keys 50 ms after load 1
     4 file · no init script · the page's own first script reads at once · the page wrote the keys 50 ms after load 1
     5 file · nothing reads storage before 250 ms after load (the control: expected 0)
     6 http · as 1                                      7 http · as 2
     8 file · as 4, but in a browser PROFILE ON DISK (what a player's browser is; cases 1-7 use Playwright's throw-away contexts,
       which keep storage in memory) — does it reach a player who opens the standalone download from a file? */
const {chromium} = require('playwright');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), http = require('node:http');
const N = Math.max(1, +process.env.LSPROBE_N || 60), KEYS = 40, TAG = 'lsprobe2';
const LAUNCH = process.env.LSPROBE_HEADED === '1' ? {channel: 'chromium', headless: false} : {};
const COUNT = `Object.keys(localStorage).filter(function(k){return /^probe_k/.test(k)}).length`;
const WRITE = `for(var k=0;k<${KEYS};k++)localStorage.setItem('probe_k'+k,'x'.repeat(2000));`;
/* every page: on load 1 (optionally) write 50 ms after load, then mark the tab; on both loads count LATE, 250 ms after load */
const PAGE = (early, writes) => `<!doctype html><meta charset="utf-8"><title>probe</title><body>blank<script>
var second=window.name==='${TAG}';${early}
addEventListener('load',function(){if(!second){${writes ? `setTimeout(function(){${WRITE}},50);` : ''}setTimeout(function(){window.name='${TAG}'},120)}
  setTimeout(function(){window.__late=${COUNT}},250)});</script>`;
const pages = {
  'blank.html': PAGE('', false),                                   /* the init script is the only thing that writes */
  'selfwrite.html': PAGE('', true),                                /* the page writes on load 1; nothing of its own reads early */
  'selfearly.html': PAGE(`window.__early=${COUNT};`, true),        /* its own first script reads at once */
};
/* init scripts run before any script of the page, on both loads */
const initWrite = new Function(`try{if(window.name==='${TAG}'){window.__early=${COUNT}}else{${WRITE}}}catch(e){window.__early=-1}`);
const initRead = new Function(`try{window.__early=${COUNT}}catch(e){window.__early=-1}`);
const CASES = [
  {n:1, label:'file, an init script touches storage first, the page reloads itself', scheme:'file', page:'blank.html', init:initWrite, how:'self'},
  {n:2, label:'file, an init script touches storage first, the test reloads', scheme:'file', page:'blank.html', init:initWrite, how:'test'},
  {n:3, label:'file, an init script only reads first, the page wrote the keys', scheme:'file', page:'selfwrite.html', init:initRead, how:'test'},
  {n:4, label:'file, no init script, the page\'s own first script reads at once', scheme:'file', page:'selfearly.html', init:null, how:'test'},
  {n:5, label:'file, nothing reads storage before 250 ms after load (control)', scheme:'file', page:'selfwrite.html', init:null, how:'test', lateOnly:1},
  {n:6, label:'http, an init script touches storage first, the page reloads itself', scheme:'http', page:'blank.html', init:initWrite, how:'self'},
  {n:7, label:'http, an init script touches storage first, the test reloads', scheme:'http', page:'blank.html', init:initWrite, how:'test'},
  {n:8, label:'file, a browser profile on disk, no init script, the page\'s own first script reads at once', scheme:'file', page:'selfearly.html', init:null, how:'test', profile:1},
];
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lsprobe-'));
  for (const [f, html] of Object.entries(pages)) fs.writeFileSync(path.join(dir, f), html);
  const srv = http.createServer((q, r) => {
    const f = path.join(dir, path.basename(q.url.split('?')[0]));
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': 'text/html'}); r.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch(LAUNCH);
  console.log(`REPORT lsprobe · playwright ${require('playwright/package.json').version} · chromium ${browser.version()}${LAUNCH.channel ? ' (full browser, headed)' : ' (headless shell)'} · ${N} tries a case`);
  for (const c of CASES) {
    let early = 0, gone = 0, errs = 0, bad = 0;
    const url = c.scheme === 'file' ? 'file://' + path.join(dir, c.page) : base + c.page;
    for (let i = 0; i < N; i++) {
      let prof = null;
      const cx = c.profile ? await chromium.launchPersistentContext(prof = fs.mkdtempSync(path.join(os.tmpdir(), 'lsprobe-p-')), {...LAUNCH, viewport: {width: 1280, height: 900}})
        : await browser.newContext({viewport: {width: 1280, height: 900}});
      try {
        const pg = c.profile ? (cx.pages()[0] || await cx.newPage()) : await cx.newPage();
        if (c.init) await pg.addInitScript(c.init);
        await pg.goto(url, {waitUntil: 'load', timeout: 30000});
        await pg.waitForFunction(tag => window.__late !== undefined && window.name === tag, TAG, {timeout: 10000});   /* load 1 wrote and settled */
        const first = await pg.evaluate(() => window.__late);
        if (!(first >= KEYS)) { bad++; continue; }   /* load 1 itself did not hold the keys: not a try */
        if (c.how === 'self') {
          await Promise.all([
            pg.waitForEvent('framenavigated', {predicate: f => f === pg.mainFrame(), timeout: 30000}),
            pg.evaluate(() => { setTimeout(() => location.reload(), 30); })]);
          await pg.waitForLoadState('load');
        } else await pg.reload({waitUntil: 'load', timeout: 30000});
        await pg.waitForFunction(() => window.__late !== undefined, null, {timeout: 10000});
        const got = await pg.evaluate(() => ({early: window.__early, late: window.__late}));
        const e = !c.lateOnly && !(got.early >= KEYS), l = !(got.late >= KEYS);
        if (e) early++; if (l) gone++;
      } catch (e) { errs++; if (errs < 3) console.log(`  case ${c.n} try ${i}: ${String(e.message || e).split('\n')[0].slice(0, 140)}`); }
      finally { await cx.close().catch(() => {}); if (prof) try { fs.rmSync(prof, {recursive: true, force: true}); } catch (e) {} }
    }
    const of = N - bad - errs;
    console.log(`REPORT lsprobe case ${c.n} ${c.label}: ${c.lateOnly ? '' : `the first script saw an empty store ${early} of ${of} · `}that document still saw it empty 250 ms later (nothing rewrote the keys) ${gone} of ${of}${errs ? ` (${errs} errors)` : ''}${bad ? ` (${bad} tries dropped: load 1 did not hold the keys)` : ''}`);
  }
  await browser.close(); srv.close(); fs.rmSync(dir, {recursive: true, force: true});
})().catch(e => { console.log('REPORT lsprobe failed: ' + String(e && e.message || e).split('\n')[0]); }).finally(() => process.exit(0));
