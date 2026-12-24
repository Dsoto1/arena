/* regcov.js — preloaded into every regression test (node -r ./tools/regcov.js). Tests need no change. Two jobs:
   1. SHARED BROWSER (REGWS=<ws endpoint>): the runner (smartreg.js) keeps one Chromium per worker slot (chromium.launchServer)
      and hands its endpoint to each test it starts there. A plain chromium.launch() — no options, or only headless:true —
      becomes chromium.connect(REGWS): every newPage()/newContext() is a fresh incognito context as before, and the test's
      browser.close() only closes ITS contexts and disconnects (the shared browser lives on; contexts left behind by a killed
      test are closed by the server when the socket drops). A launch with options (e.g. taud36's --autoplay-policy args), or a
      failed connect, falls back to a real launch.
   2. COVERAGE (REGCOV=<out.json>): every page records V8 function coverage (CDP Profiler); on browser.close() it writes the
      start offsets of every function that ran inside the game's inline <script> (plus the script length) to REGCOV.
      smartreg.js maps those offsets back to src/ files (flavius-arena.mods.json, written by tools/minbuild.js, says where each sits). */
const out = process.env.REGCOV, ws = process.env.REGWS;
if (out || ws) {
  const pw = require('playwright');
  const fs = require('fs');
  const launch = pw.chromium.launch.bind(pw.chromium);
  const plain = o => !o || Object.keys(o).every(k => k === 'headless' && o[k] !== false);
  pw.chromium.launch = async (...a) => {
    let b = null;
    if (ws && plain(a[0])) { try { b = await pw.chromium.connect(ws, { timeout: 15000 }); } catch (e) { b = null; } }
    if (!b) b = await launch(...a);
    if (!out) return b;
    const pages = [], offs = new Set();
    let len = 0;
    const take = async c => {
      try {
        const { result } = await c.send('Profiler.takePreciseCoverage');
        for (const e of result) {
          const top = e.functions.reduce((m, f) => Math.max(m, f.ranges[0].endOffset), 0);
          if (!/\.html/.test(e.url) || top < 1e6 || /flavius-arena\.src\.html/.test(e.url)) continue; /* only the game script (the one big inline script) of the tested page — never the readable copy tv117min opens beside it (other offsets) */
          len = top;
          for (const f of e.functions) {
            const r = f.ranges[0];
            if (r.count > 0 && !(r.startOffset === 0 && r.endOffset >= len - 2)) offs.add(r.startOffset);
          }
        }
      } catch (e) {}
    };
    const hook = o => {
      const np = o.newPage.bind(o);
      o.newPage = async (...x) => {
        const p = await np(...x);
        /* function-level only (detailed:false): near-free, unlike Playwright's block coverage (3x slower runs) */
        try {
          const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.startPreciseCoverage', { callCount: false, detailed: false }); pages.push(c);
          /* a page the test closes itself (t12 closes one per event) hands its coverage in first */
          const pc = p.close.bind(p); p.close = async (...y) => { await take(c); return pc(...y); };
        } catch (e) {}
        return p;
      };
    };
    hook(b);
    const nc = b.newContext.bind(b);
    b.newContext = async (...x) => { const c = await nc(...x); hook(c); return c; };
    const close = b.close.bind(b);
    b.close = async (...x) => {
      for (const c of pages) await take(c);
      try { fs.writeFileSync(out, JSON.stringify({ len, offs: [...offs] })); } catch (e) {}
      return close(...x);
    };
    return b;
  };
}

/* 3. PAGE OVER HTTP (REGHTTP=1, 2026-12-24; docs/testing.md "Serving the page over http"): ONE static server on 127.0.0.1 (random port, unref'd)
      whose root is the folder of the page argument (.regpage.html; else the repo root). Every goto of a page or frame to a file:// URL inside
      that root becomes the same path on the server (query + hash kept; other URLs untouched). Playwright's client Page.goto only forwards to
      Frame.goto, so ONE patch on the Frame prototype (reached through an instance) covers page.goto and frame.goto for every way a page is made;
      instances are found through browser.newPage/newContext, the context 'page' event, pages() of a persistent or connected context.
      Tests named in tools/ci/http-off.txt (the script's basename) stay on file://. Unset/0 = nothing below runs. Range requests: answered 206. */
if (process.env.REGHTTP === '1') {
  const fs = require('fs'), path = require('path'), http = require('http'), { fileURLToPath } = require('url');
  const test = path.basename(process.argv[1] || '', '.js');
  let off = false;
  try { off = fs.readFileSync(path.join(__dirname, 'ci', 'http-off.txt'), 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).includes(test); } catch (e) {}
  const arg = process.argv.slice(2).find(a => /\.html?$/.test(a));
  const root = path.resolve(arg ? path.dirname(path.resolve(arg)) : path.join(__dirname, '..'));
  if (!off) {
    const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8' };
    let base = null;
    const start = () => base || (base = new Promise(res => {
      const srv = http.createServer((q, r) => {
        let f; try { f = path.join(root, decodeURIComponent(q.url.split('?')[0])); } catch (e) { r.writeHead(400); return r.end(); }
        let st; try { st = fs.statSync(f); } catch (e) { st = null; }
        if ((f !== root && !f.startsWith(root + path.sep)) || !st || !st.isFile()) { r.writeHead(404, { 'Cache-Control': 'no-store' }); return r.end(); }
        const h = { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
        const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
        if (m && (m[1] || m[2])) {
          let a = m[1] === '' ? Math.max(0, st.size - +m[2]) : +m[1], b = m[1] === '' || m[2] === '' ? st.size - 1 : Math.min(+m[2], st.size - 1);
          if (a > b || a >= st.size) { r.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return r.end(); }
          r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
          return fs.createReadStream(f, { start: a, end: b }).pipe(r);
        }
        r.writeHead(200, { ...h, 'Content-Length': st.size }); fs.createReadStream(f).pipe(r);
      });
      srv.unref(); srv.listen(0, '127.0.0.1', () => res('http://127.0.0.1:' + srv.address().port));
    }));
    /* file:// URL inside root -> path on the server; anything else null */
    const rel = u => {
      if (typeof u !== 'string' || u.indexOf('file://') !== 0) return null;
      let x; try { x = new URL(u); } catch (e) { return null; }
      let f; try { f = fileURLToPath(x.protocol + '//' + x.host + x.pathname); } catch (e) { return null; }
      f = path.resolve(f);
      if (f !== root && !f.startsWith(root + path.sep)) return null;
      return path.relative(root, f).split(path.sep).map(encodeURIComponent).join('/') + x.search + x.hash;
    };
    const seen = new WeakSet();
    let patched = false;
    const frameProto = p => {
      if (patched) return; patched = true;
      const fp = Object.getPrototypeOf(p.mainFrame()), g = fp.goto;
      fp.goto = async function (u, ...a) { const r = rel(u); return g.call(this, r === null ? u : (await start()) + '/' + r, ...a); };
    };
    const onPage = p => { if (p && typeof p.mainFrame === 'function') frameProto(p); return p; };
    const onCtx = c => {
      if (!c || seen.has(c)) return c; seen.add(c);
      try { c.pages().forEach(onPage); c.on('page', onPage); } catch (e) {}
      return c;
    };
    const onBrowser = b => {
      if (!b || seen.has(b)) return b; seen.add(b);
      try { b.contexts().forEach(onCtx); } catch (e) {}
      const nc = b.newContext.bind(b), np = b.newPage.bind(b);
      b.newContext = async (...x) => onCtx(await nc(...x));
      b.newPage = async (...x) => onPage(await np(...x));
      return b;
    };
    const pw = require('playwright');
    for (const n of ['chromium', 'firefox', 'webkit']) {
      const bt = pw[n]; if (!bt) continue;
      for (const k of ['launch', 'connect', 'connectOverCDP']) {
        if (typeof bt[k] !== 'function') continue;
        const o = bt[k].bind(bt);
        bt[k] = async (...a) => onBrowser(await o(...a));
      }
      const lp = bt.launchPersistentContext.bind(bt);
      bt.launchPersistentContext = async (...a) => onCtx(await lp(...a));
    }
  }
}
