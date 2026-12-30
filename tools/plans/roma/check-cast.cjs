#!/usr/bin/env node
// Usage: node check-cast.cjs webkit http://localhost:3000/
'use strict';
const assert=require('node:assert/strict'),pw=require('playwright');
const [engine='webkit',root='http://127.0.0.1:3000/roma-cast/']=process.argv.slice(2);
function replay(){
  const check=(v,msg)=>{if(!v)throw Error(show.record.pair+' event '+show.index+' '+msg)};
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.01;
  const report={duel:show.record.pair,turns:show.record.turns,events:0,attacks:0,specials:0,
    losses:0,blocks:0,shots:0,samples:0,won:null};
  const keys=JSON.stringify(sprites.stats());
  const {initial,events,winner}=show.record;
  show.reset();pause(true);show.center();
  check(show.marks.length===0,'stale stain');
  check(house.people.length===32,'stand count');
  check(show.pages.size<=4,'excess pages');
  for(const [i,e] of events.entries()){
    const j=show.job;
    check(e===j.event&&j.total>0,'event sequence');
    report.events++;
    const strike=j.type==='attack',d=e.target;
    if(strike){
      if(e.special)report.specials++;
      else report.attacks++;
      if(j.block)report.blocks++;
      if(j.sling)report.shots++;
    }
    const sample=new Set([0,j.total*.5,j.total-1]);
    if(strike){
      for(const t of [j.wind-1,j.wind,j.wind+90,j.wind+290,j.wind+440])sample.add(t);
      if(j.sling){sample.add(j.launch-1);sample.add(j.launch)}
    }
    if(j.type==='end')sample.add(750);
    for(const t of [...sample].sort((a,b)=>a-b)){
      show.advance(t-show.elapsed);
      const figs=[show.figure(0),show.figure(1)];
      for(const p of figs){
        const s=show.state.players[p.i];
        check(p.frame?.sprite&&Number.isFinite(p.x+p.y),'missing figure');
        check(s.alive?!(p.name==='collapse'||(s.mask&3)===3):p.name==='collapse','alive state');
        check(p.frame.wounds.reduce((n,w)=>n|w[0],0)===s.mask,'wrong missing limbs');
        check(p.frame.feet.length===2-Number(!!(s.mask&4))-Number(!!(s.mask&8)),'foot count');
        check(!p.frame.tip||!(s.mask&2),'weapon without arm');
        check(!p.frame.shield||!(s.mask&1),'shield without arm');
        if(s.fresh)check(show.page(p.i).image.includes('-fresh'+s.fresh+'-'),'wrong dressing');
      }
      if(strike){
        const a=figs[j.side],old=j.before.players[d],after=e.after.players[d];
        check(show.state.players[d].mask===(t<j.wind?old:after).mask,'wrong injury tick');
        if(t===j.wind){
          if(!e.special&&!j.sling)check(a.n===5&&near(xy(a,a.frame.tip),j.target),'weapon contact');
          if(j.block)check(figs[d].name==='block'&&figs[d].frame.shield,'unbraced shield');
          if(old.mask!==after.mask){
            report.losses++;check(show.marks.length===report.losses,'missing impact');
            if(after.alive)check(j.sink>0&&figs[d].lift>0,'last leg transition');
          }
        }
        if(j.sling&&t===j.launch-1)check(a.n===5&&near(xy(a,a.frame.tip),j.source),'sling release');
        if(j.sling&&t===j.launch)check(a.n===6,'closed sling after release');
      }
      if(t===j.total-1||strike&&t===j.wind+90){camera(95);render()}
      report.samples++;
    }
    if(j.type==='end')break;
    show.advance(j.total-show.elapsed);
  }
  check(show.job.type==='end'&&show.job.side===winner,'wrong result');
  report.won=initial.players[winner].name;
  check(show.figure(1-winner).n===7,'fallen tracker');
  if(show.pair===4)check(show.state.players[0].alive&&show.state.players[0].mask===13&&winner===0,'seated winner');
  check(JSON.stringify(sprites.stats())===keys,'resident pages changed');
  show.jump();pause(true);
  check(show.job.type==='attack','wrong highlight');
  show.advance(show.job.wind+250);
  render();
  if(show.pair!==1)check(show.marks.length===1,'highlight wound');
  show.reset();check(!show.marks.length,'stale blood');
  return report;
}
(async()=>{
 const opt=process.env.CHROMIUM&&engine==='chromium'?{executablePath:process.env.CHROMIUM}:{};
 const b=await pw[engine].launch(opt),errors=[];
 try{
   const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
   p.setDefaultTimeout(90000);
   p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(new URL('?cast=0&view=ringside'+(engine==='chromium'?'&renderer=canvas':''),root).href);
   await p.waitForFunction(()=>loaded);
   for(let i=0;i<5;i++){
     if(i)await p.evaluate(i=>show.choose(i),i);
     assert.equal(await p.evaluate(()=>show.pair),i);
     console.log(JSON.stringify(await p.evaluate(replay)));
   }
   const active=await p.evaluate(()=>sprites.stats().pages);
   await p.route('**/cast/tullia-4.webp',route=>route.abort('failed'));
   await p.evaluate(()=>show.choose(0));
   assert.equal(await p.evaluate(()=>show.pair),4);
   assert.deepEqual(await p.evaluate(()=>sprites.stats().pages),active);
   await p.unroute('**/cast/tullia-4.webp');
   await p.evaluate(()=>show.choose(0));assert.equal(await p.evaluate(()=>show.pair),0);
   assert.deepEqual(errors,[]);
   console.log(engine,b.version(),'OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
