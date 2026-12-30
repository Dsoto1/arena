/* Record one custom Roma duel with unmodified printed classes, or Manager
 * recruits from the game. All adjustments are normal event and seat inputs.
 * The observer leaves random draws, player actions and results to simEvent. */
'use strict';
async function recordCast({pair,seed,masks,approach=1,order=[1,0],roster,abilities=false}){
  if(SIM_BUSY)throw Error('Another game is running');
  const ids={soldier:'decimus',amazonia:'tullia',slave:'don',royalty:'varinius',
    hero:'thraex',veteranus:'cato',venatore:'trajan',damnatio:'damnatio'};
  const names=['larm','rarm','lleg','rleg'];
  const lost=m=>names.filter((l,i)=>m&(1<<i));
  const mask=p=>names.reduce((m,l,i)=>p.hp[l]<=0?m|(1<<i):m,0);
  const actor=cls=>ids[cls],spectators=32;
  const mkMeta=(cls,i)=>({cls,actor:actor(cls),name:CLASSES[cls].hero,
    color:CLASSES[cls].color,fem:cls==='amazonia',generated:false,look:null});
  const classes=Object.keys(ids);
  let kits,seats;
  if(pair==='manager'){
    const old={RNG,random:Math.random,now:Date.now,names:[...NAME_SESSION]};
    try{
      // Freeze generation only. Restore both streams before simEvent starts.
      RNG=null;NAME_SESSION.clear();
      const glads=roster.map(id=>{
        const source=mulberry32(id);
        Math.random=()=>source.next();Date.now=()=>1798502400000+id;
        return genGlad();
      });
      kits=glads.map((g,i)=>({...mkMeta(g.cls,i),name:g.name,fem:!!g.fem,generated:true,
        age:g.age,city:g.city,gid:g.id,look:gLook(g)}));
      seats=glads.map((g,i)=>seatFor({...g,severed:lost(masks[i])},kits[i].color));
    }finally{Math.random=old.random;Date.now=old.now;RNG=old.RNG;NAME_SESSION.clear();old.names.forEach(n=>NAME_SESSION.add(n))}
  }else{
    kits=pair.split('-').map((key,i)=>mkMeta(classes.find(k=>actor(k)===key),i));
    seats=kits.map((k,i)=>({cls:k.cls,name:k.name,cpu:true,diff:'normal',severed:lost(masks[i])}));
  }
  const layout=classicLayout();
  const starts={1:[[6,6],[5,7]],2:[[7,5],[5,7]],3:[[7,5],[6,8]],4:[[7,5],[6,9]]};
  if(!Object.hasOwn(starts,approach))throw Error('Unknown approach');
  layout.starts=starts[approach];
  layout.pillars=layout.pillars.filter(({r,c})=>r<4||r>8||c<4||c>8);
  layout.npcs=[];layout.chest=null;
  const design={id:'duel439',name:kits.map(k=>k.name).join(' vs '),min:2,max:2,loc:6,mode:'ffa',layout,
    classes:kits.map(k=>k.cls),loadout:'class',eaglePot:false,spect:spectators,
    rounds:[{n:'Duel',zone:1,pvp:1,pve:0,cf:1,ca:abilities?1:0,end:'alive1',endN:1}]};
  const errors=eventErrors(design);
  if(errors.length)throw Error(errors.join(' '));
  const config={ev:'__e94t',loc:6,seed,omen:OMENS.find(o=>o.k==='clear'),order,seats,opts:{spect:spectators}};
  const events=[],off=[];
  const old={hurt,def:E94T.def,doAttack,paint,sectionCheer};
  const sum=parts=>Object.values(parts).reduce((a,b)=>a+Math.max(0,b),0);
  const tiles=list=>(list||[]).map(({r,c})=>({r,c}));
  function snap(){
    const zora=S.npcs?.find(n=>n.t==='zora'&&n.alive);
    return {zora:abilities?(zora?{r:zora.r,c:zora.c}:null):undefined,turn:S.turnNo,rotation:S.rotation,round:S.ri+1,
      players:S.players.map(p=>({id:p.id,name:p.name,mask:mask(p),hpByLoc:{...p.hp},apByLoc:{...p.ap},r:p.r,c:p.c,hp:sum(p.hp),ap:sum(p.ap),cf:p.cf,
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
    hurt=function(p,loc,n,src,prefix){
      if(!S?.sim||active||!S.players.includes(p))return old.hurt.apply(this,arguments);
      moves();
      const before=snap(),kind=src.type==='npc'?'zora':'stone';
      const a={type:'special',kind,side:kind==='zora'?0:1-p.id,target:p.id,
        amount:n,loc,origin:kind==='zora'?before.zora:null,r:p.r,c:p.c};
      const result=old.hurt.apply(this,arguments);
      Promise.resolve(result).then(()=>{
        if(!S?.sim)return;
        const after=snap(),q=before.players[p.id],v=after.players[p.id];
        a.damage=(q.hp+q.ap)-(v.hp+v.ap);
        a.text=text(prefix)+' ('+a.damage+').';
        record(a,after);
      });
      return result;
    };
    doAttack=function(p,source,target){
      if(!S?.sim)return old.doAttack.apply(this,arguments);
      moves();
      const a=active={type:'attack',side:p.id,target:target.ref?.id,kind:target.kind,
        hand:source.arm,weapon:source.w.punch?'punch':source.w.key||source.w.n,bash:!!source.w.shield,thrown:!!source.thr,r:target.r,c:target.c};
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
    if(!hash||!final||initial.spect.length!==spectators)throw Error('Invalid duel');
    initial.players.forEach((p,i)=>{
      if(p.mask!==masks[i])throw Error('Unexpected starting injuries');
      Object.assign(p,kits[i]);
    });
    let prev=initial;
    const compact=events.map(({before,after,...e})=>{
      const changes=after.spect.filter((s,i)=>JSON.stringify(s)!==JSON.stringify(prev.spect[i]));
      prev=after;
      return {...e,after:{turn:after.turn,zora:after.zora,players:after.players,changes}};
    });
    return {seed,approach,pair,order,masks,roster:pair==='manager'?roster:undefined,
      initial,events:compact,winner,reason,hash,turns:result.turns};
  }finally{
    off.forEach(fn=>fn());E94T.def=old.def;
    hurt=old.hurt;doAttack=old.doAttack;paint=old.paint;sectionCheer=old.sectionCheer;
  }
}

module.exports=recordCast;
