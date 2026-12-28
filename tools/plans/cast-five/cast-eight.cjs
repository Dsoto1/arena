/* A12-cast-five. Run from the root of a staged game:
   node /path/to/tools/plans/cast-five/cast-eight.cjs chromium [standard enhanced ultra]
   Set CATO=1 to require all six fitted seats, including Veteranus.
   Set TRAJAN=1 to require seven fitted seats, including Venatore.
   Set DAMNATIO=1 for all eight printed fighters.
   Add MIXED=1 to substitute Practice kits after starting in a disposable
   tab. Keep both Damnatio and Trajan in play for the final stress run.
   Disposable, local-only profiles. Normal Familia opening, zoom, legal move.
   The equipment and isolated request probes after movement are stress fixtures.
   No timing gates. Each tier boots a separate browser context. */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const pw = require('playwright');
const root = process.cwd(), T = require(path.join(root, 'tools/tests/_wait'));
const serve = require(path.join(root, 'tools/perf95/serve'));
const [engine = 'chromium', ...tiers] = process.argv.slice(2);
assert(['chromium', 'webkit'].includes(engine));
if (!tiers.length) tiers.push('standard', 'enhanced', 'ultra');
const mixed=process.env.MIXED==='1';
const damnatio=process.env.DAMNATIO==='1',trajan=damnatio||process.env.TRAJAN==='1';
const classes = ['royalty','hero','soldier','amazonia','slave','veteranus','venatore','damnatio'];
// With the complete cast, bench Tullia and Cato. Keep the mover (Varinius)
// and both final printed fighters, and exercise the heavier mixed kits.
const studies=damnatio?[[3,'aulus'],[5,'cassius']]:trajan?[[7,'aulus']]:[[6,'aulus'],[7,'cassius']];

async function measure(browser, url, tier) {
  assert(['standard', 'enhanced', 'ultra'].includes(tier));
  const page = await browser.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1,serviceWorkers:'block'});
  const errors=[], requests=[], origin=new URL(url).origin;
  try {
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
      if (url.pathname.startsWith('/assets/fighters/')) requests.push(url.pathname.slice(1));
      return route.continue();
    });
    // Count retries and evictions as real requests. A distinct file total is
    // separate, since an HTTP cache may avoid a second transfer on a device.
    function files() {
      const paths=requests.filter(s=>!s.includes('/wild1/'));
      const distinct=[...new Set(paths)], bytes=list=>list.reduce((n,s)=>n+fs.statSync(path.join(root,s)).size,0);
      return {requests:paths.length, distinct:distinct.length, distinctBytes:bytes(distinct), requestedBytes:bytes(paths)};
    }
    await T.boot(page,{seed:437});
    await page.goto(url,{timeout:180000});
    await T.ready(page,90000);
    const expected = await page.evaluate(async classes => {
      while (CUR_MODAL) {CUR_MODAL.done(null); await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      SETTINGS.fighterDetail='classic'; applySettings(false); menuHide();
      // Retain the public cache object for this test, using the real decode,
      // reservation, pinning and eviction functions without replacing them.
      const factory=FighterPages.cache;
      FighterPages.cache=function(name) {
        const value=factory.apply(this,arguments);
        if (name !== 'wild') window.__humanCache=value;
        return value;
      };
      const seats=classes.map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}));
      if (seats.length!==EVENTS.familia.max) throw Error('Expected maximum Familia seats');
      startEvent({ev:'familia',loc:6,seed:437,order:seats.map((_,i)=>i),seats,opts:{spect:0,mods:false}});
      return classes.map(cls=>FighterPages.cast.find(f=>f.cls===cls)?.id||null);
    },classes);
    if(trajan||process.env.CATO==='1'||mixed){
      // A missing class registration must not silently reduce the test load.
      assert.deepEqual(expected,['varinius','thraex','decimus','tullia','don','cato',trajan?'trajan':null,damnatio?'damnatio':null]);
    }
    await page.waitForFunction(()=>{
      if (CUR_MODAL) {CUR_MODAL.done(CUR_MODAL.closeB?.value??null); return false}
      return __W.isTurnReady(true);
    }, null, {timeout:90000});
    assert(await T.spritesReady(page,90000));
    const seated=classes.slice();
    if(mixed){
      const inserted=await page.evaluate(ids=>ids.map(([seat,id])=>{
        const profile=FighterPages.profiles.find(f=>f.id===id);
        const p=S.players[seat],cls='cc_'+profile.id+'Study';
        CLASSES[cls]={...CLASSES[p.cls],R:profile.weapon,L:profile.shield};
        p.cls=cls;p.wR=mkW(profile.weapon);p.wL=mkW(profile.shield);
        return profile.id;
      }),studies);
      assert.deepEqual(inserted,studies.map(([,id])=>id));
      for(const [seat,id] of studies){
        expected[seat]=id;
        seated[seat]='cc_'+id+'Study';
      }
    }
    const state = () => page.evaluate(()=>[S.turnNo,S.phase,...S.players.map(v=>[v.cls,v.r,v.c,v.ap,v.hp,v.mv,v.wR?.key,v.wL?.key])]);
    const before = await state();
    assert.deepEqual(before.slice(2).map(x=>x[0]),seated);
    assert.equal(files().requests,0,'Classic must not request fitted art');
    const snapshot = async () => {
      const data = await page.evaluate(async()=>{
        if (!await __W.until(()=>!Fitted437.stats().loading&&!Fitted437.stats().pending,'human pages settled',60000)) throw Error('stalled pages');
        draw();
        const stats=Fitted437.stats();
        if (!stats.quality || stats.peak>stats.limit || stats.bytes+stats.reserved>stats.limit ||
            stats.errors||stats.failures||stats.pending) throw Error('invalid cache '+JSON.stringify(stats));
        const roles=S.players.map(p=>an100SrcFor(p,tokenForP(p))?.role||null);
        const samples=S.players.map(p=>Fitted437.sample(p));
        return {stats,roles,painted:samples.map(s=>s?.role||null),changed:samples.filter(s=>s?.changed).map(s=>s.role)};
      });
      assert.equal(data.stats.quality,tier);
      assert.deepEqual(data.roles,expected,'loaded roles');
      assert.deepEqual(data.painted,expected,'drawn roles');
      return {...data.stats,changed:data.changed,files:files()};
    };
    await page.evaluate(tier=>{SETTINGS.fighterDetail=tier;applySettings(false);draw()},tier);
    const opening = await snapshot();
    assert.equal(opening.changed.length,0,'all seats should start in their own kit');
    const zoom=async()=>{
      const result=await page.evaluate(async()=>{
        const start=Fitted437.stats();
        for (const z of [1.1,1.35,1.65,2,1.65,1.35,1.1,1]) { Zoom444.manual(z,true); await __W.frames(1) }
        if (!await __W.until(()=>__W.isIdle()&&!DUEL.raf&&!zoom444Active(),'zoom settled',30000)) throw Error('camera did not settle');
        await __W.frames(2);
        const end=Fitted437.stats();
        return {draws:end.draws-start.draws,misses:end.misses-start.misses,requests:end.requests-start.requests};
      });
      assert(result.draws>0&&result.misses===0&&result.requests===0,JSON.stringify(result));
      return result;
    };
    const openingZoom=await zoom();
    assert.deepEqual(await state(),before,'camera must not change game state');
    const movement=await page.evaluate(async()=>{
      if (S.phase==='choice') act(()=>takeChoice(cur(),'coin'));
      if (!await __W.until(()=>__W.isTurnReady(true)&&S.phase==='action','ready to move',30000)) throw Error('choice');
      const p=cur(), start=[p.r,p.c], previous=SPEED;
      const routes=reach(p);
      const safe=k=>!spikeAt(Math.floor(k/N),k%N)&&!(S.floor||[]).some(o=>o.r*N+o.c===k);
      computeHL();
      const target=[...routes.tiles].filter(([k,d])=>d>0&&d<=p.mv&&d<=3&&HL.get(k)?.t==='move'&&
        routes.path(k)?.every(s=>safe(typeof s==='number'?s:s.k))).sort((a,b)=>b[1]-a[1])[0]?.[0];
      if (target==null) throw Error('no safe move');
      const poses=new Set(), before=Fitted437.stats();
      const sample=()=>{const s=Fitted437.sample(p);if(s)poses.add(s.name)};
      const off=BUS.on('beat', e=>{if(e?.kind==='movePlayer'){draw();sample()}});
      try {
        SPEED='slow';
        onTile(Math.floor(target/N),target%N);
        const ok=await __W.until(()=>{sample();return !S.busy&&p.r*N+p.c===target},'legal move',30000);
        if (!ok) throw Error('move not completed');
        if (!await __W.until(()=>{sample();return !Fitted437.stats().pending&&(!Fitted437.sample(p)||Fitted437.sample(p).name==='idle')},'player idle',30000)) throw Error('movement did not settle');
        const end=Fitted437.stats();
        return {cls:p.cls,start,end:[p.r,p.c],poses:[...poses],misses:end.misses-before.misses,requests:end.requests-before.requests};
      } finally {off();SPEED=previous}
    });
    const afterMove=await snapshot();
    // Explicit fixture. Drop both hand items for all printed profiles in
    // one draw. A native figure is allowed while optional body pages load.
    const gear = await page.evaluate(async mixed=>{
      window.__priorHands=S.players.map(p=>[p.wR,p.wL]);
      const changed=mixed?S.players:S.players.filter(p=>FighterPages.cast.some(f=>f.cls===p.cls));
      for(const p of changed) p.wR=p.wL=null;
      draw();
      const fallback=changed.filter(p=>!an100SrcFor(p,tokenForP(p))?.role).map(p=>p.cls);
      if (!await __W.until(()=>Fitted437.stats().failures||changed.every(p=>an100SrcFor(p,tokenForP(p))?.body),'all changed hands',60000))
        throw Error('body load timeout');
      draw();
      return fallback;
    },mixed);
    const empty=await snapshot();
    assert.deepEqual(empty.changed,expected.filter(Boolean));
    // Explicit stress sweep. Request a stride, attack, block and recovery
    // page per seated profile and kit in its current direction, largest last.
    // No claim that every page would be requested in one actual turn.
    const pressure=await page.evaluate(async mixed=>{
      const cache=window.__humanCache, pages=cache.tier.pages;
      const bytes=k=>pages[k].w*pages[k].h*4;
      const sweep=new Set(),seated=new Set();
      for(const p of S.players) {
        const sample=Fitted437.sample(p);
        if (!sample) continue;
        seated.add(sample.role);
        for(const prefix of ['', 'bare-']) for(const clip of ['walk','attack','block','stance']) {
          sweep.add(prefix+FighterPages.pageName(sample.role,clip,sample.face));
        }
      }
      // Include the largest page among occupied identities only. An
      // unseated study must not become a ninth actor in the stress sweep.
      const keys=Object.keys(pages).filter(k=>seated.has(k.replace(/^bare-/,'').split('-')[0]));
      const pins=keys.filter(k=>k.endsWith('-idle'));
      const max=keys.filter(k=>!k.endsWith('-idle')).sort((a,b)=>bytes(b)-bytes(a))[0];
      sweep.delete(max); sweep.add(max);
      for (const k of sweep) if(!await cache.request(k)) throw Error('missing page '+k);
      if(mixed){
        const retained=pins.filter(k=>cache.get(k,false)),retired=pins.filter(k=>!cache.get(k,false));
        if(!pins.filter(k=>k.startsWith('bare-')).every(k=>cache.get(k,false)))throw Error('Lost visible guard');
        return {pinned:retained.length,pinnedBytes:retained.reduce((n,k)=>n+bytes(k),0),retired,
          all:pins.length,allBytes:pins.reduce((n,k)=>n+bytes(k),0),largest:max,largestBytes:bytes(max),sweep:sweep.size};
      }
      if(!pins.every(k=>cache.get(k,false))) throw Error('lost idle page');
      return {pinned:pins.length,pinnedBytes:pins.reduce((n,k)=>n+bytes(k),0),largest:max,largestBytes:bytes(max),sweep:sweep.size};
    },mixed);
    const stressed=await snapshot();
    assert(pressure.pinnedBytes+pressure.largestBytes<=stressed.limit);
    if(mixed){
      assert.equal(pressure.all,16);
      const over=pressure.allBytes+pressure.largestBytes>stressed.limit;
      assert.equal(pressure.retired.length>0,over);
      assert(pressure.retired.every(k=>!k.startsWith('bare-')));
    }else assert.equal(pressure.pinned,2*expected.filter(Boolean).length);
    await page.evaluate(()=>{S.players.forEach((p,i)=>[p.wR,p.wL]=window.__priorHands[i]);draw()});
    const restored=await snapshot();
    assert.equal(restored.changed.length,0);
    const returnZoom=await zoom();
    if(trajan&&!expected.includes('cassius'))assert(!requests.some(s=>s.includes('-cassius-')),'unseated Cassius page requested');
    if(damnatio&&mixed)assert(!requests.some(s=>/[-/](tullia|cato)-/.test(s)),'unseated printed art requested');
    const disposed=await page.evaluate(()=>{
      SETTINGS.fighterDetail='classic'; applySettings(false); draw();
      return !Fitted437.stats().quality&&!S.players.some(p=>an100SrcFor(p,tokenForP(p))?.role)&&!window.__humanCache.stats().bytes;
    });
    assert(disposed);
    assert.deepEqual(errors,[]);
    return {engine,version:browser.version(),tier,classes,expected,opening,openingZoom,movement,afterMove,
      temporaryNative:gear,empty,pressure,stressed,restored,returnZoom,disposed};
  } finally {await page.close()}
}
async function run() {
  const url=await serve(path.join(root,'flavius-arena.html'));
  assert(url.startsWith('http://127.0.0.1:'),'Run over local HTTP');
  const browser=await pw[engine].launch();
  try {for (const tier of tiers) console.log(JSON.stringify(await measure(browser,url,tier)))}
  finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
