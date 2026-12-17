// Run on a disposable game page after boot and menuHide(). No screenshots of overlaid DOM.
const fs = require('node:fs');
const path = require('node:path');

async function compareBoard(pg, sheet, outputDir) {
  await pg.evaluate(async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    SETTINGS.briefing = false;
    SETTINGS.light106 = 'light'; // identical contact shadows, no baked shadow for the wrong pose
    SETTINGS.calm = true;
    startEvent({ ev: 'democritus', loc: 6, seed: 777,
      seats: ['soldier', 'hero', 'royalty', 'venatore'].map((cls, i) => ({ cls, cpu: i !== 0 })),
      opts: { spect: 0 } });
    await wait(1200);
    SPEED = 'snap';
    const ready = () => humanTurn() && ['choice', 'action'].includes(S.phase) && !CUR_MODAL;
    for (let i = 0; i < 160 && !ready(); i++) {
      await wait(150);
      if (CUR_MODAL) CUR_MODAL.done(CUR_MODAL.closeB ? CUR_MODAL.closeB.value : null);
    }
    if (!ready() || cur().cls !== 'soldier') throw new Error('No human Soldier turn');
    if (S.phase === 'choice') await takeChoice(cur(), 'coin');
    SPEED = 'pause';
    XRAY = 'off';
    // Arrange a repeatable, unobstructed view within the match.
    const place = (p, r, c, face) => Object.assign(p, {r, c, _fr: r, _fc: c, _face: face});
    place(cur(), 7, 9, 0);
    const bears = S.npcs.filter(n => n.t === 'bear');
    place(bears[0], 6, 4, 1);
    place(bears[1], 7, 11, 7);
    place(S.npcs.filter(n => n.t === 'wolf')[1], 3, 5, 1);
    FLAV.lineUntil = 0;
    bbClear();
    S.mode = '';
    render();
    draw();
  });

  await pg.waitForFunction(() => !!an100Bm(an100Printed('soldier'), 'move', 'idle'));
  const output = [];
  for (const width of [1440, 390]) {
    await pg.setViewportSize({width, height: width === 390 ? 844 : 900});
    for (const zoom of [1, 2.4]) {
      await pg.evaluate(z => {
        CAM.z = z;
        S.zoomIn = z > 1;
        CAM.fr = cur().r;
        CAM.fc = cur().c;
        render();
        draw();
      }, zoom);
      await pg.waitForTimeout(900); // allow the normal camera ease and image decodes
      const shot = await pg.evaluate(async ({url, meta, pxmm}) => {
        const im = new Image();
        im.src = url;
        await im.decode();
        if (!(pxmm > 0) || im.width !== meta[0] * 8 || im.height !== meta[1]) throw new Error('Invalid Aulus sheet');
        const candidate = {move: {meta: {pxmm, rows: {idle: [[0, ...meta]]}}, bm: {idle: {whole: im, y0: 0}}}};
        const soldier = an100Printed('soldier');
        const cell = an100Cell;
        const p = cur();
        let variant, anchor;
        // Only change the idle sheet at the active player's cell. Let the game
        // do the scaling, base treatment, sharpening, team marking and layering.
        an100Cell = function(src, pose, face, x, y, opt) {
          if (AN100.cur !== p) return cell.apply(this, arguments);
          anchor = {x, y, face};
          return cell(variant, {set: 'move', name: 'idle', i: 0}, face, x, y, opt);
        };
        try {
          const w = cv.width, h = cv.height;
          const scale = w / cv.getBoundingClientRect().width;
          const capture = source => {
            variant = source;
            anchor = null;
            draw();
            if (!anchor) throw new Error('Soldier cell did not draw');
            return {png: cv.toDataURL('image/png'), anchor, pixels: ctx.getImageData(0, 0, w, h).data};
          };
          const a = capture(soldier), b = capture(candidate);
          if (JSON.stringify(a.anchor) !== JSON.stringify(b.anchor)) throw new Error('Cell moved');
          const x = anchor.x * scale, y = anchor.y * scale;
          let changedPixels = 0, outside = 0;
          for (let i = 0; i < a.pixels.length; i += 4) {
            if (a.pixels[i] === b.pixels[i] && a.pixels[i+1] === b.pixels[i+1] &&
                a.pixels[i+2] === b.pixels[i+2] && a.pixels[i+3] === b.pixels[i+3]) continue;
            changedPixels++;
            const dx = (i/4 % w - x) / (TW * scale), dy = (Math.floor(i/4/w) - y) / (TW * scale);
            if (Math.abs(dx) > 0.8 || dy > 0.4 || dy < -2) outside++;
          }
          if (!changedPixels || outside) throw new Error(`Pair differs by ${changedPixels} pixels, ${outside} outside figure`);
          return {w, h, x, y, tw: TW, th: TH, base: MINI_BASE * TW, face: anchor.face, changedPixels,
            soldier: a.png, aulus: b.png};
        } finally {
          an100Cell = cell;
        }
      }, sheet);
      for (const id of ['soldier', 'aulus']) {
        const file = `${id}-${width}-${zoom}.png`;
        fs.writeFileSync(path.join(outputDir, file), Buffer.from(shot[id].split(',')[1], 'base64'));
        shot[id] = file;
      }
      output.push({width, zoom, ...shot});
    }
  }
  return output;
}
module.exports = {compareBoard};
