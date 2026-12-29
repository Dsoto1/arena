#!/usr/bin/env node
/* node check-limbs.cjs /path/to/arena > limbs.json
 * node check-limbs.cjs /path/to/arena --record > last-arm.json
 * The second command emits the unabridged duel for source/featured.cjs.
 * A real two-CPU game with the ordinary carry-in facility, then a separate
 * detached-state test of every limb combination. No browser, save or server.
 */
'use strict';
const path=require('node:path');
async function verify(recordOnly){
  const bits={larm:1,rarm:2,lleg:4,rleg:8};
  const lost=mask=>Object.keys(bits).filter(l=>mask&bits[l]);
  const maskOf=p=>Object.keys(bits).reduce((n,l)=>p.hp[l]<=0?n|bits[l]:n,0);
  const assert=(ok,m)=>{if(!ok)throw Error(m)};
  const status=p=>({
    id:p.id,name:p.name,mask:maskOf(p),alive:p.alive,
    head:p.hp.head>0,chest:p.hp.chest>0,hp:{...p.hp},ap:{...p.ap},
    R:p.wR?.key??null,L:p.wL?.key??null,shield:p.wL?.usesLeft??0
  });
  // Let the normal CPU duel run to completion. Only the documented
  // carry-over input changes. No callbacks supply damage, hit rolls or wins.
  const base=simEvent, startMasks=[1,13];
  let finish,initial,entry;
  const off=[
    BUS.on('turn.begin',()=>{if(!initial)initial=S.players.map(status)}),
    BUS.on('event.over',()=>{finish=S.players.map(status)})
  ];
  let game;
  try{
    simEvent=(cfg,opt)=>base({...cfg,seats:cfg.seats.map((p,i)=>({...p,severed:lost(startMasks[i])}))},opt);
    game=await runRomaGame(98,32,3);
  }finally{
    simEvent=base;
    off.forEach(f=>f());
  }
  const e=game.events.filter(e=>e.type==='attack').at(-1);
  assert(game.hash==='h3342671223'&&game.winner===1&&game.turns===19,'unexpected duel result');
  assert(initial.every((p,i)=>p.mask===startMasks[i]),'carry-in mismatch');
  assert(!finish[0].alive&&finish[0].mask===3&&finish[0].head&&finish[0].chest,'not a second-arm elimination');
  assert(finish[1].alive&&finish[1].mask===13&&finish[1].R==='gladius','wrong winner loadout');
  assert(e.side===1&&e.target===0&&e.loc==='rarm'&&e.weapon==='gladius'&&
    e.before.players[0].hpByLoc.rarm===2&&e.after.players[0].hpByLoc.rarm===0,'finishing blow changed');
  assert(game.events.every(x=>x.after.players.every(p=>p.mask===maskOf({hp:p.hpByLoc}))),
    'recorder mask mismatch');
  if(recordOnly)return game;
  const proof={seed:game.seed,hash:game.hash,turns:game.turns,winner:game.winner,reason:game.reason,
    approach:3,spectators:32,startMasks,initial,finish,
    lastAttack:{turn:e.after.turn,side:e.side,target:e.target,weapon:e.weapon,loc:e.loc,
      damage:e.damage,block:e.block,outcome:e.outcome,before:e.before.players.map(p=>({...p,hp:p.hpByLoc,ap:p.apByLoc,head:p.hpByLoc.head>0,chest:p.hpByLoc.chest>0})),after:finish}};
  // Now capture a clean, uninjured first turn for the independent checks.
  // Complete that simulation first, then exercise the rules on fresh copies
  // while its temporary Studio kits and custom event are still registered.
  const clone=(x,seen=new Map())=>{
    if(!x||typeof x!=='object')return x;
    if(seen.has(x))return seen.get(x);
    if(x instanceof Set)return new Set(x);
    if(x instanceof Map)return new Map(x);
    const dst=Array.isArray(x)?[]:{};
    seen.set(x,dst);
    for(const k of Object.keys(x))dst[k]=clone(x[k],seen);
    return dst;
  };
  const fighters={aulus:[],cassius:[]};
  const copy=BUS.on('turn.begin',()=>{if(!entry)entry=clone(S)});
  async function matrix(){
    const saved={S,HEADLESS,uid,RNG};
    HEADLESS=true;
    try{
      const damage=(p,l)=>hurt(p,l,p.hp[l],{type:'test'},'Limb check',{noShield:true,noCards:true,direct:true});
      // One surviving hand. A card may save it after a lethal hit.
      // A new arm grown later has no weapon, and can punch.
      for(const id of [0,1])for(const keep of ['larm','rarm']){
        S=clone(entry);
        const p=S.players[id],lostArm=keep==='larm'?'rarm':'larm';
        const hand=keep==='larm'?'wL':'wR',other=hand==='wL'?'wR':'wL';
        const weapon=p[hand],tag=p.name+' '+keep;
        p.diff='hard';
        await damage(p,lostArm);
        p.items.push({kind:'card',key:'elixir2'});
        await hurt(p,keep,p.hp[keep]+1,{type:'test'},'Elixir check',{noShield:true,direct:true});
        assert(p.alive&&p.hp[keep]===1&&p[hand]===weapon&&maskOf(p)===bits[lostArm],tag+' elixir');
        assert(!S.piles.some(x=>x.corpse&&x.owner===id),tag+' elixir corpse');
        const regrown=await FXF.hygeia({p});
        assert(regrown&&maskOf(p)===0&&p.hp[lostArm]===4&&!p[other]&&!p.ap[lostArm],tag+' regrowth');
        assert(attackSources({...p,attacks:0,armUses:{L:0,R:0}}).some(s=>
          s.arm===other[1]&&s.w===PUNCH),tag+' regrown hand');
      }
      for(const id of [0,1])for(let mask=0;mask<16;mask++){
        S=clone(entry);
        const p=S.players[id],q=S.players[1-id],original=entry.players[id];
        const tag=p.name+' '+mask;
        // Test legs first. After the second arm the game stops accepting hits.
        for(const l of ['lleg','rleg','larm','rarm'])if(mask&bits[l])await damage(p,l);
        const row=status(p),arms=armsAttached(p),living=(mask&3)!==3;
        assert(row.mask===mask&&p.alive===living&&isDead(p)===!living,tag+' life');
        assert(activePlayers().includes(p)===living,tag+' active');
        if(living)for(const vital of ['head','chest']){
          assert(isDead({...p,hp:{...p.hp,[vital]:0}}),tag+' vital '+vital);
        }
        const verifyPile=(actor,expected)=>{
          const piles=S.piles.filter(x=>x.owner===actor.id&&x.corpse);
          assert(piles.length===1,tag+' corpse count');
          const [pile]=piles;
          assert(pile.r===actor.r&&pile.c===actor.c&&!pile.retiredOut,tag+' corpse tile');
          for(const [loc,b] of Object.entries(bits)){
            assert(!!pile.sev[loc]===!!(expected&b),tag+' corpse anatomy '+loc);
          }
        };
        if(!living)verifyPile(p,mask);
        else{
          assert(!S.piles.some(x=>x.owner===p.id&&x.corpse),tag+' premature corpse');
          // Replay each vital loss separately on a fresh copy. The body should
          // keep the exact limbs the survivor had when the final hit arrived.
          const here=S,oldUid=uid,oldRng=RNG;
          try{
            for(const loc of ['head','chest']){
              S=clone(here);
              const fallen=S.players[id];
              await damage(fallen,loc);
              assert(!fallen.alive&&fallen.hp[loc]===0,tag+' lost '+loc);
              verifyPile(fallen,mask);
            }
          }finally{S=here;uid=oldUid;RNG=oldRng}
        }
        const loot=S.piles.filter(x=>x.owner===p.id).flatMap(x=>x.weapons);
        assert(loot.filter(w=>w.key==='severedArm').length===2-arms.length,tag+' arm drops');
        assert(loot.filter(w=>w.key==='severedLeg').length===2-legs(p),tag+' leg drops');
        for(const l of lost(mask))assert(p.ap[l]===0&&!p.pieces[l].length,tag+' armor '+l);
        for(const a of ['L','R']){
          const present=!(mask&bits[armLoc(a)]);
          assert(armAlive(p,a)===present,tag+' hand '+a);
          if(!present)assert(loot.some(w=>w.key===original['w'+a].key),tag+' hand drop '+a);
          assert(row[a]===(present?original['w'+a].key:null),tag+' gear '+a);
        }
        const normal=attacks=>attackSources({...p,attacks,armUses:{R:0,L:0}}).filter(src=>!src.thr);
        const sources=normal(0);
        const capacity=arms.length;
        assert(!normal(capacity).length,tag+' attack limit');
        // Thracian shields are defensive. A still-attached left arm does
        // not imply that its present kit actually grants a shield bash.
        const available=arms.filter(a=>a==='R'||id===1);
        assert(sources.map(s=>s.arm).join()===available.join(),tag+' attack sources');
        if(available.length)assert(normal(capacity-1).length>0,tag+' premature attack limit');
        assert(sources.every(a=>arms.includes(a.arm)),tag+' lost hand used');
        const movement=mvMax(p);
        const expected=1+Number(!(mask&4))+Number(!(mask&8))+Number(id===0&&!(mask&12));
        assert(movement===expected,tag+' movement '+movement);
        // Evaluate the engine's actual last-standing decision, not a derived
        // prediction. Only the detached opponent receives this test hit.
        if(living)await damage(q,'head');
        checkEnd();
        const eligible=!!S.pending?.winners?.includes(p);
        assert(eligible===living,tag+' eligibility');
        fighters[id?'cassius':'aulus'].push({...row,lost:lost(mask),eligible,
          movement:p.alive?movement:0,attackCapacity:capacity,attackHands:sources.map(s=>s.arm)});
      }
    }finally{S=saved.S;HEADLESS=saved.HEADLESS;uid=saved.uid;RNG=saved.RNG}
  }
  try{
    simEvent=async(cfg,opt)=>{
      const result=await base(cfg,opt);
      await matrix();
      return result;
    };
    const clean=await runRomaGame(6,32,3);
    assert(clean.hash==='h2286806110','baseline changed');
  }finally{copy();simEvent=base}
  return {bits,fighters,proof};
}
(async()=>{
  const root=path.resolve(process.argv[2]||'.');
  const {openSim}=require(path.join(root,'tools/node/sim.js'));
  const {runRomaGame}=require(path.join(root,'tools/plans/roma/source/engine.js'));
  const page=await openSim(path.join(root,'flavius-arena.html'));
  try{
    // Enrich only the recorder's own snapshot object in memory. Leave the
    // game and the original recorder untouched. Keep the numeric totals.
    let source=runRomaGame.toString();
    if(!source.includes('hpByLoc:')){
      const marker='hp:sum(p.hp)';
      if(!source.includes(marker))throw Error('Recorder snapshot changed');
      source=source.replace(marker,marker+',hpByLoc:{...p.hp},apByLoc:{...p.ap},mask:an100Lost(p).reduce((m,l)=>m|({larm:1,rarm:2,lleg:4,rleg:8})[l],0)');
    }
    page.ev(source);
    page.G.recordOnly=process.argv.includes('--record');
    page.ev('('+verify.toString()+')(window.recordOnly).then(r=>window.verifierResult=r,e=>window.verifierFailure=String(e.stack||e))');
    await page.until(()=>page.G.verifierResult||page.G.verifierFailure,120000);
    if(!page.G.verifierResult)throw Error(page.G.verifierFailure||'check timed out');
    if(page.errors.length)throw Error(page.errors.map(e=>e.message||e).join('\n'));
    process.stdout.write(JSON.stringify(page.G.verifierResult)+'\n');
  }finally{page.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
