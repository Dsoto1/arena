#!/usr/bin/env node
// node check-injuries.cjs webkit http://127.0.0.1:3000/roma-fast/
'use strict';
const {strict:assert}=require('node:assert'),pw=require('playwright');
const [, ,engine='webkit',base='http://127.0.0.1:3000/roma-fast/']=process.argv;

function replay(){
  const check=(ok,msg)=>{if(!ok)throw Error('Last Arm: '+msg)};
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.001;
  check(loaded&&settings.paused&&show instanceof LastArm&&cam.follow,'ringside boot');
  const g=show.record;
  check(g.hash==='h3342671223'&&g.seed===98&&g.events.length===52&&g.turns===19&&g.winner===1,'wrong duel');
  check(g.initial.players.map(p=>p.mask).join()==='1,13','carry-in masks');
  const start=sprites.stats();
  show.reset();
  let attacks=0,misses=0,head=0,throws=0,frames=0,draws=0;
  const moves=[0,0],falls=new Set();
  for(const [i,e] of g.events.entries()){
    const j=show.job;
    check(j.event===e,'wrong event '+i);
    check(house.people.length===32&&house.people.every(f=>house.pick(f.x,f.y-15)===f&&!f.gone),'seat hit test '+i);
    const samples=new Set([0,j.total*.5,j.total-1]);
    if(j.type==='move')moves[j.side]++;
    if(j.type==='attack'){
      attacks++;
      check(j.throw===!!e.thrown,'throw flag');
      if(e.miss||e.dodge)misses++;
      if(e.loc==='head'){head++;check(j.track==='high','low head strike')}
      samples.add(j.wind-1);samples.add(j.wind);samples.add(j.wind+1);
      if(j.throw){
        throws++;
        check(j.side===0&&e.weapon==='axe'&&j.launch>0&&j.launch<j.wind,'incorrect throw');
        samples.add(j.launch-1);samples.add(j.launch);samples.add((j.launch+j.wind)*.5);
      }
    }
    if(j.type==='end')samples.add(650);
    const times=new Set(samples);
    for(let t=0;t<j.total;t+=31)times.add(t);
    for(const t of [...times].sort((a,b)=>a-b)){
      show.advance(t-show.elapsed);
      const figs=[show.figure(0),show.figure(1)];
      for(const p of figs){
        check(p.frame?.sprite&&Number.isFinite(p.x+p.y),'invalid '+p.name+' at '+i+'/'+t);
        if(p.name==='collapse')falls.add(p.n);
      }
      frames++;
      if(j.type==='move'&&t===j.total*.5){
        check(figs[j.side].name===(j.side?'move':'bareMove'),'wrong move equipment');
      }
      if(j.type==='attack'){
        const a=figs[j.side],b=figs[1-j.side];
        check(show.state===(t<j.wind?j.before:e.after),'early or late contact '+i+'/'+t);
        if(j.throw&&t===j.launch-1)check(a.name==='throw'&&a.frame.release,'release frame');
        if(j.throw&&t===j.launch){
          const release=show.aulus.clips.throw[4],start=axeFlight(j.from[0],release,j.target,0);
          check(!a.frame.tip&&!a.frame.grip,'axe still in hand after release');
          check(near([start.x,start.y],xy(j.from[0],release.grip))&&near(start.tip,xy(j.from[0],release.tip)),'axe detaches from wrong point');
          check(near(axeFlight(j.from[0],release,j.target,1).tip,j.target),'axe misses contact point');
        }
        if(t===j.wind){
          if(j.throw)check(!show.state.players[0].R&&b.name==='hit','throw impact');
          else{
            check(a.name===j.track&&a.n===5&&near(xy(a,a.frame.tip),j.target),'sword tip at contact '+i);
            check(b.name===(j.evade?'bareDodge':e.after.players[0].alive?'bareHit':'collapse'),'reaction '+i);
          }
          if(e.after.turn===19){
            check(e.loc==='rarm'&&j.before.players[0].hpByLoc.rarm===2&&e.after.players[0].hpByLoc.rarm===0,'last arm HP');
            check(!e.after.players[0].alive&&e.after.players[0].mask===3&&b.n===0,'collapse timing');
          }
        }
      }
      if(j.type==='end'){
        check(j.side===1&&figs[0].name==='collapse'&&figs[0].n===7,'final fall');
        check(show.state.players[1].alive&&show.state.players[1].mask===13,'winner mask');
        if(t===650)check(figs[1].name==='taunt','victory salute');
      }
      if(samples.has(t)){camera(16);render();draws++}
    }
    if(j.type==='end')break;
    show.advance(j.total-show.elapsed);
  }
  check(show.job.type==='end'&&attacks===10&&misses===2&&head===2&&throws===1&&moves.join()==='2,1','event totals');
  check(falls.size===8,'incomplete collapse');
  const end=sprites.stats();
  check(end.bytes===start.bytes&&end.pages.join()===start.pages.join(),'changed sheets in replay');
  $('new').click();pause(true);
  check(show.job.type==='attack'&&show.job.event.after.turn===19&&show.state.players[0].alive,'skip to last blow');
  show.advance(show.job.total-show.elapsed);render();
  check(show.job.type==='end'&&show.figure(0).n===7,'skipped finish');
  return {hash:g.hash,events:g.events.length,frames,draws,attacks,throws,misses,head,moves,falls:falls.size};
}

async function study([side,mask]){
  const tag=side+'-'+mask;
  const check=(ok,msg)=>{if(!ok)throw Error('Study '+tag+': '+msg)};
  await show.choose(side,mask);
  check(!show.busy&&show.side===side&&show.mask===mask,'selection');
  const {row:r,page}=show,actor=['Aulus','Cassius'][side];
  const alive=(mask&3)!==3,arms=Number(!(mask&1))+Number(!(mask&2));
  const moves=1+Number(!(mask&4))+Number(!(mask&8))+Number(!side&&!(mask&12));
  check(r.name===actor&&r.mask===mask&&r.id===side&&$('who').textContent===actor,'identity');
  check(r.alive===alive&&r.eligible===alive&&r.attackCapacity===arms&&r.movement===(alive?moves:0),'incorrect fixture');
  check(r.R===(mask&2?null:side?'gladius':'axe')&&r.L===(mask&1?null:side?'achilles':'thracian'),'equipment');
  for(const [loc,bit] of Object.entries({larm:1,rarm:2,lleg:4,rleg:8})){
    check((r.hp[loc]<=0)===!!(mask&bit)&&r.lost.includes(loc)===!!(mask&bit),'HP '+loc);
    if(mask&bit)check(r.ap[loc]===0,'armor '+loc);
    check($('bit'+bit).getAttribute('aria-pressed')===String(!!(mask&bit)),'button '+bit);
  }
  check(page.image==='limbs/'+tag+'.webp','sheet '+page.image);
  const stats=sprites.stats();
  // The fixed crowd and imperial box, when present, are independent of
  // the study. Only one fighter sheet plus the player tracker may remain.
  const pages=stats.pages.filter(p=>!['fans.webp','box.webp'].includes(p));
  check(pages.length===2&&pages.includes('player-tracker.png')&&pages.includes(tag+'.webp'),'leaked pages '+pages);
  const clips=page.clips;
  check(show.figure().name===(alive?'idle':'collapse'),'first pose');
  if(!alive)check(Object.keys(clips).join()==='collapse','living clips on eliminated fighter');
  const legal={idle:alive,move:alive,attack:r.attackHands.includes('R'),bash:r.attackHands.includes('L'),
    block:!!clips.block&&alive&&!!r.L,taunt:alive,collapse:true};
  let frames=0,actions=0;
  for(const [name,enabled] of Object.entries(legal)){
    const control=$('act-'+name);
    check(!control.hidden===enabled,'availability '+name);
    if(!enabled){
      const old=show.figure().name;
      show.play(name);
      check(show.figure().name===old,'disallowed '+name);
      continue;
    }
    actions++;
    show.play(name);
    const clip=clips[name],seen=new Set();
    check(control.getAttribute('aria-pressed')==='true','inactive '+name);
    for(let i=0;i<clip.length;i++){
      if(i)show.advance(show.duration/clip.length);
      const p=show.figure();
      check(p.name===name&&p.frame?.sprite&&p.frame===clip[p.n]&&Number.isFinite(p.x+p.y),'invalid '+name+' frame '+i);
      seen.add(p.n);frames++;
      if(i===Math.floor(clip.length/2))render();
    }
    // Sampling exact frame boundaries can round down, so inspect centers too.
    if(seen.size!==clip.length){
      show.play(name);show.advance(.5*show.duration/clip.length);
      for(let i=0;i<clip.length;i++){
        if(i)show.advance(show.duration/clip.length);
        const p=show.figure();
        check(p.frame===clip[p.n]&&p.frame?.sprite,'missing '+name+' cell');seen.add(p.n);
      }
    }
    check(seen.size===clip.length,'missing frames '+name);
    if(name==='collapse'){
      show.advance(5000);
      check(show.figure().name==='collapse'&&show.figure().n===7,'did not hold fall');
      render();
    }
  }
  check(sprites.stats().bytes===stats.bytes,'changed pages during pose');
  return {alive,frames,actions,bytes:stats.bytes};
}
async function test(){
  const browser=await pw[engine].launch(),errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{
      const path=new URL(r.url()).pathname;
      if(path.endsWith('/engine.bin'))errors.push('Unexpected match generator request');
      if(r.status()>=400&&!path.endsWith('/favicon.ico'))errors.push(r.status()+' '+path);
    });
    async function open(query){
      const u=new URL(base);u.search=query+(u.search?'&'+u.search.slice(1):'');
      await page.goto(u.href,{waitUntil:'domcontentloaded',timeout:120000});
      await page.waitForFunction(()=>window.document.getElementById('loader')?.textContent.includes('Unable')||
        (typeof loaded!=='undefined'&&loaded),null,{timeout:90000});
      assert(await page.evaluate(()=>loaded&&settings.paused),'Boot failed '+query+' '+errors.join());
    }
    await open('lastarm&view=ringside');
    const match=await page.evaluate(replay);
    console.log(JSON.stringify({engine,match}));
    await open('limbs');
    const totals={cases:0,living:0,eliminated:0,actions:0,frames:0,peakBytes:0};
    for(const side of [0,1])for(let mask=0;mask<16;mask++){
      const r=await page.evaluate(study,[side,mask]);
      totals.cases++;totals[r.alive?'living':'eliminated']++;totals.frames+=r.frames;
      totals.actions+=r.actions;totals.peakBytes=Math.max(totals.peakBytes,r.bytes);
    }
    assert.equal(totals.living,24);assert.equal(totals.eliminated,8);
    // Exercise actual UI transitions as well as every programmatic mask.
    await page.evaluate(()=>show.choose(0,0));
    async function select(key,side,mask){
      await page.evaluate(key=>$(key).click(),key);
      await page.waitForFunction(([s,m])=>!show.busy&&show.side===s&&show.mask===m,[side,mask],{timeout:20000});
    }
    await select('cassius',1,0);await select('aulus',0,0);
    await select('bit1',0,1);await select('bit4',0,5);await select('bit8',0,13);await select('bit2',0,15);
    assert.equal(await page.evaluate(()=>show.figure().name),'collapse');
    await select('bit2',0,13);
    assert.equal(await page.evaluate(()=>{$('act-attack').click();pause(true);return show.figure().name}),'attack');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,study:totals,controls:true,pass:true}));
  }catch(e){
    if(errors.length)console.error(errors);
    throw e;
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
