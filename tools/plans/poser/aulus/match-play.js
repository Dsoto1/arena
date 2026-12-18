// Standalone match review only. Install after the game scripts, call start once after FLAVIUS_READY.
(() => {
  'use strict';
  const classes = ['cc_aulusStudy', 'cc_cassiusStudy'];
  const seed = 793;
  const log = [];
  let game, watch = false, phase = 'idle', done = false;

  function fighter(p) {
    return ['axe', 'sword'][classes.indexOf(p?.cls)] || '';
  }

  // One in-memory Studio event and two legal, distinct loadouts. The central
  // pillars are out of the way before startEvent validates and places seats.
  function setup() {
    const seats = ['Aulus', 'Cassius'].map((name, i) => {
      const c = charFromClass({}, 'soldier');
      Object.assign(c, {
        id:classes[i].slice(3), name, nickname:'', city:'Roma', color:i?'#4f7fc4':'#c0433a',
        R:i?'gladius':'axe', L:i?'achilles':'thracian', abil:'none', weak:'none', items:[], coin:0, keys:0,
        portrait:{skin:SKINS[2], hair:HAIRS[1], helm:HELMS[0][0], fem:false, beard:!i, long:false, scar:false, paint:false}
      });
      if (i === 0) {
        c.arm.head = null;
        c.arm.legL = 'greaves';
        c.arm.chest = 'lorica';
      } else {
        c.arm.chest = 'pectorale';
      }
      if (charCost(c) > CHAR_BUDGET) throw Error(name + ' exceeds the Studio loadout budget');
      CLASSES[classes[i]] = {...charClass(c), name:i?'Swordsman':'Axeman'};
      return {cls:classes[i], name, cpu:false};
    });
    const layout = classicLayout();
    layout.starts = [[7,2], [6,7]];
    layout.pillars = layout.pillars.filter(({r,c}) => r<4 || r>8 || c<4 || c>8);
    layout.npcs = [];
    layout.chest = null;
    const design = {
      id:'aulusStudy', name:'Aulus and Cassius', min:2, max:2, loc:6, mode:'ffa', layout,
      classes, loadout:'class', eaglePot:false,
      rounds:[{n:'Duel', zone:1, pvp:1, cf:1, end:'alive1', endN:1}]
    };
    const errors = eventErrors(design);
    if (errors.length) throw Error(errors.join(' '));
    EVENTS.ce_aulusStudy = eventDef(design);
    return {ev:'ce_aulusStudy', loc:6, seed, seats, order:[0,1], opts:{spect:0}};
  }

  const status = () => ({phase, watch, step:log.length, done, seed, log:log.slice()});
  function note(next, details = {}) {
    phase = next;
    log.push({phase, actor:game?.players[game.cur]?.name, turn:game?.turnNo, time:Math.round(performance.now()), ...details});
    window.dispatchEvent(new CustomEvent('aulus-step', {detail:status()}));
  }
  function takeOver() {
    if (!watch) return;
    watch = false;
    done = true;
    note('manual');
  }

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function active() {
    return watch && S === game && !S.over;
  }
  async function waitFor(condition) {
    const limit = performance.now() + 18000;
    while (active() && !condition()) {
      if (performance.now() > limit) throw Error('Waiting for a playable turn at ' + phase);
      await sleep(32);
    }
    return active();
  }
  async function turn(id) {
    if (!await waitFor(() => humanTurn() && cur().id === id && ['choice','action'].includes(S.phase) && !CUR_MODAL)) return false;
    if (S.phase === 'choice') await act(() => takeChoice(cur(), 'coin'));
    return waitFor(() => humanTurn() && S.phase === 'action' && !CUR_MODAL);
  }
  async function tile(r,c,mode) {
    if (!active()) return false;
    S.mode = mode;
    computeHL();
    if (!HL.has(r*N+c)) throw Error('Unavailable tile ' + r + ',' + c + ' in ' + mode);
    command(cur().id, {k:'tile', r, c, mode});
    return waitFor(() => !S.busy);
  }
  async function opening() {
    if (!await turn(0)) return;
    note('ready');
    // Let the game's opening curtain run once, including time spent starting the turn.
    const launch = 280;
    await sleep(Math.max(900, 4900 - (performance.now() - log[0].time)) - launch);
    if (!active()) return;
    window.AULUS_RENDER.prepare(cur(),launch);
    await sleep(launch);
    if (!active()) return;
    note('walk');
    if (!await tile(7,6,'move')) return;
    note('arrive', {r:cur().r, c:cur().c});
    await sleep(630);
    for (let i = 0; i < 4 && active(); ++i) {
      const rival = game.players[(i+1)%2];
      const line = game.logLines.length;
      note('attack', {weapon:cur().wR.key});
      if (!await tile(rival.r, rival.c, 'atkR')) return;
      await window.AULUS_RENDER?.settle();
      if (!active()) return;
      note('resolve', {result:game.logLines.slice(line).map(x => x.text)});
      await sleep(520);
      if (!active()) return;
      await endTurn();
      if (!await turn(rival.id)) return;
      note('turn');
      await sleep(410);
    }
  }

  async function start(options = {}) {
    if (phase !== 'idle') throw Error('Reload the match to replay the opening.');
    watch = options.watch !== false;
    SETTINGS.briefing = false;
    SETTINGS.rulePops = false;
    SETTINGS.light106 = 'light';
    SETTINGS.cam88 = true;
    // Automatic see-through fades the defender over highlighted tiles.
    SETTINGS.xray = 'off';
    applySettings(false);
    menuHide();
    note('start');
    await startEvent(setup());
    game = S;
    CAM.z = options.zoom || 2.4;
    S.zoomIn = CAM.z > 1;
    render();
    if (!watch) {
      if (!done) { done = true; note('manual'); }
      return status();
    }
    // During the opening, both players choose the offered shield response.
    // Damage, armor, remaining uses and all dice stay with the game.
    const off = askUse('shieldRaise', q => {
      if (!active()) return;
      const raise = q.spec.buttons.find(b => !b.disabled && b.value === 1);
      if (raise) return window.AULUS_RENDER.brace(q.who).then(() => raise.value);
    });
    try {
      await opening();
    } finally {
      off();
      if (!done) { done = true; watch = false; note('done'); }
    }
    return status();
  }

  window.AULUS_MATCH = {start, takeOver, status, fighter};
})();
