'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const record=require('./record.cjs');
const fixtures=[
 {pair:'decimus-tullia',seed:42,masks:[13,4],approach:1,order:[1,0]},
 {pair:'don-varinius',seed:3,masks:[1,8],approach:1,order:[0,1]},
 {pair:'thraex-cato',seed:12,masks:[4,13],approach:1,order:[0,1],abilities:true},
 {pair:'trajan-damnatio',seed:49,masks:[8,13],approach:2,order:[1,0],abilities:true},
 {pair:'manager',seed:21,masks:[9,13],approach:1,order:[1,0],roster:[20,118]},
];
async function generate(root,fixtures){
 const {openSim}=require(path.resolve(root,'tools/node/sim.js'));
 const page=await openSim(path.resolve(root,'flavius-arena.html'));
 try{
  page.ev('window.recordCast='+record.toString());
  page.G.fixtures=fixtures;
  page.ev('(async()=>{const tapes=[];for(const cfg of fixtures)tapes.push(await recordCast(cfg));return tapes})().then(tapes=>window.output=tapes,e=>window.failure=e.stack||String(e))');
  await page.until(()=>page.G.output||page.G.failure,180000);
  if(!page.G.output)throw Error(page.G.failure||'Recorder timed out');
  if(page.errors.length)throw Error(page.errors.map(e=>e.message||e).join('\n'));
  return JSON.parse(JSON.stringify(page.G.output));
 }finally{page.close()}
}
// Verify the recordings, without implementing the game's damage rules again.
function verify(tapes){
 const expected=[
  ['h3219954407',9,1,[15,4]],['h1762778967',16,1,[1,8]],
  ['h3657554927',11,0,[4,15]],['h2428330066',6,0,[8,15]],['h57092228',26,0,[13,13]]
 ];
 assert.equal(tapes.length,fixtures.length);
 const printed=new Set(),specials=[];
 for(const [j,t] of tapes.entries()){
  const cfg=fixtures[j];
  assert.equal(t.pair,cfg.pair);
  assert.equal(t.initial.spect.length,32);
  let prev=t.initial.players;
  assert.deepEqual(prev.map(p=>p.mask),cfg.masks);
  for(const p of prev){
   if(t.pair!=='manager'){printed.add(p.cls);assert.equal(p.generated,false)}
   else{
    assert.equal(p.generated,true);
    assert.ok(p.gid&&p.city&&p.age&&p.look.skin&&p.look.hair);
    assert.equal(p.fem,!!p.look.fem);
   }
  }
  const strikes=new Set();
  for(const e of t.events){
   const players=e.after.players;
   const [a,b]=players;
   assert.ok(a.c-a.r<b.c-b.r&&a.c+a.r===b.c+b.r);
   if(e.type==='attack'){
    strikes.add(e.side);
    assert.equal(e.kind,'player');
    assert.equal(e.hand,'R');
    assert.equal(e.thrown,false);
    assert.equal(e.weapon,prev[e.side].R);
   }
   if(e.type==='special'){
    specials.push([e.after.turn,e.kind]);
    assert.ok(e.kind==='stone'||e.origin);
   }
   for(const [i,p] of players.entries()){
    const q=prev[i],hit=e.target===i&&(e.type==='attack'||e.type==='special');
    if(p.r!==q.r||p.c!==q.c)assert.ok(e.type==='move'&&e.side===i);
    if(p.R!==q.R)assert.ok(!p.alive&&(p.mask&2));
    if(p.L!==q.L)assert.ok(e.block&&q.L==='thracian'&&!p.L);
    const missing=['larm','rarm','lleg','rleg'].reduce((v,k,n)=>p.hpByLoc[k]<=0?v|(1<<n):v,0);
    assert.equal(p.mask,missing);
    if(hit)assert.equal(q.hp+q.ap-p.hp-p.ap,e.damage);
    for(const loc of Object.keys(q.hpByLoc)){
     if(p.hpByLoc[loc]!==q.hpByLoc[loc]||p.apByLoc[loc]<q.apByLoc[loc])
      assert.ok(hit&&e.loc===loc,'Unrecorded damage on '+p.name+' '+loc);
    }
   }
   prev=players;
  }
  assert.equal(strikes.size,2);
  assert.equal(t.events.at(-1).type,'end');
  assert.ok(prev[t.winner].alive&&!prev[1-t.winner].alive);
  assert.deepEqual([t.hash,t.turns,t.winner,prev.map(p=>p.mask)],expected[j]);
 }
 assert.equal(printed.size,8);
 assert.deepEqual(specials,[[3,'stone'],[4,'zora'],[6,'zora']]);
 const manager=tapes.at(-1);
 assert.equal(manager.initial.players[1].fem,true);
 assert.ok(manager.events.some(e=>e.after.players[0].mask===13&&e.after.players[0].alive&&e.after.players[1].alive));
}
if(require.main===module)(async()=>{
 const [root='.',out='tapes',mode]=process.argv.slice(2);
 const tapes=await generate(root,fixtures);
 verify(tapes);
 if(mode!=='--check')fs.mkdirSync(out,{recursive:true});
 for(const t of tapes){
  const file=path.join(out,t.pair+'.json'),text=JSON.stringify(t)+'\n';
  if(mode==='--check')assert.equal(fs.readFileSync(file,'utf8')===text,true,'Replay mismatch '+t.pair);
  else fs.writeFileSync(file,text);
  console.log(t.pair,t.turns,t.hash,t.winner,t.initial.players.map(p=>[p.name,p.cls,p.mask,p.R,p.L,p.fem]));
 }
})().catch(e=>{console.error(e);process.exitCode=1});
module.exports={fixtures,generate,verify};
