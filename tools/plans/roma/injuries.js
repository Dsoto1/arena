/* Magnus Edition, pp. 13 and 21. These views read the recorded match or
 * the real game's 32 equipment fixtures. No combat decisions live here. */
'use strict';
async function poseManifest(key,dir){
  const res=await fetch(dir+'/'+key+'.json');
  if(!res.ok)throw Error('Missing pose set '+key);
  return res.json();
}
async function artPage(key,dir='limbs'){
  const page=await poseManifest(key,dir);
  await sprites.fixed(page.image,Object.values(page.clips).flat());
  return page;
}
async function artObject(path,w,h){
  const cell={x:0,y:0,w,h};
  await sprites.fixed(path,[cell]);
  return cell.sprite;
}
const loadTracker=()=>artObject('player-tracker.png',166,166);
function markTile(g,tracker,p){
  // Leave the face of the printed player marker visible next to the body.
  const x=p.x+(p.i?-5:5),y=p.y+13;
  haze(g,x,y+2,19,9,'#3b1b10aa');
  g.drawImage(tracker,x-14,y-7,28,14);
}
function pose(page,i,name,n,at){
  const clip=page.clips[name],frame=clip[n];
  return {i,name,n,frame,clip,x:at.x,y:at.y};
}
function drawPose(g,p,night,tracker,age){
  const {x,y,frame:f,clip,n,name}=p,s=HUMAN/f.unit;
  const down=name==='collapse'&&n>=5;
  haze(g,x+(down?0:night?7:16),y+4,down?89:52,down?19:14,night?'#32112892':'#4a241885',down?0:.22);
  for(const foot of f.feet){
    const [a,b]=xy(p,foot);
    haze(g,a,b+4,18,7,foot[2]>.04?'#42222342':'#2e160fbd');
    if(name==='move'||name==='bareMove')dust(g,a,b,(age+120)%335,.42);
  }
  if(f.wounds&&!down){
    if(f.feet.length===0)haze(g,x,y+1,24,7,'#371808ad');
    else for(const [dx,dy,h] of f.feet)if(h<.041)
      haze(g,x+dx*HUMAN,y+dy*HUMAN+1,13,4,'#371808af');
    if(p.landing>=0)dust(g,x,y,p.landing,.83);
  }
  if(down)dust(g,x,y,age-470,.8);
  if(!p.ranged&&(name==='attack'||name==='high')&&n>=4&&n<=6){
    // The shortened tracks still end the streak at the rendered blade.
    g.save();g.globalAlpha*=n===6?.35:.72;
    for(let k=n-1;k<=n;k++){
      const a=xy(p,clip[k-1].tip),b=xy(p,clip[k].tip);
      stroke(g,'rgba(255,237,157,.72)',k===n?2:1,a,b);
    }
    g.restore();
  }
  g.drawImage(f.sprite,x-f.ax*s,y-f.ay*s-(p.lift||0),f.w*s,f.h*s);
  if(down&&n===clip.length-1)markTile(g,tracker,p);
}

// Aulus begins with his axe. The last frame showing it in his grip and
// the first projectile sample have exactly the same grip and blade points.
function axeFlight(origin,release,target,u){
  const hand=xy(origin,release.grip),edge=xy(origin,release.tip);
  const dx=edge[0]-hand[0],dy=edge[1]-hand[1],length=Math.hypot(55,78.6);
  const start=Math.atan2(dy,dx),angle=mix(start,tau+.39,u);
  const scale=mix(Math.hypot(dx,dy)/length,HUMAN/340,smooth(u*3));
  // Follow a ballistic arc at the axe's center of mass, not the rotating tip.
  const radius=length*scale;
  const endRadius=length*HUMAN/340;
  const cx=mix(hand[0]+.68*dx,target[0]-.32*endRadius*Math.cos(.39),u);
  const cy=mix(hand[1]+.68*dy,target[1]-.32*endRadius*Math.sin(.39),u)-4*u*(1-u)*41;
  const vx=radius*Math.cos(angle),vy=radius*Math.sin(angle);
  return {x:cx-.68*vx,y:cy-.68*vy,angle:angle-Math.atan2(-78.6,55),scale,
    tip:[cx+.32*vx,cy+.32*vy]};
}
function drawBlood(g,marks,now,air){
  for(const mark of marks){
    const ms=now-mark.at;
    if(ms<0||air&&(reduced||ms>525))continue;
    // Fixed ballistic drops. Mark the actual impact tile through the
    // finish. No random generator, texture, timer, or simulation object.
    for(let i=0;i<10;i++){
      const u=ms/(235+rand(i+6)*275);
      const x=mark.x+mark.dir*(rand(i+17)*34-8)*Math.min(u,1);
      const floor=mark.floor+rand(i+5)*9-4;
      const r=.64+1.15*rand(i+9);
      if(air&&u<1){
        const y=mix(mark.y,floor,u*u)-u*(1-u)*(32+rand(i+23)*48);
        ellipse(g,x,y,r*.74,r*1.45,i%2?'#9d1914':'#621317',mark.dir*(u-.7)*2);
      }else if(!air&&u>=1){
        ellipse(g,x,floor,r*1.57,r*.77,i%3?'#811c14bf':'#551512d0',rand(i)*.4);
      }
    }
  }
}
class LastArm extends Bout {
  async load(){await super.load('last-arm.json')}
  verify(g){
    if(g.hash!=='h3342671223'||g.events.length!==52||g.initial.spect.length!==32||
        g.initial.players.map(p=>p.mask).join()!=='1,13'||g.events.at(-1).after.players[0].mask!==3)
      throw Error('Unexpected injury recording');
  }
  async init(note,signal,audio){
    this.note=note;this.update=signal;this.audio=audio;
    [this.aulus,this.cassius,this.defeat,this.tracker,this.axe]=await Promise.all([
      artPage('0-1'),artPage('1-13'),artPage('aulus-fresh2-3','cast'),loadTracker(),artObject('axe.webp',78,148)]);
    this.reset();
  }
  reset(){
    this.marks=[];
    super.reset();this.note('Both enter wounded. Cassius has one arm and no legs.',true);
  }
  commit(){
    const j=this.job;
    if(j.applied)return;
    super.commit();
    if(j.type==='attack'&&!this.state.players[0].alive){
      this.marks.push({x:j.target[0],y:j.target[1],floor:j.to[0].y+3,dir:-1,at:this.started+j.wind});
    }
  }
  lastBlow(){
    if(!loaded)return;
    const was=settings.sound;
    sound.silence();settings.sound=false;
    try{
      this.reset();
      while(this.index<this.record.events.length-1)this.advance(this.job.total-this.elapsed);
    }finally{settings.sound=was}
    lastTime=null;pause(false);ringside(true);
    const at=this.job.to;
    focus((at[0].x+at[1].x)/2,(at[0].y+at[1].y)/2-55,3.1,true);
  }
  attack(j,e){
    j.evade=e.miss||e.dodge;
    j.throw=e.thrown;
    j.track=e.thrown?'throw':e.loc==='head'?'high':'attack';
    j.launch=360;j.wind=e.thrown?890:435;
    j.hold=j.evade?26:93;
    j.end=j.wind+j.hold+465;
    j.total=j.end+325;
    if(j.throw){
      j.target=xy(j.to[1],this.cassius.clips.idle[0].chest);
    }else{
      const tip=this.cassius.clips[j.track][5].tip;
      const point=e.loc==='rarm'?[.17,-.50]:e.loc==='head'?[.08,-.81]:[.08,-.59];
      j.shift=j.evade?0:j.to[0].x-j.to[1].x+HUMAN*(point[0]-tip[0]);
      j.lift=j.evade?0:HUMAN*(point[1]-tip[1]);
      j.target=xy({x:j.to[1].x+j.shift,y:j.to[1].y+j.lift},tip);
    }
  }
  next(){
    super.next();
    const j=this.job;
    if(j.type==='move')j.walk=j.total=j.side?760:475;
    if(j.type==='end')j.total=6800;
  }
  figure(i){
    const j=this.job,t=this.elapsed,at={...j.to[i]},page=i?this.cassius:this.aulus;
    const empty=!i&&!j.before.players[i].R;
    const gear=name=>empty?'bare'+name[0].toUpperCase()+name.slice(1):name;
    if(!this.state.players[i].alive){
      const u=j.type==='end'?1:(t-j.wind)/850;
      return pose(this.defeat,i,'collapse',sampleFrames(0,7,u),at);
    }
    let name=gear('idle'),n=Math.floor(frac(this.now/1600+i*.38)*4);
    if(j.side===i&&j.type==='move'){
      const u=clamp(t/j.walk),v=smooth(u);
      name=gear('move');n=sampleFrames(0,4,u);
      at.x=mix(j.from[i].x,at.x,v);at.y=mix(j.from[i].y,at.y,v);
    }else if(j.type==='attack'){
      const b=t-j.wind;
      if(i===j.side){
        if(j.throw){
          name='throw';n=t<j.launch?sampleFrames(0,4,t/j.launch):sampleFrames(5,10,(t-j.launch)/610);
        }else if(t<j.end){
          name=j.track;
          n=b<0?sampleFrames(0,4,t/j.wind):b<j.hold?5:sampleFrames(6,10,(b-j.hold)/465);
          const k=smooth(t/j.wind)*smooth((j.end-t)/465);
          at.x+=k*j.shift;at.y+=k*j.lift;
        }
      }else if(j.evade&&Math.abs(b)<340){
        name=gear('dodge');n=sampleFrames(0,6,(b+340)/680);
      }else if(!j.evade&&b>=0&&b<590){
        name=gear('hit');n=sampleFrames(0,5,b/590);
      }
    }else if(j.type==='end'&&i===j.side&&t<1520){
      name='taunt';n=sampleFrames(0,3,t/1520);
    }
    return pose(page,i,name,n,at);
  }
  draw(g,night){
    const j=this.job,t=this.elapsed;
    drawBlood(g,this.marks,this.now,false);
    for(const i of [0,1])drawPose(g,this.figure(i),night,this.tracker,t-(j.wind??-1000));
    drawBlood(g,this.marks,this.now,true);
    if(j.type!=='attack')return;
    if(j.throw&&t>=j.launch&&t<=j.wind){
      const a=axeFlight(j.from[0],this.aulus.clips.throw[4],j.target,(t-j.launch)/(j.wind-j.launch));
      g.save();g.translate(a.x,a.y);g.rotate(a.angle);g.scale(a.scale,a.scale);
      g.drawImage(this.axe,-21,-117,78,148);g.restore();
    }
    if(!j.evade){
      // Keep the point of contact readable on the smaller, seated fighter.
      g.save();g.translate(...j.target);g.scale(.63,.63);
      glints(g,0,0,t-j.wind,'hit');g.restore();
    }
  }
}

class InjuryStudy extends Exhibition {
  async load(){
    const [map,game]=await Promise.all(['limbs','last-arm'].map(k=>fetch(k+'.json').then(r=>r.json())));
    this.record=game;this.fixtures=[map.fighters.aulus,map.fighters.cassius];
  }
  async init(note,signal,audio){
    this.now=this.started=0;this.audio=audio;
    this.tracker=await loadTracker();
    house.reset();house.sync(this.record.initial);
    await this.choose(1,13);
  }
  async choose(i,m){
    if(this.busy||!this.fixtures?.[i]?.[m])return;
    this.busy=true;
    $('study').setAttribute('aria-busy','true');
    try{
      const key=i+'-'+m;
      if(this.side!==i||this.mask!==m){
        const page=await artPage(key);
        if(this.page)sprites.release(this.page.image);
        this.page=page;
      }
      this.side=i;this.mask=m;this.row=this.fixtures[i][m];
      this.reset();
      if(loaded)ringside(true);
    }catch(e){
      if(!this.page)throw e;
      $('reason').textContent='Could not load that pose. Please try again.';
    }finally{this.busy=false;$('study').removeAttribute('aria-busy')}
  }
  async selectPose(side,mask){
    if(!loaded||this.busy)return;
    await this.choose(side,mask);
    if(!reduced)pause(false);
    else if(!this.row.alive&&settings.paused){this.advance(this.duration);changed=true}
  }
  reset(){this.play(this.row.alive?'idle':'collapse')}
  play(name){
    const r=this.row;
    if(!this.page.clips[name]||(!r.alive&&name!=='collapse'))return;
    if(name==='bash'&&!r.attackHands.includes('L'))return;
    this.started=this.now;this.job={type:name,walk:0,side:this.side};
    this.duration={idle:1600,move:970,attack:1110,bash:1110,block:1080,taunt:1440,collapse:855}[name];
    this.update();changed=true;
  }
  advance(dt){this.now+=dt}
  figure(){
    const name=this.job.type,i=this.side,clip=this.page.clips[name];
    let t=this.elapsed/this.duration;
    if(name!=='collapse')t=frac(t/(name==='idle'?1:1.22))*(name==='idle'?1:1.22);
    let x=CX,y=CY;
    if(name==='move'){
      // One tile out and back. The limb pose carries the planted foot or seated push.
      const u=frac(this.elapsed/(2*this.duration))*2;
      const q=u<=1?u:2-u;
      t=q;
      x+=(i?-1:1)*50.7*(smooth(q)-.5);y+=25.35*(smooth(q)-.5);
    }
    return pose(this.page,i,name,sampleFrames(0,clip.length-1,t),{x,y});
  }
  draw(g,night){drawPose(g,this.figure(),night,this.tracker,this.elapsed)}
  update(){
    const r=this.row,fall=this.job.type==='collapse',bits=[1,2,4,8];
    for(const b of bits){
      const lost=!!(r.mask&b);
      press('bit'+b,lost);
      $('bit'+b).querySelector('small').textContent=lost?'Lost':'Intact';
    }
    for(const [i,id] of ['aulus','cassius'].entries()){
      $(id).classList.toggle('active',i===this.side);press(id,i===this.side);
    }
    $('who').textContent=romans[this.side];
    $('reason').textContent=!r.alive?'Both arms lost. Eliminated.':fall?'Vital injury preview · head or chest at zero.':
      r.lost.length===0?'Full kit · all limbs intact.':(r.mask&12)===12?'Both legs lost. One base move remains.':
      (r.mask&12)?'One leg lost. Movement is reduced.':'One arm lost. One fewer attack.';
    $('equipment').textContent=fall?'Tracker marks the fallen fighter.':
      [r.R,r.L&&r.L+' shield'].filter(Boolean).join(' · ').replace(/^./,c=>c.toUpperCase());
    $('mobility').textContent=fall?'Fallen':r.movement+' move'+(r.movement===1?'':'s')+' · '+r.attackHands.length+' attacking '+(r.attackHands.length===1?'hand':'hands');
    for(const b of document.querySelectorAll('[data-motion]')){
      const key=b.dataset.motion;
      b.hidden=!this.page.clips[key]||key==='bash'&&!r.attackHands.includes('L');
      press(b.id,key===this.job.type);
    }
    $('act-collapse').textContent=!r.alive?'Replay fall':'Vital injury';
  }
  controls(){
    document.body.classList.add('study');
    document.querySelector('h1 span').textContent='Fighter study';
    document.querySelector('.painting h2').id='who';
    document.querySelector('.painting .eyebrow').textContent='Roma  ◆  Fighter study';
    $('sound').hidden=true;
    for(const id of ['aulus','cassius'])$(id).title='Study '+romans[Number(id==='cassius')];
    $('replay').title='Reset pose';$('replay').setAttribute('aria-label','Reset pose');
    document.querySelector('aside').insertAdjacentHTML('beforeend',
      '<section id="study"><div id="mobility"></div><div id="equipment"></div>'+
      '<div class="eyebrow">Toggle a limb</div><div class="options">'+
      ['Left arm','Right arm','Left leg','Right leg'].map((label,i)=>'<button id="bit'+(1<<i)+'">'+label+'<small></small></button>').join('')+
      '</div><p id="reason" role="status"></p><div class="eyebrow">Movement &amp; combat</div><div class="options actions24">'+
      Object.entries({idle:'Guard',move:'Move',attack:'Strike',bash:'Shield bash',block:'Block',taunt:'Salute',collapse:'Vital injury'}).map(([key,label])=>
        '<button id="act-'+key+'" data-motion="'+key+'">'+label+'</button>').join('')+
      '</div><div class="manage"><a href="?lastarm&view=ringside">Last arm duel</a><a href="?">Full kits</a></div></section>');
    for(const b of [1,2,4,8])$('bit'+b).onclick=async()=>{
      await this.selectPose(this.side,this.mask^b)
    };
    for(const b of document.querySelectorAll('[data-motion]')){
      b.onclick=()=>{if(loaded){this.play(b.dataset.motion);pause(false);ringside(true)}};
    }
  }
}
