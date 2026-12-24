/* tools/fallback/roundtrip.js — the fall-back build's acceptance test (2026-12-24, tools/fallback/README.md).
   One browser profile, one address: the page behind that address is swapped the way a release swaps it, and the player's saved
   things must survive each swap.

     node tools/fallback/roundtrip.js --newer <dir> --fallback <dir> [--later <dir>] [--older <dir>]

   Each <dir> holds a built `flavius-arena.html` and its `assets/`:
     --newer     the release a problem was found in (the game the players have now)
     --fallback  this branch: the previous game under a number above the newer one
     --later     optional: the repaired release that follows the fall-back (any build of the newer line under a still higher number)
     --older     optional: the previous game under its OWN old number, for the negative control (what a plain roll-back does)

   What it proves, in the order a player would meet it:
     A  on the newer page: a setting, a Manager career, a custom fighter and a match in progress are stored
     B  the address now serves the fall-back; the same tab is refreshed:
          the match comes straight back and plays on with the SAME log the newer page writes from that point (same rules, same dice),
          nothing is blocked (no "newer version" bar), the career opens without a version question and saves, the custom fighter is
          there and a new one can be stored, the setting is kept, What's new shows this build's card
     C  the address serves the later build: the same again, from what the fall-back stored
     R  a whole-game backup made on the newer page restores on the fall-back, and one made on the fall-back restores on the later build
     N1 (with --older) the plain older page after the newer one: saving IS refused (the reason a fall-back build exists)
     N2 the newer page after the fall-back: saving is refused (the reason the next release needs a number above the fall-back)
   Exit 0 = every check passed. Prints `ok`/`MISS` lines and one JSON line `RESULT {...}`. */
const {chromium} = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? path.resolve(process.argv[i + 1]) : null; };
const DIRS = {newer: arg('newer'), fallback: arg('fallback'), later: arg('later'), older: arg('older')};
if (!DIRS.newer || !DIRS.fallback) { console.error('usage: node tools/fallback/roundtrip.js --newer <dir> --fallback <dir> [--later <dir>] [--older <dir>]'); process.exit(2); }
for (const [k, d] of Object.entries(DIRS)) if (d && !fs.existsSync(path.join(d, 'flavius-arena.html'))) { console.error(`--${k}: no flavius-arena.html in ${d}`); process.exit(2); }
const TYPES = {html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', css: 'text/css', png: 'image/png', jpg: 'image/jpeg',
  webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', glb: 'model/gltf-binary'};
let ROOT = DIRS.newer;   /* what the one address serves right now */
const srv = http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  const f = path.join(ROOT, path.normalize(u).replace(/^(\.\.[\/\\])+/, ''));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store'});
  fs.createReadStream(f).pipe(r);
});
const miss = [], out = {}, errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'MISS ') + String(m).slice(0, 320)); if (!c) miss.push(String(m).slice(0, 200)); return !!c; };
const W = ms => new Promise(r => setTimeout(r, ms));
const SEATS = ['hero', 'soldier', 'venatore', 'veteranus'].map(c => ({cls: c, cpu: true}));

(async () => {
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  const URL = 'http://127.0.0.1:' + srv.address().port + '/flavius-arena.html';
  const profiles = [];
  const mk = async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fbrt-')); profiles.push(dir);
    const ctx = await chromium.launchPersistentContext(dir, {viewport: {width: 1440, height: 900}});
    const pg = ctx.pages()[0] || await ctx.newPage();
    pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
    await pg.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    /* a player's browser, not a test's: the resume-after-refresh module is off under webdriver; no first-run welcome */
    await pg.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', {get: () => false}); try { localStorage.setItem('flavius_firstrun', 'shown'); } catch (e) {} });
    return {ctx, pg};
  };
  const ready = pg => pg.waitForFunction(() => window.FLAVIUS_READY, null, {timeout: 120000});
  const open = async pg => { await pg.goto(URL, {waitUntil: 'load', timeout: 180000}); await ready(pg); };
  const deploy = which => { ROOT = DIRS[which]; };
  const ver = pg => pg.evaluate(() => ({L: GAME_VERL, N: GAME_VER, newest: localStorage.getItem('flavius_newestver')}));
  /* closes any window the way a CPU-only test does, until fn() holds */
  const until = (pg, fn, a, ms = 120000) => pg.evaluate(async ([src, a, ms]) => { const f = eval(src); const W8 = t => new Promise(r => setTimeout(r, t)); const t0 = Date.now();
    while (Date.now() - t0 < ms) { try { if (f(a)) return true; } catch (e) {} if (CUR_MODAL && !document.querySelector('#modal .hsbanner')) CUR_MODAL.done(CUR_MODAL.closeB ? CUR_MODAL.closeB.value : null); await W8(80); } return false; }, [fn.toString(), a, ms]);
  const logLines = pg => pg.evaluate(() => [...document.querySelectorAll('#log > li')].reverse().map(l => l.textContent));
  /* the lines after the LAST resume: a saved point carries the log so far, earlier resumes included */
  const after = L => { let i = -1; for (let k = L.length - 1; k >= 0; k--) if (/match resumes from/.test(L[k])) { i = k; break; } return i < 0 ? null : L.slice(i + 1); };
  /* the resumed lines must be what the uninterrupted run wrote from the same point (the shorter one is a prefix of the longer) */
  const same = (O, R) => { if (!R || !R.length) return {ok: false, why: 'no resumed lines'}; let i = -1; for (let k = O.length - 1; k >= 0; k--) if (O[k] === R[0]) { i = k; break; }
    if (i < 0) return {ok: false, why: 'first resumed line not in the other run: ' + R[0]}; const o = O.slice(i); const n = Math.min(o.length, R.length);
    for (let k = 0; k < n; k++) if (o[k] !== R[k]) return {ok: false, why: k + ': ' + o[k] + ' ≠ ' + R[k], n}; return {ok: true, n}; };
  const inMatch = pg => pg.waitForFunction(() => typeof S !== 'undefined' && S && S.players && S.players.length && !S.over && S.phase !== 'setup', null, {timeout: 120000});
  /* the match in progress: start (or take the one on screen), stop at a turn start, keep that saved point, then let it run on for the reference log */
  const matchPoint = async (pg, tag, seed) => {
    if (seed) await pg.evaluate(async ([seed, seats]) => { const W8 = ms => new Promise(r => setTimeout(r, ms)); while (CUR_MODAL) { CUR_MODAL.done(CUR_MODAL.closeB ? CUR_MODAL.closeB.value : null); await W8(120); } try { menuHide(); } catch (e) {}
      SETTINGS.briefing = false; SPEED = 'fast'; startEvent({ev: 'democritus', loc: 6, seed, seats, opts: {spect: 0}}); }, [seed, SEATS]);
    else await pg.evaluate(() => { SPEED = 'fast'; });
    const t0 = await pg.evaluate(() => S.turnNo || 0);
    ok(await until(pg, t => S && !S.over && S.turnNo >= t + 5, t0), `${tag} the match plays (CPU seats)`);
    await pg.evaluate(() => { SPEED = 'pause'; }); await W(500);
    const keep = await pg.evaluate(() => ({p: localStorage.getItem('flavius_v102f'), s: localStorage.getItem('flavius_match_auto')}));
    const P = JSON.parse(keep.p || 'null'), SV = JSON.parse(keep.s || 'null');
    ok(P && P.slot === 'auto' && SV && SV.r102 && SV.r102.t === P.t, `${tag} a saved point exists: turn ${P && P.turn}, written by v${SV && SV.r102 && SV.r102.ver}`);
    await pg.evaluate(() => { SPEED = 'fast'; });
    ok(await until(pg, t => S.over || S.turnNo >= t + 6, P ? P.turn : 0), `${tag} it runs on without a break (the reference)`);
    await pg.evaluate(() => { SPEED = 'pause'; }); await W(400);
    return {keep, turn: P ? P.turn : 0, ref: await logLines(pg)};
  };
  const restore = (pg, keep) => pg.evaluate(k => { localStorage.setItem('flavius_v102f', k.p); localStorage.setItem('flavius_match_auto', k.s); sessionStorage.setItem('flavius_v102f_tab', '1'); }, keep);
  /* a refresh that must land in the saved match and write the reference log */
  const resumeCheck = async (pg, tag, pt) => {
    await pg.reload({waitUntil: 'domcontentloaded', timeout: 180000});
    const live = await inMatch(pg).then(() => true, () => false);
    const st = live ? await pg.evaluate(() => ({boot: R102.boot, menu: !document.getElementById('mainMenu').hidden, turn: S.turnNo, L: GAME_VERL})) : {};
    if (!ok(live && st.boot && !st.menu, `${tag} the refresh goes straight back into the match on v${st.L} (turn ${st.turn}, no main menu)`)) return;
    ok(await until(pg, t => S.over || S.turnNo >= t + 6, pt.turn), `${tag} the resumed match plays on`);
    await pg.evaluate(() => { SPEED = 'pause'; }); await W(400);
    const cmp = same(pt.ref, after(await logLines(pg)));
    ok(cmp.ok && cmp.n >= 15, `${tag} same log as the other version wrote from that point: ${cmp.ok ? cmp.n + ' lines' : cmp.why}`);
  };
  /* back at the main menu with no match pending (the pointer is put back before the next swap) */
  const toMenu = async pg => { await pg.evaluate(() => { try { localStorage.removeItem('flavius_v102f'); sessionStorage.removeItem('flavius_v102f_tab'); } catch (e) {} });
    await pg.reload({waitUntil: 'load', timeout: 180000}); await ready(pg); await W(300); };
  const guard = pg => pg.evaluate(() => { const b = document.getElementById('upd76'); return {newer: newerSeen76(), blocked: saveBlocked76(), bar: !!(b && !b.hidden), newest: localStorage.getItem('flavius_newestver')}; });
  /* the things a player keeps: careers, custom fighters, settings */
  const keepsCheck = async (pg, tag, want) => {
    const g = await guard(pg);
    ok(!g.newer && !g.blocked && !g.bar, `${tag} nothing is blocked: no "newer version" bar, saving allowed (newest seen: v${g.newest})`);
    const card = await pg.evaluate(() => ({v: MILESTONES[0] && MILESTONES[0].v, t: MILESTONES[0] && MILESTONES[0].t, badge: (document.querySelector('.brand .ed') || {}).textContent}));
    if (want.card) ok(card.v === want.L, `${tag} What's new opens on this build's own card (v${card.v}: "${card.t}")`);
    /* the career: through the real list and its Load button */
    await pg.evaluate(async () => { const W8 = ms => new Promise(r => setTimeout(r, ms)); while (CUR_MODAL) { CUR_MODAL.done(CUR_MODAL.closeB ? CUR_MODAL.closeB.value : null); await W8(120); } try { menuHide(); } catch (e) {} if (typeof MM !== 'undefined') MM.fromMenu = true; openManager();   /* not awaited: it resolves when the Manager closes */ });
    await pg.waitForSelector(`[data-mg="load"][data-id="${want.career}"]`, {timeout: 30000}).catch(() => {});
    const listed = await pg.evaluate(id => !!document.querySelector(`[data-mg="load"][data-id="${id}"]`), want.career);
    ok(listed, `${tag} the career is in the list`);
    if (listed) {
      await pg.click(`[data-mg="load"][data-id="${want.career}"]`); await pg.waitForFunction(() => typeof W_ === 'function' && !!W_(), null, {timeout: 30000}).catch(() => {});
      await W(600);
      const c = await pg.evaluate(async () => { const w = W_(); if (!w) return null; const ask = !!document.querySelector('.verask'); const r = {id: w.id, ver: w.ver, week: w.week, season: w.season, ask, glads: (w.glads || []).length};
        w.rt118 = (w.rt118 || 0) + 1;   /* a harmless marker: proves THIS page's save reached the store */
        const ret = await saveWorld(true); r.saveRet = String(ret); await new Promise(x => setTimeout(x, 900));
        const d = (await Store.list('mgrCareers')).find(x => x.id === w.id); const sw = d && JSON.parse(d.world); r.stored = sw ? {ver: sw.ver, mark: sw.rt118, week: sw.week} : null; r.mark = w.rt118;
        r.toast = [...document.querySelectorAll('.mtoast,.toast')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 2); return r; });
      ok(c && c.id === want.career && !c.ask, `${tag} it opens without a version question (saved by v${c && c.ver}, season ${c && c.season} week ${c && c.week}, ${c && c.glads} fighters)`);
      ok(c && c.stored && c.stored.mark === c.mark && c.stored.ver === want.N, `${tag} it saves: the store holds this page's copy, stamped v${c && c.stored && c.stored.ver}` + (c && c.toast.length ? ' · ' + JSON.stringify(c.toast) : ''));
      out[tag + ' career'] = c;
    }
    /* custom fighters */
    const f = await pg.evaluate(async ([have, add]) => { const r = {}; const L = (await Store.list('customChars')) || []; r.have = have.map(id => L.some(c => c.id === id));
      r.put = String(await Store.put('customChars', add, {id: add, name: 'Round trip ' + add, cls: 'soldier', rt: 1})); await new Promise(x => setTimeout(x, 300));
      r.now = (((await Store.list('customChars')) || []).some(c => c.id === add)); return r; }, [want.fighters, want.add]);
    ok(f.have.every(Boolean), `${tag} the custom fighters stored earlier are there (${want.fighters.join(', ') || 'none yet'})`);
    ok(f.now, `${tag} a new custom fighter is stored (${want.add})`);
    /* settings: the value set on the newer page, and what a settings save on this page leaves of it */
    const s = await pg.evaluate(() => { const r = {before: {gore: SETTINGS.gore, fd: SETTINGS.fighterDetail}, rawFd: (JSON.parse(localStorage.getItem('flavius_settings') || '{}')).fighterDetail};
      applySettings(); const raw = JSON.parse(localStorage.getItem('flavius_settings') || '{}'); r.afterSave = {gore: raw.gore, fd: raw.fighterDetail}; return r; });
    ok(s.before.gore === false && s.afterSave.gore === false, `${tag} the setting switched off on the newer page is still off, also after this page saves its settings`);
    out[tag + ' settings'] = s; console.log(`     ${tag} settings as stored after this page's save: ${JSON.stringify(s.afterSave)} (before: ${JSON.stringify(s.before)})`);
    await pg.evaluate(async () => { try { if (W_()) { await saveWorld(true); MGR.world = null; } } catch (e) {} });
  };

  /* ================= A · the newer release ================= */
  const {ctx, pg} = await mk();
  deploy('newer'); await open(pg);
  const vA = await ver(pg); out.newer = vA; console.log(`--- A  the newer page: v${vA.L} (saves stamped v${vA.N})`);
  const made = await pg.evaluate(async () => { const r = {};
    SETTINGS.gore = false; if ('fighterDetail' in SETTINGS) SETTINGS.fighterDetail = 'classic'; applySettings();
    menuHide(); newWorld({type: 'pre', key: MGR_PRE[0].key}); const w = W_(); r.career = w.id; r.ret = String(await saveWorld(true)); await new Promise(x => setTimeout(x, 900));
    r.stored = (await Store.list('mgrCareers')).some(c => c.id === w.id); MGR.world = null;
    r.put = String(await Store.put('customChars', 'rt_a', {id: 'rt_a', name: 'Round trip rt_a', cls: 'soldier', rt: 1})); await new Promise(x => setTimeout(x, 300));
    r.fighter = ((await Store.list('customChars')) || []).some(c => c.id === 'rt_a'); try { closeManager(); } catch (e) {} return r; });
  ok(made.stored && made.fighter, `A  a career (${made.career}) and a custom fighter are stored, one setting switched off`);
  let pt = await matchPoint(pg, 'A ', 7701);
  await restore(pg, pt.keep);

  /* ================= B · the address now serves the fall-back ================= */
  deploy('fallback');
  await resumeCheck(pg, 'B ', pt);
  const vB = await ver(pg); out.fallback = vB; console.log(`--- B  the fall-back page: v${vB.L} (saves stamped v${vB.N})`);
  const rel = await pg.evaluate(([a]) => ({cmp: verCmp(GAME_VERL, a.L), sameN: GAME_VER === a.N}), [vA]);
  ok(rel.cmp > 0 && rel.sameN, `B  its number is above the newer page's (v${vB.L} > v${vA.L}) and saves keep the stamp v${vB.N}`);
  const ptB = await matchPoint(pg, 'B ', 0);   /* a saved point written by the fall-back, for the way forward */
  await toMenu(pg);
  await keepsCheck(pg, 'B ', {L: vB.L, N: vB.N, career: made.career, fighters: ['rt_a'], add: 'rt_b', card: 1});

  /* ================= C · the repaired release that follows ================= */
  if (DIRS.later) {
    await restore(pg, ptB.keep);
    deploy('later');
    await resumeCheck(pg, 'C ', ptB);
    const vC = await ver(pg); out.later = vC; console.log(`--- C  the later page: v${vC.L} (saves stamped v${vC.N})`);
    const relC = await pg.evaluate(([b]) => verCmp(GAME_VERL, b.L), [vB]);
    ok(relC > 0, `C  its number is above the fall-back's (v${vC.L} > v${vB.L})`);
    await toMenu(pg);
    await keepsCheck(pg, 'C ', {L: vC.L, N: vC.N, career: made.career, fighters: ['rt_a', 'rt_b'], add: 'rt_c'});
  } else console.log('--- C  skipped (no --later)');
  await ctx.close();

  /* ================= R · whole-game backups across the swap (a browser of its own) ================= */
  {
    const {ctx, pg} = await mk(); deploy('newer'); await open(pg);
    const put = (id) => pg.evaluate(async id => { await Store.put('customChars', id, {id, name: 'Round trip ' + id, cls: 'soldier', rt: 1}); await new Promise(x => setTimeout(x, 300)); }, id);
    const career = await pg.evaluate(async () => { SETTINGS.gore = false; applySettings(); menuHide(); newWorld({type: 'pre', key: MGR_PRE[0].key}); const id = W_().id; await saveWorld(true); await new Promise(x => setTimeout(x, 900)); MGR.world = null; return id; });
    await put('rt_r1');
    const backup = () => pg.evaluate(async () => JSON.stringify(await snapshotAll()));
    /* the game's own restore; it reloads the page when it is done */
    const restoreBackup = async (tag, json, keepId, dropId) => {
      const nav = pg.waitForEvent('framenavigated', {predicate: f => f === pg.mainFrame(), timeout: 90000}).then(() => true, () => false);
      await pg.evaluate(json => { window.__rs = 'run'; Promise.resolve(loadSnapshot(JSON.parse(json))).then(v => { window.__rs = 'done ' + v; }, e => { window.__rs = 'refused: ' + (e && e.message); }); }, json).catch(() => {});
      const reloaded = await nav; if (reloaded) { await ready(pg).catch(() => {}); await W(400); }
      const st = await pg.evaluate(async ([keepId, dropId, career]) => { const L = (await Store.list('customChars')) || []; const C = (await Store.list('mgrCareers')) || [];
        return {rs: window.__rs || null, keep: L.some(c => c.id === keepId), drop: L.some(c => c.id === dropId), career: C.some(c => c.id === career), gore: SETTINGS.gore, blocked: saveBlocked76(), L: GAME_VERL,
          toast: [...document.querySelectorAll('.mtoast,.toast')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 2)}; }, [keepId, dropId, career]);
      ok(reloaded && st.keep && !st.drop && st.career && st.gore === false && !st.blocked,
        `${tag} on v${st.L}: the page reloads with the backup's state (its fighter back, the later one gone, the career there, the setting off, saving allowed)` + (reloaded ? '' : ` — no reload; ${st.rs} ${JSON.stringify(st.toast)}`));
      out[tag] = st;
    };
    const snapNewer = await backup(); const sn = JSON.parse(snapNewer);
    console.log(`--- R  a backup made on v${vA.L}: ${Math.round(snapNewer.length / 1024)} kB, ${Object.keys(sn.cols).length} collections, ${Object.keys(sn.ls || {}).length} settings keys`);
    deploy('fallback'); await pg.reload({waitUntil: 'load', timeout: 180000}); await ready(pg); await put('rt_r2');
    await restoreBackup('R1 the newer page\'s backup restored', snapNewer, 'rt_r1', 'rt_r2');
    if (DIRS.later) {
      const snapFb = await backup(); const sf = JSON.parse(snapFb);
      console.log(`--- R  a backup made on v${vB.L}: ${Math.round(snapFb.length / 1024)} kB, ${Object.keys(sf.cols).length} collections, ${Object.keys(sf.ls || {}).length} settings keys`);
      deploy('later'); await pg.reload({waitUntil: 'load', timeout: 180000}); await ready(pg); await put('rt_r3');
      await restoreBackup('R2 the fall-back\'s backup restored', snapFb, 'rt_r1', 'rt_r3');
    }
    await ctx.close();
  }

  /* ================= N · the negative controls (each in a browser of its own) ================= */
  const control = async (tag, first, then, why) => {
    const {ctx, pg} = await mk(); deploy(first); await open(pg); const v1 = await ver(pg);
    deploy(then); await pg.reload({waitUntil: 'load', timeout: 180000}); await ready(pg); await W(300); const v2 = await ver(pg);
    const g = await pg.evaluate(async () => { const r = {newer: newerSeen76(), blocked: saveBlocked76()}; const b = document.getElementById('upd76'); r.bar = !!(b && !b.hidden);
      r.put = String(await Store.put('customChars', 'rt_n', {id: 'rt_n', name: 'x'})); await new Promise(x => setTimeout(x, 300)); r.kept = ((await Store.list('customChars')) || []).some(c => c.id === 'rt_n'); return r; });
    ok(g.blocked && g.bar && !g.kept, `${tag} v${v2.L} after v${v1.L}: saving IS refused and the bar shows — ${why}`);
    out[tag] = {first: v1.L, then: v2.L, ...g}; await ctx.close();
  };
  if (DIRS.older) await control('N1', 'newer', 'older', 'what a plain roll-back does to a returning player');
  else console.log('--- N1 skipped (no --older)');
  await control('N2', 'fallback', 'newer', 'the next release must carry a number above the fall-back');

  ok(!errs.length, `no page errors in the whole run${errs.length ? ': ' + JSON.stringify(errs.slice(0, 4)) : ''}`);
  srv.close(); for (const d of profiles) try { fs.rmSync(d, {recursive: true, force: true}); } catch (e) {}
  console.log('RESULT ' + JSON.stringify({pass: !miss.length, miss, errs: errs.length, versions: {newer: out.newer && out.newer.L, fallback: out.fallback && out.fallback.L, later: out.later && out.later.L}}));
  process.exit(miss.length ? 1 : 0);
})().catch(e => { console.log('FATAL ' + (e.stack || e)); process.exit(1); });
