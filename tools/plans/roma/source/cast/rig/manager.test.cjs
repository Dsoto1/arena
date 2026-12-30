'use strict';
// Pure planner tests. No game, art checkout, canvas, session worker or tape required.
const test=require('node:test');
const assert=require('node:assert/strict');
const plan=require('./manager.cjs');
const cases=[
  ['soldier','decimus','gladius',false],
  ['amazonia','tullia','axe',true],
  ['slave','don','trident',false],
  ['royalty','varinius','pugio',false],
  ['hero','thraex','sica',false,'thracian'],
  ['veteranus','cato','rudis',false],
  ['venatore','trajan','hasta',false],
  ['damnatio','damnatio','sling',false],
  ['soldier','decimus','gladius',true,null,'tullia']
];

function seat(id,[cls,actor,R,fem,L=null]){
  return {id,name:id?'Marcella Fortis':'Quintus Tertius',gid:'glad'+id,generated:true,
    cls,actor,R,fem,L,shield:L?3:0,mask:0,color:id?'#1100aa':'#da4522',
    look:{skin:id?'#ae7462':'#895421',hair:id?'#321b17':'#e6c085',...(fem?{fem}:null)}};
}
function fixture(a=cases[0],b=cases[1]){
  return {pair:'manager',initial:{players:[seat(0,a),seat(1,b)]},events:[]};
}
function add(tape,a={},b={}){
  const compact=tape.initial.players.map(({id,name,mask,R,L,shield})=>({id,name,mask,R,L,shield,...(id?b:a)}));
  tape.events.push({after:{players:compact.reverse()}});
}

const femaleFits=cases.slice(2,8).map(([cls,actor,weapon,,shield])=>[cls,actor,weapon,true,shield]);
for(const c of [...cases,...femaleFits])test(c[0]+' '+(c[3]?'female':'male')+' in either seat',()=>{
  const t=fixture(c,c);
  add(t,{mask:4},{mask:8});
  t.initial.players.reverse();
  const jobs=plan(t);
  assert.equal(jobs.length,4);
  for(const id of [0,1]){
    const [base,injured]=jobs.filter(job=>job.opts.side===id);
    const {opts,tag,model}=base,p=t.initial.players.find(p=>p.id===id);
    assert.equal(model,c[5]||c[1]);
    assert.equal(tag,id?'marcella':'quintus');
    assert.equal(opts.side,id);
    assert.equal(!!opts.fem,c[3]&&model!=='tullia');
    assert.equal(opts.weapon,c[2]);
    assert.equal(opts.guard,!!c[4]);
    assert.equal(opts.empty,false);
    assert.equal(opts.entry,0);
    assert.deepEqual(opts.order,[0]);
    const fresh=id?8:4;
    assert.deepEqual(injured,{model,tag:tag+'-fresh'+fresh,opts:{...opts,order:[fresh]}});
    assert.deepEqual([opts.skin,opts.hair,opts.dye],[p.look.skin,p.look.hair,p.color]);
  }
});

test('masks, regeneration, collapse and equipment changes use only recorded sheets',()=>{
  const t=fixture(cases[4],cases[7]);
  add(t,{shield:2},{mask:4});
  add(t,{L:null,shield:0},{mask:4,R:null});
  add(t,{L:null,shield:0,mask:1},{mask:12});
  add(t,{L:null,shield:0,mask:3,R:null},{mask:14,R:null});
  add(t,{mask:0},{mask:15,R:null});
  const jobs=plan(t);
  assert.deepEqual(jobs.map(j=>[j.tag,j.opts.order]),[
    ['quintus',[0]],['quintus-guardless',[0]],['quintus-fresh1',[1]],['quintus-fresh3',[3]],
    ['marcella',[0]],['marcella-fresh4',[4]],['marcella-empty-fresh4',[4]],
    ['marcella-fresh12',[12]],['marcella-fresh14',[14]],['marcella-fresh15',[15]]
  ]);
  assert.equal(jobs[1].opts.guard,false);
  assert.equal(jobs[6].opts.empty,true);
});

test('unsafe, duplicate and reserved names cannot overwrite a printed or peer sheet',()=>{
  for(const names of [['../escape','a/b'],['Cato Aurelius','Guardless'],['Pavo Rusticus','PAVO Caecus']]){
    const t=fixture();
    t.initial.players.forEach((p,i)=>p.name=names[i]);
    const jobs=plan(t);
    assert.notEqual(jobs[0].tag,jobs[1].tag);
    for(const j of jobs)assert.match(j.tag,/^generated-[a-f0-9]{16}$/);
    assert.deepEqual(plan(structuredClone(t)),jobs);
  }
});

test('reject missing IDs and inconsistent source data before starting workers',()=>{
  for(const mutate of [
    p=>p.gid=null,p=>p.gid='glad1',p=>p.generated=false,p=>p.id=2,p=>p.id=1,p=>p.name='',
    p=>p.actor='don',p=>p.cls='custom',p=>p.fem=0,p=>p.look.fem=true,p=>p.look.hair='',
    p=>p.color='orange',p=>p.shield=1,p=>p.mask=16,p=>p.mask=-1,p=>p.mask=2.5,
    p=>p.R='axe',p=>p.L='achilles',p=>delete p.R
  ]){
    const t=fixture();
    mutate(t.initial.players[0]);
    assert.throws(()=>plan(t),assert.AssertionError);
  }
});

test('unsupported body fits and mid-match substitutions never fall back to another actor',()=>{
  const maleAmazon=fixture(cases[1]);
  const p=maleAmazon.initial.players[0];
  p.look.fem=p.fem=false;
  assert.throws(()=>plan(maleAmazon),/No fitted male amazonia/);
  for(const c of femaleFits){
    const t=fixture(c);
    add(t,{R:'gladius'});
    assert.throws(()=>plan(t),/Unfitted right weapon/);
  }
  for(const change of [{id:4},{gid:'other'},{name:'New'},{actor:'don'},{fem:true},{R:'axe'},
    {L:'thracian',shield:2},{mask:20},{shield:-1},{color:'#225599'}]){
    const t=fixture();
    add(t,change);
    assert.throws(()=>plan(t),assert.AssertionError);
  }
});

test('the same mask can represent treated, mixed or wholly fresh injuries after regrowth',()=>{
  const t=fixture(cases[3],cases[8]);
  t.initial.players[0].mask=9;
  t.initial.players[1].mask=13;
  add(t,{mask:13});           // New left leg loss. Other injuries remain treated.
  add(t,{mask:12},{mask:9}); // Arm and opposite seat's leg regrow.
  add(t,{mask:13});           // Both regrown limbs lost again.
  add(t,{mask:0});            // First seat entirely restored.
  add(t,{mask:13});
  add(t,{mask:13});           // Duplicate recorded state.
  const jobs=plan(t);
  assert.deepEqual(jobs.map(j=>[j.tag,j.opts.entry,j.opts.order]),[
    ['quintus',9,[9,0]],['quintus-fresh4',9,[13,12]],['quintus-fresh5',8,[13]],
    ['quintus-fresh13',0,[13]],['marcella',13,[13,9]],['marcella-fresh4',9,[13]]
  ]);
});

test('every limb returning then lost again becomes fresh, independently of the other three',()=>{
  for(let initial=0;initial<16;initial++)for(let middle=0;middle<16;middle++){
    const t=fixture();
    t.initial.players[0].mask=initial;
    add(t,{mask:middle});
    add(t,{mask:initial});
    const jobs=plan(t).filter(j=>j.opts.side===0);
    for(const [mask,fresh] of [[initial,0],[middle,middle&~initial],[initial,initial&~middle]]){
      const tag='quintus'+(fresh?'-fresh'+fresh:'');
      const j=jobs.find(job=>job.tag===tag);
      assert(j?.opts.order.includes(mask),'Missing '+tag+'-'+mask);
      assert.equal(mask&~j.opts.entry,fresh);
    }
  }
});

test('one session per seat retains the full ordered variant list and never crosses palettes',()=>{
  const t=fixture(cases[4],cases[4]);
  add(t,{L:null,shield:0,mask:4});
  add(t,{R:null,mask:4});
  const jobs=plan(t),before=structuredClone(jobs);
  const groups=plan.sessions(jobs);
  assert.equal(groups.length,2);
  const [many,one]=groups;
  assert.equal(many.model,'thraex');
  assert.deepEqual(many.opts.variants.map(v=>v.tag),
    ['quintus','quintus-guardless-fresh4','quintus-empty-fresh4']);
  assert.deepEqual(one,jobs.at(-1));
  const expanded=groups.flatMap(({tag,model,opts})=>
    (opts.variants||[{tag,opts}]).map(v=>({model,...v})));
  assert.deepEqual(expanded,before);
  assert.deepEqual(jobs,before);
  jobs[1].opts.dye='#ffffff';
  assert.throws(()=>plan.sessions(jobs),/Conflicting dye/);
});
