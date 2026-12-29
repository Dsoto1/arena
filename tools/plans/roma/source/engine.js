/* Roma match recorder. Run inside one isolated instance of the built game's
 * own script, or node engine.js /path/to/arena [seed] [spectators] [approach].
 * The seed chooses the official CPU decisions, attacks and winner. The only
 * hooks observe existing engine calls and never read a die or supply results. */
'use strict';
async function runRomaGame(seed=42, spectators=32, approach=3){
  if(SIM_BUSY)throw Error('Another game is running');
  if(!Number.isSafeInteger(seed)||seed<=0||seed>4294967295)throw Error('Bad game seed');
  if(!Number.isInteger(spectators)||spectators<0||spectators>96)throw Error('Bad attendance');
  // 439-duel practice kits and Studio board, with two CPU seats, Cassius
  // acting first, and a selectable approach on a clear day. Seven selects
  // the original start squares. Omen "clear" keeps the crowd count stable.
  const kits=[
    {name:'Aulus',cls:'cc_aulusStudy',color:'#c0433a',R:'axe',L:'thracian',
      armor:{head:null,legL:'greaves',chest:'lorica'},beard:true},
    {name:'Cassius',cls:'cc_cassiusStudy',color:'#4f7fc4',R:'gladius',L:'achilles',
      armor:{chest:'pectorale'},beard:false}
  ];
  if(kits.some(k=>Object.hasOwn(CLASSES,k.cls)))throw Error('Practice kits already registered');
  function makeClass(k){
    const c=charFromClass({},'soldier');
    Object.assign(c,{id:k.cls.slice(3),name:k.name,nickname:'',city:'Roma',color:k.color,
      R:k.R,L:k.L,abil:'none',weak:'none',items:[],coin:0,keys:0,
      portrait:{skin:SKINS[2],hair:HAIRS[1],helm:HELMS[0][0],fem:false,beard:k.beard,long:false,scar:false,paint:false}});
    Object.assign(c.arm,k.armor);
    if(charCost(c)>CHAR_BUDGET)throw Error('Studio budget exceeded');
    return {...charClass(c),name:k.R==='axe'?'Axeman':'Swordsman'};
  }
  const layout=classicLayout();
  const starts={1:[[7,5],[5,7]],2:[[7,5],[5,8]],3:[[7,5],[6,9]],7:[[7,2],[6,7]]};
  if(!Object.hasOwn(starts,approach))throw Error('Unknown approach');
  layout.starts=starts[approach];
  layout.pillars=layout.pillars.filter(({r,c})=>r<4||r>8||c<4||c>8);
  layout.npcs=[];layout.chest=null;
  const design={id:'duel439',name:'Aulus vs Cassius',min:2,max:2,loc:6,mode:'ffa',layout,
    classes:kits.map(k=>k.cls),loadout:'class',eaglePot:false,spect:spectators,
    rounds:[{n:'Duel',zone:1,pvp:1,pve:0,cf:1,end:'alive1',endN:1}]};
  const errors=eventErrors(design);
  if(errors.length)throw Error(errors.join(' '));
  const seats=kits.map(k=>({cls:k.cls,name:k.name,cpu:true,diff:'normal'}));
  const config={ev:'__e94t',loc:6,seed,omen:OMENS.find(o=>o.k==='clear'),order:[1,0],seats,opts:{spect:spectators}};
  const events=[],off=[];
  const old={def:E94T.def,doAttack,paint,sectionCheer};
  const sum=parts=>Object.values(parts).reduce((a,b)=>a+Math.max(0,b),0);
  const tiles=list=>(list||[]).map(({r,c})=>({r,c}));
  function snap(){
    return {turn:S.turnNo,rotation:S.rotation,round:S.ri+1,
      players:S.players.map(p=>({id:p.id,name:p.name,r:p.r,c:p.c,hp:sum(p.hp),ap:sum(p.ap),cf:p.cf,
        alive:p.alive,R:p.wR?.key||null,L:p.wL?.key||null,shield:p.wL?.usesLeft||0})),
      spect:(S.spect||[]).map(s=>({id:s.id,sec:s.sec,name:s.name,fav:s.fav??null,cf:s.cf,
        mood:s.mood,grudge:s.grudge??null,human:!!s.human,gone:!!s.gone,off:s.t100?.off||0,st:s.t100?.st||0})),
      pillars:(S.pillars||[]).map(p=>({r:p.r,c:p.c,pots:p.pots?.length||0})),
      spikes:tiles(S.spikes),tunnels:tiles(S.tunnels),rubble:tiles(S.rubble)};
  }
  const text=t=>String(t??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  let initial=null,last=null,active=null,final=null,hash=null;
  function record(evt,after=snap()){
    const before=last||after;
    events.push({...evt,before,after});last=after;
  }
  function moves(){
    if(!last||!S?.sim)return;
    for(const p of S.players){
      const a=last.players[p.id];
      if(a.r!==p.r||a.c!==p.c)record({type:'move',side:p.id,text:p.name+' moves to '+text(tl(p.r,p.c))+'.'});
    }
  }
  try{
    for(const k of kits)Object.defineProperty(CLASSES,k.cls,{configurable:true,value:makeClass(k)});
    E94T.def={...eventDef(design),nofates:true};
    off.push(BUS.on('turn.begin',({id,sim})=>{
      if(!sim)return;
      const state=snap();if(!initial)initial=state;
      record({type:'turn',side:id,text:state.players[id].name+' begins turn '+state.turn+'.'},state);
    }));
    // movePlayer paints on every tile, including the final step and any
    // interrupted route. Keep the original synchronous return unchanged.
    paint=function(){moves();return old.paint.apply(this,arguments)};
    off.push(BUS.on('hit',event=>{if(active&&event.target?.id===active.target){
      active.loc=event.loc;active.amount=event.amount;
    }}));
    doAttack=function(p,source,target){
      if(!S?.sim)return old.doAttack.apply(this,arguments);
      moves();
      const a=active={type:'attack',side:p.id,target:target.ref?.id,kind:target.kind,
        weapon:source.w.punch?'punch':source.w.key||source.w.n,bash:!!source.w.shield,thrown:!!source.thr,r:target.r,c:target.c};
      const before=snap(),shield=target.ref?.wL;
      const promise=old.doAttack.apply(this,arguments);
      promise.then(()=>{
        active=null;
        if(!S?.sim)return;
        const after=snap(),q=before.players[a.target],v=after.players[a.target];
        if(a.kind==='player'){
          a.damage=(q.hp+q.ap)-(v.hp+v.ap);
          a.block=!!shield&&q.shield>shield.usesLeft;
          a.absorbed=a.block?Math.min(a.amount||0,shield.absorb):0;
          // A dodged attack skips hurt(). A zero roll still calls it.
          a.dodge=a.amount===undefined;
          a.miss=a.amount===0;
          a.glance=!a.miss&&!a.dodge&&!a.block&&!a.damage;
          a.outcome=a.dodge?'dodge':a.miss?'miss':a.block?(a.damage?'partial':'block'):a.glance?'glance':'hit';
          const verb=a.bash?' shield-bashes ':a.weapon==='punch'?' punches ':' hits ';
          a.text=a.dodge?v.name+' dodges.':a.miss?p.name+' misses.':
            a.block?(v.name+' blocks '+a.absorbed+(a.damage?', takes '+a.damage:'')+'.'):
            a.glance?p.name+'’s blow glances off armor.':p.name+verb+v.name+' for '+a.damage+'.';
        }else a.text=p.name+' attacks a '+a.kind+'.';
        record(a,after);
      },()=>{active=null});
      return promise;
    };
    sectionCheer=function(p){
      if(!S?.sim)return old.sectionCheer.apply(this,arguments);
      moves();const cf=p.cf,sec=secOf(p);
      const result=old.sectionCheer.apply(this,arguments);
      const gain=p.cf-cf;
      if(gain>0)record({type:'cheer',side:p.id,sec,gain,text:p.name+' gains '+gain+' CF from the stands.'});
      return result;
    };
    off.push(BUS.on('event.over',()=>{if(S?.sim){moves();final=snap();hash=onlHash()}}));
    const result=await simEvent(config,{maxTurns:700,timeoutMs:120000});
    if(!initial||!last||!result?.winners?.length)throw Error('Match did not produce a winner');
    const reason=text(result.reason),winner=result.winners[0];
    record({type:'end',side:winner,text:reason},final||last);
    return {seed,approach,initial,events,winner,reason,hash,turns:result.turns};
  }finally{
    off.forEach(fn=>fn());E94T.def=old.def;
    doAttack=old.doAttack;paint=old.paint;sectionCheer=old.sectionCheer;
    for(const k of kits)delete CLASSES[k.cls];
  }
}

if(typeof module!=='undefined'&&module.exports){
  const path=require('node:path');
  async function generate(root,seed,spectators,approach){
    const {openSim}=require(path.resolve(root,'tools/node/sim.js'));
    const page=await openSim(path.resolve(root,'flavius-arena.html'));
    try{
      page.G.matchParams=[seed,spectators,approach];
      page.ev('('+runRomaGame.toString()+')(...matchParams).then(data=>window.matchOut=data,err=>window.matchError=String(err.stack||err))');
      await page.until(()=>page.G.matchOut||page.G.matchError,150000);
      if(!page.G.matchOut)throw Error(page.G.matchError||'Match timed out');
      return page.G.matchOut;
    }finally{page.close()}
  }
  module.exports={generate,runRomaGame};
  if(require.main===module){
    const [root='.',seed='42',spectators='32',approach='3']=process.argv.slice(2);
    generate(root,+seed,+spectators,+approach).then(data=>process.stdout.write(JSON.stringify(data)+'\n'))
      .catch(e=>{console.error(e);process.exitCode=1});
  }
}
