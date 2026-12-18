// Standalone match review only. Install after the game scripts, call start once after FLAVIUS_READY.
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const size = Number(query.get('players'));
  const count = [2,4,8].includes(size) ? size : 2;
  const lead = query.get('lead') || 'cassius';
  const first = FIGHTERS.find(p=>p.id===lead) || FIGHTERS[1];
  const pair = [first,FIGHTERS.find(p=>p!==first)];
  // Every seat has its own Studio class, inventory and health. Matching
  // loadouts reuse the same art, even on opposite sides of the board.
  const extras = [
    ['Titus','#2b997a'],['Marcus','#bd7722'],
    ['Lucius','#9460c1'],['Felix','#ad376b'],
    ['Gaius','#158da6'],['Decimus','#717e2c']
  ];
  const roster = pair.concat(extras.slice(0,count-2).map(([name,color],i)=>({
    ...pair[i%2], cls:'cc_'+name.toLowerCase()+'Study', name, color
  })));
  const byClass = new Map(roster.map(p=>[p.cls,p]));
  const classes = roster.map(p=>p.cls);
  const seed = 793;
  const log = [];
  let game, watch = false, phase = 'idle', done = false;

  function fighter(p) {
    return byClass.get(p?.cls)?.id || '';
  }

  // Adjacent seats trade blows during the opening. A human can choose
  // any legal target after taking over in this free-for-all.
  function opponent(p) {
    const q = S?.players?.[p.id ^ 1];
    return q?.alive && !q.exited ? q : null;
  }
  function plan(p,destination) {
    const q=opponent(p);
    if(q) window.AULUS_RENDER.plan?.(p,q,destination);
  }

  // Stock gear is unique. The engine would silently substitute a different
  // weapon or armor on repeat seats. Issue separate event pieces with the
  // same printed stats, including paired greaves, throws and shield uses.
  // No market cards, permanent designs or engine rules are changed.
  const gear = new Map();
  function gearKey(key) {
    return gear.get(key) || key;
  }
  function issueKit(cls,kit) {
    function issue(table,key) {
      const id = cls+'_'+key;
      table[id] = {...table[key]};
      gear.set(id,key);
      return id;
    }
    kit.R = issue(W,kit.R);
    kit.L = issue(W,kit.L);
    kit.armor = kit.armor.map(([key,loc])=>[isUniqueArmor(key)?issue(ARM,key):key,loc]);
  }

  // The game's projectile art and audio recognize the literal 'axe' key.
  // Keep the event key on the real weapon for drop and inventory rules.
  if (count>2) {
    const extraAxe=src=>src?.thr && gear.get(src.w?.key)==='axe';
    const projectileKind=missileOf, attack=doAttack;
    missileOf=function(src){
      return extraAxe(src)?'axe':projectileKind.apply(this,arguments);
    };
    doAttack=function(p,src){
      if (extraAxe(src) && !HEADLESS && S && !S.sim) {
        try { sfx('axe',{own:snd100Own(p)}); } catch {}
      }
      return attack.apply(this,arguments);
    };
  }

  function setup() {
    const seats = roster.map(({name,cls,title,color,weapon,shield,beard,armor},i) => {
      const c = charFromClass({}, 'soldier');
      Object.assign(c, {
        id:cls.slice(3), name, nickname:'', city:'Roma', color,
        R:weapon, L:shield, abil:'none', weak:'none', items:[], coin:0, keys:0,
        portrait:{skin:SKINS[2], hair:HAIRS[1], helm:HELMS[0][0], fem:false, beard, long:false, scar:false, paint:false}
      });
      Object.assign(c.arm,armor);
      if (charCost(c) > CHAR_BUDGET) throw Error(name + ' exceeds the Studio loadout budget');
      CLASSES[cls] = {...charClass(c), name:title};
      if(i>=pair.length) issueKit(cls,CLASSES[cls]);
      return {cls, name, cpu:false};
    });
    const layout = classicLayout();
    // Start a legal move from the same contact square. Paired greaves
    // give Aulus an extra tile under the native movement rules.
    layout.starts = [
      [7,first.armor.legL==='greaves'?2:3], [6,7],
      [4,5], [5,4],
      [9,7], [8,7],
      [5,9], [5,10]
    ].slice(0,count);
    layout.pillars = layout.pillars.filter(({r,c}) => r<4 || r>8 || c<4 || c>8);
    layout.npcs = [];
    layout.chest = null;
    const design = {
      id:'aulusStudy', name:count===2 ? pair.map(p=>p.name).join(' and ') : count+' gladiators',
      min:count, max:count, loc:6, mode:'ffa', layout,
      classes, loadout:'class', eaglePot:false,
      rounds:[{n:count===2?'Duel':'Melee', zone:1, pvp:1, cf:1, end:'alive1', endN:1}]
    };
    const errors = eventErrors(design);
    if (errors.length) throw Error(errors.join(' '));
    EVENTS.ce_aulusStudy = eventDef(design);
    return {ev:'ce_aulusStudy', loc:6, seed, seats, order:seats.map((_,i)=>i), opts:{spect:0}};
  }

  const status = () => ({phase, watch, step:log.length, done, seed, count, order:roster.map(p=>p.id), log:log.slice()});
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
  const destination = {r:7,c:6};
  async function opening() {
    if (!await turn(0)) return;
    plan(cur(),destination);
    note('ready');
    // Let the game's opening curtain run once, including time spent starting the turn.
    const launch = 280;
    await sleep(Math.max(1300, 4900 - (performance.now() - log[0].time)) - launch);
    if (!active()) return;
    window.AULUS_RENDER.prepare(cur(),launch);
    await sleep(launch);
    if (!active()) return;
    note('walk');
    if (!await tile(destination.r,destination.c,'move')) return;
    note('arrive', {r:cur().r, c:cur().c});
    await sleep(630);
    const attacks=Math.max(4,count);
    for (let i = 0; i < attacks && active(); ++i) {
      const rival = opponent(cur());
      if (!rival) throw Error('Missing opening opponent for '+cur().name);
      const line = game.logLines.length;
      const total = pool => Object.values(pool).reduce((sum,n)=>sum+n,0);
      const hp=total(rival.hp), ap=total(rival.ap);
      note('attack', {weapon:gearKey(cur().wR.key)});
      if (!await tile(rival.r, rival.c, 'atkR')) return;
      await window.AULUS_RENDER?.settle();
      if (!active()) return;
      note('resolve', {target:rival.name,hpLost:hp-total(rival.hp),apLost:ap-total(rival.ap),
        result:game.logLines.slice(line).map(x => x.text)});
      const next = game.players[(i+1)%count];
      if (i+1<attacks) plan(next);
      await sleep(520);
      if (!active()) return;
      await endTurn();
      if (!await turn(next.id)) return;
      if (i+1<attacks) plan(cur());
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
    CAM.z = options.zoom || ({2:2.4,4:1.4,8:1.1})[count];
    if(watch) plan(game.players[0],destination);
    S.zoomIn = CAM.z > 1;
    render();
    if (!watch) {
      if (!done) { done = true; note('manual'); }
      return status();
    }
    // During the opening, all players choose the offered shield response.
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

  window.AULUS_MATCH = {start, takeOver, status, fighter, opponent, count, gearKey};
})();
