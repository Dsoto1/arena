/* Roma · injured cast. The engine owns the dice, body state, equipment
 * and result. This viewer only times and draws recorded events. */
'use strict';
const castGames=[
  ['decimus-tullia','Decimus & Tullia','h3219954407'],
  ['don-varinius','Don & Varinius','h1762778967'],
  ['thraex-cato','Thraex & Cato','h3657554927'],
  ['trajan-damnatio','Trajan & Damnatio','h2428330066'],
  ['manager','Manager recruits','h57092228']
];
const castTags=[['decimus','tullia'],['don','varinius'],['thraex','cato'],['trajan','damnatio']];
const castKey=(pair,i,p)=>{
  if(pair===4)return p.sheet;
  const tag=castTags[pair][i];
  return (tag==='thraex'&&!p.L?'guardless':tag)+(p.fresh?'-fresh'+p.fresh:'')+'-'+p.mask;
};
function wounds(p){
  if((p.mask&3)===3)return 'Both arms lost';
  if(!p.alive)return !p.hpByLoc.head?'Head at zero':'Chest at zero';
  const limbs=['','Left arm','Right arm'],legs=['','Left leg','Right leg','Both legs'];
  if(p.mask===13||p.mask===14)return (p.mask===13?'Right':'Left')+' arm only';
  return p.mask===9?'One arm, one leg':p.mask?(legs[p.mask>>2]||limbs[p.mask&3])+' lost':'Intact';
}
class CastDuel extends Bout {
  async read(i){
    const [slug,,hash]=castGames[i];
    const [response,map]=await Promise.all([fetch('cast/'+slug+'.json'),
      i===4?fetch('cast/manager-seats.json').then(r=>r.json()):null]);
    if(!response.ok)throw Error('Unavailable duel');
    const game=await response.json();
    if(hash!==game.hash||game.initial.spect.length!==32||
      (!map&&game.initial.players.some((p,k)=>p.name.split(' ')[0].toLowerCase()!==castTags[i][k])))
      throw Error('Unexpected recording');
    if(map){
      if(map.hash!==game.hash)throw Error('Mismatched recruit art');
      const states=[game.initial,...game.events.map(e=>e.after)];
      for(const [k,state] of states.entries())for(const p of state.players){
        p.sheet=map.sheets[map.seats[p.id][k]];
        if(!/^[a-z0-9-]+$/.test(p.sheet||'')||!p.sheet.endsWith('-'+p.mask))throw Error('Missing recruit pose');
      }
    }
    // A carried injury has already been treated. Regeneration removes
    // that dressing permanently, even if the same limb is lost again.
    const treated=game.initial.players.map(p=>p.mask);
    let spect=game.initial.spect;
    for(const event of game.events){
      for(const p of event.after.players){
        treated[p.id]&=p.mask;
        p.fresh=p.mask&~treated[p.id];
      }
      const next=spect.slice();
      for(const fan of event.after.changes)next[fan.id]=fan;
      event.after.spect=spect=next;
      if(event.type==='special'){
        if(!['zora','stone'].includes(event.kind))throw Error('Unexpected attack');
        event.special=true;event.type='attack';
      }
    }
    return game;
  }
  async load(){
    const i=Number(params.get('cast'));
    this.pair=Number.isInteger(i)&&castGames[i]?i:0;
    this.record=await this.read(this.pair);
  }
  async init(note,signal,audio){
    this.note=note;this.update=signal;this.audio=audio;
    this.tracker=await loadTracker();
    await this.choose(this.pair);
  }
  async choose(i){
    if(lost){$('bouts').value=String(this.pair);return}
    if(this.busy||!castGames[i])return;
    if(this.pages&&i===this.pair)return;
    this.busy=true;
    const incoming=new Map(),version=surfaceVersion;
    $('bouts').disabled=$('new').disabled=true;
    try{
      const game=this.pages?await this.read(i):this.record;
      const keys=new Set();
      for(const state of [game.initial,...game.events.map(e=>e.after)])
        state.players.forEach((p,k)=>keys.add(castKey(i,k,p)));
      // No textures are decoded during combat. Keep the current match
      // playable until its replacement is complete, including on failure.
      const ids=[...keys],pages=await Promise.all(ids.map(key=>poseManifest(key,'cast')));
      if(lost||version!==surfaceVersion)throw Error('Graphics reset');
      await sprites.fixedGroup(pages);
      ids.forEach((key,k)=>incoming.set(key,pages[k]));
      if(i===3)await loadZora();
      if(lost||version!==surfaceVersion)throw Error('Graphics reset');
      if(this.pages){
        for(const page of this.pages.values())sprites.release(page.image);
        if(this.pair===3)releaseZora();
      }
      this.pages=incoming;this.pair=i;this.record=game;
      romans.splice(0,2,...game.initial.players.map(p=>p.name.split(' ')[0]));
      this.zoom=i===3?2.72:3.37;
      this.offset=i===4?18:7;
      this.labels();
      sound.silence();this.reset();
      if(loaded){
        const url=new URL(location.href);
        url.searchParams.set('cast',i);url.searchParams.delete('finish');
        try{history.replaceState(null,'',url)}catch{/* Read-only embed. */}
        lastTime=null;changed=true;
        if(cam.follow)this.center();
      }
    }catch(e){
      if(this.pages===incoming||!this.pages)throw e;
      for(const page of incoming.values())sprites.release(page.image);
      if(i===3)releaseZora();
      this.note('Unable to load that bout. Try again.');
    }finally{
      $('bouts').value=String(this.pair);
      $('bouts').disabled=$('new').disabled=this.busy=false;
    }
  }
  reset(){
    for(const f of house.people)f.backing=undefined;
    this.marks=[];
    super.reset();
    this.note(this.pair===4?'Two Manager recruits enter with existing injuries.':'Both fighters carry injuries into Roma.',true);
  }
  center(){
    const [a,b]=this.job.from;
    focus((a.x+b.x)/2,(a.y+b.y)/2-65+this.offset,this.zoom,true);
  }
  jump(){
    if(!loaded||this.busy)return;
    const was=settings.sound;
    sound.silence();settings.sound=false;
    try{
      this.reset();
      const events=this.record.events;
      const target=this.pair===4?events.findIndex(e=>e.after.players.some(p=>p.alive&&p.fresh)):
        events.findLastIndex(e=>e.type==='attack');
      while(this.index<target+1)this.advance(this.job.total-this.elapsed);
    }finally{settings.sound=was}
    lastTime=null;pause(false);ringside(true);this.center();
  }
  commit(){
    const j=this.job,e=j.event;
    if(j.applied)return;
    super.commit();
    if(j.type!=='attack')return;
    const i=e.target,p=this.state.players[i];
    const lost=p.mask&~j.before.players[i].mask;
    if(!lost)return;
    const frame=this.page(i).clips[p.alive?'hit':'collapse'][0];
    const wound=frame.wounds.find(w=>w[0]&lost);
    if(!wound)return;
    const land=p.alive&&(lost&12)&&(p.mask&12)===12;
    if(land)j.sink=HUMAN*(frame.chest[1]-this.page(i,j.before).clips.idle[0].chest[1]);
    const at=j.to[i];
    const x=at.x+HUMAN*wound[1],y=at.y+HUMAN*wound[2]-(j.sink||0);
    this.marks.push({x,y,floor:at.y+3,dir:i?1:-1,at:this.started+j.wind});
    const what=['left arm','right arm','left leg','right leg'][Math.log2(wound[0])];
    this.note(romans[i]+' loses the '+what+(land?' and fights on seated.':p.alive?'.':' and falls.'));
  }
  page(i,state=this.state){return this.pages.get(castKey(this.pair,i,state.players[i]))}
  next(){
    super.next();
    const j=this.job;
    if(j.type==='move')j.walk=j.total=625;
    if(j.type==='end')j.total=4200;
  }
  attack(j,e){
    const i=e.side,d=e.target;
    j.evade=e.miss||e.dodge;j.block=e.block;
    j.sling=e.weapon==='sling';j.throw=j.sling||e.kind==='stone';
    j.launch=j.sling?493:80;
    j.wind=j.throw?j.launch+428:e.special?536:432;
    j.hold=j.evade?27:e.block?123:88;
    j.end=j.wind+j.hold+470;
    j.total=j.end+440;
    const foe=this.page(d).clips;
    const block=j.block&&foe.block;
    const def=block?foe.block[3]:foe.idle[0];
    const anchor=block?def.shield:({head:def.head,larm:def.left,rarm:def.right})[e.loc]||def.chest;
    j.target=xy(j.from[d],anchor);
    if(j.evade)j.target[0]+=(d?1:-1)*76;
    if(j.sling){
      j.source=xy(j.from[i],this.page(i).clips.attack[5].tip);
    }else if(e.kind==='stone'){
      j.source=[j.from[d].x+243,j.from[d].y-251];
    }else if(!e.special){
      const clips=this.page(i).clips;
      j.strike=clips.close&&Math.abs(j.from[i].x-j.from[d].x)<150?'close':
        clips.reach&&(j.before.players[d].mask&12)!==12?'reach':'attack';
      const tip=clips[j.strike][5].tip;
      const projected=xy(j.from[i],tip);
      // Move along the sand. The blade spark stays pinned to the actual tip.
      j.shift=j.evade?0:j.target[0]-projected[0];
      j.depth=j.evade?0:Math.max(-25,Math.min(25,j.target[1]-projected[1]));
      j.target=[projected[0]+j.shift,projected[1]+j.depth];
    }
  }
  figure(i){
    const j=this.job,t=this.elapsed,b=t-j.wind,e=j.event;
    const at={...j.to[i]},player=this.state.players[i];
    let page=this.page(i);
    if(!player.alive){
      const u=j.type==='attack'?b/882:1;
      return pose(page,i,'collapse',sampleFrames(0,7,u),at);
    }
    let name='idle',n=Math.floor(frac(this.now/1620+i*.48)*4);
    if(j.type==='move'&&i===j.side){
      const u=clamp(t/j.walk),v=smooth(u);
      at.x=mix(j.from[i].x,at.x,v);at.y=mix(j.from[i].y,at.y,v);
      name='move';n=sampleFrames(0,page.clips.move.length-1,u);
    }else if(j.type==='attack'){
      if(i===j.side&&!e.special&&t<j.end){
        name=j.strike||'attack';
        if(j.sling)n=t<j.launch?sampleFrames(0,5,t/j.launch):sampleFrames(6,10,(t-j.launch)/497);
        else{
          n=b<0?sampleFrames(0,4,t/j.wind):b<j.hold?5:sampleFrames(6,10,(b-j.hold)/470);
          const k=smooth(t/j.wind)*smooth((j.end-t)/470);
          at.x+=k*j.shift;at.y+=k*j.depth;
        }
      }else if(i===e.target){
        if(j.block&&b>=-320&&b<410){
          // Preserve the physical board through the impact even if it breaks.
          if(player.L||b<j.hold){
            page=this.page(i,j.before);name='block';
            n=b<0?sampleFrames(0,2,1+b/320):b<j.hold?3:sampleFrames(4,6,(b-j.hold)/287);
          }else{name='hit';n=sampleFrames(1,4,(b-j.hold)/287)}
        }else if(j.evade&&Math.abs(b)<300){
          name='hit';n=sampleFrames(0,4,(b+300)/600);
          at.x+=(i?1:-1)*12*(1-Math.abs(b)/300);
        }else if(!j.evade&&b>=0&&b<580){
          name='hit';n=sampleFrames(0,4,b/580);
        }
      }
    }else if(j.type==='end'&&i===j.side&&t<1710){
      name='salute';n=sampleFrames(0,4,t/1710);
    }
    const p=pose(page,i,name,n,at);
    if(name==='close'||name==='reach')p.name='attack';
    if(i===e.target&&j.sink&&b>=0&&b<430){
      p.lift=b<285?j.sink*(1-(b/285)**2):Math.sin(Math.PI*(b-285)/145)*3;
      p.landing=b-285;
    }
    p.ranged=j.sling;
    return p;
  }
  draw(g,night){
    const j=this.job,t=this.elapsed,b=t-j.wind;
    drawBlood(g,this.marks,this.now,false);
    const a=this.figure(0),c=this.figure(1);
    const first=a.y<c.y||a.y===c.y&&j.side===1;
    drawPose(g,first?a:c,night,this.tracker,b);
    drawPose(g,first?c:a,night,this.tracker,b);
    drawBlood(g,this.marks,this.now,true);
    if(this.pair===3)this.bird(g,night,t);
    if(j.type!=='attack')return;
    if(j.throw&&t>=j.launch&&t<=j.wind){
      const u=(t-j.launch)/(j.wind-j.launch);
      const x=mix(j.source[0],j.target[0],u);
      const y=mix(j.source[1],j.target[1],u)-4*u*(1-u)*(j.sling?35:19);
      ellipse(g,x,y,4.1,3.8,'#3c2617');ellipse(g,x-.6,y-.8,3,2.6,'#a78d67');
      ellipse(g,x-1.4,y-1.6,1.5,1.1,'#fbe0a4');
    }
    if(!j.evade&&b>=0&&b<480){
      g.save();g.translate(...j.target);g.scale(.46,.46);
      glints(g,0,0,b,j.block?'block':'hit');g.restore();
    }
  }
  bird(g,night,t){
    const j=this.job,e=j.event;
    let bird=this.state.zora;
    if(e.kind==='zora'){
      const u=t<j.wind?smooth(t/j.wind):smooth((j.end-t)/(j.end-j.wind));
      const from=t<j.wind?j.before.zora||e.origin:e.origin;
      const to=j.from[e.target],p=j.before.players[e.target];
      const dx=(j.target[0]-to.x-3)*u/101.4;
      bird={r:mix(from.r,p.r,u)-dx,c:mix(from.c,p.c,u)+dx,
        lift:mix(89,to.y-j.target[1],u),flip:t>j.wind+100,strike:u>.67};
    }
    if(bird)drawZora(g,bird,night,this.now);
  }
  controls(){
    document.body.classList.add('cast');
    document.querySelector('h1 span').textContent='The cast';
    document.querySelector('.painting h2').textContent='Wounded rivals';
    document.querySelector('.hint').textContent='Select a spectator on the red benches.';
    for(const id of ['red','blue'])$(id).append(document.createElement('small'));
    const menu=document.querySelector('.manage');
    menu.querySelector('a').outerHTML='<a id="inspect" href="?roster=0">Fighter study</a>';
    const pick=document.createElement('select');
    pick.className='castSelect';pick.id='bouts';pick.disabled=true;
    pick.setAttribute('aria-label','Choose recorded bout');
    for(const [i,[,label]] of castGames.entries()){
      pick.add(new Option(i===4?label:'I II III IV'.split(' ')[i]+'  ·  '+label,i));
    }
    $('score').before(pick);
    pick.onchange=()=>this.choose(Number(pick.value));
    $('new').onclick=()=>this.jump();
  }
  labels(){
    const generated=this.pair===4;
    view.setAttribute('aria-label',romans.join(' versus ')+'. Select a spectator on the red benches or drag to pan when zoomed.');
    if(generated)$('bouts').options[4].textContent='Recruits · '+romans.join(' & ');
    document.querySelector('.painting .eyebrow').textContent=generated?'Manager  ◆  Recruits':'Roma  ◆  Printed fighters';
    for(const [i,id] of ['aulus','cassius'].entries()){
      const actor=this.record.initial.players[i];
      $(id).textContent=romans[i];$(id).title=actor.name+' · Watch from ringside';
      const cell=$(i?'blue':'red');
      cell.firstChild.textContent=romans[i];
      cell.style.borderColor=actor.color;
      cell.title=actor.name+' · '+actor.cls;
      $(id).style.setProperty('--dye',actor.color);
    }
    $('new').textContent=generated?'Last leg':'Last blow';
    $('inspect').href='?roster='+(generated?3:this.pair*2)+'&mask='+this.record.initial.players[0].mask;
    $('inspect').textContent=generated?'Printed cast':'Fighter study';
  }
  status(){
    const {job:j,state,record}=this;
    for(const [i,k] of ['aulus','cassius'].entries()){
      $(k).classList.toggle('active',j.side===i);
      const p=state.players[i],cell=$(i?'blue':'red');
      const text=p.alive?p.hp+' HP · '+p.ap+' AP · '+p.cf+' CF':'Fallen';
      const [,health,kit,injury]=cell.children;
      const equipment=p.alive?(p.R||'Unarmed')+(p.L?' · shield '+p.shield:''):'Eliminated';
      const loss=wounds(p),treatment=p.fresh?'Fresh wound this bout':'Treated before the bout';
      // Spending one AP shouldn't replace the equipment and injury labels.
      if(health.textContent!==text)health.textContent=text;
      if(kit.textContent!==equipment)kit.textContent=equipment;
      if(injury.textContent!==loss)injury.textContent=loss;
      if(injury.title!==treatment)injury.title=treatment;
    }
    if(chosen.label!==chosen.name+chosen.stand+chosen.backing)select(chosen);
    const label=j.type==='end'?romans[j.side]+' wins · '+record.turns+' turns':
      'Turn '+Math.max(1,state.turn)+' of '+record.turns+' · '+romans[j.side];
    if($('pending').textContent!==label)$('pending').textContent=label;
  }
}
