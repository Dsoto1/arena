'use strict';
// Offline only. Plan from the recorded seats, never from their display names.
const assert=require('node:assert/strict');
const {join,resolve}=require('node:path');
const {existsSync,mkdirSync,readFileSync}=require('node:fs');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=resolve(__dirname,'..');

// Module 436 gives each printed class a source actor and hand kit.
// Only add a fit here once the body, grip and action have been authored.
const kits=new Map([
  ['soldier',  {actor:'decimus', weapon:'gladius'}],
  ['amazonia', {actor:'tullia',  weapon:'axe',femaleOnly:true}],
  ['slave',    {actor:'don',     weapon:'trident'}],
  ['royalty',  {actor:'varinius',weapon:'pugio'}],
  ['hero',     {actor:'thraex',  weapon:'sica',shield:'thracian'}],
  ['veteranus',{actor:'cato',    weapon:'rudis'}],
  ['venatore', {actor:'trajan',  weapon:'hasta'}],
  ['damnatio', {actor:'damnatio',weapon:'sling'}]
]);
const reserved=new Set([...Array.from(kits.values(),k=>k.actor),'aulus','cassius','guardless',
  'con','nul','aux','prn','constructor','prototype','self','undefined']);

function first(p){return p.name.trim().split(/\s+/)[0].toLowerCase()}
function tagFor(p,players){
  const stem=first(p);
  if(/^[a-z]{2,30}$/.test(stem)&&!reserved.has(stem)&&players.filter(s=>first(s)===stem).length===1)return stem;
  // Never put untrusted text or paths from the tape into filenames.
  const digest=createHash('sha256').update(JSON.stringify([p.gid,p.id,p.cls,p.fem,p.color,p.look.skin,p.look.hair])).digest('hex');
  return 'generated-'+digest.slice(0,16);
}

function fit(p,players){
  const kit=kits.get(p.cls);
  assert(kit,'Unsupported Manager class '+p.cls);
  assert.equal(p.actor,kit.actor,'Inconsistent class and recorded source actor for '+p.name);
  assert.equal(typeof p.fem,'boolean','Missing sex for '+p.name);
  assert(p.look&&typeof p.look==='object','Missing creator look for '+p.name);
  assert.equal(p.look.fem??false,p.fem,'Recorded sex and creator look disagree for '+p.name);
  assert(p.fem||!kit.femaleOnly,'No fitted male '+p.cls+' rig for '+p.name);
  // The original Soldier fit uses Tullia's gladius rig. Other female
  // classes use their own hand geometry and a Tullia refit on that skeleton.
  const model=p.fem&&p.cls==='soldier'?'tullia':kit.actor;
  const {skin,hair}=p.look,dye=p.color;
  for(const hex of [skin,hair,dye])assert.match(hex,/^#[a-f\d]{6}$/i,'Invalid palette for '+p.name);
  return {model,kit,stem:tagFor(p,players),palette:{skin,hair,dye}};
}

function loadout(p,s,kit){
  for(const key of ['name','gid','cls','actor','fem','generated','color']){
    if(s[key]!==undefined)assert.equal(s[key],p[key],'Changed '+key+' in seat '+p.id);
  }
  if(s.look!==undefined)assert.deepEqual(s.look,p.look,'Changed creator look for '+p.name);
  assert(Number.isInteger(s.mask)&&s.mask>=0&&s.mask<=15,'Invalid injury mask for '+p.name);
  assert(s.R===kit.weapon||s.R===null,'Unfitted right weapon '+s.R+' for '+p.name);
  assert(s.L===null||(kit.shield&&s.L===kit.shield),'Unfitted offhand '+s.L+' for '+p.name);
  assert(Number.isInteger(s.shield)&&s.shield>=0&&Boolean(s.shield)===Boolean(s.L),'Invalid shield state for '+p.name);
  // A severed arm already suppresses its equipment in draw.cjs. A dropped
  // weapon or broken shield on an intact arm needs a separate sheet.
  const empty=!(s.mask&2)&&s.R===null;
  const unguarded=kit.shield&&!(s.mask&1)&&s.L===null;
  const guard=!!kit.shield&&!unguarded;
  const suffix=(empty?'-empty':'')+(unguarded?'-guardless':'');
  return {empty,guard,suffix};
}

function plan(tape,index){
  assert.equal(tape.pair,'manager');
  const players=tape.initial.players;
  assert.equal(players.length,2,'This renderer requires two facing seats');
  for(const p of players){
    assert(p.generated===true&&typeof p.gid==='string'&&p.gid.trim(),'Expected a generated gladiator ID');
    assert(typeof p.name==='string'&&p.name.trim(),'Missing gladiator name');
  }
  assert.equal(new Set(players.map(p=>p.gid)).size,players.length,'Duplicate gladiator ID');
  const states=[tape.initial,...tape.events.map(e=>e.after)].map(state=>{
    const bySeat=new Map(state.players.map(s=>[s.id,s]));
    assert(state.players.length===2&&bySeat.has(0)&&bySeat.has(1),'Expected one gladiator in each seat 0 and 1');
    return bySeat;
  });
  const jobs=[];
  for(const side of [0,1]){
    const p=states[0].get(side);
    const {model,kit,stem,palette}=fit(p,players);
    const variants=new Map();
    // Only uninterrupted losses from before the match remain treated.
    // Once a limb regrows it can never rejoin this set during this match.
    let treated=p.mask;
    for(const state of states){
      const s=state.get(side);
      const {empty,guard,suffix}=loadout(p,s,kit);
      treated&=s.mask;
      const fresh=s.mask&~treated;
      const tag=stem+suffix+(fresh?'-fresh'+fresh:'');
      if(index)index[side].push(tag+'-'+s.mask);
      if(!variants.has(tag)){
        // For this tag the fresh bits never vary. Later masks can drop
        // treated bits, so the first entry covers every mask in the group.
        const opts={entry:treated,side,weapon:kit.weapon,...palette,guard,empty,order:[]};
        if(p.fem&&model!=='tullia')opts.fem=true;
        variants.set(tag,{model,tag,opts});
      }
      const {order}=variants.get(tag).opts;
      if(!order.includes(s.mask))order.push(s.mask);
    }
    jobs.push(...variants.values());
  }
  return jobs;
}

// A session loads its source sculpt once. Every sheet keeps its own mask
// list, treatment and gear flags. Never share a rig between the two seats.
function sessions(jobs){
  const seats=new Map();
  for(const {model,tag,opts} of jobs){
    if(!seats.has(opts.side))seats.set(opts.side,{model,tag,opts,variants:[]});
    const group=seats.get(opts.side);
    assert.equal(model,group.model,'Conflicting models for seat '+opts.side);
    for(const key of ['skin','hair','dye','weapon','fem']){
      assert.equal(opts[key],group.opts[key],'Conflicting '+key+' for seat '+opts.side);
    }
    group.variants.push({tag,opts});
  }
  return [...seats.values()].map(({model,tag,opts,variants})=>({
    model,tag,opts:variants.length===1?opts:{...opts,variants}
  }));
}

function indexFor(tape){
  const variants=[[],[]];
  plan(tape,variants);
  const sheets=[...new Set(variants.flat())];
  return {hash:tape.hash,seats:variants.map(seq=>seq.map(name=>sheets.indexOf(name))),sheets};
}
plan.indexFor=indexFor;

if(require.main===module){
  const file=process.argv.slice(2).find(a=>!a.startsWith('--'))||join(root,'../../cast/manager.json');
  const tape=JSON.parse(readFileSync(file,'utf8')),jobs=plan(tape);
  const env={...process.env,OUT:resolve(process.env.OUT||join(root,'../../cast'))};
  console.log(JSON.stringify(jobs));
  if(!process.argv.includes('--check')&&!process.argv.includes('--index-only')){
    for(const key of ['T','P','C','LIMBS'])assert(env[key]&&existsSync(env[key]),'Set '+key);
    mkdirSync(env.OUT,{recursive:true});
    for(const {model,tag,opts} of sessions(jobs)){
      const result=spawnSync(process.execPath,['session.cjs',model,tag,JSON.stringify(opts)],
        {cwd:root,stdio:'inherit',env});
      if(result.error)throw result.error;
      assert.equal(result.status,0,tag+' bake failed');
      for(const v of opts.variants||[{tag,opts}]){
        for(const mask of v.opts.order)for(const ext of ['json','webp']){
          const file=join(env.OUT,v.tag+'-'+mask+'.'+ext);
          assert(existsSync(file),'Missing generated sheet '+file);
        }
      }
    }
  }
  if(!process.argv.includes('--check')){
    require('node:fs').writeFileSync(join(env.OUT,'manager-seats.json'),JSON.stringify(indexFor(tape)));
  }
}
plan.sessions=sessions;
plan.isPrinted=id=>Array.from(kits.values()).some(k=>k.actor===id);
module.exports=plan;
