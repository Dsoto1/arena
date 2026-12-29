'use strict';
/*
 * Run each engine separately on the same host with the machine idle.
 * node measure.cjs webkit http://127.0.0.1:3000/roma-match/
 * Optional env: WIDTH=1280 HEIGHT=800 DPR=1 SAMPLES=96 CYCLES=6.
 * A sample is one observed rAF interval, not inferred from the game's clock.
 * An advancing 'rendered' marker also gives the gaps between visible updates
 * submitted to the renderer. Neither metric measures the GPU's scanout.
 */
const pw = require('playwright');
const [, , engine = 'webkit', url = 'http://127.0.0.1:3000/roma-match/'] = process.argv;
const width = +(process.env.WIDTH || 1280), height = +(process.env.HEIGHT || 800);
const dpr = +(process.env.DPR || 1);
const samples = +(process.env.SAMPLES || 96), cycles = +(process.env.CYCLES || 6);
const round = x => Math.round(x * 10) / 10;
function stats(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const pct = p => round(sorted[Math.ceil(p * values.length) - 1]);
  const ms = values.reduce((a,b) => a+b, 0);
  return {n:values.length, ms:round(ms), perSec:round(values.length*1000/ms),
          p50ms:pct(.5), p95ms:pct(.95), maxMs:pct(1), over50:values.filter(v=>v>50).length};
}

(async () => {
  if (!['webkit', 'chromium'].includes(engine)) throw Error('Choose webkit or chromium');
  const browser = await pw[engine].launch();
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: {width,height}, deviceScaleFactor:dpr, reducedMotion:'no-preference'
    });
    page.setDefaultTimeout(120000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => {if (r.status() >= 400) errors.push(r.status()+' '+r.url());});
    await page.addInitScript(() => {
      // The app hides its loader only after drawing the complete first frame.
      const ready = () => {
        if (!document.getElementById('loader')?.hidden) return;
        window.__romaReadyMs = performance.now();
        observer.disconnect();
      };
      const observer = new MutationObserver(ready);
      observer.observe(document, {subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
    });
    await page.goto(url, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => window.__romaReadyMs > 0);
    const ready = await page.evaluate(() => {
      const c = document.getElementById('view');
      return {readyMs:Math.round(window.__romaReadyMs), canvas:[c.width,c.height],
              gpu: typeof ctx!=="undefined"&&!!ctx.gpu, people: typeof house === 'object' ? house.people?.length : null};
    });
    const emit = row => console.log(JSON.stringify({engine, ...row}));
    emit({phase:'cold', url, browser:browser.version(), width,height,dpr,...ready});

    for (const phase of ['board', 'zoom', 'ringside']) {
      const record = await page.evaluate(async ({phase,samples,cycles}) => {
        const raf = () => new Promise(resolve => requestAnimationFrame(resolve));
        const click = id => document.getElementById(id)?.click();
        const canvas = document.getElementById('view');
        const count = phase==='zoom' ? 20*cycles : samples;
        if (phase==='board') {click('sunny');click('fitview');}
        if (phase==='ringside') {click('dark');click('ringside');}
        const interval = [], redraw = [], zoom = [];
        for (let i = 0; i < 8; i++) await raf();
        if (document.hidden || (typeof settings==='object' && settings.paused)) {
          throw Error('Scene not playing');
        }
        const marker = () => typeof rendered==='number' ? rendered : null;
        const bounds = canvas.getBoundingClientRect();
        let stamp = marker(), previous=performance.now(), lastDraw=previous;
        for (let i=0; i<count; i++) {
          if (phase==='zoom') {
            // Every burst returns to the full arena. Alternate fighting and
            // spectator pivots. One event per callback prevents event backlog.
            const pivot = [[.5,.53],[.24,.73],[.76,.29]][Math.floor(i/20)%3];
            canvas.dispatchEvent(new WheelEvent('wheel', {
              clientX:bounds.x+bounds.width*pivot[0],clientY:bounds.y+bounds.height*pivot[1],
              deltaY:i%20<10?-56:56, bubbles:true, cancelable:true, deltaMode:0
            }));
          }
          await raf();
          const t = performance.now();
          interval.push(t-previous);
          previous=t;
          const mark = marker();
          if (stamp!==mark) {redraw.push(t-lastDraw);stamp=mark;lastDraw=t;}
          if (typeof cam==='object' && Number.isFinite(cam.z)) zoom.push(cam.z);
        }
        if (document.hidden) throw Error('Tab hidden during sample');
        return {interval,redraw,zoom};
      }, {phase,samples,cycles});
      const {interval,redraw,zoom} = record;
      const z = zoom.length ? [round(Math.min(...zoom)),round(Math.max(...zoom)),round(zoom.at(-1))] : null;
      emit({phase, callback:stats(interval), redraw:stats(redraw), zoomMinMaxEnd:z});
      if (phase==='zoom' && z && z[1]<1.5) throw Error('Wheel input did not zoom');
      if (phase==='ringside' && z && z[1]<1.2) throw Error('Ringside did not zoom');
    }
    if (errors.length) throw Error(errors.join('\n'));
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e);process.exitCode=1;});
