'use strict';
// node check.cjs [chromium|webkit] [URL of the served Roma folder]
const pw = require('playwright');
const assert = require('node:assert/strict');
const [, , engine = 'chromium', base = 'http://127.0.0.1:3000/roma/'] = process.argv;

async function run() {
  assert.ok(['chromium', 'webkit'].includes(engine), 'Expected chromium or webkit');
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({reducedMotion: 'reduce', viewport: {width: 1200, height: 800}});
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    await page.waitForFunction(() => typeof loaded !== 'undefined' && loaded && $('loader').hidden);
    const dupes = await page.evaluate(() => [...document.querySelectorAll('[id]')]
      .filter(el => document.getElementById(el.id) !== el).map(el => el.id));
    assert.deepEqual(dupes, [], 'Duplicate IDs: ' + dupes.join(', '));
    assert.ok(await page.evaluate(() => settings.paused), 'Reduced motion should start paused');

    const seat = await page.evaluate(() => {
      const f = house.people[0], r = view.getBoundingClientRect();
      return [r.left + f.x * r.width / WIDTH, r.top + (f.y - 15) * r.height / HEIGHT];
    });
    await page.mouse.click(...seat);
    assert.equal(await page.evaluate(() => chosen.k), 0);
    const click = id => page.locator('button#' + id).click();
    await click('dark');
    assert.ok(await page.evaluate(() => settings.night));
    await click('ringside');
    assert.ok(await page.evaluate(() => cam.follow && cam.z > 1));
    await click('forward');
    assert.ok(await page.evaluate(() => chosen.k === 1 && !cam.follow && $('ringside').textContent.trim() === 'Ringside'));
    await click('fitview');
    assert.equal(await page.evaluate(() => cam.z), 1);
    await click('sunny');
    await click('step');
    assert.ok(await page.evaluate(() => settings.paused && !settings.night && show.now > 0));

    // Exercise the actual button handlers in one browser task to keep the clock deterministic.
    const result = await page.evaluate(() => {
      const check = (ok, why) => { if (!ok) throw new Error(why); };
      const pressButton = id => document.querySelector('button#' + id).click();
      const nextJob = id => {
        pressButton(id);
        check(!settings.paused && show.manual, 'No cue from ' + id);
        pressButton('run');
        show.advance(show.job.total - show.elapsed);
        check(settings.paused && show.job.manual, 'No manual job for ' + id);
        return show.job;
      };
      check(house.people.length === 32, 'Expected 32 spectators');
      // The near terrace gets higher moving away from the playing surface,
      // including in this camera's screen projection. Both wings share it.
      const {stair,courses,project}=Terraces;
      for (const line of [stair,courses]) {
        for (let i=1;i<line.length;i++) {
          const a=line[i-1], b=line[i];
          check(b.d>a.d && b.z>a.z && project(380,b.d,b.z)[1]<project(380,a.d,a.z)[1],
            'Reversed near stand at '+i);
        }
      }
      for(let s=4;s<8;s++) {
        const section=house.people.filter(f=>f.s===s);
        for(const tier of [0,1]) check(section.filter(f=>f.tier===tier).length===2,'Seats in section '+s);
      }
      for(let k=16;k<24;k++){
        const a=house.people[k],b=house.people[47-k];
        check(a.x+b.x===WIDTH && a.y===b.y && a.tier===b.tier,'Asymmetric seats at '+k);
      }
      let throws = 0;
      for (const fan of house.people) {
        check(house.pick(fan.x, fan.y - 15) === fan, 'Seat hit test: ' + fan.name);
        select(fan);
        for (const type of ['offer', 'stone']) {
          const j = nextJob(type), target = type === 'offer' ? fan.side : 1 - fan.side;
          const label = fan.name + ' ' + type;
          check(j.type === type && j.fan === fan && j.target === target, label + ' target');
          show.advance(j.walk + j.release);
          // Rulebook p.35, inverse board projection. Central row and column are in no quadrant.
          const p = show.figure(target), u = (p.x - CX) / 100, v = (p.y - CY) / 50;
          const r = Math.round(6 + v - u), c = Math.round(6 + v + u);
          const q = (r === 6 || c === 6) ? 0 : r < 6 ? (c < 6 ? 2 : 1) : (c < 6 ? 3 : 4);
          check(q === fan.quadrant && q === [3,2,2,1,1,4,4,3][fan.s], label + ' in Q' + q);
          show.advance(j.arrive - j.release);
          check(show.figure(target).name === (type === 'offer' ? 'catch' : 'hit'), label + ' impact');
          throws++;
        }
      }
      const cheer = nextJob('cheer');
      check(cheer.type === 'cheer' && cheer.fan === chosen, 'Cheer source');
      for (const side of [0, 1]) for (const variant of ['attack', 'attack2']) {
        const j = nextJob(side ? 'cassius' : 'aulus');
        show.advance(j.walk + j.wind + j.hold / 2);
        const a = show.figure(side), b = show.figure(1 - side);
        check(j.block && a.name === variant && b.name === 'block' && a.n === 10 && b.n === 10,
          romans[side] + ' ' + variant + ' contact');
        render();
      }
      pressButton('replay');
      pressButton('run');
      check(show.job.type === 'intro' && settings.paused && !show.manual, 'Restart');
      const types = new Set();
      for (let t = 0; t < 50000; t += 25) {
        show.advance(25);
        types.add(show.job.type);
        for (const i of [0, 1]) {
          const p = show.figure(i);
          check(p.frame && p.frame.unit > 0 && Number.isFinite(p.x + p.y), romans[i] + ' invalid pose at ' + show.now);
        }
      }
      for (const type of ['attack', 'offer', 'cheer', 'stone']) check(types.has(type), 'Auto missing ' + type);
      render();
      return {seats: house.people.length, throws, blocks: 4, autoMs: show.now, jobs: [...types]};
    });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(true))));
    assert.deepEqual(errors, [], 'Page errors: ' + errors.join(', '));
    console.log('PASS', engine, base, result);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
