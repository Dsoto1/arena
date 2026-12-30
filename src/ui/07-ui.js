/* =====================================================================
   07-UI · EVERYTHING YOU SEE
   =====================================================================
   - draw(): the isometric canvas. Tiles -> tunnels (printed tokens) -> pillars/pots ->
     pieces -> stands (16-crowd) -> Flavius's box -> floating damage numbers.
     TW is the tile width; everything scales from it.
   - avatarSVG(): the player-board figure. Armor art sits BESIDE the HP/AP bars;
     the body itself shows AP as steel sheen, wounds as red tint, severed as a strike.
   - render(): rebuilds the side panels (status chips, action dock, boards, crowd panel).
   - modal(): the one dialog everything uses. In HEADLESS mode it auto-answers
     (first enabled button, or the close value) so simulations never block.
   ===================================================================== */
/* ================= HUMAN INPUT ================= */
/* humanTurn — true when an event is running, it is a human's turn, and nothing is busy. */
const humanTurn = () => S && !S.over && !cur().cpu && !S.busy;
/* act — wraps a human action: marks the game busy, runs fn, then settles Mandata, end checks and pending effects, and ends the turn itself if the player died, exited or was forced to end. */
async function act(fn) {
  if (!S || S.busy) return;
  const G = S;
  S.busy = true;
  render();
  try {
    await fn();
  } finally {
    if (G === S) {
      const p = cur();
      checkMandata(p);
      await flushMF();
      S.busy = false;
      checkEnd();
      await settle();
      if (G === S && !S.over && (!p.alive || p.exited) && S.phase === 'action') {
        S.phase = 'end';
        advanceTurn();
      } else if (G === S && !S.over && p.forceEnd && S.phase === 'action' && !p.cpu) {
        p.forceEnd = false;
        render();
        await endTurn();
        return;
      }
    }
    render();
  }
}
/* computeHL — rebuilds HL, the map of highlighted tiles for the current mode: move costs, attack targets, push/topple/tunnel/Rete targets, or a tamed beast's moves and attacks while commanding. */
function computeHL() {
  HL = new Map();
  if (!S || S.over) return;
  if (S.phase === 'command' && S.cmd) {
    const {
      n,
      p,
      moved
    } = S.cmd;
    if (!moved) {
      const fly = !!NPCT[n.t].fly;
      const blk = fly ? (r, c) => !!unitAt(r, c) && unitAt(r, c) !== n : npcBlock(n);
      const {
        dist
      } = dijkstra(n.r, n.c, blk, fly);
      const mv = npcStats(n).mv;
      for (let k = 0; k < N * N; k++) {
        const r = Math.floor(k / N),
          c = k % N;
        if (dist[k] > 0 && dist[k] <= mv && !blk(r, c)) HL.set(k, {
          t: 'cmove',
          cost: dist[k]
        });
      }
    }
    if (!S.cmd.attacked) for (const t of tamedTargets(n, p)) HL.set(t.r * N + t.c, { /* v0.99: move AND attack, in either order */
      t: 'catk',
      target: t
    });
    return;
  }
  if (!humanTurn() || S.phase !== 'action') return;
  const p = cur();
  const m = S.mode;
  if (m === 'move' && !p.focusRoll) {
    for (const [k, c] of reach(p).tiles) if (c <= p.mv) HL.set(k, {
      t: 'move',
      cost: c
    });
  } else if (m.startsWith('atk')) {
    const [arm, thr] = [m[3], m[4] === 'T'];
    const src = attackSources(p).find(s => s.arm === arm && !!s.thr === thr);
    if (src) for (const t of [...targetsFor(p, src), ...(src.thr ? [] : shipTargets(p))]) HL.set(t.r * N + t.c, {
      t: 'atk',
      src,
      target: t
    });
  } else if (m === 'push') for (const t of pushTargets(p)) HL.set(t.r * N + t.c, {
    t: 'push',
    target: t
  });else if (m === 'topple') for (const pl of toppleTargets(p)) HL.set(pl.r * N + pl.c, {
    t: 'topple',
    target: pl
  });else if (m === 'tunnel') for (const t of tunnelExits(p)) HL.set(t.r * N + t.c, {
    t: 'tunnel',
    target: t
  });else if (m === 'rete') for (const u of reteTargets(p)) HL.set(u.r * N + u.c, {
    t: 'rete',
    target: u
  });
}
/* onTile — handles a click on a board tile: runs the highlighted action there (move, attack, push, topple, tunnel, Rete, or a tamed beast's move/attack). */
function onTile(r, c) {
  if (!S || S.over) return;
  const h = HL.get(r * N + c);
  if (!h) return;
  if (S.phase === 'command' && S.cmd && !S.cmd.lock) {
    const cmd = S.cmd;
    cmd.lock = true;
    (async () => {
      if (h.t === 'cmove') {
        const fly = !!NPCT[cmd.n.t].fly;
        await npcWalk(cmd.n, [[r, c]], npcStats(cmd.n).mv + (fly ? 0 : 0));
        cmd.moved = true;
        cmd.lock = false;
        if (cmd.attacked || !tamedTargets(cmd.n, cmd.p).length) {
          finishCommand();
        } else render();
      } else if (h.t === 'catk') {
        await tamedAttack(cmd.n, cmd.p, h.target);
        cmd.attacked = true;
        cmd.lock = false;
        /* v0.99: a beast that attacked first may still move (unless it already moved, carries something, or fell) */
        if (cmd.moved || !cmd.n.alive || cmd.n.carry || S.over) finishCommand();
        else { computeHL(); render(); }
      }
    })();
    return;
  }
  if (!humanTurn() || S.phase !== 'action') return;
  const p = cur();
  if (h.t === 'move') act(async () => {
    const path = reach(p).path(r * N + c);
    if (path) await movePlayer(p, path);
    await checkEagleScore(p);
  });else if (h.t === 'atk') act(async () => {
    await doAttack(p, h.src, h.target, {
      focusRoll: p.focusRoll
    });
    p.focusRoll = false;
    S.mode = 'move';
  });else if (h.t === 'push') act(async () => {
    await doPush(p, h.target);
    S.mode = 'move';
  });else if (h.t === 'topple') act(async () => {
    await doTopple(p, h.target);
    S.mode = 'move';
  });else if (h.t === 'tunnel') act(async () => {
    await doTunnel(p, h.target);
    S.mode = 'move';
    S.busy = false;
    await endTurn();
  });else if (h.t === 'rete') act(async () => {
    const u = h.target;
    u.netted = true;
    if (u.cls) bumpRel(u, p, -10, 'netted');
    p.items = p.items.filter(x => x.id !== S.reteItem);
    log(wIco87('thr') + _T`${nm(p)} throws the Rete over ${nm(u)}. It loses its movement next turn.`);
    S.mode = 'move';
  });
}
/* humanCommand — enters the command phase for a human's tamed beast; the returned promise resolves when finishCommand runs. */
function humanCommand(player, n) {
  return new Promise(res => {
    S.phase = 'command';
    S.cmd = {
      p: player,
      n,
      moved: false,
      lock: false,
      res
    };
    log(_T`Command ${nm(n)}: move it, attack an adjacent enemy, or finish.`);
    render();
  });
}
/* finishCommand — leaves the command phase and resolves humanCommand's promise. */
function finishCommand() {
  const c = S.cmd;
  S.cmd = null;
  S.phase = 'resolve';
  render();
  if (c) c.res();
}

/* ================= CANVAS ================= */
const cv = $('#cv'),
  ctx = cv.getContext('2d');
/* iso — grid (row, col) to screen x,y of the tile's top corner, from the OX/OY origin and the TW/TH tile size. */
function iso(r, c) {
  return {
    x: OX + (c - r) * TW / 2,
    y: OY + (c + r) * TH / 2
  };
}
/* isoFix — iso without the v0.89 view turn (168-v89rotate): the board rim, the zone ropes, Flavius's box. */
function isoFix(r, c) {
  return {
    x: OX + (c - r) * TW / 2,
    y: OY + (c + r) * TH / 2
  };
}
/* dep89 — draw depth of a tile (back to front); 168-v89rotate turns it with the view. */
function dep89(r, c) {
  return r + c;
}
/* tilePath — traces a tile's diamond outline onto ctx without filling or stroking it; inset shrinks the diamond. */
function tilePath(r, c, inset = 0) {
  const {
    x,
    y
  } = iso(r, c);
  const w = TW / 2 - inset,
    h = TH / 2 - inset / 2;
  const cx = x,
    cy = y + TH / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h);
  ctx.lineTo(cx + w, cy);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w, cy);
  ctx.closePath();
}
/* center — screen x,y of a tile's center. */
function center(r, c) {
  const {
    x,
    y
  } = iso(r, c);
  return {
    x,
    y: y + TH / 2
  };
}
/* shade — lightens (f > 0, toward white) or darkens (f < 0, toward black) a #rrggbb color by the fraction |f|; returns an rgb() string. */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = n >> 8 & 255,
    b = n & 255;
  const t = f < 0 ? 0 : 255,
    a = Math.abs(f);
  r = Math.round((t - r) * a + r);
  g = Math.round((t - g) * a + g);
  b = Math.round((t - b) * a + b);
  return `rgb(${r},${g},${b})`;
}
/* ell — starts a new path holding a full ellipse; the caller fills or strokes it. */
function ell(x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
/* v0.22 ICONS: gold coin, wheat (Crowd Favor), key, trophy — crisp inline SVG so the colors hold everywhere */
const ICO = {
  coin: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#e6b93a" stroke="#8a6414" stroke-width="1.2"/><circle cx="8" cy="8" r="4.6" fill="none" stroke="#fff0b0" stroke-width=".9" opacity=".8"/><path d="M6.4 5.6h3.2M8 5.6v4.8M6.4 10.4h3.2" stroke="#8a6414" stroke-width="1.2" stroke-linecap="round"/></svg>',
  wheat: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15V4" stroke="#d9b24a" stroke-width="1.3" stroke-linecap="round"/><g fill="#e8c65a" stroke="#9a7a24" stroke-width=".5"><ellipse cx="8" cy="2.6" rx="1.3" ry="2"/><ellipse cx="6.2" cy="5" rx="1.1" ry="1.9" transform="rotate(-30 6.2 5)"/><ellipse cx="9.8" cy="5" rx="1.1" ry="1.9" transform="rotate(30 9.8 5)"/><ellipse cx="6.2" cy="8" rx="1.1" ry="1.9" transform="rotate(-30 6.2 8)"/><ellipse cx="9.8" cy="8" rx="1.1" ry="1.9" transform="rotate(30 9.8 8)"/><ellipse cx="6.2" cy="11" rx="1.1" ry="1.9" transform="rotate(-30 6.2 11)"/><ellipse cx="9.8" cy="11" rx="1.1" ry="1.9" transform="rotate(30 9.8 11)"/></g></svg>',
  key: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="5" cy="8" r="3.4" fill="none" stroke="#d6ab4c" stroke-width="1.8"/><path d="M8.3 8H15M12.5 8v2.6M14.5 8v2" stroke="#d6ab4c" stroke-width="1.8" stroke-linecap="round"/></svg>',
  trophy: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8v3.5a4 4 0 0 1-8 0Z" fill="#e6b93a" stroke="#8a6414" stroke-width=".8"/><path d="M4 3.2H1.8c0 2.4 1 3.4 2.6 3.6M12 3.2h2.2c0 2.4-1 3.4-2.6 3.6" fill="none" stroke="#e6b93a" stroke-width="1.1"/><path d="M8 9.5v2.5M5 14h6l-1-2H6Z" fill="#c9962a" stroke="#8a6414" stroke-width=".8"/></svg>',
  laurel: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><g fill="#7ccf4f" stroke="#244d12" stroke-width=".55"><ellipse cx="3" cy="4.2" rx="1.5" ry="2.6" transform="rotate(-18 3 4.2)"/><ellipse cx="2.6" cy="8.2" rx="1.5" ry="2.6" transform="rotate(-48 2.6 8.2)"/><ellipse cx="4.6" cy="11.8" rx="1.5" ry="2.6" transform="rotate(-72 4.6 11.8)"/><ellipse cx="13" cy="4.2" rx="1.5" ry="2.6" transform="rotate(18 13 4.2)"/><ellipse cx="13.4" cy="8.2" rx="1.5" ry="2.6" transform="rotate(48 13.4 8.2)"/><ellipse cx="11.4" cy="11.8" rx="1.5" ry="2.6" transform="rotate(72 11.4 11.8)"/></g><path d="M6.2 14.4h3.6" stroke="#e6b93a" stroke-width="1.6" stroke-linecap="round"/></svg>'
};
/* v0.22 STANDEES on the board: the classic minis replace the cylinders for the 8 classes and the default beasts */
const STANDEE_IMG = {};
/* standeeImg — lazy-loads and caches the standee picture for key k; returns it once loaded (and redraws when it arrives), else null. */
function standeeImg(k) {
  if (!k || typeof STANDEE_SRC === 'undefined' || !STANDEE_SRC[k] || HEADLESS) return null;
  let im = STANDEE_IMG[k];
  if (!im) {
    im = new Image();
    im.onload = () => {
      try {
        draw();
      } catch (e) {}
    };
    im.src = STANDEE_SRC[k];
    STANDEE_IMG[k] = im;
  }
  return im.complete && im.naturalWidth ? im : null;
}
/* standeeKeyNPC — the standee key for a beast (by its key or name, or Tholo/Commodus by type), or null. */
const standeeKeyNPC = npc => {
  if (!npc) return null;
  const k = String(npc.key || npc.name || '').toLowerCase();
  if (typeof STANDEE_SRC !== 'undefined' && STANDEE_SRC[k]) return k;
  return npc.t === 'tholo' || npc.t === 'commodus' ? npc.t : null;
};
/* standeeKeyCls — the class name if a standee picture exists for it, else null. */
const standeeKeyCls = cls => typeof STANDEE_SRC !== 'undefined' && STANDEE_SRC[cls] ? cls : null;
/* standeeHTML — an img tag for standee k at h px, for panels ('' if there is none). TWEAK: the default height 40. */
const standeeHTML = (k, h = 40, cls = 'stnd') => typeof STANDEE_SRC !== 'undefined' && STANDEE_SRC[k] ? `<img class="${cls}" src="${STANDEE_SRC[k]}" alt="" style="height:${h}px">` : '';
const TYPE_STANDEE = {
  snake: 'glykon',
  wolf: 'valencia',
  bear: 'ursa',
  lion: 'leo',
  tholo: 'tholo',
  commodus: 'commodus'
};
/* v0.22: true-to-scale minis — heights from the printed standees (300 dpi), normalized so the tallest gladiator ≈ 1.3 tiles; bases kept inside the tile */
const STANDEE_H = {
  amazonia: 612,
  damnatio: 591,
  veteranus: 653,
  venatore: 670,
  hero: 464,
  royalty: 623,
  soldier: 632,
  slave: 546,
  commodus: 760,
  tholo: 664,
  arenosus: 321,
  glykon: 237,
  moechus: 342,
  valencia: 286,
  brutum: 570,
  ursa: 492,
  leo: 504,
  leaena: 507
};
/* standeeSize — on-board height in px for standee k, scaled from its printed height (STANDEE_H) but kept narrow enough to fit the tile.
   TWEAK: 1.3 tiles for the tallest gladiator, width caps of 1.0 tile (beasts) and 0.82 tile (gladiators). */
function standeeSize(k) {
  const im = standeeImg(k);
  if (!im) return TW;
  const ar = im.naturalWidth / im.naturalHeight;
  const want = TW * 1.3 * ((STANDEE_H[k] || 600) / 670);
  const maxW = TW * (['brutum', 'ursa', 'leo', 'leaena', 'arenosus', 'glykon', 'moechus', 'valencia', 'zoraMini'].includes(k) ? 1.0 : 0.82);
  return Math.min(want, maxW / ar);
}
/* standeesOn — true when the token style setting is 'standee' (or no such setting exists). */
const standeesOn = () => typeof tokenStyle !== 'function' || tokenStyle() === 'standee';
// v0.23: sculpted figure tokens (20-tokens.js) — base centered on (x,y)
/* v0.32: the figure a player wears RIGHT NOW — the class token plus every limb the bout has taken */
/* v0.46: nothing useful left this turn? the End turn button beats like a heart */
function turnSpent(player, srcs, loot, ex) {
  try {
    if (S.busy || !humanTurn()) return false;
    const canMove = player.mv > 0 && [...reach(player).tiles].some(([k, c]) => c > 0 && c <= player.mv);
    const canHit = srcs.some(s => targetsFor(player, s).length > 0);
    const canPush = pushTargets(player).length > 0 || toppleTargets(player).length > 0;
    const canUse = player.items.some(i => i.kind === 'offer' || i.kind === 'card' && typeof CARDS !== 'undefined' && CARDS[i.key] && CARDS[i.key].type !== 'passive');
    return !canMove && !canHit && !canPush && !(loot && loot.length) && !canUse && !canOpenChest(player);
  } catch (e) {
    return false;
  }
}
/* tokenForP — the figure token for a gladiator right now: the class token plus any severed limbs, and a Creator Studio weapon in the right hand. */
function tokenForP(player) {
  let base = tokenForCls(player.cls);
  const sev = {};
  let n = 0;
  for (const l of ['rarm', 'larm', 'rleg', 'lleg']) if (player.hp[l] <= 0) {
    sev[l] = 1;
    n++;
  }
  /* v0.45: a weapon forged in the Creator Studio shows in the fighter's hand on the sand — bought, looted or carried in */
  const wk = player.wR && player.wR.key;
  if (wk && String(wk).startsWith('cw_') && W[wk] && W[wk].art && base.weapon !== wk) base = {
    ...base,
    weapon: wk
  };
  return n ? {
    ...base,
    sev
  } : base;
}
/* v0.33 THE POST-SHOW: when the games end the arena resets itself, in order, before your eyes.
   The victor is walked out first, then the survivors. If a Fate reads CHARUN, his masked likeness
   comes through the Porta Libitinensis and drags that body out on a long iron hook. Slaves cart the
   remaining corpses off, wipe the blood, clear the rubble, heave the pillars back onto their plinths
   with fresh Blessings chained above, sink the spikes, walk the chest back to its mark — and last of
   all the handlers lead every surviving beast back to its starting position. Pure curtain-call: a new
   event replaces the state anyway, and cleanFinishNow() jumps straight to the reset if interrupted. */
/* nearGate9 — the corner gate closest to (r, c) by walking distance. */
const nearGate9 = (r, c) => [[0, 0], [0, N - 1], [N - 1, 0], [N - 1, N - 1]].reduce((b, g) => {
  const d = Math.abs(g[0] - r) + Math.abs(g[1] - c);
  return !b || d < b.d ? {
    g,
    d
  } : b;
}, null).g;
/* step9 — moves a one tile (diagonals allowed) toward (tr, tc); returns true once it has arrived. */
const step9 = (a, tr, tc) => {
  a.r += Math.sign(tr - a.r) || 0;
  a.c += Math.sign(tc - a.c) || 0;
  return a.r === tr && a.c === tc;
};
/* cleanCorpses9 — corpses still on the sand for the carts: gladiator corpse piles (not Charun's) and dead beasts. */
function cleanCorpses9() {
  const out = [];
  for (const pl of S.piles || []) if (pl.corpse && !pl.gone && !pl.retiredOut && !pl.charun) out.push({
    kind: 'pile',
    o: pl
  });
  for (const n of S.npcs || []) if (!n.alive && !n.gone) out.push({
    kind: 'npc',
    o: n
  });
  return out;
}
const CLEAN_PH = {
  // 1 · the living leave: the victor first, arms raised, then the rest
  escort: C => {
    const id = C.escort[C.esc];
    if (id == null) return C.escDid ? 1 : 2;
    const p = S.players[id];
    if (!p || !p.alive || p.exited || p.retired) {
      C.esc++;
      C.escG = null;
      return 0;
    }
    if (!C.escDid) {
      C.escDid = 1;
      if ((S.lastResult && S.lastResult.winners || []).includes(p.id)) log(_T`${nm(p)} is walked to the gate first, arms raised to the crowd.`, 'thought');
    }
    if (!C.escG) C.escG = nearGate9(p.r, p.c);
    if (step9(p, C.escG[0], C.escG[1])) {
      p.exited = true;
      C.escG = null;
      C.esc++;
    }
    return 0;
  },
  // 1b · v0.35: handlers with nets and long poles herd the surviving beasts out through the beast gates
  beastsOut: C => {
    const L = (S.npcs || []).filter(n => n.alive && !n.out);
    if (!L.length) return C.boDid ? 1 : 2;
    if (!C.boDid) {
      C.boDid = 1;
      log(_T('Handlers with nets and long poles herd the surviving beasts out through the beast gates.'), 'thought');
    }
    for (const n of L) {
      n.aggro = null;
      n.netted = false;
      if (n.t === 'zora') {
        n.out = 1;
        n.flown = 1;
        continue;
      }
      n.tamedBy = null;
      const g = n.gate9 || (n.gate9 = nearGate9(n.r, n.c));
      if (step9(n, g[0], g[1])) n.out = 1;
    }
    return 0;
  },
  // 1c · v0.35 NAUMACHIA: boatmen fish out every water token first — nobody trusts that water
  fish: C => {
    if (!isNaum()) return 2;
    const wt = S.waterTok || [];
    if (!wt.length) return C.fiDid ? 1 : 2;
    if (!C.fiDid) {
      C.fiDid = 1;
      log(_T('Boatmen pole across the flooded arena, fishing out every token — some of them bite.'), 'thought');
    }
    for (const cw of C.crew) {
      const tgt = (S.waterTok || []).reduce((b, x) => {
        const d = Math.max(Math.abs(x.r - cw.r), Math.abs(x.c - cw.c));
        return !b || d < b.d ? {
          x,
          d
        } : b;
      }, null);
      if (!tgt) break;
      if (tgt.d === 0) S.waterTok = S.waterTok.filter(x => x !== tgt.x);else step9(cw, tgt.x.r, tgt.x.c);
    }
    return 0;
  },
  // 1d · then the sluices open and the water drains away, corner to corner, to plain sand
  drain: C => {
    if (!isNaum() || S.drained) return 2;
    if (C.drainLine == null) {
      C.drainLine = -1;
      log(_T('The sluices open: the sea drains out of the arena, corner to corner, and the sand comes back.'), 'thought');
    }
    C.drainLine += 2;
    S.drainLine = C.drainLine;
    if (C.drainLine >= 2 * N) {
      S.drained = 1;
      return 1;
    }
    return 0;
  },
  // 2 · Charun comes for the fated
  charun: C => {
    if (!C.ch) {
      const tgt = (S.piles || []).find(pillar => pillar.charun && pillar.corpse && !pillar.gone);
      if (!tgt) return C.chDid ? 1 : 2;
      C.ch = {
        r: N - 1,
        c: 0,
        tgt,
        mode: 'in'
      };
      C.chDid = 1;
      log(_T`A hush falls. Through the Porta Libitinensis stalks a masked figure in <b>Charun's</b> likeness, a long iron hook in hand — come for <b>${esc(tgt.name)}</b>, as the Fates decreed.`, 'big');
      return 0;
    }
    const ch = C.ch,
      t = ch.tgt;
    if (ch.mode === 'in') {
      if (step9(ch, t.r, t.c)) ch.mode = 'drag';
      return 0;
    }
    const pr = ch.r,
      pc = ch.c;
    if (step9(ch, N - 1, 0)) {
      t.corpse = false;
      t.gone = 1;
      log(_T`${esc(t.name)} is dragged from the sand, hook under the arm, heels carving a line in the sand.`, 'thought');
      C.ch = null;
      return 0;
    }
    t.r = pr;
    t.c = pc;
    if (Math.random() < .6) bloodAt(pr, pc, 'drop');
    return 0;
  },
  // 3 · small carts wheel the corpses out
  carts: C => {
    let busy = false;
    for (const ct of C.carts) {
      if (ct.load) {
        busy = true;
        if (!ct.g) ct.g = nearGate9(ct.r, ct.c);
        if (step9(ct, ct.g[0], ct.g[1])) {
          ct.load = null;
          ct.g = null;
        }
        continue;
      }
      if (!ct.tgt) {
        const t = cleanCorpses9().find(x => !x.o.claim9);
        if (t) {
          t.o.claim9 = 1;
          ct.tgt = t;
          if (!C.cartDid) {
            C.cartDid = 1;
            log(_T('Slaves wheel small carts onto the sand and heave the fallen aboard.'), 'thought');
          }
        }
      }
      if (ct.tgt) {
        busy = true;
        const o = ct.tgt.o;
        if (step9(ct, o.r, o.c)) {
          if (ct.tgt.kind === 'pile') o.corpse = false;
          o.gone = 1;
          ct.load = {
            c: o.color || (typeof NPCT !== 'undefined' && NPCT[o.t] ? NPCT[o.t].col : '#7d6a55')
          };
          ct.tgt = null;
        }
      }
    }
    if (!busy) {
      let mv = false;
      for (const ct of C.carts) {
        const g = nearGate9(ct.r, ct.c);
        if (ct.r !== g[0] || ct.c !== g[1]) {
          mv = true;
          step9(ct, g[0], g[1]);
        }
      }
      if (!mv) return C.cartDid ? 1 : 2;
    }
    return 0;
  },
  // 4 · rags and rakes take the blood
  blood: C => {
    if (!S.blood || !S.blood.length) return C.bloodDid ? 1 : 2;
    if (!C.bloodDid) {
      C.bloodDid = 1;
      log(_T('Chained slaves shuffle across the sand with rags and rakes, wiping away the day’s blood.'), 'thought');
    }
    for (const cw of C.crew) {
      const tgt = S.blood.reduce((b, x) => {
        const d = Math.abs(x.r - cw.r) + Math.abs(x.c - cw.c);
        return !b || d < b.d ? {
          x,
          d
        } : b;
      }, null);
      if (!tgt) break;
      if (tgt.d === 0) S.blood = S.blood.filter(x => !(x.r === cw.r && x.c === cw.c));else step9(cw, tgt.x.r, tgt.x.c);
    }
    return 0;
  },
  // 4a · v0.43: the laurels and flowers the crowd threw — gathered up, armful by armful
  laurels: C => {
    const L = (S.tosses || []).filter(other => other.r != null);
    if (!L.length) {
      S.tosses = [];
      return C.laurDid ? 1 : 2;
    }
    if (!C.laurDid) {
      C.laurDid = 1;
      log(_T('Boys with baskets gather the laurels and flowers the crowd threw.'), 'thought');
    }
    for (const cw of C.crew) {
      const tgt = L.reduce((b, x) => {
        const d = Math.abs(x.r - cw.r) + Math.abs(x.c - cw.c);
        return !b || d < b.d ? {
          x,
          d
        } : b;
      }, null);
      if (!tgt) break;
      if (tgt.d === 0) S.tosses = S.tosses.filter(other => !(other.r === cw.r && other.c === cw.c));else step9(cw, tgt.x.r, tgt.x.c);
    }
    return 0;
  },
  // 4b · v0.34: everything LEFT BEHIND — drop markers, dropped kit, offerings, keys, the Eagle, thrown weapons
  loot: C => {
    const tg = [];
    for (const pl of S.piles || []) if (!pl.gone && !pl.corpse && !pileEmpty(pl)) tg.push({
      t: 'pile',
      o: pl
    });
    for (const f of S.floor || []) tg.push({
      t: 'floor',
      o: f
    });
    if (!tg.length) return C.lootDid ? 1 : 2;
    if (!C.lootDid) {
      C.lootDid = 1;
      log(_T('The crew sweeps the sand for what the fighters left behind — dropped kit, offerings, thrown steel — every scrap carried to the vaults.'), 'thought');
    }
    for (const cw of C.crew) {
      const tgt = tg.filter(x => !x.o.claim8).reduce((b, x) => {
        const d = Math.abs(x.o.r - cw.r) + Math.abs(x.o.c - cw.c);
        return !b || d < b.d ? {
          x,
          d
        } : b;
      }, null);
      if (!tgt) break;
      if (tgt.d === 0) {
        const x = tgt.x;
        if (x.t === 'pile') {
          x.o.gone = 1;
          x.o.weapons = [];
          x.o.armor = [];
          x.o.coin = 0;
          x.o.items = [];
        } else {
          S.floor = S.floor.filter(f => f !== x.o);
        }
        x.o.claim8 = 1;
      } else step9(cw, tgt.x.o.r, tgt.x.o.c);
    }
    return 0;
  },
  // 5 · toppled stone is carried off
  rubble: C => {
    const rb = S.rubble || [];
    if (!rb.length) return C.rubDid ? 1 : 2;
    C.rubDid = 1;
    for (const cw of C.crew) {
      const t = rb[0];
      if (!t) break;
      if (cw.r === t.r && cw.c === t.c) S.rubble.shift();else step9(cw, t.r, t.c);
    }
    return 0;
  },
  // 6 · pillars back on their plinths, fresh Blessings chained above
  pillars: C => {
    const init = S.init && S.init.pillars || [];
    if (!C.pil) {
      const extra = S.pillars.find(pillar => !init.some(ip => ip.id === pillar.id));
      if (extra) {
        S.pillars = S.pillars.filter(x => x !== extra);
        C.pil = {
          kind: 'haul',
          r: extra.r,
          c: extra.c,
          g: nearGate9(extra.r, extra.c)
        };
        if (!C.haulDid) {
          C.haulDid = 1;
          log(isNaum() ? _T('The crews unstep the ships\u2019 masts and drag them out \u2014 the sand is being set for Classic games.') : _T('The crew hauls away the stone that does not belong.'), 'thought');
        }
        return 0;
      }
      const missing = init.find(ip => !S.pillars.some(pillar => pillar.id === ip.id));
      if (missing) {
        C.pil = {
          ip: missing,
          r: 0,
          c: N - 1,
          kind: 'carry'
        };
        if (!C.pilDid) {
          C.pilDid = 1;
          log(isNaum() ? _T('Teams of slaves carry out twelve pillars and set them on the Classic marks, fresh Blessings pots chained above.') : _T('Teams of slaves heave the fallen pillars back onto their plinths and chain fresh Blessings pots above.'), 'thought');
        }
        return 0;
      }
      const short = init.map(ip => ({
        ip,
        pl: S.pillars.find(pillar => pillar.id === ip.id)
      })).find(x => x.pl && x.pl.pots.length < x.ip.pots);
      if (short) {
        C.pil = {
          ip: short.ip,
          pl: short.pl,
          r: 0,
          c: N - 1,
          kind: 'pots'
        };
        if (!C.pilDid) {
          C.pilDid = 1;
          log(_T('Fresh Blessings pots are chained atop the pillars.'), 'thought');
        }
        return 0;
      }
      return C.pilDid ? 1 : 2;
    }
    const j = C.pil;
    if (j.kind === 'haul') {
      if (step9(j, j.g[0], j.g[1])) C.pil = null;
      return 0;
    }
    if (step9(j, j.ip.r, j.ip.c)) {
      if (j.kind === 'carry') S.pillars.push({
        id: j.ip.id,
        r: j.ip.r,
        c: j.ip.c,
        pots: Array(j.ip.pots).fill('?')
      });else j.pl.pots = Array(j.ip.pots).fill('?');
      C.pil = null;
    }
    return 0;
  },
  // 7 · the winches turn and the spikes sink home
  spikes: C => {
    if (!S.spikes || !S.spikes.length) return C.spkDid ? 1 : 2;
    if (!C.spkDid) {
      C.spkDid = 1;
      log(_T('Below the sand, the winches turn: the spikes sink back into their housings.'), 'thought');
    }
    C.spikeH -= 0.18;
    if (C.spikeH <= 0) {
      S.spikes = [];
      C.spikeH = 1;
    }
    return 0;
  },
  // 8 · the Arena Chest is walked back to its mark
  chest: C => {
    const t = S.init && S.init.chest;
    if (!t) return 2;
    if (S.chest && S.chest.r === t.r && S.chest.c === t.c && S.chest.held == null) return C.chsDid ? 1 : 2;
    if (!C.chsDid) {
      C.chsDid = 1;
      log(_T('The Arena Chest is carried back to its mark.'), 'thought');
    }
    if (!S.chest) S.chest = {
      r: 0,
      c: 0,
      weapons: [],
      held: null
    };
    S.chest.held = null;
    step9(S.chest, t.r, t.c);
    return 0;
  },
  // 9 · v0.34: the ushers empty the tiers — every spectator is out before the beasts walk home
  stands: C => {
    const sp = (S.spect || []).filter(x => !x.gone);
    if (!sp.length) return C.stDid ? 1 : 2;
    if (!C.stDid) {
      C.stDid = 1;
      log(_T('The ushers work the tiers: the last spectators drain out through the vomitoria, still arguing about the card.'), 'thought');
    }
    const k = Math.max(2, Math.ceil((S.spect || []).length / 10));
    for (let i = 0; i < k && i < sp.length; i++) sp[i].gone = true;
    return 0;
  },
  // 10 · very last: the handlers walk every surviving beast back to its starting position
  npcs: C => {
    return 2; /* v0.57: the beasts stay behind the gates once herded out — no live beast or gladiator is left on the sand */
    let moving = false;
    for (const n of S.npcs || []) {
      if (!n.alive || n.sr == null || n.flown) continue;
      n.aggro = null;
      n.netted = false;
      if (n.out) {
        const g = nearGate9(n.sr, n.sc);
        n.r = g[0];
        n.c = g[1];
        n.out = 0;
        n.gate9 = null;
      } // led back in from the gate nearest its mark
      if (n.r !== n.sr || n.c !== n.sc) {
        moving = true;
        step9(n, n.sr, n.sc);
      }
    }
    if (moving) {
      if (!C.npcDid) {
        C.npcDid = 1;
        log(_T('Last of all, the handlers lead the beasts back in and walk them to their marks.'), 'thought');
      }
      return 0;
    }
    return C.npcDid ? 1 : 2;
  }
};
/* v0.36: a drained Naumachia is set for its next games the way every arena is — Classic Elimination:
   twelve pillars on their printed marks, a Blessings pot on each, the chest in the center. The masts go. */
function naumClassicInit() {
  if (!isNaum() || S.initClassic) return;
  S.init = S.init || {};
  S.init.pillars = PILLARS.map(([r, c], i) => ({
    id: i,
    r,
    c,
    pots: 1
  }));
  S.init.chest = {
    r: 6,
    c: 6
  };
  S.initClassic = 1;
}
const CLEAN_ORDER = ['spikes', 'escort', 'beastsOut', 'fish', 'drain', 'charun', 'carts', 'blood', 'laurels', 'loot', 'rubble', 'pillars', 'chest', 'stands', 'npcs']; // v0.35: spikes sink first, the living walk out, the beasts are led off, THEN the crew works
/* startCleanCrew — starts the post-show after an event: clears anything with no tile, marks Charun's victims, lines up the escort (winners first) and, if there is work, starts a timer running cleanTick9.
   TWEAK: the 320 ms tick (cleanHUD assumes 0.32 s per tick), the crew and cart starting corners. */
function startCleanCrew() {
  if (HEADLESS || !S || S.clean || !S.over || S.sim || S.cleanDone) return; // v0.35: already reset (Return to Match Week / New event) — no second show
  naumClassicInit();
  // v0.36: anything with no place on the board (a fighter never seated, a pile with no tile) is simply gone — nothing to walk to
  {
    /* bad — true for anything without a finite board position. */
    const bad = o => !Number.isFinite(o.r) || !Number.isFinite(o.c);
    for (const pl of S.piles || []) if (bad(pl)) {
      pl.gone = 1;
      pl.corpse = false;
    }
    for (const p of S.players || []) if (bad(p)) {
      p.exited = true;
    }
    for (const n of S.npcs || []) if (bad(n)) {
      n.gone = 1;
      if (n.alive) n.out = 1;
      n.flown = 1;
    }
    S.blood = (S.blood || []).filter(b => !bad(b));
    S.floor = (S.floor || []).filter(f => !bad(f));
    S.waterTok = (S.waterTok || []).filter(f => !bad(f));
  }
  const R = S.lastResult || {};
  // Charun claims only those whose Fate reads Charun (Fatal Charades, 15-16 CF)
  const charunIds = (R.rows || []).filter(x => /Charun$/.test(String(x.fate || ''))).map(x => x.id);
  for (const id of charunIds) {
    const p = S.players[id];
    if (p && p.alive && !p.exited && !p.retired) {
      p.exited = true;
      S.piles.push({
        id: uid++,
        owner: p.id,
        color: p.color,
        name: p.name,
        cls: p.cls,
        sev: {},
        r: p.r,
        c: p.c,
        corpse: true,
        cosmetic: 1,
        weapons: [],
        armor: [],
        coin: 0,
        items: []
      });
    }
  }
  for (const pl of S.piles || []) if (pl.corpse && charunIds.includes(pl.owner)) pl.charun = 1;
  const winners = new Set(R.winners || []);
  const escort = S.players.filter(player => player.alive && !player.exited && !player.retired).sort((a, b) => (winners.has(b.id) ? 1 : 0) - (winners.has(a.id) ? 1 : 0)).map(player => player.id);
  // is there anything at all to do?
  const init = S.init || {};
  const pillarWork = (init.pillars || []).some(ip => {
    const pl = S.pillars.find(x => x.id === ip.id);
    return !pl || pl.pots.length < ip.pots;
  }) || S.pillars.some(pillar => !(init.pillars || []).some(ip => ip.id === pillar.id));
  const chestWork = !!(init.chest && (!S.chest || S.chest.r !== init.chest.r || S.chest.c !== init.chest.c || S.chest.held != null));
  const npcWork = false; /* v0.57: beasts are not walked back to their marks */
  const lootWork = (S.piles || []).some(pillar => !pillar.gone && !pillar.corpse && !pileEmpty(pillar)) || (S.floor || []).length;
  const standsWork = (S.spect || []).some(x => !x.gone);
  const beastWork = (S.npcs || []).some(n => n.alive && n.t !== 'zora');
  const naumWork = isNaum() && !S.drained;
  if (!escort.length && !cleanCorpses9().length && !(S.piles || []).some(pillar => pillar.charun && pillar.corpse) && !(S.blood || []).length && !(S.rubble || []).length && !pillarWork && !(S.spikes || []).length && !chestWork && !npcWork && !lootWork && !standsWork && !beastWork && !naumWork) {
    S.zoneFull = 1;
    S.cleanDone = 1;
    if (S.mgrCtx && S.mgrReturnPending && $('#modal').hidden) mgrFadeBack();
    return;
  }
  S.clean = {
    phase: 0,
    crew: [{
      r: 0,
      c: 0,
      f: 0
    }, {
      r: N - 1,
      c: N - 1,
      f: 1
    }],
    carts: [{
      r: 0,
      c: 0,
      load: null
    }, {
      r: N - 1,
      c: N - 1,
      load: null
    }],
    escort,
    esc: 0,
    spikeH: 1,
    t: null
  };
  log(_T('The games are done. The Porta Triumphalis opens for the living; the crew of the arena takes the sand.'), 'thought');
  const G9 = S,
    C = S.clean;
  cleanHUD(C);
  C.t = setInterval(() => {
    try {
      cleanTick9(G9, C);
    } catch (e) {
      try {
        clearInterval(C.t);
      } catch (_) {}
      ;
      if (S && S.clean === C) S.clean = null;
    }
  }, 320);
}
/* cleanTick9 — one post-show tick: runs the current CLEAN_PH phase (0 = still working, 1 = finished, 2 = nothing to do, go straight on). After the last phase it stops the timer, draws the curtain and fades back to Match Week or shows the after-show prompt.
   TWEAK: the 1200 / 1600 ms delays before those. */
function cleanTick9(G9, C) {
  if (G9 !== S || S.clean !== C || !S.over) {
    clearInterval(C.t);
    if (S && S.clean === C) S.clean = null;
    cleanHUD(null);
    return;
  }
  if (typeof CITY !== 'undefined' && CITY.open) return;
  let guard = 0;
  while (guard++ < 12) {
    const ph = CLEAN_ORDER[C.phase];
    if (!ph) {
      clearInterval(C.t);
      S.clean = null;
      S.zoneFull = 1;
      S.cleanDone = 1;
      cleanHUD(null);
      if (typeof curtainTo === 'function') curtainTo(1, 1800); /* v0.42: the show is over — the curtain draws */
      if (typeof tutAfterShow === 'function') tutAfterShow(); // v0.34: the ropes come down — the full 13×13 opens again
      if ((S.mgrCtx || S.specCtx) && $('#modal').hidden) {
        const G8 = S;
        setTimeout(() => {
          if (S === G8 && $('#modal').hidden && $('#mainMenu').hidden && !document.getElementById('mgrBody')) mgrFadeBack();
        }, 1200);
      } // v0.46: the show is over — Match Week always fades back in
      if (!S.mgrCtx && !S.specCtx && !S.tutorial && !S.tourn && !S.exhib && !S.fest && !S.missio && !S.road && !HEADLESS) {
        const G9 = S;
        setTimeout(() => {
          if (S !== G9 || !$('#modal').hidden || !$('#mainMenu').hidden) return;
          afterShowPrompt();
        }, 1600);
      } /* v0.46 */
      log(_T('The sand is raked smooth, the ropes come down to open the full square, the pillars stand dressed, and the beast gates are barred. The arena waits for its next games.'), 'thought');
      try {
        draw();
      } catch (e) {}
      return;
    }
    const done = CLEAN_PH[ph](C);
    if (done === 2) {
      C.phase++;
      continue;
    }
    if (done) C.phase++;
    break;
  }
  cleanHUD(C);
  try {
    draw();
  } catch (e) {}
}
/* jump straight to the reset — called when a new-event screen opens mid-show, so returning
   to the arena always finds it reset, whatever the animation was doing */
function cleanFinishNow() {
  if (S) S.tosses = [];
  if (!S) return;
  if (S.clean) {
    try {
      clearInterval(S.clean.t);
    } catch (e) {}
    ;
    S.clean = null;
  }
  cleanHUD(null);
  if (S.over) {
    S.cleanDone = 1;
    if (typeof curtainTo === 'function') curtainTo(1, 900);
  }
  if (!S.over || HEADLESS) return;
  S.blood = [];
  S.rubble = [];
  S.spikes = [];
  for (const pl of S.piles || []) if (pl.corpse) {
    pl.corpse = false;
    pl.gone = 1;
  }
  for (const n of S.npcs || []) {
    if (!n.alive) n.gone = 1;else if (n.t === 'zora') {
      n.out = 1;
      n.flown = 1;
    } else {
      n.out = 1; /* v0.57: herded out and kept out */
      n.gone = 1;
      n.aggro = null;
      n.netted = false;
      n.tamedBy = null;
    }
  }
  if (isNaum()) {
    S.waterTok = [];
    S.drained = 1;
  }
  for (const p of S.players || []) if (p.alive && !p.retired) p.exited = true;
  for (const pl of S.piles || []) if (!pileEmpty(pl)) {
    pl.gone = 1;
    pl.weapons = [];
    pl.armor = [];
    pl.coin = 0;
    pl.items = [];
  } // v0.34: leftovers to the vaults
  S.floor = [];
  for (const sp of S.spect || []) sp.gone = true;
  S.zoneFull = 1;
  naumClassicInit();
  const init = S.init;
  if (init && init.pillars) S.pillars = S.pillars.filter(pillar => init.pillars.some(ip => ip.id === pillar.id));
  if (init) {
    for (const ip of init.pillars || []) {
      let pl = S.pillars.find(x => x.id === ip.id);
      if (!pl) {
        pl = {
          id: ip.id,
          r: ip.r,
          c: ip.c,
          pots: []
        };
        S.pillars.push(pl);
      }
      if (pl.pots.length < ip.pots) pl.pots = Array(ip.pots).fill('?');
    }
    if (init.chest) {
      if (!S.chest) S.chest = {
        weapons: [],
        held: null
      };
      S.chest.r = init.chest.r;
      S.chest.c = init.chest.c;
      S.chest.held = null;
    }
  }
  try {
    draw();
  } catch (e) {}
}
/* ---- v0.35 the post-show countdown (upper left of the arena) ---- */
/* cheb9 — king-move (Chebyshev) distance from a to (r, c). */
const cheb9 = (a, r, c) => Math.max(Math.abs(a.r - r), Math.abs(a.c - c));
/* cleanEstTicks — rough number of ticks the rest of the post-show will take, summed over the phases still to run; drives the countdown.
   TWEAK: the per-phase guesses (e.g. 6 per corpse, 3 per rubble or loot pile, 12 per pillar). */
function cleanEstTicks(C) {
  /* at — true if phase k has not finished yet. */
  const at = k => CLEAN_ORDER.indexOf(k) >= C.phase;
  let t = 0;
  if (at('spikes') && (S.spikes || []).length) t += Math.ceil(C.spikeH / 0.18);
  if (at('escort')) for (const id of C.escort.slice(C.esc)) {
    const p = S.players[id];
    if (p && p.alive && !p.exited) {
      const g = nearGate9(p.r, p.c);
      t += cheb9(p, g[0], g[1]);
    }
  }
  if (at('beastsOut')) {
    let m = 0;
    for (const n of S.npcs || []) if (n.alive && !n.out) {
      const g = nearGate9(n.r, n.c);
      m = Math.max(m, cheb9(n, g[0], g[1]));
    }
    t += m;
  }
  if (at('fish')) t += (S.waterTok || []).length * 3;
  if (at('drain') && isNaum() && !S.drained) t += Math.ceil((2 * N - (C.drainLine == null ? -1 : C.drainLine)) / 2);
  if (at('charun')) for (const pl of S.piles || []) if (pl.charun && pl.corpse && !pl.gone) t += cheb9(pl, N - 1, 0) * 2;
  if (at('carts')) t += Math.ceil(cleanCorpses9().length * 12 / 2) + (C.cartDid ? 4 : 0);
  if (at('blood')) t += Math.ceil((S.blood || []).length * 1.2) + ((S.blood || []).length ? 3 : 0);
  if (at('loot')) t += ((S.piles || []).filter(pillar => !pillar.gone && !pillar.corpse && !pileEmpty(pillar)).length + (S.floor || []).length) * 3;
  if (at('rubble')) t += (S.rubble || []).length * 3;
  if (at('pillars')) {
    const init = S.init && S.init.pillars || [];
    t += init.filter(ip => {
      const pl = S.pillars.find(x => x.id === ip.id);
      return !pl || pl.pots.length < ip.pots;
    }).length * 12 + S.pillars.filter(pillar => !init.some(ip => ip.id === pillar.id)).length * 8;
  }
  if (at('chest') && S.init && S.init.chest && S.chest) t += cheb9(S.chest, S.init.chest.r, S.init.chest.c);
  if (at('stands')) {
    const n = (S.spect || []).filter(x => !x.gone).length;
    t += Math.ceil(n / Math.max(2, Math.ceil((S.spect || []).length / 10)));
  }
  if (at('npcs')) t += (S.npcs || []).some(n => n.alive && !n.flown) ? 8 : 0;
  return t;
}
/* cleanHUD — shows or updates the "arena crew" countdown with a Skip (or Return to Match Week) button; pass null to remove it. */
function cleanHUD(C) {
  if (HEADLESS) return;
  const wrap = cv.parentElement;
  let el = document.getElementById('cleanHUD');
  if (!C) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'cleanHUD';
    el.className = 'cleanhud';
    wrap.appendChild(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-clskip]');
      if (!b) return;
      const mgr = !!(S && S.mgrCtx);
      cleanFinishNow();
      if (mgr) mgrFadeBack();
    });
  }
  const secs = Math.max(1, Math.round(cleanEstTicks(C) * 0.32));
  const mgr = !!S.mgrCtx;
  const html = `${_T`<span>🧹 <b>The arena crew</b> · ~${secs}s to reset</span>`}<button class="btn tksm" type="button" data-clskip="1">${mgr ? _T('⏎ Return to Match Week') : _T('⏭ Skip the show')}</button>`;
  if (el.dataset.h !== html) {
    el.dataset.h = html;
    el.innerHTML = html;
  }
}
/* v0.35: back to Match Week with a fade, the way you came in */
/* fadeTo — fades the screen to black, runs cb, then fades back in (cb runs at once in headless mode). TWEAK: 640 ms to black, 120 ms hold, 650 ms fade-out. */
function fadeTo(cb) {
  if (HEADLESS) {
    cb();
    return;
  }
  const fd = document.createElement('div');
  fd.id = 'cityFade';
  document.body.appendChild(fd);
  requestAnimationFrame(() => fd.classList.add('dark'));
  setTimeout(() => {
    try {
      cb();
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => {
      fd.classList.remove('dark');
      setTimeout(() => fd.remove(), 650);
    }, 120);
  }, 640);
}
/* v0.46: the show is over — a new match, or stay and look at the arena */
async function afterShowPrompt() {
  const v = await modal(_T('🧹 The arena is ready'), `<p>${_T`The crew has reset the sand. What next?`}</p>`, [{
    label: _T('⚔️ Start a new match'),
    sub: _T('choose the arena, event and gladiators'),
    value: 'new',
    primary: 1
  }, {
    label: _T('🏟 Back to the arena'),
    sub: _T('stay and look around'),
    value: 'stay'
  }, {
    label: '🏛',
    sub: _T('main menu'),
    value: 'menu'
  }], {
    close: 'stay'
  });
  if (v === 'new') openSetup(true);else if (v === 'menu' && typeof transitRun === 'function') transitRun(() => menuShow(), _T('The main menu…'));
}
/* mgrFadeBack — fades back to Manager mode's Match Week (the 'night' tab). */
function mgrFadeBack() {
  if (S) S.mgrReturnPending = false;
  fadeTo(() => {
    if (typeof openManager === 'function') {
      if (typeof MGR !== 'undefined') MGR.tab = 'night';
      openManager('night');
    }
  });
}
/* ---- the crew on canvas ---- */
/* drawSlave9 — draws a crew member (shadow, tunic, head) at screen point m, optionally holding a rake. TWEAK: colors and TW-relative sizes. */
function drawSlave9(m, withRake) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ell(m.x, m.y, TW * 0.22, TW * 0.09);
  ctx.fill();
  ctx.fillStyle = '#6a5a48';
  ctx.beginPath();
  ctx.moveTo(m.x - TW * 0.14, m.y);
  ctx.quadraticCurveTo(m.x - TW * 0.16, m.y - TW * 0.34, m.x, m.y - TW * 0.38);
  ctx.quadraticCurveTo(m.x + TW * 0.16, m.y - TW * 0.34, m.x + TW * 0.14, m.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a074';
  ell(m.x, m.y - TW * 0.44, TW * 0.085, TW * 0.085);
  ctx.fill();
  if (withRake) {
    ctx.strokeStyle = '#7a4a2a';
    ctx.lineWidth = Math.max(1.4, TW * 0.03);
    ctx.beginPath();
    ctx.moveTo(m.x + TW * 0.12, m.y - TW * 0.05);
    ctx.lineTo(m.x + TW * 0.12, m.y - TW * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(m.x + TW * 0.06, m.y - TW * 0.56, TW * 0.13, TW * 0.05);
  }
  ctx.restore();
}
/* drawCart9 — draws a corpse cart (wheels, bed, handle) with a slave pulling it; when loaded, a shrouded body ringed in load.c. TWEAK: colors and sizes. */
function drawCart9(m, load) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ell(m.x + 2, m.y + 2, TW * 0.3, TW * 0.12);
  ctx.fill();
  for (const dx of [-TW * 0.16, TW * 0.16]) {
    ctx.fillStyle = '#4a381f';
    ell(m.x + dx, m.y, TW * 0.09, TW * 0.09);
    ctx.fill();
    ctx.strokeStyle = '#2a1c0c';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(m.x - TW * 0.26, m.y - TW * 0.28, TW * 0.52, TW * 0.2);
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 1;
  ctx.strokeRect(m.x - TW * 0.26, m.y - TW * 0.28, TW * 0.52, TW * 0.2);
  ctx.strokeStyle = '#5a4225';
  ctx.lineWidth = Math.max(1.4, TW * 0.035);
  ctx.beginPath();
  ctx.moveTo(m.x + TW * 0.26, m.y - TW * 0.2);
  ctx.lineTo(m.x + TW * 0.44, m.y - TW * 0.06);
  ctx.stroke();
  if (load) {
    ctx.fillStyle = '#d8cfc0';
    ell(m.x, m.y - TW * 0.3, TW * 0.2, TW * 0.09);
    ctx.fill();
    ctx.strokeStyle = load.c || '#7d6a55';
    ctx.lineWidth = 2;
    ctx.stroke();
  } // the shrouded body, ringed in its colors
  drawSlave9({
    x: m.x + TW * 0.5,
    y: m.y + TW * 0.04
  }, false);
  ctx.restore();
}
/* drawCharun9 — draws the masked Charun figure with his long iron hook at m. TWEAK: colors and sizes. */
function drawCharun9(m) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ell(m.x, m.y, TW * 0.26, TW * 0.11);
  ctx.fill();
  ctx.fillStyle = '#2a3444';
  ctx.beginPath();
  ctx.moveTo(m.x - TW * 0.17, m.y);
  ctx.quadraticCurveTo(m.x - TW * 0.2, m.y - TW * 0.5, m.x, m.y - TW * 0.56);
  ctx.quadraticCurveTo(m.x + TW * 0.2, m.y - TW * 0.5, m.x + TW * 0.17, m.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfd4cd';
  ell(m.x, m.y - TW * 0.62, TW * 0.095, TW * 0.11);
  ctx.fill();
  ctx.fillStyle = '#2a3444';
  ctx.beginPath();
  ctx.moveTo(m.x - TW * 0.01, m.y - TW * 0.62);
  ctx.lineTo(m.x + TW * 0.06, m.y - TW * 0.56);
  ctx.lineTo(m.x - TW * 0.01, m.y - TW * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101418';
  ell(m.x - TW * 0.035, m.y - TW * 0.645, TW * 0.016, TW * 0.02);
  ctx.fill();
  ell(m.x + TW * 0.035, m.y - TW * 0.645, TW * 0.016, TW * 0.02);
  ctx.fill();
  ctx.strokeStyle = '#7d868f';
  ctx.lineWidth = Math.max(1.6, TW * 0.04);
  ctx.beginPath();
  ctx.moveTo(m.x + TW * 0.14, m.y + TW * 0.02);
  ctx.lineTo(m.x + TW * 0.3, m.y - TW * 0.72);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(m.x + TW * 0.11, m.y + TW * 0.05, TW * 0.07, -0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}
/* drawCleanCrew — draws the post-show workers for the current phase: the chained raking pair, carts, Charun, pillar bearers and the chest carrier. */
function drawCleanCrew() {
  const C = S.clean;
  if (!C) return;
  const ph = CLEAN_ORDER[C.phase];
  if (ph === 'blood' || ph === 'loot' || ph === 'rubble' || ph === 'pillars' || ph === 'fish') {
    for (const cw of C.crew) drawSlave9(center(cw.r, cw.c), true);
    const [a, b] = C.crew.map(cw => center(cw.r, cw.c)); // the chain between them
    if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < TW * 7) {
      ctx.save();
      ctx.strokeStyle = 'rgba(160,160,170,.5)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - TW * 0.2);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + TW * 0.4, b.x, b.y - TW * 0.2);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (ph === 'carts') for (const ct of C.carts) if (ct.load || ct.tgt || ph === 'carts') drawCart9(center(ct.r, ct.c), ct.load);
  if (C.ch) drawCharun9(center(C.ch.r, C.ch.c));
  if (C.pil && (C.pil.kind === 'carry' || C.pil.kind === 'haul')) {
    const m = center(C.pil.r, C.pil.c); // a pillar on the move, carried flat by two bearers
    drawSlave9({
      x: m.x - TW * 0.34,
      y: m.y + TW * 0.05
    }, false);
    drawSlave9({
      x: m.x + TW * 0.34,
      y: m.y + TW * 0.05
    }, false);
    ctx.save();
    const pc = THEME.pillar || '#ece4d4';
    ctx.fillStyle = pc;
    ctx.strokeStyle = 'rgba(80,70,55,.5)';
    ctx.lineWidth = 1;
    ctx.translate(m.x, m.y - TW * 0.3);
    ctx.rotate(-0.16);
    ctx.fillRect(-TW * 0.5, -TW * 0.1, TW * 1.0, TW * 0.2);
    ctx.strokeRect(-TW * 0.5, -TW * 0.1, TW * 1.0, TW * 0.2);
    ctx.restore();
  }
  if (C.pil && C.pil.kind === 'pots') drawSlave9(center(C.pil.r, C.pil.c), false);
  if (ph === 'chest' && S.chest) drawSlave9({
    x: center(S.chest.r, S.chest.c).x - TW * 0.3,
    y: center(S.chest.r, S.chest.c).y + TW * 0.04
  }, false);
}
/* a fallen figure in the sand — the token laid on its side, drained of color */
/* drawCorpseFig — TWEAK: the dead look (filter 'saturate(.4) brightness(.72)'), the 1.32 rad tilt, and the color ring's .65 alpha. */
function drawCorpseFig(m, sp, col) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,6,3,.4)';
  ell(m.x, m.y, TW * 0.33, TW * 0.13);
  ctx.fill();
  const im = typeof tokenImg === 'function' ? tokenImg(sp) : null;
  if (im) {
    const h = TW * 1.02,
      w = h * 100 / 170;
    ctx.translate(m.x - TW * 0.05, m.y + TW * 0.02);
    ctx.rotate(1.32);
    try {
      ctx.filter = 'saturate(.4) brightness(.72)';
    } catch (e) {}
    ctx.globalAlpha *= 0.95;
    ctx.drawImage(im, -w / 2, -h * (157 / 170), w, h);
    ctx.restore();
    if (col) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.6;
      ell(m.x, m.y, TW * 0.3, TW * 0.12);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = col || '#7d6a55';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(m.x - TW * 0.1, m.y - TW * 0.05);
  ctx.lineTo(m.x + TW * 0.1, m.y + TW * 0.05);
  ctx.moveTo(m.x + TW * 0.1, m.y - TW * 0.05);
  ctx.lineTo(m.x - TW * 0.1, m.y + TW * 0.05);
  ctx.stroke();
  ctx.restore();
}
/* drawFigureTok — draws sculpted figure token sp with its base centered on (x, y), h px tall, plus a shadow. Returns a y near its top (for HP bars), or null if the image is not ready. */
function drawFigureTok(sp, x, y, h, opt = {}) {
  const im = typeof tokenImg === 'function' ? tokenImg(sp) : null;
  if (!im) return null;
  const w = h * 100 / 170;
  const top = y - h * (157 / 170);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ell(x + 2, y + 3, w * 0.34, w * 0.11);
  ctx.fill();
  if (opt.filter) ctx.filter = opt.filter;
  ctx.drawImage(im, x - w / 2, top, w, h);
  ctx.restore();
  return top + h * 0.12;
}
/* wantFigure — whether to draw a sculpted figure instead of a standee: always in 'figure' style, and for custom pieces in 'standee' style. */
const wantFigure = isCustom => {
  const st = typeof tokenStyle === 'function' ? tokenStyle() : 'standee';
  return st === 'figure' || isCustom && st === 'standee';
};
// draws the mini with its base centered on (x,y); h = on-board height in px. Returns the top y, or null if not drawn.
function drawStandee(k, x, y, h, opt = {}) {
  const im = standeesOn() ? standeeImg(k) : null;
  if (!im) return null;
  const w = h * im.naturalWidth / im.naturalHeight;
  const baseOff = h * 0.06;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ell(x + 2, y + 2, Math.min(w * 0.42, TW * 0.42), Math.min(w * 0.42, TW * 0.42) * 0.45);
  ctx.fill();
  if (opt.dim) ctx.globalAlpha = opt.dim;
  if (opt.filter) ctx.filter = opt.filter;
  ctx.drawImage(im, x - w / 2, y - h + baseOff, w, h);
  ctx.restore();
  return y - h + baseOff;
}
/* drawCyl — draws the fallback cylinder piece (shadow, darker side, colored top) used when no picture is available. */
function drawCyl(x, y, rx, h, col, top) {
  const ry = rx * 0.5;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ell(x + 2, y + 2, rx * 1.08, ry * 1.08);
  ctx.fill();
  ctx.fillStyle = shade(col, -0.35);
  ctx.beginPath();
  ctx.moveTo(x - rx, y - h);
  ctx.lineTo(x - rx, y);
  ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(x + rx, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = top || col;
  ell(x, y - h, rx, ry);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
/* drawPot — draws a clay Blessings amphora of size s standing at (x, y); a gold one marked E for the Golden Eagle. TWEAK: THEME.pot and the gold colors. */
function drawPot(x, y, s, eagle) {
  // clay amphora: body, shoulder, neck, rim, and a chain loop
  const potC = THEME.pot || '#b5582f';
  const body = eagle ? '#d9b44a' : potC,
    dark = eagle ? '#8a6a18' : shade(potC, -0.35),
    lite = eagle ? '#f5de8a' : shade(potC, 0.35);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ell(x, y + 1, s * 0.42, s * 0.14);
  ctx.fill();
  const g = ctx.createLinearGradient(x - s * 0.45, 0, x + s * 0.45, 0);
  g.addColorStop(0, dark);
  g.addColorStop(.4, lite);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.14, y);
  ctx.bezierCurveTo(x - s * 0.52, y - s * 0.1, x - s * 0.5, y - s * 0.62, x - s * 0.16, y - s * 0.72);
  ctx.lineTo(x + s * 0.16, y - s * 0.72);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 0.62, x + s * 0.52, y - s * 0.1, x + s * 0.14, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,15,5,.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = body;
  ctx.fillRect(x - s * 0.11, y - s * 0.9, s * 0.22, s * 0.2);
  ctx.fillStyle = lite;
  ell(x, y - s * 0.9, s * 0.17, s * 0.06);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = eagle ? '#5c3f0c' : 'rgba(30,10,4,.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.36, y - s * 0.42);
  ctx.quadraticCurveTo(x, y - s * 0.3, x + s * 0.36, y - s * 0.42);
  ctx.stroke();
  if (eagle) {
    ctx.fillStyle = '#5c3f0c';
    ctx.font = `700 ${Math.round(s * 0.3)}px Marcellus SC, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('E', x, y - s * 0.38);
  }
}
/* spriteBox — approximate screen box a pillar, player or NPC covers at (x, y); see-through uses it to tell whether a sprite hides a tile behind it. TWEAK: the box sizes. */
function spriteBox(kind, x, y) {
  const h = kind === 'pillar' ? TW * 1.35 + TW * 0.5 : kind === 'player' ? TW * 0.75 : TW * 0.55;
  const w = kind === 'pillar' ? TW * 0.34 : TW * 0.32;
  return {
    x0: x - w,
    x1: x + w,
    y0: y - h,
    y1: y + TH * 0.1
  };
}
let DRAW_EMPTY = false; // v0.42: the seat map's snapshot — the sand without anyone on it
/* draw — repaints the whole canvas: sizes TW/TH/OX/OY to the window, then rim, stands, tiles and zone tints, event marks, tunnels, spikes, rubble, corpses, blood, crew, floor tokens, chest and highlights,
   then pillars/beasts/gladiators sorted back to front, aggro lines, attack rings, fan flags, Flavius and effects.
   TWEAK: the tile-size divisors (16.4 / 13.8 tiles wide, 14.2 / 12.4 on phones; 10.9 / 9.5 tall), minimum TW 20, the 230 px kept for the action dock, highlight colors. */
function draw() {
  if (HEADLESS || window.FLAVIUS_NODE) return; /* v1.01 D1: the rules running in Node (tools/node) paint nothing — undefined in every browser */
  if (S && S.snap && !S.over) return; /* v0.42: nothing to watch while the event snaps to its end */
  const wrap = cv.parentElement;
  const Wd = wrap.clientWidth;
  // fit the arena (and the stands) to the window so the action dock below it stays in view
  const fitH = SETTINGS.fit === false ? 1e9 : typeof phoneLand === 'function' && phoneLand() ? innerHeight - 8 : Math.max(360, innerHeight - (typeof fitReserve === 'function' ? fitReserve() : 230)); // v0.66: a phone in landscape gives the arena the whole height
  const mob9 = innerWidth <= 700;
  const V91 = typeof ar91View === 'function' ? ar91View(mob9) : null; /* v0.91: the arena look draws the board a little larger and lower (192-v91arena) */
  TW = Math.max(20, Math.floor(Math.min(Wd / ((STANDS ? mob9 ? 14.2 : 16.4 : mob9 ? 12.4 : 13.8) / (V91 ? V91.kw : 1)), fitH / ((STANDS ? 10.9 : 9.5) / (V91 ? V91.kh : 1))))); /* v0.51: on a phone the arena fills the width; the outer benches may crop */
  TH = TW / 2;
  OX = Wd / 2;
  OY = TW * (STANDS ? 2.3 + (V91 ? V91.dy : 0) : 1.9);
  const sceneH = V91 ? V91.hd(OY, fitH) : Math.ceil(OY + N * TH + TW * (STANDS ? 2.1 : 1.1));
  /* 444 · The stands' 10.9-tile minimum can consume the dock's reserved
     height. Trim the decorative apron only, retaining all playable tiles,
     the tile scale and at least half a tile beyond the farthest edge. */
  const Hd = Zoom444?.on && V91 && !mob9 && deskFit81() && STANDS && !S?.ed94
    ? Math.min(sceneH, Math.max(Math.ceil(fitH), Math.ceil(OY + N * TH + TW / 2))) : sceneH;
  {
    const z = typeof duelCam === 'function' ? duelCam() : 1;
    const smooth=Zoom444?.on;
    if(smooth){
      Zoom444.frame(z);
      /* 192 checks this after painting and repeats the whole draw when it
         changes. The incoming projection is already known at this point. */
      AR91.det=ar91On()&&ar91Zoomed();
    }
    if (z > 1.001) {
      const original=smooth&&z<FREE_ZOOM?{ox:OX,oy:OY}:null;
      TW = TW * z;
      TH = TW / 2;
      OX = Wd / 2;
      OY = Hd * 0.56 - N * TH / 2;
      let f = typeof camFocus === 'function' ? camFocus(Wd, Hd) : null; // v0.66: the camera follows the action
      if(original)f=Zoom444.focus(z,f,original,Wd,Hd);
      if (f) {
        OX = f.x - (f.c - f.r) * TW / 2;
        OY = f.y - (f.c + f.r) * TH / 2;
      }
      const dp0 = window.devicePixelRatio || 1;
      OX = Math.round(OX * dp0) / dp0;
      OY = Math.round(OY * dp0) / dp0; /* v0.92: whole screen pixels — a fractional camera made the tile lines shimmer as it eased */
    }
  } /* v0.46: the final duel camera leans in on the centre of the sand */
  const dpr = window.devicePixelRatio || 1;
  if(Zoom444?.on)Zoom444.surface(Math.round(Wd*dpr),Math.round(Hd*dpr),Hd);
  else{
    cv.width=Math.round(Wd*dpr);
    cv.height=Math.round(Hd*dpr);
    cv.style.height=Hd+'px';
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if(!Zoom444?.on)ctx.clearRect(0,0,Wd,Hd);
  if (!S) return;
  computeHL();
  const [za, zb] = ZONES[RD().zone]; /* v0.93: read once, for the tiles and the zone ropes */
  /* v0.93 THE LAYERS: the board is painted as ONE ordered list of layers, in exactly the old order (219-v93layers runs them with
     per-layer timings, cache stats and a debug Off; without it, or with localStorage flavius_layers93off=1, they simply run in turn).
     A new board layer goes into this list (or a wrapper of a function one of them calls) — never a second loose paint pass. */
  drawLayers93([
    ['rim', () => {
      const tA = isoFix(0, 0),
        tB = isoFix(0, N),
        tC = isoFix(N, N),
        tD = isoFix(N, 0); /* v0.89: the rim is square — never turned (168-v89rotate) */
      ctx.beginPath();
      ctx.moveTo(tA.x, tA.y - 10);
      ctx.lineTo(tB.x + 16, tB.y);
      ctx.lineTo(tC.x, tC.y + 10);
      ctx.lineTo(tD.x - 16, tD.y);
      ctx.closePath();
      ctx.fillStyle = TB.rim;
      ctx.fill();
      ctx.fillStyle = shade(TB.rim, -0.3);
      ctx.beginPath();
      ctx.moveTo(tD.x - 16, tD.y);
      ctx.lineTo(tC.x, tC.y + 10);
      ctx.lineTo(tC.x, tC.y + 10 + TW * 0.35);
      ctx.lineTo(tD.x - 16, tD.y + TW * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = shade(TB.rim, -0.45);
      ctx.beginPath();
      ctx.moveTo(tC.x, tC.y + 10);
      ctx.lineTo(tB.x + 16, tB.y);
      ctx.lineTo(tB.x + 16, tB.y + TW * 0.35);
      ctx.lineTo(tC.x, tC.y + 10 + TW * 0.35);
      ctx.closePath();
      ctx.fill();
    }],
    ['stands', () => {
      // stadium seating (rulebook p.35 seating chart): 8 sections, 2 per quadrant, one per gladiator
      if (STANDS) drawStands();
    }],
    ['tiles', () => {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        tilePath(r, c);
        ctx.fillStyle = (r + c) % 2 ? TB.tileA : TB.tileB;
        if (isNaum() && !(S.drained || S.drainLine != null && r + c <= S.drainLine)) {
          const t = nTerr(r, c);
          ctx.fillStyle = t === 'ship' ? (r + c) % 2 ? '#8a6440' : '#7d5a39' : t === 'solid' ? '#9c9585' : (r + c) % 2 ? '#4f8f97' : '#46838b';
        }
        if (isChariot() && inPlayerZone(r, c)) ctx.fillStyle = (r + c) % 2 ? '#d8b39c' : '#cda58e';
        ctx.fill();
        if (typeof drawShipTile === 'function') drawShipTile(r, c); /* v0.58: the printed deck art, tile by tile */
        if (isChariot() && chHatched(r, c)) {
          ctx.save();
          ctx.clip();
          ctx.strokeStyle = 'rgba(60,40,30,.45)';
          ctx.lineWidth = 2;
          const m = center(r, c);
          for (let i = -3; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(m.x - TW / 2 + i * TW * 0.18, m.y - TH / 2);
            ctx.lineTo(m.x - TW / 2 + i * TW * 0.18 + TW * 0.4, m.y + TH / 2);
            ctx.stroke();
          }
          ctx.restore();
          tilePath(r, c);
        }
        if (isChariot() && CH_GATES.some(([a, b]) => a === r && b === c)) {
          ctx.fillStyle = 'rgba(240,207,125,.35)';
          ctx.fill();
        }
        for (const n of S.npcs) if (n.zone && n.alive && n.tamedBy == null && r >= n.zone[0] && r <= n.zone[1] && c >= n.zone[2] && c <= n.zone[3]) {
          ctx.fillStyle = ZONE_TINT[n.t];
          ctx.fill();
        }
        if (!inZone(r, c) && !S.zoneFull) {
          ctx.fillStyle = TB.outZone;
          ctx.fill();
        } // v0.34: after the post-show the ropes are down — full board
        ctx.strokeStyle = TB.grid;
        ctx.lineWidth = 1;
        if (typeof GRID96 !== 'undefined' && GRID96.on) {
          ctx.save();
          ctx.lineWidth = GRID96.w;
          ctx.globalAlpha = GRID96.a;
          ctx.stroke();
          ctx.restore();
        } else ctx.stroke(); /* v0.96 (235-v96fast): a wider, fainter grid line keeps its strength at any zoom */
      }
    }],
    ['walls', () => {
      if (typeof night91Sand === 'function') night91Sand(Wd, Hd); /* v0.91: the night match — grade, sky, torches (189-v91night) */
    }],
    ['floor', () => {
      // exit / capture tiles
      if (S.evKey === 'orpheus' || S.evKey === 'goldenEagle') for (const p of S.players) {
        if (!p.alive) continue;
        tilePath(p.start[0], p.start[1], 3);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (S.capture) {
        tilePath(S.capture.r, S.capture.c, 2);
        ctx.fillStyle = 'rgba(240,207,125,.45)';
        ctx.fill();
        ctx.strokeStyle = '#f0cf7d';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      if (isChariot()) {
        /* seg — dashed line between two grid corners (the chariot start and finish lines). */
        const seg = (r1, c1, r2, c2, col) => {
          const a = iso(r1, c1),
            b = iso(r2, c2);
          ctx.strokeStyle = col;
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        };
        seg(10, 10, 10, 13, '#9bd070');
        seg(10, 10, 13, 10, '#c0433a');
        for (const q of S.players) if (q.alive && q.ch && !q.ch.mounted) {
          const m = center(q.ch.cr, q.ch.cc);
          if (!(typeof chRideTok === 'function' && chRideTok(q, m))) drawWheel(m.x, m.y, q.color); // v0.64: the parked chariot's token
        }
      }
      if (isNaum() && !S.drained) {
        for (const d of S.doors) {
          tilePath(d.r, d.c, TW * 0.1);
          ctx.fillStyle = '#6a4a2c';
          ctx.fill();
          ctx.strokeStyle = '#3a2616';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        for (const w of S.waterTok) {
          const m = center(w.r, w.c);
          ctx.fillStyle = 'rgba(220,235,240,.55)';
          ell(m.x, m.y, TW * 0.14, TW * 0.07);
          ctx.fill();
          ctx.strokeStyle = '#2c5a60';
          ctx.stroke();
        }
        const m = center(6, 6);
        ctx.fillStyle = '#bdb3a0';
        ell(m.x, m.y, TW * 0.2, TW * 0.1);
        ctx.fill();
        ctx.strokeStyle = '#6d6558';
        ctx.stroke();
      }
      if (RD().zone > 1 && !S.zoneFull) {
        const a = isoFix(za, za),
          b = isoFix(za, zb + 1),
          c2 = isoFix(zb + 1, zb + 1),
          d = isoFix(zb + 1, za); /* v0.89: the zone ropes are centred — never turned */
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c2.x, c2.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.strokeStyle = '#f0cf7d';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.font = `${Math.round(TW * 0.24)}px IBM Plex Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#b39d80';
      if (!(typeof ar91On === 'function' && ar91On())) { /* v0.91: the arena look hangs the tile names on the walls as banners (192-v91arena) */
        for (let r = 0; r < N; r++) {
          const m = center(r, -0.9);
          ctx.fillText(ROWL[r], m.x, m.y);
        }
        for (let c = 0; c < N; c++) {
          const m = center(-0.9, c);
          ctx.fillText(COLL[c], m.x, m.y);
        }
      }
      const stA = typeof startTileAlpha === 'function' ? startTileAlpha() : 1; /* v0.57: the numbered start marks fade once the match begins */
      if (!isChariot() && !isNaum() && stA > 0) STARTS.slice(0, Math.max(4, S.players.length)).forEach(([r, c], i) => {
        ctx.globalAlpha = stA;
        const m = center(r, c);
        ctx.fillStyle = 'rgba(60,20,10,.55)';
        ell(m.x, m.y, TW * 0.2, TW * 0.1);
        ctx.fill();
        ctx.fillStyle = '#f0cf7d';
        ctx.font = `${Math.round(TW * 0.2)}px Marcellus SC, serif`;
        ctx.fillText(i + 1, m.x, m.y + 1);
        ctx.globalAlpha = 1;
      });
      for (const t of S.tunnels) {
        const sealed = typeof tunnelUsable === 'function' && !tunnelUsable(t);
        const exitNow = S.players.some(other => other.alive && other.underground && other.r === t.r && other.c === t.c) || S.tunExit && S.tunExit.r === t.r && S.tunExit.c === t.c && S.tunExit.until > S.turnNo;
        if (typeof Arena463 !== 'undefined' && Arena463.tunnel(t, exitNow, sealed)) continue;
        const img = IMG[exitNow ? 'tunnel_open' : 'tunnel_door']; /* v0.53: the door side by default; the dark shaft side marks the exit a gladiator came up through */
        if (img && img.complete && img.naturalWidth) {
          // the printed square tunnel tokens: an open shaft, or the barred door when sealed
          ctx.save();
          tilePath(t.r, t.c, TW * 0.08);
          ctx.clip();
          const m = center(t.r, t.c);
          ctx.drawImage(img, m.x - TW * 0.78, m.y - TW * 0.58, TW * 1.56, TW * 1.16);
          if (sealed) {
            ctx.fillStyle = 'rgba(10,5,3,.5)';
            ctx.fillRect(m.x - TW, m.y - TW, TW * 2, TW * 2);
          }
          ctx.restore();
          tilePath(t.r, t.c, TW * 0.08);
          ctx.strokeStyle = '#7a6048';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          tilePath(t.r, t.c, TW * 0.12);
          ctx.fillStyle = '#3a2b20';
          ctx.fill();
          ctx.strokeStyle = '#7a6048';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          const m = center(t.r, t.c);
          ctx.strokeStyle = '#5c4634';
          ctx.lineWidth = 1;
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(m.x + i * TW * 0.07 - TW * 0.12, m.y - TW * 0.04 + i * TW * 0.035);
            ctx.lineTo(m.x + i * TW * 0.07 + TW * 0.12, m.y + TW * 0.04 + i * TW * 0.035);
            ctx.stroke();
          }
        }
      }
      {
        const sh9 = S.clean && S.clean.spikeH < 1 ? Math.max(0, S.clean.spikeH) : 1; // v0.33: the winches lower the spikes during the post-show
        for (const s of S.spikes) drawSpikeTile(s, sh9);
      }
    }],
    ['decals', () => {
      // rubble where pillars were toppled
      for (const rb of S.rubble || []) for (const [k, sz] of [[0, 1], [1, .75], [2, .5]]) {
        const r = rb.r + rb.dr * k,
          c = rb.c + rb.dc * k;
        if (!inB(r, c)) continue;
        const m = center(r, c);
        for (let i = 0; i < 5; i++) {
          const a = i * 2.4 + rb.r * 1.3 + k,
            x = m.x + Math.cos(a) * TW * 0.18 * sz,
            y = m.y + Math.sin(a) * TW * 0.08 * sz - (typeof rubbleSettle84 === 'function' ? rubbleSettle84(rb, k, i) : 0); /* v0.84: the stones settle (138-v84) */
          ctx.fillStyle = i % 2 ? THEME.rubble || '#bdb3a0' : shade(THEME.rubble || '#bdb3a0', -0.15);
          ctx.beginPath();
          ctx.ellipse(x, y, TW * 0.06 * sz + 1, TW * 0.035 * sz + 1, a, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // piles and corpses — v0.33: the fallen LIE where they fell (token on its side) until the crew carts them out
      for (const pl of S.piles) {
        if (pl.gone || pileEmpty(pl) && !pl.corpse) continue;
        const m = center(pl.r, pl.c);
        if (pl.corpse) {
          if (SETTINGS.gore !== false && pl.cls && !pl.retiredOut) {
            const base = typeof tokenForCls === 'function' ? tokenForCls(pl.cls) : null;
            if (base) {
              drawCorpseFig(m, pl.sev && Object.values(pl.sev).some(Boolean) ? {
                ...base,
                sev: pl.sev
              } : base, pl.color);
              continue;
            }
          }
          ctx.fillStyle = shade(pl.color, -0.45);
          ell(m.x, m.y, TW * 0.3, TW * 0.15);
          ctx.fill();
          ctx.strokeStyle = pl.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(240,220,200,.75)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(m.x - TW * 0.1, m.y - TW * 0.05);
          ctx.lineTo(m.x + TW * 0.1, m.y + TW * 0.05);
          ctx.moveTo(m.x + TW * 0.1, m.y - TW * 0.05);
          ctx.lineTo(m.x - TW * 0.1, m.y + TW * 0.05);
          ctx.stroke();
        } else {
          if (typeof dropTok81 === 'function' && dropTok81(pl.owner, pl.color, m.x + TW * 0.18, m.y + TW * 0.04)) continue; /* v0.81: his token round */
          ctx.fillStyle = pl.color;
          ell(m.x + TW * 0.18, m.y + TW * 0.04, TW * 0.09, TW * 0.045);
          ctx.fill();
          ctx.strokeStyle = pl.owner < 0 ? '#f5ead2' : '#1a120c';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      // slain beasts and NPCs stay in the sand as corpses too, until the carts come
      if (SETTINGS.gore !== false) for (const n of S.npcs) if (!n.alive && !n.gone) {
        const tk = typeof tokenForNPC === 'function' ? tokenForNPC(n) : null;
        drawCorpseFig(center(n.r, n.c), tk && n.t === 'tholo' ? {
          ...tk,
          headless: true
        } : tk, null);
      } // v0.36: Tholo falls headless
      // v0.32 THE SAND REMEMBERS: blood left by severed limbs, eliminations and dragging stumps (Settings → Visuals)
      if (SETTINGS.gore !== false && S.blood && S.blood.length) for (const B of S.blood) {
        const m = center(B.r, B.c);
        const R9 = mulberry32(B.seed || 1);
        /* rr — next number from this splash's seeded random generator, so blood looks the same every frame. */
        const rr = () => R9.next();
        const fa = typeof bloodFade84 === 'function' ? bloodFade84(B) : 1; /* v0.84: blood soaks in and fades over the rotations (138-v84) */
        const sp = 1 + (1 - fa) * 0.12;
        ctx.save();
        ctx.globalAlpha = (B.kind === 'drop' ? 0.5 : 0.72) * fa;
        ctx.fillStyle = typeof bloodCol84 === 'function' ? bloodCol84(B.kind === 'elim' ? '#6e120c' : '#8a1c14', fa) : B.kind === 'elim' ? '#6e120c' : '#8a1c14';
        const k = B.kind === 'elim' ? 9 : B.kind === 'limb' ? 5 : 2;
        for (let i = 0; i < k; i++) {
          const a = rr() * Math.PI * 2,
            d = rr() * (B.kind === 'elim' ? 0.42 : 0.26);
          ell(m.x + Math.cos(a) * TW * d, m.y + Math.sin(a) * TW * d * 0.5, TW * sp * (B.kind === 'drop' ? 0.03 : 0.05 + rr() * 0.06), TW * sp * (B.kind === 'drop' ? 0.018 : 0.03 + rr() * 0.03));
          ctx.fill();
        }
        if (B.kind === 'elim') {
          ctx.globalAlpha = 0.6 * fa;
          ell(m.x, m.y, TW * 0.3, TW * 0.15);
          ctx.fill();
        }
        ctx.restore();
      }
      if (S.clean && S.clean.crew) drawCleanCrew();
      for (const f of S.floor) {
        const m = center(f.r, f.c);
        if ((f.kind === 'wheel' || f.kind === 'horse') && typeof chFloorTok === 'function' && chFloorTok(f, m)) continue; // v0.64: the printed spare tokens
        if (f.kind === 'wheel') {
          drawWheel(m.x, m.y, '#caa46a');
          continue;
        }
        if (f.kind === 'horse') {
          ctx.fillStyle = '#8a5a34';
          ell(m.x, m.y, TW * 0.2, TW * 0.1);
          ctx.fill();
          ctx.fillStyle = '#f5e8cc';
          ctx.font = `700 ${Math.round(TW * 0.16)}px IBM Plex Mono, monospace`;
          ctx.fillText('H', m.x, m.y + 1);
          continue;
        }
        // a thrown weapon in the sand is just a small tracker in the thrower's color, like a dropped pile
        if (f.kind === 'weapon') {
          const o = S.players[f.owner];
          if (o && typeof dropTok81 === 'function' && dropTok81(o.id, o.color, m.x - TW * 0.18, m.y + TW * 0.04)) continue; /* v0.81: his token round */
          ctx.fillStyle = o ? o.color : '#d7dde2';
          ell(m.x - TW * 0.18, m.y + TW * 0.04, TW * 0.09, TW * 0.045);
          ctx.fill();
          ctx.strokeStyle = '#f5ead2';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          continue;
        }
        if (typeof drawFloorTok === 'function' && drawFloorTok(f, m)) continue; /* v0.47: the printed token, laid on the sand */
        const eag = f.kind === 'eagle';
        ctx.fillStyle = eag ? '#f0cf7d' : f.kind === 'key' ? '#9aa4ad' : '#d6ab4c';
        ell(m.x, m.y, TW * (eag ? 0.22 : 0.16), TW * (eag ? 0.11 : 0.08));
        ctx.fill();
        ctx.strokeStyle = '#6b4d17';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#3a2508';
        ctx.font = `700 ${Math.round(TW * 0.16)}px IBM Plex Mono, monospace`;
        ctx.fillText(eag ? 'E' : f.kind === 'key' ? 'K' : OFFER[f.key]?.g || '?', m.x, m.y + 1);
      }
      if (S.chest && S.chest.held == null && typeof drawChest83 === 'function') drawChest83(center(S.chest.r, S.chest.c)); /* v0.83: his chest (135-v83chest) */
      else if (S.chest && S.chest.held == null) {
        const m = center(S.chest.r, S.chest.c);
        const w = TW * 0.22,
          h = TW * 0.16;
        ctx.fillStyle = THEME.chestWood || '#6a4520';
        ctx.fillRect(m.x - w, m.y - h, w * 2, h);
        ctx.fillStyle = THEME.chestGold || '#d6ab4c';
        ctx.fillRect(m.x - w, m.y - h - 4, w * 2, 5);
        ctx.fillRect(m.x - 2, m.y - h, 4, h * 0.7);
      }
    }],
    ['highlights', () => {
      // highlights
      for (const [k, h] of HL) {
        const r = Math.floor(k / N),
          c = k % N;
        if ((h.t === 'move' || h.t === 'cmove') && typeof Arena463 !== 'undefined' && Arena463.move(r, c, h.cost)) continue;
        tilePath(r, c, 2);
        const col = {
          move: TB.hlMove,
          cmove: TB.hlMove,
          atk: TB.hlAtk,
          catk: TB.hlAtk,
          push: TB.hlPush,
          topple: TB.hlPush,
          tunnel: 'rgba(110,175,255,.75)',
          rete: 'rgba(80,180,170,.5)'
        }[h.t];
        ctx.globalAlpha = TB.hlAlpha;
        ctx.fillStyle = col;
        ctx.fill();
        ctx.globalAlpha = 1;
        if (h.t === 'tunnel') { /* v0.99: usable exits stand out — a bright blue edge over the dark shaft token */
          ctx.strokeStyle = '#9fd4ff';
          ctx.lineWidth = Math.max(2, TW * 0.05);
          ctx.stroke();
        }
        if ((h.t === 'move' || h.t === 'cmove') && TW > 30) {
          const m = center(r, c);
          ctx.fillStyle = 'rgba(50,20,0,.85)';
          ctx.font = `500 ${Math.round(TW * 0.22)}px IBM Plex Mono, monospace`;
          ctx.fillText(h.cost, m.x, m.y);
        }
      }
      if (hoverTile) {
        tilePath(hoverTile.r, hoverTile.c, 1);
        ctx.strokeStyle = '#efe3cc';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }],
    ['pieces', () => {
      // see-through focus points
      const focus = [];
      if (hoverTile) focus.push(hoverTile);
      if (S.players[S.cur] && !S.over) {
        const p = S.players[S.cur];
        focus.push({
          r: p.r,
          c: p.c
        });
      }
      for (const k of HL.keys()) focus.push({
        r: Math.floor(k / N),
        c: k % N
      });
      /* alphaFor — see-through opacity for a sprite: fixed when X-ray is on or off; in auto, faded when it covers a hovered, current or highlighted tile behind it.
         TWEAK: 0.3 / 0.55 (on) and 0.28 / 0.45 (auto) for pillars / other pieces. */
      const alphaFor = (kind, r, c) => {
        if (XRAY === 'on') return kind === 'pillar' ? 0.3 : 0.55;
        if (XRAY === 'off') return 1;
        const m = center(r, c);
        const b = spriteBox(kind, m.x, m.y);
        for (const f of focus) {
          if (dep89(f.r, f.c) >= dep89(r, c)) continue;
          const fm = center(f.r, f.c);
          if (fm.x > b.x0 && fm.x < b.x1 && fm.y > b.y0 && fm.y < b.y1) return kind === 'pillar' ? 0.28 : 0.45;
        }
        return 1;
      };
      const objs = [];
      for (const pl of S.pillars) objs.push({
        d: pl.d89 != null ? pl.d89 : dep89(pl.r, pl.c),
        f: () => {
          ctx.globalAlpha = alphaFor('pillar', pl.r, pl.c);
          drawPillar(pl);
          ctx.globalAlpha = 1;
        }
      });
      if (!DRAW_EMPTY) for (const n of S.npcs) if (n.alive && !n.out) objs.push({
        d: dep89(n.r, n.c) + .1,
        f: () => {
          ctx.globalAlpha = alphaFor('npc', n.r, n.c);
          drawNPC(n);
          ctx.globalAlpha = 1;
        }
      });
      if (!DRAW_EMPTY) for (const p of S.players) if (p.alive && !p.exited) objs.push({
        d: dep89(p.r, p.c) + .2,
        f: () => {
          if (p.underground) {
            drawUnderground(p);
            return;
          } /* v0.41: underground = off the board; only the exit is marked */
          ctx.globalAlpha = alphaFor('player', p.r, p.c);
          drawPlayer(p);
          ctx.globalAlpha = 1;
        }
      });
      if (typeof floor104 === 'function') floor104(alphaFor); /* v1.04 B25: every floor mark before any figure (356) */
      try {
        objs.sort((a, b) => a.d - b.d).forEach(o => o.f());
      } finally {
        if (typeof floor104End === 'function') floor104End();
      }
    }],
    ['overlays', () => {
      // aggro tethers: each wild NPC points at its single aggro target
      for (const n of S.npcs) {
        if (!n.alive || n.out || n.aggro == null || n.tamedBy != null) continue;
        const q = S.players[n.aggro];
        if (!q || !q.alive || q.exited) continue;
        const a = center(n.r, n.c),
          b = center(q.r, q.c);
        ctx.strokeStyle = 'rgba(224,90,68,.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - TW * 0.2);
        ctx.lineTo(b.x, b.y - TW * 0.3);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const [k, h] of HL) if ((h.t === 'atk' || h.t === 'rete' || h.t === 'catk') && !(typeof fl104HlDone === 'function' && fl104HlDone(k))) { /* v1.04 B32: 359's floor pass already drew a ring under a piece */
        const r = Math.floor(k / N),
          c = k % N,
          m = center(r, c);
        ctx.strokeStyle = h.t === 'rete' ? '#62d0c0' : TB.ring;
        ctx.lineWidth = 2.5;
        ell(m.x, m.y, TW * 0.36, TW * 0.18);
        ctx.stroke();
      }
      try {
        if (typeof drawSugTile === 'function') drawSugTile();
      } catch (e) {}
      try {
        if (typeof drawTosses === 'function') drawTosses();
      } catch (e) {}
    }],
    ['crowdtop', () => {
      if (STANDS && typeof drawFanFlags === 'function') try {
        drawFanFlags();
      } catch (e) {} // v0.35: banners above the board — the front tiers no longer lose them to the sand
      if (STANDS) drawEmotes(); // above the board: front-row shouts used to disappear under the sand
    }],
    ['flavius', () => {
      drawFlavius();
    }],
    ['fx', () => {
      drawFX();
      renderBubbles();
    }],
    ['duel', () => {
      try {
        if (typeof duelVignette === 'function') duelVignette(Wd, Hd);
        if (typeof duelUI === 'function') duelUI();
      } catch (e) {}
    }]
  ]);
}
/* drawLayers93 — runs draw()'s layers in order; 219-v93layers replaces it with the layer manager. */
function drawLayers93(layers) {
  for (const l of layers) l[1]();
}
/* drawWheel — draws a chariot wheel (spare or under a mounted chariot) ringed in col. */
function drawWheel(x, y, col) {
  ctx.fillStyle = '#6a4520';
  ell(x, y, TW * 0.34, TW * 0.17);
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#caa46a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * TW * 0.3, y - Math.sin(a) * TW * 0.15);
    ctx.lineTo(x + Math.cos(a) * TW * 0.3, y + Math.sin(a) * TW * 0.15);
    ctx.stroke();
  }
}
/* drawSpikeTile — one floor-spike tile: the plate, then four tips raised by sh (1 = up, 0 = sunk during the post-show). v0.82: 130-v82vis repaints it. */
function drawSpikeTile(s, sh9) {
  tilePath(s.r, s.c, TW * 0.08);
  ctx.fillStyle = THEME.spike || '#6d6862';
  ctx.fill();
  const m = center(s.r, s.c);
  ctx.fillStyle = shade(THEME.spike || '#6d6862', 0.55);
  if (sh9 > 0.03) for (const [dx, dy] of [[-.14, 0], [.14, 0], [0, -.07], [0, .07]]) {
    const x = m.x + dx * TW,
      y = m.y + dy * TW;
    ctx.beginPath();
    ctx.moveTo(x - TW * 0.05, y + 2);
    ctx.lineTo(x, y - TW * 0.18 * sh9);
    ctx.lineTo(x + TW * 0.05, y + 2);
    ctx.closePath();
    ctx.fill();
  }
}
/* drawPillar — draws a pillar (base, fluted shaft, cap) with one amphora per Blessings pot stacked on top, and an xN label for 2+ pots.
   TWEAK: radius 0.17 TW, height 0.95 TW, THEME.pillar / pillarBase colors. */
function drawPillar(pl) {
  const m = center(pl.r, pl.c);
  const rx = TW * 0.17,
    h = TW * 0.95;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ell(m.x + 3, m.y + 2, TW * 0.3, TW * 0.14);
  ctx.fill();
  ctx.fillStyle = THEME.pillarBase || '#bdb3a0';
  ctx.fillRect(m.x - TW * 0.26, m.y - TW * 0.08, TW * 0.52, TW * 0.1);
  const pc = THEME.pillar || '#ece4d4';
  const g = ctx.createLinearGradient(m.x - rx, 0, m.x + rx, 0);
  g.addColorStop(0, shade(pc, -0.34));
  g.addColorStop(.45, pc);
  g.addColorStop(1, shade(pc, -0.27));
  ctx.fillStyle = g;
  ctx.fillRect(m.x - rx, m.y - h, rx * 2, h - TW * 0.06);
  ctx.strokeStyle = 'rgba(80,70,55,.4)';
  ctx.lineWidth = 1;
  for (const f of [-.5, 0, .5]) {
    ctx.beginPath();
    ctx.moveTo(m.x + f * rx, m.y - h + 4);
    ctx.lineTo(m.x + f * rx, m.y - TW * 0.1);
    ctx.stroke();
  }
  ctx.fillStyle = shade(THEME.pillar || '#ece4d4', -0.07);
  ctx.fillRect(m.x - TW * 0.24, m.y - h - TW * 0.09, TW * 0.48, TW * 0.1);
  let y = m.y - h - TW * 0.09;
  // Blessings pots are clay amphorae chained atop the pillar; the token art only appears when one shatters
  pl.pots.forEach(() => {
    drawPot(m.x, y, TW * 0.46, false);
    y -= TW * 0.44;
  });
  if (pl.pots.length > 1 && TW > 28) {
    ctx.fillStyle = '#f0cf7d';
    ctx.font = `500 ${Math.round(TW * 0.18)}px IBM Plex Mono, monospace`;
    ctx.fillText('×' + pl.pots.length, m.x + TW * 0.34, m.y - h);
  }
}
/* drawNPC — draws a beast: owner-colored ring if tamed, red ring if Raged, then a figure, standee or lettered cylinder, an HP bar (green wild, red with aggro, blue tamed), carried item, chest and net. Zora on a pillar is drawn raised.
   TWEAK: HP bar colors and the Fazed / Raged image filters. */
function drawNPC(npc) {
  const m = center(npc.r, npc.c),
    T = NPCT[npc.t];
  const big = ['tholo', 'lion', 'bear', 'commodus'].includes(npc.t) || T.custom && T.hp >= 12;
  const rx = TW * (big ? 0.27 : 0.22),
    h = TW * (big ? 0.34 : 0.24);
  if (npc.tamedBy != null && !fl104Has(npc, 4)) {
    const o = S.players[npc.tamedBy];
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 2.5;
    ell(m.x, m.y, rx * 1.35, rx * 0.68);
    ctx.stroke();
  }
  if (npc.t === 'zora' && pillarAt(npc.r, npc.c)) m.y -= TW * 1.05;
  const st = npcStats(npc);
  if (npc.alive && st.state === 'Raged' && !fl104Has(npc, 8)) {
    ctx.strokeStyle = 'rgba(230,70,50,.85)';
    ctx.lineWidth = 2;
    ell(m.x, m.y, rx * 1.25, rx * 0.62);
    ctx.stroke();
  }
  const sk = standeeKeyNPC(npc);
  const sh = sk ? standeeSize(sk) : TW * 0.8;
  const filt = st.state === 'Fazed' ? 'brightness(.6) saturate(.6)' : st.state === 'Raged' ? 'saturate(1.4) contrast(1.1)' : '';
  const zTop = npc.t === 'zora' && typeof drawZoraMini === 'function' ? drawZoraMini(m.x, m.y + TW * 0.04, filt) : null; /* v0.59: his own mini (74-zora) */
  const stTop = zTop != null ? zTop : wantFigure(!!T.custom || npc.t === 'zora' && tokenStyle() === 'figure') ? drawFigureTok(tokenForNPC(npc), m.x, m.y + TW * 0.02, TW * 1.25, {
    filter: filt
  }) : sk && npc.t !== 'zora' ? drawStandee(sk, m.x, m.y + TW * 0.04, sh, {
    filter: st.state === 'Fazed' ? 'brightness(.6) saturate(.6)' : st.state === 'Raged' ? 'saturate(1.4) contrast(1.1)' : ''
  }) : null;
  if (stTop != null) {
    const maxhp = Math.max(T.hp, npc.hp);
    const bw = TW * 0.5,
      y2 = stTop - 6;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(m.x - bw / 2, y2, bw, 4);
    ctx.fillStyle = npc.tamedBy != null ? '#7fb4e0' : npc.aggro != null ? '#e05a44' : '#9cc46e';
    ctx.fillRect(m.x - bw / 2, y2, bw * Math.max(0, npc.hp) / maxhp, 4);
    if (npc.carry) {
      ctx.fillStyle = '#f0cf7d';
      ell(m.x + TW * 0.28, stTop + 8, TW * 0.08, TW * 0.08);
      ctx.fill();
    }
    if (S.chest && S.chest.held === npc.id && typeof CHEST_INV83 === 'undefined') {
      ctx.fillStyle = '#d6ab4c';
      ctx.fillRect(m.x + TW * 0.2, m.y - TW * 0.3, TW * 0.16, TW * 0.11);
    }
    if (npc.netted) {
      ctx.strokeStyle = '#62d0c0';
      ctx.lineWidth = 1;
      ell(m.x, m.y - sh / 2, TW * 0.35, sh * 0.45);
      ctx.stroke();
    }
    return;
  }
  drawCyl(m.x, m.y, rx, h, st.state === 'Fazed' ? shade(T.col, -0.3) : T.col);
  if (npc.carry) {
    ctx.fillStyle = '#f0cf7d';
    ell(m.x + rx, m.y - h, TW * 0.08, TW * 0.08);
    ctx.fill();
  }
  ctx.fillStyle = '#fff6e6';
  ctx.font = `700 ${Math.round(TW * 0.24)}px Marcellus SC, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(T.g, m.x, m.y - h + 1);
  const maxhp = Math.max(T.hp, npc.hp);
  const bw = TW * 0.5,
    y = m.y - h - TW * 0.2;
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillRect(m.x - bw / 2, y, bw, 4);
  ctx.fillStyle = npc.tamedBy != null ? '#7fb4e0' : npc.aggro != null ? '#e05a44' : '#9cc46e';
  ctx.fillRect(m.x - bw / 2, y, bw * Math.max(0, npc.hp) / maxhp, 4);
  if (S.chest && S.chest.held === npc.id && typeof CHEST_INV83 === 'undefined') {
    ctx.fillStyle = '#d6ab4c';
    ctx.fillRect(m.x + rx * 0.6, m.y - h * 0.6, TW * 0.16, TW * 0.11);
  }
  if (npc.netted) {
    ctx.strokeStyle = '#62d0c0';
    ctx.lineWidth = 1;
    ell(m.x, m.y - h / 2, rx * 1.2, h * 0.8);
    ctx.stroke();
  }
}
/* drawPlayer — draws a gladiator: gold ring on whoever's turn it is, then a figure or standee with color/team rings and a color pennant (clipped at the waterline when swimming);
   falls back to a cylinder with the class initial. Also marks the Eagle carrier, chest carrier and netted. */
function drawPlayer(player) {
  const m = center(player.r, player.c);
  const rx = TW * 0.25,
    h = TW * 0.55;
  if (player.ch && player.ch.mounted && !(typeof chRideTok === 'function' && chRideTok(player, m))) drawWheel(m.x, m.y, player.color); // v0.64: rides on the chariot token
  if (isNaum() && player.onDoor != null) {}
  if (S.players[S.cur] === player && !S.over && !fl104Has(player, 1)) { /* v1.04 B25: 356's floor pass already drew it */
    ctx.strokeStyle = '#f0cf7d';
    ctx.lineWidth = 2.5;
    ell(m.x, m.y, TW * 0.4, TW * 0.2);
    ctx.stroke();
  }
  {
    const sk = standeeKeyCls(player.cls);
    const sh = sk ? standeeSize(sk) : TW * 1.25;
    const useFig = wantFigure(hasCustomToken(player.cls));
    if (useFig ? tokenImg(tokenForP(player)) : sk && standeesOn() && standeeImg(sk)) {
      if (!fl104Has(player, 2)) { /* v1.04 B25: 356's floor pass draws the seat / team rings before every figure */
        ctx.strokeStyle = player.color;
        ctx.lineWidth = 3;
        ell(m.x, m.y + TW * 0.03, TW * 0.3, TW * 0.15);
        ctx.stroke();
        if (EV().teams || EV().coop) {
          ctx.strokeStyle = teamColor(player.team);
          ctx.lineWidth = 1.5;
          ell(m.x, m.y + TW * 0.03, TW * 0.36, TW * 0.18);
          ctx.stroke();
        }
      }
      /* drawMe — draws the figure or standee and returns its top y. */
      const drawMe = () => useFig ? drawFigureTok(tokenForP(player), m.x, m.y + TW * 0.02, TW * 1.3) : drawStandee(sk, m.x, m.y + TW * 0.04, sh);
      let top;
      if (swimming(player)) { /* v0.59: waist-deep — the figure sinks half a tile and the water closes over its legs */
        const sink = TW * 0.36, wl = m.y + TW * 0.02, rx2 = TW * 0.3, ry2 = TW * 0.12;
        ctx.fillStyle = 'rgba(30,70,78,.55)';
        ell(m.x, wl, rx2, ry2);
        ctx.fill(); /* the dark water round them */
        ctx.save();
        ctx.beginPath();
        ctx.rect(m.x - TW, wl - TW * 2.6, TW * 2, TW * 2.6);
        ctx.clip();
        ctx.translate(0, sink);
        top = drawMe() + sink;
        ctx.restore();
        ctx.strokeStyle = 'rgba(225,244,248,.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(m.x, wl, rx2, ry2, 0, 0, Math.PI);
        ctx.stroke(); /* the ripple in front of them */
        ctx.strokeStyle = 'rgba(225,244,248,.35)';
        ctx.beginPath();
        ctx.ellipse(m.x, wl + TW * 0.02, rx2 * 1.4, ry2 * 1.45, 0, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else top = drawMe();
      ctx.fillStyle = player.color;
      ctx.beginPath();
      ctx.moveTo(m.x, top - 2);
      ctx.lineTo(m.x - 5, top - 9);
      ctx.lineTo(m.x + 5, top - 9);
      ctx.closePath();
      ctx.fill(); // a pennant over the head in the player's color
      if (player.eagle) {
        ctx.fillStyle = '#f0cf7d';
        ell(m.x + TW * 0.25, top + 8, TW * 0.1, TW * 0.1);
        ctx.fill();
        ctx.fillStyle = '#5c3f0c';
        ctx.font = `700 ${Math.round(TW * 0.13)}px Marcellus SC, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('E', m.x + TW * 0.25, top + 9);
      }
      if (player.carrying && typeof CHEST_INV83 === 'undefined') { /* v0.83: the carried chest lives in the inventory */
        ctx.fillStyle = '#d6ab4c';
        ctx.fillRect(m.x - TW * 0.38, m.y - TW * 0.4, TW * 0.16, TW * 0.11);
      }
      if (player.netted) {
        ctx.strokeStyle = '#62d0c0';
        ctx.lineWidth = 1;
        ell(m.x, m.y - sh / 2, TW * 0.33, sh * 0.45);
        ctx.stroke();
      }
      return;
    }
  }
  if (swimming(player)) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(m.x - TW, m.y - TW * 2, TW * 2, TW * 2 - TW * 0.18);
    ctx.clip();
    drawCyl(m.x, m.y, rx, h, player.color, shade(player.color, 0.15));
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,240,245,.8)';
    ctx.lineWidth = 1.5;
    ell(m.x, m.y - TW * 0.18, rx * 1.3, rx * 0.6);
    ctx.stroke();
  } else drawCyl(m.x, m.y, rx, h, player.color, shade(player.color, 0.15));
  ctx.strokeStyle = EV().teams || EV().coop ? teamColor(player.team) : '#f0cf7d';
  ctx.lineWidth = 1.5;
  ell(m.x, m.y - h, rx, rx * 0.5);
  ctx.stroke();
  ctx.fillStyle = '#1a120c';
  ctx.font = `${Math.round(TW * 0.26)}px Marcellus SC, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CLASSES[player.cls].name[0], m.x, m.y - h + 1);
  if (player.eagle) {
    ctx.fillStyle = '#f0cf7d';
    ell(m.x + rx * 0.9, m.y - h - 4, TW * 0.1, TW * 0.1);
    ctx.fill();
    ctx.fillStyle = '#5c3f0c';
    ctx.font = `700 ${Math.round(TW * 0.13)}px Marcellus SC, serif`;
    ctx.fillText('E', m.x + rx * 0.9, m.y - h - 3);
  }
  if (player.carrying && typeof CHEST_INV83 === 'undefined') { /* v0.83: the carried chest lives in the inventory */
    ctx.fillStyle = '#d6ab4c';
    ctx.fillRect(m.x - rx * 1.4, m.y - h * 0.6, TW * 0.16, TW * 0.11);
  }
  if (player.netted) {
    ctx.strokeStyle = '#62d0c0';
    ctx.lineWidth = 1;
    ell(m.x, m.y - h / 2, rx * 1.3, h * 0.7);
    ctx.stroke();
  }
}
/* teamColor — ring color for a team letter (gold if unknown). v0.95: A–D are fixed Okabe–Ito-style hues (blue, orange, green, pink) that stay apart in the colour-blind modes. TWEAK: the team colors. */
const teamColor = target => ({
  A: '#4aa8e8',
  B: '#f0a020',
  C: '#2fc79a',
  D: '#e07ab5',
  J: '#ff6a55',
  T: '#6fb0e6'
})[target] || '#f0cf7d';
/* pick — converts a mouse event to the board tile under it (the inverse of iso), or null when off the board. */
function pick(eventDef) {
  const b = cv.getBoundingClientRect();
  const x = eventDef.clientX - b.left,
    y = eventDef.clientY - b.top;
  const fr = ((y - OY) / (TH / 2) - (x - OX) / (TW / 2)) / 2,
    fc = ((x - OX) / (TW / 2) + (y - OY) / (TH / 2)) / 2;
  const r = Math.floor(fr),
    c = Math.floor(fc);
  return inB(r, c) ? {
    r,
    c
  } : null;
}
/* describeTile — hover text for a tile: who or what stands there, terrain, tokens, piles, zones and move cost. */
function describeTile(target) {
  if (!target || !S) return _T('Hover or tap a tile to inspect it.');
  const {
    r,
    c
  } = target;
  const bits = [`<b>${tl(r, c)}</b>`];
  const p = playerAt(r, c),
    n = npcAt(r, c),
    pl = pillarAt(r, c);
  if (p && p.underground) bits.push(_T`⬇ ${nm(p)} is <b>underground</b> — surfaces on this tunnel at the start of their next turn, and cannot be attacked until then`);else if (p) bits.push(_T`${nm(p)} · Head ${p.hp.head}/${p.ap.head}AP · Chest ${p.hp.chest}/${p.ap.chest}AP · CF ${p.cf}${p.underground ? ' · underground' : ''}`);
  if (n) {
    const T = NPCT[n.t],
      st = npcStats(n);
    bits.push(_T`${nm(n)} (${npcKind(n.t)}) · ${n.hp} HP · MV ${st.mv} · ATK ${st.ap}${st.state ? ` · ${st.state}` : ''}${n.aggro != null ? _T(' · aggro on ') + S.players[n.aggro].name : ''}${n.tamedBy != null ? _T(' · tamed by ') + S.players[n.tamedBy].name : ''}`);
  }
  if (pl) bits.push(pl.pots.length ? _T`Pillar with ${pl.pots.length} Blessings pot${pl.pots.length > 1 ? 's' : ''} (contents hidden)` : _T('Pillar'));
  if (isNaum()) {
    const sh = shipAt(r, c);
    bits.push(sh ? _T`${sh.name} (Team ${sh.team}, ${Math.max(0, sh.hp)} HP)` : nTerr(r, c) === 'solid' ? _T('Sunken pillar top (solid footing)') : _T('Water'));
    if (doorAt(r, c)) bits.push(_T('Floating door (board for 2 movement)'));
  }
  if (isChariot()) {
    if (chHatched(r, c)) bits.push(_T('Cannot be traversed'));else if (inPlayerZone(r, c)) bits.push(_T('Player-only zone'));else bits.push(_T('Race track'));
    if (CH_GATES.some(([a, b]) => a === r && b === c)) bits.push(_T('Pillar gate'));
  }
  if (tunnelAt(r, c)) bits.push(tunnelUsable(tunnelAt(r, c)) ? _T('Tunnel') : _T('Tunnel (sealed by a pillar)'));
  if (spikeAt(r, c)) bits.push(_T('Floor spike (2 damage on entry)'));
  if (S.chest && S.chest.held == null && S.chest.r === r && S.chest.c === c) bits.push(_T`Arena Chest (locked, ${S.chest.weapons.length} inside)`);
  for (const f of S.floor) if (f.r === r && f.c === c) bits.push(f.kind === 'weapon' ? _T`${f.owner != null && S.players[f.owner] ? S.players[f.owner].name + _T("'s thrown") : _T('Thrown')} ${f.w.n} (free to pick up)` : f.kind === 'wheel' ? _T('Spare wheel') : f.kind === 'horse' ? _T('Spare horse') : f.kind === 'eagle' ? _T('Golden Eagle') : f.kind === 'key' ? _T('Arena Key') : _T`Offering: ${OFFER[f.key].n} (${OFFER[f.key].s})`);
  for (const pile of pilesAt(r, c)) bits.push(`${pile.corpse ? _T('Corpse of ') + pile.name : pile.owner < 0 ? _T('Left in the sand') : _T('Items dropped by ') + pile.name}: ${[...pile.weapons.map(weapon => weapon.n), ...pile.armor.map(a => a.n), pile.coin ? pile.coin + ' coin' : '', ...pile.items.map(i => itemInfo(i).n)].filter(Boolean).join(', ')}`);
  if (S.capture && S.capture.r === r && S.capture.c === c) bits.push(_T('Golden Eagle capture tile'));
  for (const b of S.npcs) if (b.zone && b.alive && b.tamedBy == null && inRect(b.zone, {
    r,
    c
  })) bits.push(_T`${b.name}'s zone`);
  if (!inZone(r, c)) bits.push(_T('outside the playable zone'));
  const q = quadOf({
    r,
    c
  });
  if (q && S.spect.length) bits.push(`Q${q}`);
  const h = HL.get(r * N + c);
  if (h && (h.t === 'move' || h.t === 'cmove')) bits.push(_T`move cost ${h.cost}`);
  return bits.join(' · ');
}
cv.addEventListener('mousemove', e => {
  const t = pick(e);
  if (JSON.stringify(t) !== JSON.stringify(hoverTile)) {
    hoverTile = t;
    $('#hover').innerHTML = describeTile(t) + (typeof ruleForTile === 'function' ? ruleForTile(t) : '');
    draw();
  }
});
cv.addEventListener('mouseleave', () => {
  hoverTile = null;
  draw();
});
cv.addEventListener('click', e => {
  const t = pick(e);
  if (!t) return;
  hoverTile = t;
  $('#hover').innerHTML = describeTile(t);
  onTile(t.r, t.c);
});
window.addEventListener('resize', () => draw());
window.addEventListener('keydown', e => {
  if ((e.key === 'x' || e.key === 'X') && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    cycleXray();
  }
});
/* cycleXray — cycles see-through mode auto -> on -> off (button or X key) and redraws. */
function cycleXray() {
  XRAY = {
    auto: 'on',
    on: 'off',
    off: 'auto'
  }[XRAY];
  $('#btnXray').textContent = 'See-through: ' + XRAY;
  draw();
}
$('#btnXray').onclick = cycleXray;

/* ================= AVATAR ================= */
/* hpColor — body color by HP share: tan at 80%+, orange at 50%+, red below, none when severed. TWEAK: the cutoffs and colors. */
function hpColor(victim, base) {
  if (victim <= 0) return 'none';
  const r = victim / base;
  return r >= 0.8 ? '#c9a27e' : r >= 0.5 ? '#c98a5e' : '#c0503a';
}
/* avatarSVG — builds the player-board body SVG: avatar image, fitted custom armor, red wound tint, steel sheen for AP, HP/AP number chips, severed marks, greaves and weapon labels.
   TWEAK: wound tint opacity (0.3 x share lost), AP sheen opacity 0.14 + 0.055 per AP. */
function avatarSVG(player) {
  // the player-board avatar (assets/avatar.png). Armor art lives BESIDE the HP/AP bars, not on the body:
  // here the body itself tells the story — steel sheen where AP protects a location, red as HP drains, a hard strike when it is severed.
  const parts = {
    head: {
      d: 'M58 24a17 23 0 1 1 34 0a17 23 0 1 1 -34 0z',
      cx: 75,
      cy: 47
    },
    // v0.33: helm sheen a touch lower still — squarely over the face
    chest: {
      d: 'M47 60h56l-3 40-4 35H54l-4-35z',
      cx: 75,
      cy: 97
    },
    rarm: {
      d: 'M22 64h26l-2 56-6 55H24l-2-55z',
      cx: 35,
      cy: 120
    },
    larm: {
      d: 'M102 64h26l2 56-2 55h-16l-6-55z',
      cx: 115,
      cy: 120
    },
    rleg: {
      d: 'M51 175h22l-1 63 1 62H53l-2-62z',
      cx: 62,
      cy: 238
    },
    lleg: {
      d: 'M77 175h22l2 62-2 63H79l-1-63z',
      cx: 88,
      cy: 238
    }
  };
  let s = `<svg viewBox="0 0 150 332" role="img" aria-label="${_T`${esc(player.name)}'s body: health and armor by location`}">`;
  s += `<defs><linearGradient id="met${player.id}" x1="0" x2="1"><stop offset="0" stop-color="#7d868f"/><stop offset=".45" stop-color="#e6ebef"/><stop offset="1" stop-color="#8a939c"/></linearGradient></defs>`;
  s += `<image href="${typeof assetURL === 'function' ? assetURL('avatar.png') : ASSET + 'avatar.png'}" x="7" y="6" width="136" height="301" opacity="0.96"/>`;
  // v0.39: custom armor fitted on the avatar in the Armor forge is WORN there (mirrored on the left side)
  if (typeof caOnBodySVG === 'function' && typeof armWornSVG !== 'function') for (const l of LOCS) { /* v0.96: 90-armfit's armWornSVG draws them in the layer order */
    if (player.hp[l] <= 0) continue;
    for (const pc of player.pieces[l]) {
      const A = ARM[pc.key];
      const cu = A && A.caId ? (CUSTOM.armor || []).find(c => c.id === A.caId) : null;
      if (cu && cu.fit) s += caOnBodySVG(cu, pc.key, l === 'larm' || l === 'lleg');
    }
  }
  // wounds tint each location red as its HP drops; severed locations are struck out
  for (const l of LOCS) {
    const P = parts[l];
    const hp = player.hp[l];
    if (hp <= 0 && typeof SEV92 !== 'undefined' && SEV92[l]) {
      /* v0.92 (his pick): the severed part keeps the body; a red dashed outline traced from the avatar, cut at the joint */
      const V = SEV92[l];
      s += `<path d="${V.d}" fill="#120a07" fill-opacity=".72" stroke="#e0503e" stroke-width="1.1" stroke-dasharray="3 2" stroke-linejoin="round" pointer-events="visiblePainted"><title>${LOCN[l]} ${sevLabel(l).toLowerCase()}</title></path>` + V.cut.map(c => `<line x1="${c[0][0]}" y1="${c[0][1]}" x2="${c[1][0]}" y2="${c[1][1]}" stroke="#ff6a55" stroke-width="1.3" stroke-dasharray="3 2" stroke-linecap="round"/>`).join('');
      continue;
    }
    if (hp <= 0) {
      s += `<path d="${P.d}" fill="#1a0f0b" fill-opacity=".55" stroke="#d24a3a" stroke-width="1.8" stroke-dasharray="4 3"><title>${LOCN[l]} ${sevLabel(l).toLowerCase()}</title></path><text x="${P.cx}" y="${P.cy - 5}" fill="#ff6a55" font-size="16" font-weight="700" text-anchor="middle" dominant-baseline="middle">✕</text><text x="${P.cx}" y="${P.cy + 9}" fill="#ff8a70" font-size="7" font-family="IBM Plex Mono, monospace" text-anchor="middle" dominant-baseline="middle">${sevLabel(l).toUpperCase()}</text>`;
      continue;
    }
    const wound = 1 - hp / BASE_HP[l];
    const Pd = typeof SEV92 !== 'undefined' && SEV92[l] ? SEV92[l].d : P.d; /* v0.92: wounds and AP follow the body's own outline, not the old boxes */
    s += `<path d="${Pd}" fill="${wound > 0 ? '#c0392b' : 'none'}" fill-opacity="${(wound * 0.3).toFixed(2)}" stroke="none"><title>${_T`${LOCN[l]}: ${hp} HP, ${player.ap[l]} AP${player.pieces[l].length ? ' \u00b7 ' + player.pieces[l].map(x => x.n).join(', ') : ''}`}</title></path>`;
    if (player.ap[l] > 0) s += `<path d="${Pd}" fill="url(#met${player.id})" fill-opacity="${(0.14 + player.ap[l] * 0.055).toFixed(2)}" stroke="#dfe5ea" stroke-opacity=".8" stroke-width="${(0.6 + player.ap[l] * 0.22).toFixed(1)}" pointer-events="none"/>`;
  }
  // HP / AP chips
  for (const l of LOCS) {
    const P = parts[l];
    if (player.hp[l] <= 0) continue;
    s += `<circle cx="${P.cx}" cy="${P.cy}" r="9" fill="#140f0b" fill-opacity=".8"/><text x="${P.cx}" y="${P.cy + 1}" fill="#efe3cc" font-size="10" font-family="IBM Plex Mono, monospace" text-anchor="middle" dominant-baseline="middle">${player.hp[l]}</text>`;
    if (player.ap[l] > 0) s += `<circle cx="${P.cx + 11}" cy="${P.cy - 10}" r="7" fill="#b9c1c9"/><text x="${P.cx + 11}" y="${P.cy - 9}" fill="#140f0b" font-size="8" font-weight="700" font-family="IBM Plex Mono, monospace" text-anchor="middle" dominant-baseline="middle">${player.ap[l]}</text>`;
  }
  if (greavesOn(player)) s += `<path d="M52 300h18M78 300h18" stroke="#d6ab4c" stroke-width="3"><title>${_T`Flavius' Greaves: +1 movement`}</title></path>`;
  /* wl — weapon name label for one hand ('fist' when empty; nothing if the arm is gone). */
  const wl = (a, x, anchor) => {
    const w = player['w' + a];
    if (!armAlive(player, a)) return '';
    return `<text x="${x}" y="196" fill="${w ? '#f0cf7d' : '#7d6a55'}" font-size="9" font-family="Alegreya Sans, sans-serif" text-anchor="${anchor}">${w ? w.n : 'fist'}</text>`;
  };
  s += wl('R', 2, 'start') + wl('L', 148, 'end');
  s += `<text x="8" y="60" fill="#c9a458" font-size="10" font-family="IBM Plex Mono, monospace">R</text><text x="136" y="60" fill="#7fa6c9" font-size="10" font-family="IBM Plex Mono, monospace">L</text>`;
  return s + '</svg>';
}
/* seg7 — a 7-segment HP or AP bar with the first victim segments filled; low adds the warning style. */
const seg7 = (victim, cls, low) => `<div class="seg7 ${cls === 'a' ? 'ap' : ''}">${Array.from({
  length: 7
}, (_, i) => `<i class="${i < victim ? cls + (low ? ' low' : '') : ''}"></i>`).join('')}</div>`;
/* sideBadge — small R/L badge for arm and leg locations. */
const sideBadge = l => LOCSIDE[l] ? `<span class="side-badge ${LOCSIDE[l]}" aria-label="${LOCSIDE[l] === 'R' ? 'right' : 'left'}">${LOCSIDE[l]}</span>` : '';
/* boardHTML — the full player-board panel: header, coin/CF/keys/trophies, avatar and location bars, status badges (bonuses, feelings, truces, team...), chariot, weapons, movement track, hand and class card.
   interactive shows the Use/Declare buttons. */
function boardHTML(player, interactive) {
  const badges = [];
  if (statDmgB(player) || hasCestus(player, 'R') || hasCestus(player, 'L')) badges.push(`<span class="badge good">${_T`+${statDmgB(player) + (hasCestus(player, 'R') || hasCestus(player, 'L') ? 1 : 0)} DMG${hasCestus(player, 'R') || hasCestus(player, 'L') ? _T(' (Cestus)') : ''}`}</span>`);
  if (greavesOn(player)) badges.push(_T('<span class="badge good">+1 MV Greaves</span>'));
  if (player.hercules) badges.push(`<span class="badge good">${_T`Hercules +${player.hercules}`}</span>`);
  if (player.focusNext) badges.push(_T('<span class="badge gold">Focus! ready</span>'));
  if (player.warded) badges.push(_T('<span class="badge good">Ward active</span>'));
  if (S && player.mercRound === S.ri) badges.push(_T('<span class="badge good">+1 MV this round</span>'));
  if (player.mercBonus) badges.push(`<span class="badge good">${_T`+${player.mercBonus} MV this turn`}</span>`);
  if (player.cpu && player.rel) {
    for (const q of S.players) {
      if (q === player || !q.alive) continue;
      const v = relOf(player, q);
      const st = relState(v);
      if (st[1] !== 'Neutral') badges.push(`<span class="badge ${v > 0 ? 'good' : 'bad'}" title="${_T`${esc(player.name)}'s feeling toward ${esc(q.name)}: ${v}`}">${_T`${st[2]} ${st[1]} toward ${esc(q.name)}`}</span>`);
    }
  }
  if (player.cpu && player.pers && S.over) {
    const P = player.pers;
    const top = PERS_KEYS.map(([k, l]) => [l, P[k]]).sort((a, b) => b[1] - a[1]).slice(0, 2);
    badges.push(`<span class="badge" title="${PERS_KEYS.map(([k, l]) => l + ' ' + P[k]).join(' · ')}">${_T`Priorities: ${top.map(([l, v]) => l + ' ' + v).join(', ')}`}</span>`);
  }
  if (player.netted) badges.push(_T('<span class="badge bad">Netted</span>'));
  if (player.carrying) badges.push(_T('<span class="badge gold">Carrying chest (−1 MV)</span>'));
  if (player.eagle) badges.push(_T('<span class="badge gold">Golden Eagle</span>'));
  if (player.captured.length) badges.push(`<span class="badge gold">${_T`Captured ${player.captured.length}/2`}</span>`);
  if (EV().teams || EV().coop) badges.push(`<span class="badge" style="border-color:${teamColor(player.team)}">${_T`Team ${player.team}`}</span>`);
  for (const q of S.players) if (q !== player && inTruce(player, q)) badges.push(`<span class="badge">${_T`Truce with ${q.name}`}</span>`);
  for (const n of S.npcs) if (n.alive && n.tamedBy === player.id) badges.push(`<span class="badge good">${_T`Ally: ${n.name}`}</span>`);
  if (player.noEagle) badges.push(_T('<span class="badge bad">No Zora</span>'));
  if (swimming(player)) badges.push('<span class="badge bad">Swimming: −1 MV, −1 range</span>');
  if (player.onDoor != null && isNaum()) badges.push(_T('<span class="badge good">Riding a floating door</span>'));
  for (const n of S.npcs) if (n.alive && n.tamedBy === player.id && n.carry) badges.push(`<span class="badge gold">${_T`${n.name} carries ${n.carry.label}`}</span>`);
  if (player.ch) {
    const ch = player.ch;
    badges.push(`<span class="badge gold">${_T`Lap ${ch.laps}/3`}</span>`, `<span class="badge ${ch.wheel ? 'good' : 'bad'}">${_T`Wheel ${ch.wheel ? ch.wheel.hp + ' HP' : _T('missing (−2 MV)')}`}</span>`, `<span class="badge ${ch.horse ? 'good' : 'bad'}">${ch.horse ? _T`Horse ${ch.horse.sides[ch.horse.face].hp - ch.horse.dmg} HP · +${ch.horse.sides[ch.horse.face].mv} MV` : _T('Horse missing')}</span>`);
  }
  const isCur = S.players[S.cur] === player && S.phase === 'action';
  return `<div class="pb-head" style="--pc:${player.color}">${clsPieceHTML(player.cls, 58, _T('stnd phead')) || '<span class="sw"></span>'}<div><div class="pname">${player.name}</div><div class="pcls">${CLASSES[player.cls].name} · ${CLASSES[player.cls].sub}${player.drafted ? ' (drafted)' : ''} · ${player.cpu ? 'CPU ' + cpuMind(player) : typeof hsYou === 'function' ? hsYou(player) : _T('You')} · ${player.exited ? 'exited' : player.alive ? tl(player.r, player.c) : 'fallen'}</div>${typeof seatChipHTML === 'function' ? seatChipHTML(player) : ''}</div></div>
   <div class="econ"><div class="stat" title="${player.coinLog ? Object.entries(player.coinLog).map(([k2, v2]) => `${v2 > 0 ? '+' : ''}${v2} ${k2}`).join(String.fromCharCode(10)) : _T('No coin has moved yet.')}">${_T`<span>Coin ⓘ</span><b>${ICO.coin} ${player.coin}</b>`}</div><div class="stat" title="${player.cfLog && Object.keys(player.cfLog).length ? Object.entries(player.cfLog).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).map(([k2, v2]) => `${v2 > 0 ? '+' : ''}${v2} ${k2}`).join(String.fromCharCode(10)) : _T('No Crowd Favor has moved yet.')}">${(() => {
    const rr = S.over && S.result ? S.result.rows.find(x => x.id === player.id) : null;
    return rr ? `<span title="${_T`The final Fate score — the same number the results show`}">${_T`Fate ⓘ`}</span><b>${ICO.wheat} ${rr.f}</b>` : `<span>CF ⓘ</span><b>${ICO.wheat} ${player.cf}</b>`;
  })()}${(() => {
    try {
      if (S.over && S.result) {
        const rr = S.result.rows.find(x => x.id === player.id);
        return rr && rr.f !== player.cf ? `<small class="ifwin" title="${_T`Crowd Favor held when the event ended${rr.won ? _T('; the winner\u2019s bonuses make up the difference') : ''}`}">${_T`held ${player.cf}`}</small>` : '';
      }
      const wv = finalCF(player, true);
      return wv !== player.cf && player.alive ? `<small class="ifwin" title="${_T`Final Fate score if this gladiator wins now: held CF plus the winner's bonuses (event reward, 5 per 3 trophies, Flavius items, a held Golden Eagle), minus 5 per hidden Mandata Flavi`}">win → ${wv}</small>` : '';
    } catch (e) {
      return '';
    }
  })()}</div><div class="stat">${_T`<span>Keys</span><b>${ICO.key} ${player.keys}</b>`}</div><button class="stat" type="button" data-act="trophies" data-pid="${player.id}" title="${_T`Trophies: ${player.trophies.filter(target => target.pk === 'player').length} gladiators, ${player.trophies.filter(target => target.pk !== 'player').length} beasts`}">${_T`<span>Trophies ▸</span><b>${ICO.trophy} ${player.trophies.filter(target => target.pk === 'player').length}`}<span style="font-size:11px;color:var(--dim)"> ⚔ </span>${player.trophies.filter(target => target.pk !== 'player').length}<span style="font-size:11px;color:var(--dim)"> 🐾</span></b></button></div>
   <div class="boardgrid"><div class="avatar">${avatarSVG(player)}</div>
   <div class="locs">${LOCS.map(l => {
    const v = player.hp[l];
    return `<div class="loc"><span class="ln">${sideBadge(l)}${LOCS_SHORT[l]}</span><span class="nums">${v <= 0 ? `<span class="sevd">${sevLabel(l).toUpperCase()}</span>` : _T`HP ${v} · AP ${player.ap[l]}`}</span><div class="bars">${seg7(Math.max(0, v), 'h', v <= 2)}${seg7(player.ap[l], 'a')}</div>${player.pieces[l].length ? `<div class="pieces">${player.pieces[l].map(x => `<span data-card="a:${x.key}" style="cursor:help">${cardHTML('a:' + x.key, 'xs')} ${x.n}</span>`).join(' ')}</div>` : ''}</div>`;
  }).join('')}</div></div>
   ${player.st ? `<div class="badges statrow" title="${_T`Ratings: Speed, Strength, Intelligence, Luck, Charisma`}">${statChips(player.st)}</div>` : ''}
   ${badges.length ? `<div class="badges">${badges.join('')}</div>` : ''}
   ${player.ch && player.ch.mounted ? `<div class="sect">${_T`Chariot`}</div><div class="wrow"><span class="wn">${player.ch.art ? cardHTML('g:' + player.ch.art, 'xs') : ''}<span><b>${esc(player.ch.name || _T('Chariot'))}</b></span></span><span class="ws">${player.ch.horse ? `<span data-card="h:${player.ch.horse.sides[player.ch.horse.face].art || 'saxoA'}" style="cursor:help">${_T`${cardHTML('h:' + (player.ch.horse.sides[player.ch.horse.face].art || 'saxoA'), 'xs')} ${esc(player.ch.horse.name || 'horse')} ${player.ch.horse.sides[player.ch.horse.face].hp - player.ch.horse.dmg}HP`}</span>` : _T('no horse')} · ${player.ch.wheel ? `<span data-card="h:${player.ch.wheel.art || 'wheel8'}" style="cursor:help">${_T`${cardHTML('h:' + (player.ch.wheel.art || 'wheel8'), 'xs')} ${player.ch.wheel.hp}HP`}</span>` : _T('no wheel')}</span></div>` : ''}
   <div class="sect">${_T`Weapons`}</div>
   ${['R', 'L'].map(a => {
    const w = player['w' + a];
    const used = armAlive(player, a) && player.armUses[a] >= (w && w.both ? 2 : 1);
    return `<div class="wrow ${used ? 'used' : ''}"><span class="wn">${w && armAlive(player, a) ? w.gart ? cardHTML(w.gart, 'xs') : w.lyre ? cardHTML('c:lyre', 'xs') : cardRef('w:' + w.key) ? cardHTML('w:' + w.key, 'xs') : '' : ''}<span>${a === 'R' ? _T('Right (primary)') : _T('Left (secondary)')}: <b>${armAlive(player, a) ? w ? w.n : _T('empty hand') : '—'}</b></span></span><span class="ws">${armAlive(player, a) ? w ? wStats(w) : _T('punch P1 · R1') : 'severed'}${used ? ' · spent' : ''}</span></div>`;
  }).join('')}
   <div class="sect">${_T`Movement ${isCur ? _T`· ${player.mv} left` : _T`· ${mvMax(player)}${statMvB(player) ? '+' + statMvB(player) : ''} per turn`}`}</div>
   <div class="mvtrack" aria-label="movement">${Array.from({
    length: 7
  }, (_, i) => `<i class="${isCur ? i < player.mv ? 'f' : '' : i < mvMax(player) ? '' : 'cap'}"></i>`).join('')}</div>
   ${player.items.length ? `<div class="sect">${_T`Hand, offerings & objectives`}</div><div class="items">${player.items.map(it => {
    const hidden = it.kind === 'mf' && (player.cpu || typeof hsSecret === 'function' && hsSecret(player)) && !S.over;
    const I = hidden ? {
      n: 'Mandata Flavi',
      t: _T('Secret objective'),
      d: ''
    } : itemInfo(it);
    const ref = it.kind === 'card' ? 'c:' + it.key : it.kind === 'mf' && !hidden ? 'm:' + it.idx : null;
    const canUse = interactive && (it.kind !== 'mf' || MANDATA[it.idx].declare);
    return `<div class="item ${it.kind === 'mf' ? 'mf' : ''}"><span>${ref ? cardHTML(ref, 'xs') : it.kind === 'offer' && typeof offerTokHTML === 'function' ? offerTokHTML(it.key, 30) : ''}<span>${I.n}<em>${I.t}${I.d ? ' · ' + I.d : ''}</em></span></span>${canUse ? `<button class="btn" type="button" data-act="item" data-id="${it.id}">${it.kind === 'mf' ? _T('Declare') : _T('Use')}</button>` : ''}</div>`;
  }).join('')}</div>` : ''}
   <div class="hint"><span data-card="k:${player.cls}" style="text-decoration:underline dotted;cursor:help">${_T`${CLASSES[player.cls].name} card`}</span> · ${player.drafted ? _T('Drafted gladiator: no class ability or weakness.') : CLASSES[player.cls].ab}${player.abil === 'vet' ? ` <button class="btn" type="button" data-act="vetpref" style="padding:2px 8px">${_T`Lanista takes: ${player.vetPref === 'cf' ? 'CF' : _T('coin')}`}</button>` : ''}</div>`;
}

/* ================= RENDER PANELS ================= */
// the Standings button's pulsing dot: the color of whoever leads on Crowd Favor right now (flashes when the lead changes)
let LEAD_ID = null;
/* updateLeadDot — colors the Standings button's dot for the current CF leader (ties keep the old leader) and flashes it when the lead changes. */
function updateLeadDot() {
  const d = document.getElementById('leadDot');
  if (!d) return;
  if (!S || !S.players || !S.players.length || S.sim) {
    d.hidden = true;
    return;
  }
  const top = [...S.players].sort((a, b) => (b.cf || 0) - (a.cf || 0));
  const lead = (top[0].cf || 0) > (top[1] ? top[1].cf || 0 : -1) ? top[0] : S.players.find(player => player.id === LEAD_ID) || top[0]; // ties keep the old leader
  d.hidden = false;
  d.style.setProperty('--lc', lead.color);
  d.title = _T`${lead.name} leads with ${lead.cf || 0} CF`;
  const btn = document.getElementById('btnGraph');
  if (btn) btn.title = _T`Standings — ${lead.name} leads with ${lead.cf || 0} CF`;
  if (LEAD_ID !== lead.id) {
    if (LEAD_ID != null) {
      d.classList.remove('flip');
      void d.offsetWidth;
      d.classList.add('flip');
    }
    LEAD_ID = lead.id;
  }
}
/* render — rebuilds the side panels (status chips, roster, player board, phase bar and action buttons, hints, crowd and beast panels), then calls draw().
   While an event snaps to its end it only renders every 40th call. TWEAK: the 40. */
function render() {
  if (HEADLESS) return;
  if (S && S.snap && !S.over) {
    S._snapN = (S._snapN || 0) + 1;
    if (S._snapN % 40) return;
  }
  if (!S) {
    draw();
    return;
  }
  updateLeadDot();
  const p = cur(),
    ev = EV(),
    rd = RD();
  const z = ZONES[rd.zone],
    zs = z[1] - z[0] + 1;
  /* flag — a small allowed / not-allowed chip. */
  const flag = (ok, l) => `<span class="chip ${ok ? 'yes' : 'no'}" title="${l} ${ok ? 'allowed' : _T('not allowed')}">${l}</span>`;
  // the status bar (v0.21): WHERE · WHEN · WHO WATCHES, then the event, then the round. Beasts slain ride on the Menagerie button.
  {
    const live = S && !S.over && S.phase !== 'setup';
    const se = $('#btnSimEnd');
    if (se) se.hidden = !(live && !S.snap && !S.tutorial && !S.missio); // v0.64: a missio is fought by hand
    const hs = $('#hintsSeg');
    if (hs) hs.hidden = true;
    {
      const hd = $('#hintDock');
      if (hd) hd.hidden = !HINTS || typeof SETTINGS !== 'undefined' && SETTINGS.hintDock === false;
    } /* v0.43: one master switch, in Settings (H) */
    if (typeof spectUI === 'function') spectUI();
  } // v0.22: event-only controls hide between events
  {
    const bb = $('#btnDrawB');
    if (bb) bb.innerHTML = _T`🐾 Menagerie${S.npcKills ? _T` · <b>${S.npcKills}</b> slain` : ''}`;
  }
  const idle = S.phase === 'setup'; // v0.22: no event on the sand → the location reads “?” (or the New event pick) and the date is the empire's own
  const cal = typeof calNow === 'function' ? idle ? calNow() : S.cal || calNow() : null;
  const dt = cal ? empireDate(cal.season, cal.week) : null;
  const rules = [rd.pve ? 'PvE' : null, rd.pvp ? 'PvP' : null, cfAllowed() ? 'CF' : null, rd.ca ? 'cards' : null].filter(Boolean);
  const off = [rd.pve ? null : _T('no PvE'), rd.pvp ? null : _T('no PvP'), cfAllowed() ? null : RD().cf && commodusIn() ? _T('no CF (Commodus is in the arena)') : _T('no CF')].filter(Boolean);
  $('#status').innerHTML = `<span class="chip calchip" id="calChip" role="button" tabindex="0" style="border-color:var(--gold);cursor:pointer" title="${_T`Click for the season schedule · ${dt ? dt.long : ''}${LOCATIONS[S.locIdx] && LOCATIONS[S.locIdx].good ? _T(' · class modifiers apply here (see New event)') : ''}${S.cal && S.cal.onSched === false ? _T(' · off the season schedule') : ''}`}">📍 ${idle ? '?' : LOCATIONS[S.locIdx] ? LOCATIONS[S.locIdx].n : _T('Roma')}${dt ? ` · 📅 ${dt.short}` : ''}${!idle && S.spect && S.spect.length ? ` · 🏟 ${houseHTML(S.spect.length, S.seed, S.locIdx)}` : ''}</span><span class="chip" title="${ev.n}${ev.sr ? _T(' · Summa Rudis ') + ev.sr : ''}">${ev.short}${ev.sr ? ' · ' + ev.sr : ''}</span><span class="chip" title="${_T`Round ${S.ri + 1} of ${ev.rounds.length}: ${rd.n}. Zone ${zs}×${zs}. Allowed now: ${rules.join(', ') || '—'}${off.length ? '. ' + off.join(', ') : ''}`}">${_T`Round ${S.ri + 1}/${ev.rounds.length} · ${rd.n} · ${zs}×${zs}`}</span>${(() => {
    const rr = roundRules(rd, true);
    return Object.keys(RULE_INFO).filter(k => !rr[k]).map(k => `<span class="chip rulechip" role="button" tabindex="0" title="${_T`${esc(RULE_INFO[k][3])} — click for the event briefing`}">🚫 ${RULE_INFO[k][0]} ${k === 'ca' ? _T('No abilities') : 'No ' + RULE_INFO[k][1]}${k === 'cf' && rd.cf && commodusIn() ? _T(' · Commodus is in') : ''}</span>`).join('');
  })()}${S.evKey === 'ludus' ? _T`<span>Rotation <b>${S.rotation}</b>/10</span>` : ''}${S.evKey === 'goldenEagle' ? Object.keys(S.teamPts).length ? _T`<span>Eagles ${Object.entries(S.teamPts).map(([t, v]) => `${t}: <b>${v}</b>`).join(' · ')}</span>` : _T('<span>Eagles 0</span>') : ''}${isNaum() ? S.ships.map(ship => `<span class="chip ${ship.sunk ? 'no' : ''}">${ship.name.replace('Ship of ', '')} ${ship.team}·${Math.max(0, ship.hp)}</span>`).join('') : ''}${S.fest ? `<span class="chip">${_T`${festName(S.fest.kind)} · event ${S.fest.stage + 1}/3`}</span>` : ''}${S.missio ? `<span class="chip">${_T`Missio · ${S.missio.name} · step ${S.missio.step + 1}/5`}</span>` : ''}`;
  if (idle) {
    const pv = window.SETUP_OPEN && typeof CFG !== 'undefined' && EVENTS[CFG.ev] ? {
      L: LOCATIONS[CFG.loc],
      E: EVENTS[CFG.ev]
    } : null;
    $('#status').innerHTML = `<span class="chip calchip" id="calChip" role="button" tabindex="0" style="border-color:var(--gold);cursor:pointer" title="${_T`Click for the season schedule · ${dt ? dt.long : ''}`}">📍 ${pv && pv.L ? pv.L.n : '?'}${dt ? ` · 📅 ${dt.short}` : ''}</span>${pv ? `<span class="chip" title="${_T`Selected in New event`}">${esc(pv.E.short || pv.E.n)}${pv.E.sr ? ' · ' + pv.E.sr : ''} · <i>selected</i></span>` : _T('<span class="chip" style="opacity:.7">No event on the sand</span>')}`;
  }
  {
    const hd = $('#rosterHd');
    if (hd) {
      const st = S.players.filter(other => other.alive && !other.exited).length;
      hd.innerHTML = S.phase === 'setup' ? '' : _T`<span>⚔ Fighting in this event</span><small>${st} of ${S.players.length} standing</small>`;
    }
  }
  {
    const bm = $('#btnManager');
    if (bm) bm.hidden = !(S.mgrCtx || S.specCtx);
    const bb = $('#btnBets');
    if (bb) bb.hidden = !(S.mgrCtx || S.specCtx);
  }
  $('#roster').innerHTML = S.players.map(other => `<button type="button" class="rc ${other === p && !S.over || S.over && S.boardPid === other.id ? 'cur' : ''} ${other.alive ? '' : 'dead'}" style="--pc:${other.color}" data-act="inspect" data-pid="${other.id}">
    <div class="top">${(S.mgrCtx || S.specCtx) && other.mgrGid && typeof gById === 'function' && gById(other.mgrGid) ? `<span class="favstar ${gById(other.mgrGid).favd ? 'on' : ''}" role="button" tabindex="0" data-favg="${other.mgrGid}" title="${gById(other.mgrGid).favd ? _T('On your ★ Favorites board — click to remove') : _T('Add to your ★ Favorites board (Manager mode)')}">${gById(other.mgrGid).favd ? '★' : '☆'}</span>` : ''}<span class="nm">${other.name}</span><span class="tag">${CLASSES[other.cls].name}${EV().teams || EV().coop ? _T(' · Team ') + other.team : ''} · ${other.cpu ? 'CPU ' + cpuMind(other) : typeof hsYou === 'function' ? hsYou(other) : _T('You')}</span></div>
    <div class="mini">${[['head', 'chest'], ['rarm', 'larm'], ['rleg', 'lleg']].flat().map(l => {
    const v = other.hp[l];
    return `<div class="mloc"><span class="lab">${sideBadge(l)}${LOCS_SHORT[l]}</span><div class="mbars">${v <= 0 ? `<span class="sevd">${sevLabel(l).toLowerCase()}</span>` : seg7(v, 'h', v <= 2) + seg7(other.ap[l], 'a')}</div></div>`;
  }).join('')}</div>
    ${other.cpu && other.alive && other.lastThought ? `<div class="thought">“${esc(other.lastThought)}”</div>` : ''}<div class="nums">${other.exited ? _T('Exited the arena') : other.alive ? _T`${other.ch ? _T`Lap ${other.ch.laps}/3${other.ch.mounted ? '' : _T(' · on foot')} · ` : ''}${swimming(other) ? 'swimming · ' : ''}CF ${other.cf} · coin ${other.coin} · ⚔ ${other.trophies.filter(target => target.pk === 'player').length} 🐾 ${other.trophies.filter(target => target.pk !== 'player').length}${other.underground ? ' · underground' : ''}${rd.zone > 1 && !inZone(other.r, other.c) ? _T(' · outside zone') : ''}` : _T('Eliminated')}</div></button>`).join('');
  const shown = typeof boardShown === 'function' ? boardShown(p) : S.over && S.boardPid != null && S.players[S.boardPid] ? S.players[S.boardPid] : p;
  $('#board').innerHTML = boardHTML(shown, humanTurn() && S.phase === 'action' && !shown.cpu && shown === p);
  // actions
  const ph = S.phase;
  const pbar = `<div class="phasebar">${[['resolve', '1 Resolve'], ['choice', '2 Choice'], ['action', '3 Action'], ['end', '4 End']].map(([k, l]) => `<span class="${ph === k || ph === 'command' && k === 'resolve' ? 'on' : ''}">${l}</span>`).join('')}</div>`;
  let a = '';
  if (S.over) a = `<p class="hint">${_T`The event is over. Start a new one from the top bar.`}</p>`;else if (ph === 'command' && S.cmd) {
    const n = S.cmd.n,
      zo = n.t === 'zora' ? zoraPickOptions(n) : [];
    a = `<p class="hint">${_T`Command <b>${n.name}</b>: click a highlighted tile to move${S.cmd.moved ? ' (moved)' : ''}${S.cmd.attacked ? _T(' (it attacked, it may still move)') : ''}${n.carry ? `. Carrying ${n.carry.label}: half movement, no attacks` : _T(', or a red ring to attack')}${n.t === 'zora' ? '. Zora flies over everything and can land on pillars' : ''}.`}</p><div class="acts">${zo.map((o, i) => `<button class="btn" type="button" data-act="zpick" data-i="${i}">${_T`Pick up ${o.label}<small>halves his movement</small>`}</button>`).join('')}${n.carry ? `<button class="btn" type="button" data-act="zdrop">${cheb(n, S.cmd.p) <= 1 ? _T('Deliver to ') + S.cmd.p.name : _T('Drop here')}<small>${n.carry.label}</small></button>` : ''}<button class="btn primary" type="button" data-act="cmddone">${_T`Done commanding`}</button></div>`;
  } else if (p.cpu) a = `<p class="hint">${_T`${p.name} (CPU, ${typeof AI_TIERS !== 'undefined' && p.tier != null ? AI_TIERS[p.tier].n : p.diff}) is taking their turn…`}</p>`;else if (ph === 'resolve') a = `<p class="hint">${_T`The arena reacts to you. NPCs are moving…`}</p>`;else if (ph === 'choice') a = `<div class="acts"><button class="btn primary" type="button" data-act="coin" ${S.busy ? 'disabled' : ''}>${_T`Take ${coinAmt87(2)}<small>safe</small>`}</button><button class="btn" type="button" data-act="card" ${S.busy || !canDraw() ? 'disabled' : ''}>${_T`Draw arena card<small>${canDraw() ? S.deck.length + _T(' left · high risk') : _T('no arena deck in this event')}</small>`}</button></div>`;else if (ph === 'action' && isChariot()) {
    const srcs = attackSources(p).filter(s => !s.thr);
    const m = S.mode;
    const ch = p.ch;
    /* btn — one action-dock button (on = current mode, en = enabled; always disabled while busy). */
    const btn = (act, label, sub, on, en = true) => `<button class="btn ${on ? 'on' : ''}" type="button" data-act="${act}" ${!en || S.busy ? 'disabled' : ''}>${label}<small>${sub}</small></button>`;
    a = `<div class="acts">${btn('m-move', ch.mounted ? _T('Drive') : _T('Move on foot'), _T`${p.mv} movement${ch.mounted ? _T(' · forward or forward-diagonal only') : ''}`, m === 'move')}
      ${srcs.map(s => {
      const id = 'm-atk' + s.arm;
      const n = targetsFor(p, s).length;
      return btn(id, _T`Attack · ${s.w.n}`, chCanAttack(p) ? _T`${n} in range · once per lap` : ch.laps < 1 ? _T('after your first lap') : _T('already attacked this lap'), m === id.slice(2), chCanAttack(p));
    }).join('')}
      ${ch.mounted ? btn('dismount', _T('Dismount'), _T('fetch spare wheels or horses on foot'), false) : p.r === ch.cr && p.c === ch.cc ? btn('mount', _T('Mount chariot'), 'free', false) : ''}
      <button class="btn primary" type="button" data-act="end" ${S.busy ? 'disabled' : ''}>${_T`End turn<small>next racer</small>`}</button></div>
    <p class="hint">${_T`Race counter-clockwise: north up the right side, west along the top, south down the left, east along the bottom across the red finish line. Lap ${ch.laps}/3. Pillar gates at the top and bottom middle flip your horse, draw an offering and give a free step.${ch.mounted ? '' : _T(' On foot you can enter the center to pick up spare wheels and horses; a chariot that hits you eliminates you.')}`}</p>`;
  } else if (ph === 'action') {
    const srcs = attackSources(p);
    const m = S.mode;
    /* btn — one action-dock button (on = current mode, en = enabled; always disabled while busy). */
    const btn = (act, label, sub, on, en = true) => `<button class="btn ${on ? 'on' : ''}" type="button" data-act="${act}" ${!en || S.busy ? 'disabled' : ''}>${label}<small>${sub}</small></button>`;
    const atkBtns = srcs.map(s => {
      const n = targetsFor(p, s).length;
      const id = 'm-atk' + s.arm + (s.thr ? 'T' : '');
      return btn(id, `${s.thr ? _T('Throw') : _T('Attack')} · ${s.w.n}`, _T`${s.arm === 'R' ? _T('right') : _T('left')} · ${n} target${n === 1 ? '' : 's'}`, m === id.slice(2), n > 0 || m === id.slice(2));
    }).join(''); /* v0.53: no target in reach = no attack */
    const focusTargets = srcs.some(s => targetsFor(p, s).some(target => target.kind === 'player'));
    const loot = lootOptions(p).filter(o => o.t === 'fw' || !p.looted);
    const ex = tunnelExits(p);
    a = `<div class="acts">
      ${btn('m-move', _T('Move'), p.focusRoll ? _T('locked — Focus spends your movement') : _T`${p.mv} movement · diagonal 2`, m === 'move' && !p.focusRoll, !p.focusRoll)}
      <div class="atkgrp ${p.focusRoll ? 'focused' : ''}">${RD().pvp && p.mv > 0 && srcs.length ? `<button class="btn focbtn ${p.focusRoll ? 'on' : ''}" type="button" data-act="focus" ${S.busy || !focusTargets && !p.focusRoll ? 'disabled' : ''} title="${_T`Spend ALL your remaining movement: the location die is rolled three times and you pick where your next attack on a gladiator lands`}">${_T`🎯 Focus roll: ${p.focusRoll ? '<b>ON</b>' : _T('off')}<small>${p.focusRoll ? _T('your next attack picks 1 of 3 rolled locations') : _T`costs your ${p.mv} movement · pick 1 of 3 locations`}</small>`}</button>` : ''}${atkBtns || btn('none', _T('Attack'), _T('no attacks left'), false, false)}</div>
      ${_T`${btn('m-push', _T('Push'), '2 movement', m === 'push', pushTargets(p).length > 0)}
      ${btn('m-topple', _T('Topple pillar'), '3 movement', m === 'topple', toppleTargets(p).length > 0)}
      ${!weak(p, 'noTunnel') ? btn('m-tunnel', _T('Tunnel'), _T('1 Arena Key · ends turn'), m === 'tunnel', ex.length > 0) : ''}
      ${canOpenChest(p) ? btn('chest', _T('Open Arena Chest'), _T('1 Arena Key'), false) : ''}
      ${S.chest && onChestTile(p) && !p.carrying && armsAttached(p).length === 2 ? btn('chestup', _T('Pick up chest'), p.mv > 0 ? _T('−1 movement while held') : _T('needs 1 movement'), false, p.mv > 0) : ''}
      ${p.carrying ? btn('chestdown', _T('Drop chest'), 'free', false) : ''}
      ${loot.length ? btn('loot', _T('Loot'), p.looted ? _T('thrown weapons only') : _T('1 item per turn'), false) : ''}
      ${EV().noMarket ? '' : btn('market', _T('Market'), p.market ? 'unlocked' : cfAllowed() ? _T`${cfAmt87(3)} to unlock` : _T('CF locked'), false)}
      ${btn('crowd', _T('Crowd Favor'), cfAllowed() ? _T`${cfAmt87(p.cf)} to spend` : spearTargets(p).length ? _T('only the spear this round') : _T('locked this round'), false, cfAllowed() || spearTargets(p).length > 0)}
      ${tradePartners(p).length ? btn('trade', _T('Trade or truce'), _T('within 4 tiles'), false) : ''}
      ${canSelfWager(p) ? btn('selfbet', _T('Wager on yourself'), _T('coin at today\'s odds'), false) : ''}
      ${p.abil === 'zora' && caAllowed() && (p.zoraUsed || 0) < (p.abilVal || 1) && !p.noEagle ? btn('zora', _T('Release Zora'), (p.abilVal || 1) > 1 ? _T`${(p.abilVal || 1) - (p.zoraUsed || 0)} release${(p.abilVal || 1) - (p.zoraUsed || 0) === 1 ? '' : 's'} left` : _T('once per event'), false) : ''}
      ${canExit(p) ? btn('exit', _T('Exit the arena'), _T('ends your event here'), false) : ''}
      ${isNaum() && p.onDoor != null ? btn('leavedoor', _T('Leave the door'), _T('swim from here'), false) : ''}`}
      <button class="btn primary ${turnSpent(p, srcs, loot, ex) ? 'heartbeat' : ''}" type="button" data-act="end" ${S.busy ? 'disabled' : ''}>${_T`End turn<small>${turnSpent(p, srcs, loot, ex) ? _T('nothing left to do this turn') : _T('Phase 4')}</small>`}</button>
    </div>
    <p class="hint">${{
      move: _T('Click a highlighted tile to move. Numbers show the movement it costs.'),
      push: _T('Click a yellow tile to push that pillar, player or NPC one tile away. Push beasts or rivals onto spikes, or pillars onto tunnels to seal them.'),
      topple: _T('Click a pillar to topple it away from you. Anything on the next two tiles takes 3 damage and every pot on it breaks.'),
      tunnel: _T('Click a blue tunnel to exit there. You stay underground until your next turn.'),
      rete: _T('Click a teal target to throw the net.')
    }[m] || _T('Click a red-ringed target. Pots need 2 damage to break.')}${rd.zone > 1 && p.grace > 0 ? _T` Grace: ${p.grace} turn${p.grace > 1 ? 's' : ''} left to reach the zone.` : ''}</p>`;
  }
  const hs = typeof MTUT !== 'undefined' && MTUT.on ? [] : strategyHints(p);
  $('#actions').innerHTML = pbar + a;
  $('#hintDock').innerHTML = hs.length ? `<div class="hintbox" aria-label="${_T`Hints`}"><h4>${_T`Hints`}</h4><ul>${hs.map(h => `<li>${h}</li>`).join('')}</ul></div>` : '';
  try {
    if (typeof matchSaveUI === 'function') matchSaveUI();
  } catch (e) {}
  if (typeof crowdPanelHTML === 'function') {
    const cp = $('#crowdPanel');
    /* 474 (C15): the side tabs (89) keep this panel out of sight for good; its rows are not built for nobody */
    if (typeof CROWD474 !== 'undefined' && CROWD474.on && cp.classList.contains('sidehide')) {
      CROWD474.skipped++; if (!cp.hidden) cp.hidden = true; if (cp.firstChild) cp.textContent = '';
    } else {
      const h = crowdPanelHTML();
      cp.hidden = !h;
      if (h) cp.innerHTML = h;
    }
  }
  $('#npcPanel').innerHTML = npcTrackerHTML();
  if (typeof renderDrawer === 'function') renderDrawer();
  renderTurnInd();
  try {
    if (typeof guideAfterRender === 'function' && !(typeof MTUT !== 'undefined' && MTUT.on)) guideAfterRender(p);
  } catch (e) {
    console.error(e);
  } // v0.37: suggestion, spotlight, recap
  draw();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || !S) return;
  if (b.dataset.act === 'trophies') {
    e.stopPropagation();
    return;
  } /* v0.51: the trophies read on hover, like coin and CF */
  uiAct(b.dataset.act, b.dataset);
});
/* uiAct — the action panel's dispatcher: k = the button's data-act, ds = its dataset (or a plain object with the same keys).
   The click above and 326-v101ask's command() registry (online lockstep, replays) both land here. */
function uiAct(k, ds) {
  if (!S) return;
  if (k === 'trophies') return;
  if (k === 'inspect') {
    const q = S.players[+ds.pid];
    if (!q) return;
    const home = typeof boardHome === 'function' ? boardHome(cur()) : null; /* v0.51: the panel swaps in place — click your own card to come back */
    S.boardPid = q === home || q.id === S.boardPid ? null : q.id;
    render();
    return;
  }
  if (k === 'cmddone') {
    if (S.cmd && !S.cmd.lock) finishCommand();
    return;
  }
  if (k === 'zpick') {
    if (S.cmd && !S.cmd.lock) {
      const o = zoraPickOptions(S.cmd.n)[+ds.i];
      if (o) {
        zoraPickup(S.cmd.n, o);
        render();
      }
    }
    return;
  }
  if (k === 'zdrop') {
    if (S.cmd && !S.cmd.lock) {
      S.cmd.lock = true;
      zoraDrop(S.cmd.n, S.cmd.p).then(() => {
        if (S.cmd) {
          S.cmd.lock = false;
          render();
        }
      });
    }
    return;
  }
  if (k === 'vetpref') {
    const p = S.players.find(other => other.abil === 'vet' && !other.cpu);
    if (p) {
      p.vetPref = p.vetPref === 'cf' ? 'coin' : 'cf';
      render();
    }
    return;
  }
  const p = cur();
  if (!humanTurn()) return;
  if (k === 'coin' || k === 'card') {
    act(() => takeChoice(p, k));
    return;
  }
  if (S.phase !== 'action') return;
  if (k.startsWith('m-')) {
    S.mode = k.slice(2);
    render();
    return;
  }
  if (k === 'focus') {
    p.focusRoll = !p.focusRoll;
    if (p.focusRoll && S.mode === 'move') {
      const s0 = attackSources(p)[0];
      if (s0) S.mode = 'atk' + s0.arm + (s0.thr ? 'T' : '');
    }
    render();
    return;
  }
  if (k === 'end') {
    S.mode = 'move';
    act(async () => {
      S.busy = false;
      await endTurn();
    });
    return;
  }
  if (k === 'market') act(() => openMarket(p));
  if (k === 'crowd') act(() => openCrowd(p));
  if (k === 'chest') act(() => openChest(p));
  if (k === 'chestup') act(async () => {
    if (p.mv < 1) return; /* v0.97 digital rule: lifting the chest costs 1 movement */
    p.carrying = true;
    S.chest.held = 'p' + p.id;
    p.mv = Math.max(0, p.mv - 1);
    log(_T`${nm(p)} lifts the Arena Chest.`);
  });
  if (k === 'chestdown') act(async () => {
    p.carrying = false;
    S.chest.held = null;
    S.chest.r = p.r;
    S.chest.c = p.c;
    log(_T`${nm(p)} sets the chest down.`);
  });
  if (k === 'loot') act(async () => {
    const opts = lootOptions(p).filter(o => o.t === 'fw' || !p.looted);
    const i = await askW(p, 'loot', _T('Loot'), `<p>${_T`Take one item per turn from a corpse or a dropped pile. Thrown weapons in the sand can always be picked up.`}</p>`, opts.map((o, i) => {
      const w = o.t === 'w' ? o.pl.weapons[o.i] : o.t === 'fw' ? o.floor.w : null;
      const own = o.pl && S.players[o.pl.owner];
      return {
        label: o.label,
        sub: o.sub,
        value: i,
        card: w && w.key ? 'w:' + w.key : own ? 'b:' + own.cls : null
      };
    }).concat([{
      label: _T('Cancel'),
      value: null
    }]));
    if (i != null) await doLoot(p, opts[i]);
  });
  if (k === 'trade') act(() => openTrade(p));
  if (k === 'spear') act(() => humanSpear(p));
  if (k === 'selfbet') act(() => humanSelfWager(p));
  if (k === 'zora') act(async () => {
    if (spawnZora(p)) p.zoraUsed = (p.zoraUsed || 0) + 1;
  });
  if (k === 'dismount') act(async () => {
    p.ch.mounted = false;
    p.mv = Math.min(p.mv, 3);
    log(_T`${nm(p)} dismounts.`);
  });
  if (k === 'mount') act(async () => {
    p.ch.mounted = true;
    log(_T`${nm(p)} mounts their chariot.`);
  });
  if (k === 'leavedoor') act(async () => {
    p.onDoor = null;
    log(_T`${nm(p)} slips off the door into the water.`);
  });
  if (k === 'exit') act(async () => {
    doExit(p);
    S.busy = false;
    await endTurn();
  });
  if (k === 'item') {
    const it = p.items.find(x => x.id == +ds.id);
    if (it) act(() => useItem(p, it));
  }
}
/* showTrophies — shows a gladiator's trophy tables, reusing the open window if there is one. */
function showTrophies(player) {
  if (!$('#modal').hidden) {
    $('#mTitle').textContent = _T`${player.name}'s trophies`;
    $('#mBody').innerHTML = trophyHTML(player);
    return;
  }
  modal(_T`${player.name}'s trophies`, trophyHTML(player), [{
    label: _T('Close'),
    value: 1
  }]);
}
/* trophyHTML — trophy tables (gladiators, then beasts) with coin and CF totals. */
function trophyHTML(player) {
  /* tbl — one titled trophy table, or "None yet". */
  const tbl = (list, title) => `<h4>${title} · ${list.length}</h4>` + (list.length ? `<table class="tally"><tr><th>${_T`Trophy`}</th><th>${_T`Type`}</th><th>${_T`Round`}</th><th>${_T`Coin`}</th><th>CF</th></tr>${list.map(target => `<tr><td>${target.name}</td><td>${target.kind}</td><td class="n">${target.round}</td><td class="n">${target.coin}</td><td class="n">${target.cf}</td></tr>`).join('')}<tr><td>${_T`<b>Total</b>`}</td><td></td><td></td><td class="n"><b>${list.reduce((s, target) => s + target.coin, 0)}</b></td><td class="n"><b>${list.reduce((s, target) => s + target.cf, 0)}</b></td></tr></table>` : `<p>${_T`None yet.`}</p>`);
  return `<p>${_T`Every 3 trophies held by a winner add ${cfAmt87(5)} at the end. ${player.trophies.length} in total.`}</p>${tbl(player.trophies.filter(target => target.pk === 'player'), _T('Gladiators eliminated (players &amp; CPUs)'))}${tbl(player.trophies.filter(target => target.pk !== 'player'), _T('Beasts eliminated (NPCs)'))}`;
}

/* ================= MODALS ================= */
let modalQueue = Promise.resolve();
let CUR_MODAL = null;
// Is a window in the way? A window with a harmless way out (results, manager, Imperium…) simply closes
// so the new one can open; a window that needs a real game decision keeps the player's attention.
/* v0.41 THE DEADLOCK: windows open through a queue, each waiting for the last to resolve. A window hidden
   without being answered used to block every later window forever (no mode would open until a reload).
   An orphan — a current window that is neither shown nor minimised — is now answered with its close value. */
function modalHealOrphan() {
  if (CUR_MODAL && $('#modal').hidden && $('#mReturn').hidden) {
    const c = CUR_MODAL;
    CUR_MODAL = null;
    try {
      c.done(c.closeB ? c.closeB.value : null);
    } catch (e) {}
    return true;
  }
  return false;
}
/* modalDismiss — closes the current window with its close value (or just hides the modal if none is tracked). */
function modalDismiss() {
  if (CUR_MODAL) {
    const c = CUR_MODAL;
    try {
      c.done(c.closeB ? c.closeB.value : null);
    } catch (e) {}
  } else $('#modal').hidden = true;
}
/* modalBusy — true if a window that needs an answer is open; orphans are healed and harmless windows closed on the spot first. */
const modalBusy = () => {
  modalHealOrphan();
  if ($('#modal').hidden && $('#mReturn').hidden) return false;
  if (CUR_MODAL && CUR_MODAL.harmless) {
    CUR_MODAL.done(CUR_MODAL.closeB.value);
    return false;
  }
  return true;
};
/* v0.22: any window that opens during a live event pauses the match; closing the last window resumes it at the same pace */
let MODAL_PAUSE = null;
/* setSpeedUI — sets the game speed and highlights the matching speed button. */
const setSpeedUI = victim => {
  SPEED = victim;
  document.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('on', x.dataset.speed === victim));
  try {
    renderTurnInd();
  } catch (e) {}
};
/* modalPause — pauses a live event while a window is open, remembering the previous speed. */
function modalPause() {
  if (!S || S.over || S.sim || HEADLESS) return;
  if (MODAL_PAUSE == null && SPEED !== 'pause') {
    MODAL_PAUSE = SPEED;
    setSpeedUI('pause');
  }
}
/* modalResume — restores the remembered speed once no window is open. */
function modalResume() {
  if (MODAL_PAUSE == null) return;
  if (!$('#modal').hidden) return; // another window took its place
  const back = MODAL_PAUSE;
  MODAL_PAUSE = null;
  if (SPEED === 'pause' && S && !S.over) setSpeedUI(back);
}
/* modal — the one dialog everything uses: queues behind any open window, shows title, body and buttons (plus an optional grid) and resolves with the chosen value.
   The x / Escape give the close value; windows without one can be minimised to peek at the board. In HEADLESS mode it answers at once (close value, else the first enabled button). */
function modal(title, body, buttons, opt = {}) {
  if (HEADLESS) return Promise.resolve(askAuto(buttons, opt)); /* v1.01: the headless provider's rule (326-v101ask) */
  /* run — builds and shows the window once its turn in the queue comes. */
  const run = () => new Promise(res => {
    $('#modal').classList.toggle('full', !!opt.full); // v0.35: the big modes run full screen wherever they are opened from
    $('#mboxEl').classList.toggle('wide', !!opt.wide);
    $('#mboxEl').classList.toggle('xwide', !!opt.xwide);
    $('#mboxEl').classList.toggle('tall', !!(opt.wide || opt.xwide)); // big windows keep one height, so switching tabs never resizes them
    $('#mTitle').innerHTML = title;
    $('#mBody').innerHTML = (opt.card ? `<div class="mcard">${cardHTML(opt.card, 'lg')}</div>` : '') + body;
    const all = [...buttons];
    // a × (and Escape) closes any window that has a harmless way out
    const closeB = opt.close !== undefined ? {
      value: opt.close
    } : buttons.find(b => LBLRX('Close|Cancel|Keep it|Skip|Look at the board|Opt out').test(String(b.label)));
    /* btnHTML — one dialog button with optional card art and a sub-label. */
    const btnHTML = (b, i) => `<button class="btn ${b.primary ? 'primary' : ''}" type="button" data-mi="${i}" ${b.disabled ? 'disabled' : ''} ${b.style ? `style="${b.style}"` : ''}>${b.card && cardRef(b.card) ? cardHTML(b.card, cardRef(b.card).sh.wide ? 'sm' : 'xs') : ''}${b.label}${b.sub ? `<small>${b.sub}</small>` : ''}</button>`;
    if (opt.grid) {
      const g = $('#pickgrid');
      const off = all.length;
      all.push(...opt.grid);
      g.innerHTML = opt.grid.map((b, i) => btnHTML(b, off + i)).join('');
    }
    // v0.21: the × at the top right replaces redundant bottom "Close" buttons
    $('#mBtns').innerHTML = buttons.map((b, i) => closeB && (b === closeB || b.value === closeB.value) && LBLRX('Close', 1).test(String(b.label)) ? '' : btnHTML(b, i)).join('');
    $('#mBtns').hidden = !$('#mBtns').innerHTML.trim();
    $('#modal').hidden = false;
    document.body.classList.add('modal-open'); // no scroll bleed into the page behind
    $('#mBody').scrollTop = 0;
    $('#mboxEl').scrollTop = 0; // v0.28: every window opens at its top
    modalPause();
    /* done — closes the window, removes its handlers, resumes game speed and resolves with the value. */
    const done = victim => {
      const hold = !!(opt.keep && opt.keep(victim)); /* v0.57: a window that will reopen at once (e.g. results after Save) stays up — no flash of the arena */
      if (!hold && typeof MM !== 'undefined' && MM.fromMenu && $('#modal').classList.contains('full') && typeof transitCover === 'function') transitCover(1400); /* v0.41: no arena flash on the way back */
      CUR_MODAL = null;
      $('#mClose').classList.remove('saveq');
      $('#mClose').textContent = '×';
      if (!hold) {
        document.body.classList.remove('modal-open');
        $('#modal').hidden = true;
        $('#modal').classList.remove('full');
      }
      setTimeout(modalResume, 80);
      setTimeout(() => {
        try {
          if (typeof mmAfterClose === 'function') mmAfterClose();
        } catch (e) {}
      }, 420);
      $('#mReturn').hidden = true;
      $('#mboxEl').onclick = null;
      document.removeEventListener('keydown', esc_);
      $('#mClose').hidden = true;
      $('#mPeek').hidden = true;
      res(victim);
    };
    /* esc_ — Escape closes the window when it has a close value. */
    const esc_ = e => {
      if (e.key === 'Escape' && closeB) {
        e.preventDefault();
        done(closeB.value);
      }
    };
    $('#mClose').hidden = !closeB;
    $('#mClose').onclick = e => {
      e.stopPropagation();
      if (closeB) done(closeB.value);
    };
    document.addEventListener('keydown', esc_);
    // windows that need an answer can be minimised to look at the board, then reopened
    $('#mPeek').hidden = !!closeB;
    $('#mPeek').onclick = e => {
      e.stopPropagation();
      $('#modal').hidden = true;
      const r = $('#mReturn');
      r.textContent = _T('Back to: ') + $('#mTitle').textContent;
      r.hidden = false;
      r.onclick = () => {
        r.hidden = true;
        $('#modal').hidden = false;
      };
    };
    $('#mboxEl').onclick = e => {
      const el = e.target.closest('[data-mi]');
      if (!el || el.disabled) return;
      done(all[+el.dataset.mi].value);
    };
    CUR_MODAL = {
      done,
      closeB,
      harmless: !!closeB && (opt.close !== undefined || LBLRX('Close|Look at the board', 1).test(String(closeB.label)))
    };
    if (opt.onOpen) opt.onOpen(done);
    requestAnimationFrame(() => {
      $('#mBody').scrollTop = 0;
    });
    const f = $('#mboxEl').querySelector('button:not([disabled])[data-mi]');
    if (f) f.focus({
      preventScroll: true
    });
  });
  modalHealOrphan();
  const pr = modalQueue.then(run);
  modalQueue = pr.catch(() => {});
  return pr;
}
/* distModal — dialog to spread n HP or AP over body locations (7 max each). Auto uses cpuHealPlan for HP, or fills armored locations first in HEAL_ORDER for AP. Resolves with {location: amount}. */
function distModal(player, n, why, kind) {
  const plan = {};
  LOCS.forEach(l => plan[l] = 0);
  /* cap — room left in a location before it reaches 7. */
  const cap = l => kind === 'hp' ? 7 - player.hp[l] : 7 - player.ap[l];
  const okLoc = l => player.hp[l] > 0 && cap(l) > 0;
  const left = () => n - LOCS.reduce((s, l) => s + plan[l], 0);
  /* body — renders the distribution rows and the amount left to assign. */
  const body = () => `<p>${_T`Distribute <b>${n} ${kind === 'hp' ? 'HP' : 'AP'}</b> from ${why}. Put it all in one location or spread it. Nothing can exceed 7.`}</p>
   <div class="dist">${LOCS.map(l => `<span>${sideBadge(l)} ${LOCN[l]} <span style="color:var(--dim);font:12px var(--mono)">${kind === 'hp' ? player.hp[l] : player.ap[l]} → ${(kind === 'hp' ? player.hp[l] : player.ap[l]) + plan[l]}</span></span><button class="btn" type="button" data-d="-" data-l="${l}" ${plan[l] ? '' : 'disabled'} aria-label="${_T`Remove from ${LOCN[l]}`}">−</button><span class="v">${plan[l]}</span><button class="btn" type="button" data-d="+" data-l="${l}" ${okLoc(l) && plan[l] < cap(l) && left() > 0 ? '' : 'disabled'} aria-label="${_T`Add to ${LOCN[l]}`}">+</button>`).join('')}</div>
   <p style="margin-top:10px">${_T`Left to assign: <b id="distLeft">${left()}</b>`}</p>`;
  return askW(player, kind === 'hp' ? 'distHP' : 'distAP', kind === 'hp' ? _T('Distribute health') : _T('Distribute armor'), body(), [{
    label: _T('Auto: head, chest, arms, legs'),
    value: 'auto'
  }, {
    label: _T('Confirm'),
    value: 'ok',
    primary: 1
  }], {
    onOpen: () => {
      const box = $('#mBody');
      box.onclick = e => {
        const b = e.target.closest('[data-d]');
        if (!b || b.disabled) return;
        const l = b.dataset.l;
        plan[l] += b.dataset.d === '+' ? 1 : -1;
        box.innerHTML = body();
      };
    }
  }).then(victim => {
    $('#mBody').onclick = null;
    if (victim === 'auto') {
      if (kind === 'hp') return cpuHealPlan(player, n);
      const pl = {};
      LOCS.forEach(l => pl[l] = 0);
      let k = n;
      for (const l of HEAL_ORDER) {
        while (k > 0 && okLoc(l) && pl[l] < cap(l) && player.ap[l] > 0) {
          pl[l]++;
          k--;
        }
      }
      for (const l of HEAL_ORDER) {
        while (k > 0 && okLoc(l) && pl[l] < cap(l)) {
          pl[l]++;
          k--;
        }
      }
      return pl;
    }
    return plan;
  });
}

/* ================= HUMAN MENUS ================= */
/* openMarket — the human market window (the sutler's stall): unlock for 3 CF, then buy weapon or armor levels 1-3 until closed. TWEAK: the sutler names. */
async function openMarket(player) {
  const vetOn = weak(player, 'tax'); /* v0.74: Old debts are paid as 1 coin OR 1 CF (the player's choice; a CPU pays with what it has more of) */
  if (vetOn && player.cpu) player.taxPref = player.cf > player.coin ? 'cf' : 'coin';
  // v0.34 THE SUTLER'S STALL: the market is a proper stall now — striped awning, plank shelves,
  // the PRINTED cards racked face-up in their slots, the deck face-down beside them. Same rules,
  // same die; it just finally looks like a place a gladiator would spend coin between rounds.
  const sutler = [_T('Barbatus'), _T('Mercator Felix'), _T('Old Vibius'), _T('Naso the sutler'), _T('Crassus Minor'), _T('the widow Tertia')][Math.abs(S && S.seed || 0) % 6]; // one sutler per event — he remembers you
  for (;;) {
    const m = S.market;
    const vetCF = vetOn && player.taxPref === 'cf' ? 1 : 0,
      vet = vetOn && !vetCF ? 1 : 0;
    const RM = ['Ⅰ', 'Ⅱ', 'Ⅲ'];
    /* shelf — one market shelf: the three face-up card slots plus the face-down deck for a level. */
    const shelf = (kind, lv) => {
      const M = m[kind][lv];
      const slots = M.slots.map((k, i) => `<span class="slotwrap"><span class="slotn">${i + 1}</span>${k ? cardHTML((kind === 'w' ? 'w:' : 'a:') + k, 'sm') : '<span class="cardback mtEmpty">✕</span>'}</span>`).join('');
      const fd = `<span class="slotwrap"><span class="slotn">4</span><span class="cardback" title="${_T`${M.deck.length} card${M.deck.length === 1 ? '' : 's'} face-down in the level ${lv} deck`}">🏛<small>×${M.deck.length}</small></span></span>`;
      return `<div class="shelf"><div class="shelf-hd">${_T`<b>LEVEL ${RM[lv - 1]}</b>`}<span class="shelf-price">${coinAmt87(purchaseCost(player, lv) + vet)}</span></div><div class="shelf-slots">${slots}${fd}</div></div>`;
    };
    const notes = [vetOn ? _T`⚖ Old debts: +1 ${vetCF ? 'CF' : _T('coin')} per purchase` : '', player.discount ? _T`％ Discount: ${coinAmt87('−'+(player.discount))} this turn` : '', player.mchoice ? _T('☝ Choose: pick your slot, no die') : ''].filter(Boolean);
    const body = `<div class="stall">
      <div class="stall-awn"></div>
      <div class="stall-sign">${_T`<span>⚖ MERCATVS FLAVII ⚖</span>`}<span class="rc-sub">${_T`the market die (1-4) picks the slot · re-roll ${coinAmt87(2)}`}</span></div>
      <div class="stall-body">
        <div><div class="shelfcol-hd">${_T`🗡 The weapon racks`}</div>${[3, 2, 1].map(lv => shelf('w', lv)).join('')}</div>
        <div><div class="shelfcol-hd">${_T`🛡 The armor shelves`}</div>${[3, 2, 1].map(lv => shelf('a', lv)).join('')}</div>
      </div>
      <div class="stall-foot">${_T`<span>${typeof specFaceSVG === 'function' ? specFaceSVG({
      skin: '#d8a47a',
      hair: '#8a7a60',
      beard: true,
      robe: '#7a5a2a'
    }) : '👤'} <b>${esc(sutler)}</b> eyes your purse</span>`}<span class="stall-purse">${_T`<b>${coinAmt87(player.coin)}</b> · <b>${cfAmt87(player.cf)}</b>${player.market ? _T(' · <b style="color:var(--gold2)">stall open</b>') : ''}`}</span></div>
      ${player.market ? '' : `<div class="stall-lock"><div><div style="font-size:30px">🔒</div>${_T`<b>The shutters are up.</b>`}<br><span class="rc-sub">${_T`3 Crowd Favor opens the stall for this turn — then buy as often as your coin allows.`}</span></div></div>`}
    </div>${notes.length ? `<p class="rc-sub" style="margin:6px 0 0">${notes.join(' · ')}</p>` : ''}${hint('market')}`;
    const btns = [];
    if (!player.market) btns.push({
      label: _T('Unlock market'),
      sub: cfAllowed() ? cfAmt87(3) : _T('Crowd Favor is locked'),
      value: 'unlock',
      disabled: player.cf < 3 || !cfAllowed(),
      primary: 1
    });else {
      for (const lv of [1, 2, 3]) btns.push({
        label: _T`Weapon LV ${lv}`,
        sub: _T`${coinAmt87(purchaseCost(player, lv) + vet)}${vetCF ? ` + ${cfAmt87(1)}` : ''}`,
        value: 'w' + lv,
        disabled: player.coin < purchaseCost(player, lv) + vet || vetCF && player.cf < 1
      });
      for (const lv of [1, 2, 3]) btns.push({
        label: _T`Armor LV ${lv}`,
        sub: _T`${coinAmt87(purchaseCost(player, lv) + vet)}${vetCF ? ` + ${cfAmt87(1)}` : ''}`,
        value: 'a' + lv,
        disabled: player.coin < purchaseCost(player, lv) + vet || vetCF && player.cf < 1
      });
    }
    if (player.market && vetOn) btns.push({
      label: vetCF ? _T('⚖ Pay the +1 in coin instead') : _T('⚖ Pay the +1 in CF instead'),
      sub: _T('Veteranus old debts: every buy costs +1'),
      value: 'taxswap'
    });
    btns.push({
      label: _T('Close market'),
      value: 'close'
    });
    const v = await askW(player, 'market', _T('Market of Flavius'), body, btns, {
      wide: 1
    });
    if (v === 'close' || !v) break;
    if (v === 'taxswap') {
      player.taxPref = vetCF ? 'coin' : 'cf';
      continue;
    }
    if (v === 'unlock') {
      player.cf -= 3;
      player.market = true;
      log(_T`${nm(player)} spends ${cfAmt87(3)} to unlock the market.`);
      continue;
    }
    const kind = v[0],
      lv = +v[1];
    player.coin -= purchaseCost(player, lv) + vet;
    if (vetCF) player.cf -= 1;
    coinLog(player, -(purchaseCost(player, lv) + vet), _T('market purchases'));
    stat(player, 'buy');
    crowdReact('buy', {
      p: player
    });
    log(_T`${nm(player)} buys at level ${lv}.`);
    const key = await marketRoll(player, kind, lv);
    if (kind === 'w') await gainWeapon(player, key);else if (key) await gainArmorPiece(player, key);
    checkMandata(player);
    render();
  }
}
/* openCrowd — the Crowd Favor shop: market unlock 3 CF, key 5, arena card 5, elixir 8, AP token 8, or 10 coin for 2 CF.
   TWEAK: the prices, but each appears twice (label and deduction), so change both together. */
async function openCrowd(player) {
  for (;;) {
    if (!cfAllowed()) return;
    const opts = [{
      label: _T('Unlock market for this turn'),
      sub: cfAmt87(3),
      value: 'mk',
      disabled: player.cf < 3 || player.market || !!EV().noMarket
    }, {
      label: _T('Arena Key'),
      sub: cfAmt87(5),
      value: 'key',
      disabled: player.cf < 5
    }, {
      label: _T('Arena card'),
      sub: cfAmt87(5),
      value: 'card',
      disabled: player.cf < 5 || !canDraw()
    }, {
      label: _T('Health Elixir token (+4 HP)'),
      sub: cfAmt87(8),
      value: 'el',
      disabled: player.cf < 8
    }, {
      label: _T('AP Upgrade token (+3 AP)'),
      sub: cfAmt87(8),
      value: 'ap',
      disabled: player.cf < 8
    }, {
      label: _T`Discard ${coinAmt87(10)} for ${cfAmt87(2)}`,
      sub: coinAmt87(10),
      value: 'dc',
      disabled: player.coin < 10
    }, {
      label: _T('Close'),
      value: 'close'
    }];
    const v = await askW(player, 'crowd', _T('Crowd Favor'), `<p>${_T`Crowd Favor is spent in Phase 3. If it ever drops below zero, you are eliminated. You have <b>${cfAmt87(player.cf)}</b> and <b>${coinAmt87(player.coin)}</b>.`}</p>`, opts);
    if (v === 'close' || !v) break;
    if (v === 'mk') {
      player.cf -= 3;
      player.market = true;
      log(_T`${nm(player)} spends ${cfAmt87(3)} to unlock the market.`);
    }
    if (v === 'key') {
      player.cf -= 5;
      player.keys++;
      log(_T`${nm(player)} buys an Arena Key.`);
    }
    if (v === 'card') {
      player.cf -= 5;
      await drawArena(player);
    }
    if (v === 'el') {
      player.cf -= 8;
      player.items.push(mkOffer('elix4'));
      log(_T`${nm(player)} buys a Health Elixir token.`);
    }
    if (v === 'ap') {
      player.cf -= 8;
      player.items.push(mkOffer('ap3'));
      log(_T`${nm(player)} buys an AP Upgrade token.`);
    }
    if (v === 'dc') {
      player.coin -= 10;
      coinLog(player, -10, _T('thrown to the crowd'));
      player.cf += 2;
      log(_T`${nm(player)} throws ${coinAmt87(10)} to the crowd (${cfAmt87('+2')}).`);
    }
    render();
    if (S.over || !player.alive) break;
  }
}
/* openTrade — human trade window: pick a gladiator in range, then trade, gift, or propose / break a truce. CPUs answer via cpuAcceptsTrade / cpuAcceptsTruce; humans get a dialog. */
async function openTrade(player) {
  const partners = tradePartners(player);
  const qid = await askW(player, 'tradeMenu', _T('Trade or truce'), `<p>${_T`Trading is a one-to-one exchange with a gladiator within 4 tiles. A truce is a verbal pact with no penalty for breaking it.`}</p>`, partners.map(other => ({
    label: other.name,
    sub: _T`${other.cpu ? 'CPU' : _T('player')} · ${cheb(player, other)} tiles away${inTruce(player, other) ? _T(' · in truce') : ''}`,
    value: other.id
  })).concat([{
    label: _T('Cancel'),
    value: null
  }]));
  if (qid == null) return;
  const q = S.players[qid];
  const what = await askX(player, 'tradeWith', { q }, _T`With ${q.name}`, `<p>${_T`What would you like to propose?`}</p>`, [{
    label: _T('Propose a trade'),
    value: 'trade',
    primary: 1
  }, {
    label: _T('Give a gift'),
    sub: _T('hand over an item, coin or weapon'),
    value: 'gift'
  }, {
    label: inTruce(player, q) ? _T('Break the truce') : _T('Propose a truce'),
    value: 'truce',
    disabled: (!!EV().noTruce || !!S.truceGone) && !inTruce(player, q),
    sub: S.truceGone && !inTruce(player, q) ? _T('no more truces this event') : S.tutorial && !inTruce(player, q) ? _T('Flavius will not allow it in a lesson') : undefined
  }, {
    label: _T('Cancel'),
    value: null
  }]);
  if (what === 'truce') {
    if (inTruce(player, q)) {
      S.truces.delete(truceKey(player.id, q.id));
      log(_T`${nm(player)} ends the truce with ${nm(q)}.`);
      return;
    }
    let ok;
    if (q.cpu) ok = cpuAcceptsTruce(q, player);else ok = await hsAsk(q, () => askX(q, 'truceAsk', { from: player }, _T`${q.name}: truce offer`, `<p>${_T`${typeof truceWho==='function'?truceWho(player):player.name} proposes a truce. Accept?`}</p>`, [{
      label: _T('Accept'),
      value: 1,
      primary: 1
    }, {
      label: _T('Refuse'),
      value: 0
    }]));
    if (ok) {
      makeTruce(player, q);
    } else log(_T`${nm(q)} refuses the truce.`);
    return;
  }
  if (what === 'gift') {
    const mine = tradeables(player);
    if (!mine.length) return;
    const gi = await askX(player, 'gift', { q }, _T`Gift to ${q.name}`, `<p>${_T`Choose what to give. Allies remember generosity.`}</p>`, mine.map((x, i) => ({
      label: x.label,
      value: i
    })).concat([{
      label: _T('Cancel'),
      value: null
    }]));
    if (gi == null) return;
    doGift(player, q, mine[gi]);
    if (q.cpu) think(q, pickOne([_T('Gratias, friend.'), _T('I will not forget this.'), _T('The gods smile on you.')]), 'gift');
    return;
  }
  if (what !== 'trade') return;
  const mine = tradeables(player),
    theirs = tradeables(q);
  if (!mine.length || !theirs.length) {
    await askW(player, 'tradeNone', _T('Nothing to trade'), `<p>${_T`One of you has nothing tradeable.`}</p>`, [{
      label: 'OK',
      value: 1
    }]);
    return;
  }
  const gi = await askX(player, 'tradeGive', { q }, _T('You give…'), '', mine.map((x, i) => ({
    label: trade88Label(x, player),
    value: i
  })).concat([{
    label: _T('Cancel'),
    value: null
  }]));
  if (gi == null) return;
  const ti = await askX(player, 'tradeGet', { q }, _T('…and ask for'), `<p>${_T`${q.name} holds:`}</p>`, theirs.map((x, i) => ({
    label: trade88Label(x, q),
    value: i
  })).concat([{
    label: _T('Cancel'),
    value: null
  }]));
  if (ti == null) return;
  const give = mine[gi],
    get = theirs[ti];
  let ok;
  TRADE88 = { give, get, from: player, to: q }; /* v0.88: the offer window shows both sides (163-v88fix) */
  if (q.cpu) ok = cpuAcceptsTrade(q, give, get);else ok = await hsAsk(q, () => askX(q, 'tradeAsk', { from: player }, _T`${q.name}: trade offer`, `<p>${_T`${player.name} offers ${give.label} for your ${get.label}. Accept?`}</p>`, [{
    label: _T('Accept'),
    value: 1,
    primary: 1
  }, {
    label: _T('Refuse'),
    value: 0
  }]));
  if (ok) {
    doTrade(player, q, give, get);
  } else log(_T`${nm(q)} refuses the trade.`);
}
document.addEventListener('click', e => {
  if (e.target.closest('#btnSimEnd')) simToEnd();
});

/* v0.25 THE HORNS SOUND: a title card as every event begins — what it is, where, how many fight; the summa rudis in smaller type */
/* v0.45 THE EVENT BRIEFING — replaces the 3-second splash. It opens when the horns sound (the first turn waits
   for it), names the event, where, who fights, each round's rules and how the round ends, and how to WIN.
   The 📋 Event button on the top bar reopens it at any time. Settings → General can switch the opening one off. */
const END_TXT = {
  'npc4|elim1': _T('four beasts are slain, or one gladiator falls'),
  'alive2': _T('only two gladiators remain'),
  'alive1': _T('one gladiator (or side) is left standing'),
  allnpc: _T('every beast in the arena is slain or tamed'),
  commodus: _T('Commodus is dethroned'),
  eagle: _T('the Golden Eagles are carried to the gates'),
  exit2: _T('two gladiators have escaped through the gates'),
  lion1: _T('a lion has fallen'),
  race: _T('a chariot completes three laps'),
  rot20: _T('twenty rotations have passed'),
  rot10: _T('ten rotations have passed'),
  team1: _T('one team is left standing'),
  elim1: _T('the first gladiator falls'),
  npc: _T('enough beasts are slain'),
  rot: _T('enough rotations have passed'),
  cf: _T('a gladiator reaches the Crowd Favor target'),
  beasts: _T('every beast is slain or tamed'),
  survive: _T('the rotations run out — everyone standing wins')
};
const RULE_INFO = {
  pve: ['🐾', 'PvE', _T('beasts may be attacked'), _T('No PvE: beasts cannot be attacked this round')],
  pvp: ['⚔', 'PvP', _T('gladiators may attack each other'), _T('No PvP: gladiators cannot attack each other this round')],
  cf: ['👑', 'CF', _T('Crowd Favor can be spent (market, crowd purchases, the Eagle)'), _T('No CF: Crowd Favor cannot be SPENT this round — no market unlock, no crowd purchases, no Eagle redemption. You still earn it.')],
  ca: ['✦', _T('Abilities'), _T('class abilities work'), _T('No class abilities this round')]
};
/* roundRules — which of PvE, PvP, CF and abilities a round allows; live uses the current CF state (e.g. Commodus in the arena). */
function roundRules(roundDef, live) {
  const r = {
    pve: !!roundDef.pve,
    pvp: !!roundDef.pvp,
    cf: live ? cfAllowed() : !!roundDef.cf,
    ca: !!roundDef.ca
  };
  return r;
}
/* briefingHTML — the event briefing: name, place, gladiators, each round's rules, end condition and reward, and how to win. */
function briefingHTML() {
  const ev = EV();
  const L = LOCATIONS[S.locIdx];
  const n = S.players.length;
  const teams = ev.teams || ev.coop ? [...new Set(S.players.map(player => player.team))].length : 0;
  const rows = ev.rounds.map((roundDef, i) => {
    const on = i === S.ri && S.phase !== 'setup';
    const rr = roundRules(roundDef, on);
    const zs = ZONES[roundDef.zone] ? ZONES[roundDef.zone][1] - ZONES[roundDef.zone][0] + 1 : 13;
    const chips = Object.keys(RULE_INFO).map(k => `<span class="rchip ${rr[k] ? 'yes' : 'no'}" title="${esc(rr[k] ? RULE_INFO[k][2] : RULE_INFO[k][3])}">${rr[k] ? '' : '🚫 '}${RULE_INFO[k][0]} ${RULE_INFO[k][1]}</span>`).join('');
    const rw = roundDef.reward || {};
    const rwTxt = [rw.win ? _T`the winner takes ${cfAmt87(rw.win)}` : '', rw.coin ? coinAmt87('+'+(rw.coin)) : '', rw.cf ? cfAmt87('+'+(rw.cf)) : '', rw.cards ? _T`${rw.cards} cards` : ''].filter(Boolean).join(' · ');
    return `<div class="brround ${on ? 'on' : ''} ${i < S.ri ? 'done' : ''}"><div class="brhd">${_T`<b>Round ${i + 1} · ${esc(roundDef.n)}</b>${on ? '<em>now</em>' : i < S.ri ? '<em>done</em>' : ''}`}<span class="rc-sub">${_T`${zs}×${zs} zone`}</span></div><div class="brchips">${chips}</div><div class="brend">${_T`Ends when <b>${esc(END_TXT[roundDef.end] || roundDef.end)}</b>${rwTxt ? ` <span class="rc-sub">· ${rwTxt}</span>` : ''}`}</div></div>`;
  }).join('');
  const last = ev.rounds[ev.rounds.length - 1];
  const how = ev.teams || ev.coop ? _T`Be the side still standing when <b>${esc(END_TXT[last.end] || last.end)}</b>.` : _T`Survive every round. The event is won when <b>${esc(END_TXT[last.end] || last.end)}</b>${last.reward && last.reward.win ? _T` — worth <b>${cfAmt87(last.reward.win)}</b>` : ''}. Crowd Favor decides your Fate at the end.`;
  const glads = S.players.map(player => `<span class="brglad ${player.alive ? '' : 'out'}" style="--pc:${player.color}"><b>${esc(player.name)}</b> ${esc(CLASSES[player.cls] ? CLASSES[player.cls].name : '')}${teams ? _T(' · Team ') + esc(String(player.team)) : ''} · ${player.cpu ? 'CPU' : S.hotseat ? '🎮 ' + (typeof hsYou === 'function' ? hsYou(player) : _T('player')) : 'you'}${player.alive ? '' : player.exited ? ' · exited' : ' · ✝'}</span>`).join('');
  return `<div class="brief"><div class="brtop">${cardHTML('e:' + S.evKey, 'md') || ''}<div><div class="ei-tag">${esc(ev.tag || ev.short || '')}${S.fest ? ' · ' + esc(festName(S.fest.kind)) : ''}${S.missio ? _T(' · Missio') : ''}</div>
    <div class="brname">${esc(ev.n)}</div><div class="rc-sub">${_T`📍 ${esc(L ? L.n : '')} · ⚔ ${n} gladiator${n === 1 ? '' : 's'}${teams ? _T` in ${teams} ${ev.coop ? _T('as one side') : _T('teams')}` : ''}${S.spect && S.spect.length ? _T` · 🏟 ${S.spect.filter(x => !x.gone).length}K spectators in the stands` : ''}${ev.sr ? _T` · Summa rudis: ${esc(ev.sr)}` : ''}`}</div>
    ${ev.blurb ? `<p style="margin:6px 0 0">${esc(ev.blurb)}</p>` : ''}<div class="brhow">${_T`🏆 <b>How to win.</b> ${how}`}</div></div></div>
    <h4 class="secth">${_T`The rounds`}</h4><div class="brrounds">${rows}</div>
    <h4 class="secth">${_T`On the sand`}</h4><div class="brglads">${glads}</div>
    <p class="rc-sub" style="margin-top:8px">${_T`🚫 marks what is <b>not allowed</b> in that round — hover a chip for the full rule. Reopen this any time with <b>📋 Event</b> on the top bar.`}</p></div>`;
}
/* eventBriefing — opens the briefing window (at the start, or from the Event button). Falls back to the splash in sims, tutorials, when switched off, or if another window stays open (waits up to 1.5 s). */
async function eventBriefing(opening) {
  if (HEADLESS || !S || S.phase === 'setup' && !opening) return;
  const want = typeof SETTINGS === 'undefined' || SETTINGS.briefing === true || SETTINGS.briefing !== false && !navigator.webdriver; /* automated runs boot the old way unless they ask for it */
  if (opening && (S.sim || S.tutorial || !want || typeof MTUT !== 'undefined' && MTUT.on)) {
    eventIntroSplash();
    return;
  }
  if (opening) {
    const G = S;
    for (let i = 0; i < 15 && modalBusy(); i++) await new Promise(r => setTimeout(r, 100));
    if (G !== S) return;
    if (modalBusy()) {
      eventIntroSplash();
      return;
    }
  }
  if (typeof sfx === 'function' && opening) sfx('cheer');
  await modal(opening ? _T('📋 The briefing') : _T('📋 This event'), briefingHTML(), [{
    label: opening ? _T('⚔ To the sand') : _T('Back to the sand'),
    value: 1,
    primary: 1
  }], {
    wide: true,
    close: 1
  });
}
/* eventIntro — old entry point; just shows the splash. */
function eventIntro() {
  eventIntroSplash();
}
/* eventIntroSplash — shows the event title card over the arena; click it or wait for it to fade. TWEAK: display time (1800 ms on fast speed, 3400 ms otherwise). */
function eventIntroSplash() {
  const ev = EV();
  const L = LOCATIONS[S.locIdx];
  const wrap = cv && cv.parentElement;
  if (!wrap) return;
  const old = document.getElementById('evIntro');
  if (old) old.remove();
  const n = S.players.length;
  const d = document.createElement('div');
  d.id = 'evIntro';
  d.className = 'evintro';
  d.innerHTML = `<div class="ei-card">${cardHTML('e:' + S.evKey, 'md') || ''}<div class="ei-txt"><div class="ei-tag">${esc(ev.tag || ev.short || '')}</div><div class="ei-name">${esc(ev.n)}</div><div class="ei-where">${_T`📍 ${esc(L ? L.n : '')} <span>·</span> ⚔ ${n} gladiator${n === 1 ? '' : 's'}`}</div></div></div>`;
  d.onclick = () => d.remove();
  wrap.appendChild(d);
  setTimeout(() => {
    d.classList.add('out');
    setTimeout(() => d.remove(), 700);
  }, SPEED === 'fast' ? 1800 : 3400);
}
document.addEventListener('click', e => {
  if (e.target.closest('#btnEvInfo,.rulechip')) {
    if (!S || S.phase === 'setup') {
      mToastSafe(_T('No event on the sand yet — sound the horns from New event.'));
      return;
    }
    if (!modalBusy()) eventBriefing(false);
  }
});

/* v0.41: a gladiator in the tunnels is not on the sand — the chosen exit shows a pulsing ring in their color */
/* drawUnderground — note: the ring and name use the class color (CLASSES[cls].color), not the player color. TWEAK: 1600 ms pulse, alpha .35 +/- .35, ring size 0.34 TW. */
function drawUnderground(player) {
  const m = center(player.r, player.c);
  const ph = performance.now() % 1600 / 1600;
  const col = CLASSES[player.cls] && CLASSES[player.cls].color || '#c9a458';
  ctx.save();
  ctx.strokeStyle = col;
  ctx.globalAlpha = 0.35 + 0.35 * Math.sin(ph * Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ell(m.x, m.y, TW * 0.34, TW * 0.17);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = col;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⬇ ' + String(player.name).split(' ')[0], m.x, m.y - TW * 0.26);
  ctx.restore();
}
