/* A rules-engine event stream, with view timing in milliseconds. No dice,
   AI, damage or winner is computed here. Only play verified kit combinations. */
'use strict';
const games=new Map([[6,'h2286806110'],[98,'h728555349'],[49,'h4166610097'],[58,'h1016423456'],[42,'h1924168112']]);
class Bout extends Exhibition {
  async load(){
    const game=await fetch('featured.json').then(r=>r.json());
    let spect=game.initial.spect;
    for(const {after} of game.events){
      const next=spect.slice();
      for(const p of after.changes)next[p.id]=p;
      after.spect=spect=next;
      delete after.changes;
    }
    this.setGame(game);
  }
  setGame(game){
    if(games.get(game.seed)!==game.hash||game.initial.spect.length!==32||
       game.events.some(e=>e.type==='attack'&&(e.thrown||e.kind!=='player'||e.weapon==='punch')))
      throw Error('Unverified duel');
    this.record=game;
  }
  async init(...args){
    const load=async id=>{
      const [sheet,page]=await Promise.all([fetch(id+'.json').then(r=>r.json()),loadImage(id+'.webp')]);
      return romans.map(name=>{
        const data=sheet[name.toLowerCase()];
        splitCells(page,Object.values(data.clips).flat());
        return data;
      });
    };
    const [guards,bare]=await Promise.all([load('guards'),load('bare'),super.init(...args)]);
    this.guards=guards;this.bare=bare;
    this.actors.forEach((a,i)=>Object.assign(a.clips,guards[i].clips));
  }
  reset(){
    house.reset();
    this.started=this.now=this.index=0;
    this.combo=[0,0];
    this.state=this.record.initial;house.sync(this.state);
    this.note('The gates open in Roma.',true);
    this.next();
  }
  commit(){
    const j=this.job,e=j.event;
    if(j.applied)return;
    const before=this.state,after=e.after;
    this.state=after;j.applied=true;
    house.sync(after);
    if(e.type==='attack'){
      const broke=before.players[e.target].L&&!after.players[e.target].L;
      this.note(e.text+(broke?' '+romans[e.target]+' loses his shield.':''));
    }
    if(e.type==='cheer'){
      for(const f of house.people)if(f.sec===e.sec&&!f.gone)
        house.animate(f,'cheer',this.now+f.k%5*33,1240);
      this.audio('cheer',.25);
      this.note(e.text);
    }
    if(e.type==='move'){
      if(this.record.events[this.index]?.type!=='move')this.note(romans[e.side]+' takes the center.');
      this.audio('step',.28);
    }
    if(e.type==='end'){
      this.note(romans[e.side]+' wins. '+e.text);
      house.react('favor',this.now);house.acclaim(e.side,this.now,.93);this.audio('cheer',.53);
    }
    this.update();
  }
  next(){
    if(this.index>=this.record.events.length){this.reset();return}
    const e=this.record.events[this.index++],{side,type}=e;
    const j=this.job={type,side,event:e,before:this.state,from:this.state.players.map(tile),
      to:e.after.players.map(tile),walk:0,total:210};
    if(type==='move'){j.total=356;j.walk=j.total}
    if(type==='cheer')j.total=345;
    if(type==='turn'&&this.index===1)j.total=820;
    if(type==='end')j.total=3400;
    if(type==='attack'){
      // Contact moves from the defender's shield to their torso when
      // the shield is gone. The impact stays fixed on the attack pose.
      const hit=(e.bash?this.guards:this.actors)[side].impact;
      const chest=this.actors[1-side].clips.hit[0].chest;
      j.gap=e.miss||e.dodge?1.27:e.block?(e.bash?this.guards[side].spacing:this.data.spacing):
        Math.abs(hit[0]-chest[0]);
      j.evade=e.miss||e.dodge;
      j.block=e.block;j.bash=e.bash;j.alt=!j.bash&&this.combo[side]++%2===1;
      j.wind=j.bash?351:side?370:445;
      j.hold=j.evade?24:j.block?97:75;
      j.end=j.wind+j.hold+(side?450:520);
      j.total=j.end+144;
    }else if(type!=="move"){this.commit();return}
    this.update();
  }
  advance(dt){
    while(dt>.0001){
      const j=this.job,t0=this.elapsed,delta=Math.min(dt,j.total-t0);
      this.now+=delta;dt-=delta;
      if(j.type==='attack'){
        const crossed=t=>t0<t&&this.elapsed>=t;
        if(crossed(j.wind-130))this.audio('whoosh',.38);
        if(crossed(j.wind)){
          this.commit();
          if(!j.evade){
            this.audio(j.block?'block':j.bash||j.side?'hit':'axe',.69);
            if(j.event.damage)this.audio('grunt',.35);
            house.react(j.block?'hail':'surprise',this.now);
          }
          house.acclaim(j.block||j.evade?1-j.side:j.side,this.now,j.evade?.4:.74);
        }
      }
      if(this.elapsed>=j.total-.0001){
        this.commit();this.started=this.now;this.next();
      }
    }
  }
  figure(i){
    const j=this.job,t=this.beat,p=super.figure(i);
    if(j.type==='attack'){
      // Both logical pieces stay on their tiles. Plant the leading foot for
      // contact, then recover to the exact tile center before the next action.
      const dist=HUMAN*j.gap;
      const k=smooth(t/j.wind)*smooth((j.end-t)/(j.end-j.wind-j.hold));
      p.x+=(i?1:-1)*.5*k*(dist-(j.to[1].x-j.to[0].x));
    }
    if(j.type==='end'&&i===j.side&&t<1460){
      p.name='taunt';p.n=sampleFrames(0,14,t/1460);
    }
    if(j.type==='end'&&i!==j.side){
      p.name='hit';p.n=5;p.fade=0;
    }
    if(j.type==='attack'&&!this.state.players[i].alive){
      p.fade=1-smooth((t-j.wind-95)/365);
      if(t>j.wind+220){p.name='hit';p.n=5}
    }
    const bare=!j.before.players[i].L;
    p.frame=(bare?this.bare[i].clips:this.actors[i].clips)[p.name][p.n];
    return p;
  }
}
