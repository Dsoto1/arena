'use strict';
// Verify the match timeline, seat hit tests, mobile viewport and playback controls.
const {strict:assert}=require('node:assert'),pw=require('playwright');
const [, ,engine='webkit',url='http://127.0.0.1:3000/roma-match/']=process.argv;
(async()=>{
 const browser=await pw[engine].launch();
 try{
  const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];let runs=0;
  p.on("pageerror",e=>errors.push(e.toString()));
  p.on("response",r=>{if(r.status()>399)errors.push(r.url());if(r.url().endsWith('engine.bin'))runs++});
  p.on("console",msg=>{if(msg.type()==='error'||msg.type()==='warning')console.log(msg.text().slice(0,140))});
  await p.goto(url);await p.waitForFunction(()=>loaded||$('loader').textContent.includes('Unable'),null,{timeout:90000});
  assert.ok(await p.evaluate(()=>loaded&&settings.paused&&isMatch),errors.join());
  assert.equal(runs,0);
  if(process.env.SCREEN)await p.screenshot({path:'day.jpg',quality:94});
  const info=await p.evaluate(()=>{
    const first=house.people[0],r=view.getBoundingClientRect();
    return [r.left+first.x*r.width/WIDTH,r.top+(first.y-15)*r.height/HEIGHT];
  });
  await p.mouse.click(...info);assert.equal(await p.evaluate(()=>chosen.k),0);
  await p.evaluate(()=>{$('dark').click();$('ringside').click();show.advance(2603);render()});
  await p.waitForTimeout(160);
  if(process.env.SCREEN)await p.screenshot({path:'night.jpg',quality:94});
  await p.evaluate(()=>{$('sunny').click();$('fitview').click();show.reset();render()});
  for(const [width,height] of [[390,844],[320,640],[844,390],[1280,800]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(130);
    const dims=await p.evaluate(()=>[document.body.scrollWidth,innerWidth,$('more').getBoundingClientRect().right]);
    assert.ok(dims[0]<=dims[1]+1&&dims[2]<=width+1,JSON.stringify(dims));
    if(process.env.SCREEN&&width===390)await p.screenshot({path:'mobile.jpg',quality:93});
  }
  let count=0;
  const total=process.env.ALL?5:2;
  for(let k=0;k<total;k++){
    if(k){
      await p.evaluate(()=>$('new').click());
      await p.waitForFunction(()=>!$('new').disabled,null,{timeout:95000});
    }
    const result=await p.evaluate(k=>{
      const check=(test,why)=>{if(!test)throw Error(why)};
      pause(true);show.reset();
      const g=show.record;
      check(g.seed===[...games.keys()][k]&&g.hash===games.get(g.seed),'seed or hash');
      const clips=new Set();
      for(const ev of g.events){
        const j=show.job;
        check(j.event===ev,'event');
        check(house.people.length===32&&house.people.every(f=>house.pick(f.x,f.y-15)===f&&!f.gone),'spectator hit tests');
        if(j.type==='attack'){
          show.advance(j.wind+j.hold*.5);
          const a=show.figure(j.side),b=show.figure(1-j.side);
          check(a.n===10,'strike timing');
          check(j.evade?b.name==='dodge':j.block?b.name==='block'&&b.n===10:b.name==='hit','reaction');
          check(show.state===ev.after,'impact state');
          clips.add(a.name);clips.add(b.name);
        }
        for(let t=0;t<j.total;t+=32){
          const then=show.now;show.now=show.started+t;
          for(const i of [0,1]){
            const f=show.figure(i);
            check(f.frame?.sprite&&Number.isFinite(f.x+f.y),'frame '+f.name);
            if(f.name==='fallen')check(f.frame===show.fallen.clips[romans[i].toLowerCase()][f.n]&&!show.state.players[i].alive,'incorrect fallen body');
            else if(!j.before.players[i].L)check(f.frame===show.bare[i].clips[f.name][f.n],'lost shield');
          }
          show.now=then;
        }
        if(j.type==='end'){
          check(show.state.players[g.winner].alive&&!show.state.players[1-g.winner].alive,'outcome');
          const body=show.figure(1-g.winner);
          check(body.name==='fallen'&&body.n===7&&show.tracker,'final pose and tracker');
          render();break;
        }
        show.advance(j.total-show.elapsed);
      }
      return [g.seed,g.hash,g.winner,g.events.length,[...clips].join(',')];
    },k);
    console.log(result);count+=result[3];
  }
  assert.ok(runs>=1);
  await p.evaluate(()=>{$('replay').click();$('meter').click()});
  await p.waitForFunction(()=>!$('timing').hidden,null,{timeout:60000});
  console.log(await p.locator('#timing').innerText());
  await p.evaluate(()=>{$('close').click();pause(true)});
  assert.deepEqual(errors,[]);
  console.log('PASS',engine,count,'events');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
