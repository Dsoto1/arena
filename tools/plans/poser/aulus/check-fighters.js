// Exercise the board adapter independently of render rate or the heavyweight
// sprite bake. The recorder checks the same contract against a real game.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');
const profiles=require('./fighters');
const {pageName}=require('./match-pages');
const scripts=['fighters','match-pages','match-render'].map(id=>fs.readFileSync(path.join(__dirname,id+'.js'),'utf8'));

async function check(order){
  const players=order.map((p,i)=>({id:i,r:7-i,c:i?7:3,alive:true,cls:p.cls,wR:{key:p.weapon},wL:{key:p.shield}}));
  const [p,q]=players;
  const tier={pages:{},cells:{}};
  for(const {id,clips} of profiles){
    const actor=tier.cells[id]={};
    for(const [name,keys] of Object.entries(clips))for(const k of keys)
      actor[k]=Array.from({length:8},(_,i)=>{
        const page=pageName(id,k===0?'idle':name,i);
        tier.pages[page]={file:'enhanced-'+page+'.webp',w:64,h:80};
        return [page,0,0,64,80,32,67,47];
      });
  }
  let now=0,motion=true,hit,finish,command,native={name:'idle',i:0};
  const glide={gt0:0,gd:300},plain={};
  const ctx={N:13,MINI_BASE:1,AN100:{flashMs:170},SPEED:'slow',S:{players},URL,
    document:{baseURI:'http://example.invalid/'},URLSearchParams,location:{search:''},AbortController,
    fetch:async()=>({ok:true,json:async()=>tier,blob:async()=>({})}),
    createImageBitmap:async()=>({width:64,height:80,close(){}}),
    an100CellCanvas:()=>null,draw:()=>{},cur:()=>p,
    window:{AULUS_MATCH:{fighter:p=>profiles.find(f=>f.cls===p.cls)?.id}},
    movePlayer:()=>command=new Promise(resolve=>finish=resolve),
    an100On:()=>true,an100St:()=>glide,an100Still:()=>false,an100Motion:()=>motion,
    an100Now:()=>now,an100Lost:()=>[],an100SrcFor:()=>plain,an100P:x=>x,
    an100Pose:()=>native,an100Cell:()=>0,an100Kick:()=>{},an100Slash:()=>{},
    drawLayers93:()=>{},BUS:{on:(event,fn)=>{if(event==='hit')hit=fn}},
    face82:(a,b)=>a.r===b.r?1:2,face89:n=>n};
  vm.createContext(ctx);
  scripts.forEach(s=>vm.runInContext(s,ctx));
  const render=ctx.window.AULUS_RENDER;
  const first=tier.cells[order[0].id][0][0];
  const expected=first[0];
  first[0]=order[1].id+'-idle';
  await assert.rejects(render.load('pieces/'),/Wrong page/);
  first[0]=expected;
  first[1]=1;
  await assert.rejects(render.load('pieces/'),/Invalid cell bounds/);
  first[1]=0;
  await render.load('pieces/');
  assert.equal(render.stats().pages,2);
  render.plan(p,q,{r:7,c:6});
  p.c=6;
  render.plan(q,p);
  p.c=3;
  await new Promise(setImmediate);
  const src=actor=>ctx.an100SrcFor(actor);
  const sample=(t,actor=p)=>{
    now=t;
    const sheet=src(actor),pose=ctx.an100Pose(actor,sheet);
    assert.equal(sheet.role,order[actor.id].id);
    assert(sheet.frames[pose.name][pose.i],pose.name+' missing');
    ctx.AN100.cur=actor;
    ctx.an100Cell(sheet,pose,1,0,0,{});
    return render.sample(actor);
  };
  for(const n of [3,4]){
    const tiles=Array.from({length:n},(_,k)=>7*ctx.N+7-n+k);
    const result=ctx.movePlayer(p,tiles.map((k,i)=>i%2?k:{k}));
    assert.equal(result,command);
    const start=now+100;
    for(const [i,tile] of tiles.entries()){
      p.c=tile%ctx.N;
      const t=glide.gt0=start+i*510;
      native={name:'walk',i:0};
      assert.equal(sample(t+20).name,i?'walk':'launch');
      assert.equal(sample(t+180).name,'walk');
      if(i===n-1){
        finish();
        await result;
        // Path promise resolved before the last glide finished.
        const late=sample(t+297);
        if(n===3)assert.equal(late.i,7);
      }
      native={name:'idle',i:0};
      assert.equal(sample(t+360).name,i===n-1?'plant':'walk');
    }
    assert.equal(sample(now+480).name,'idle');
  }
  for(const [actor,other] of [[p,q],[q,p]]){
    const t=now;
    ctx.an100Slash(actor,'slash',{w:actor.wR},{kind:'player',ref:other});
    hit({by:actor,target:other,amount:2,before:{hp:3},after:{hp:3}});
    for(const [who,name] of [[actor,'attack'],[other,'block']]){
      const contact=sample(t+440,who);
      assert.equal(contact.name,name);
      assert.equal(contact.i,contact.contact);
    }
    for(const who of [actor,other])assert.equal(sample(t+1040,who).name,'stance');
    // Cassius resets faster after a cut and braces longer against the axe.
    const recovery=[[actor,'attack'],[other,'block']].map(([who,kind])=>
      [who,t+900*(1+src(who).profile.recovery[kind])]).sort((a,b)=>a[1]-b[1]);
    for(const [who,end] of recovery){
      assert.equal(sample(end-1,who).name,'stance');
      assert.equal(sample(end+1,who).name,'idle');
    }
    now=t+3000;
  }
  ctx.an100Slash(q,'slash',{w:q.wR},{kind:'player',ref:p});
  hit({by:q,target:p,amount:2,before:{hp:4},after:{hp:3}});
  assert.equal(sample(now+510).name,'hit');
  assert.equal(sample(now+500).name,'stance');
  motion=false;
  assert.equal(sample(now+100).name,'idle');
  motion=true;
  assert.equal(sample(now+100).name,'idle');
  p.wR=q.wR;
  assert.equal(src(p),plain,'changed kit must use the stock renderer');
  console.log(order[0].name+' first · paths, contacts, recovery, motion settings and fallback passed');
}

(async()=>{
  await check(profiles);
  await check([...profiles].reverse());
})().catch(e=>{console.error(e);process.exitCode=1});
