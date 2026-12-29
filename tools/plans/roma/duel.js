/* A choreography player for the two printed kits. No calls into the rules engine.
   The timeline is in exhibition milliseconds. A shared contact tick locks the
   weapon, shield, small hold, particle source and sound, even when stepping. */
'use strict';
const romans=['Aulus','Cassius'];
const xy=(p,v)=>[p.x+HUMAN*v[0],p.y+HUMAN*v[1]];
const home=[CX,CY,232];
const locations=([x,y,gap])=>[{x:x-gap/2,y},{x:x+gap/2,y}];
function sampleFrames(start,end,t){return Math.min(end,Math.floor(start+(end-start+1)*clamp(t)))}
function dust(g,x,y,t,force=1){
  const u=t/440;if(u<0||u>=1)return;
  g.save();g.globalAlpha*=(1-u)*.82;
  for(let i=0;i<8;i++){
    const s=(i%2?1:-1),a=rand(i)*u*force;
    haze(g,x+s*(a*40+4),y-14*a,6+18*u,4+10*u,'#cb8c48a0');
    ellipse(g,x+s*(a*51+3),y-13*a-5*Math.sin(Math.PI*u),1.2,1,'#77401ae6');
  }
  g.restore();
}
function glints(g,x,y,t,flavor){
  if(t<0||t>480)return;
  const u=t/480,hot=clamp(1-u*4),magic=flavor==='offer',block=flavor==='block';
  const tone=magic?'#f7ee6d':block?'#ffbd42':'#ff7b36';
  g.save();g.globalAlpha*=1-u;
  haze(g,x,y,50+32*hot,54+32*hot,tone+(hot>.4?'e4':'48'));
  if(hot>0){
    g.save();g.translate(x,y);g.rotate(-.32);
    g.scale(1,.4);star(g,0,0,68*hot,'#ff962a');g.scale(.79,2);
    star(g,0,0,53*hot,'#fffbd9');g.restore();
  }
  if(magic){
    g.strokeStyle='#fff4a6';g.lineWidth=1.6;g.beginPath();g.arc(x,y,42*(1-(1-u)**3),0,tau);g.stroke();
  }
  for(let i=0;i<(block?22:15);i++){
    const r=rand(i+45)*tau,d=(15+rand(i+7)*80)*(1-(1-u)**3);
    const dx=Math.cos(r)*d,dy=Math.sin(r)*d*.71;
    const a=x+dx,b=y+dy+(magic?-u*63:53*u*u-u*15);
    if(u<.06)continue;
    if(magic||i%6===0)star(g,a,b,rand(i+19)*5+1,'#fffaab');
    else{
      const alpha=(1-u)*.36;
      g.beginPath();g.moveTo(a,b);g.lineTo(a+dy*.026,b-dx*.026);
      g.lineTo(a-dx*alpha,b-dy*alpha);g.closePath();
      g.fillStyle=i%3?'#ffb936':'#fffae1';g.fill();g.strokeStyle='#e16e13';g.lineWidth=.5;g.stroke();
    }
  }
  g.restore();
}
function object(g,x,y,angle,kind){
  g.save();g.translate(x,y);g.rotate(angle);
  if(kind==='offer'){
    haze(g,0,0,23,23,'#ffc945ce');
    g.fillStyle='#6e320b';g.fillRect(-3.4,-12,6.8,9);
    g.fillStyle='#ffc256';g.fillRect(-4,-11,8,3);
    ellipse(g,0,1,8,8.5,'#67230e');ellipse(g,0,1,6.8,7.2,'#fdc26a');
    ellipse(g,0,2,5.9,5.9,'#ae0818');ellipse(g,-1,2,4,4,'#ed2031');
    ellipse(g,-3,-1,1.1,2.5,'#fffbe4',.6);star(g,3.4,-4,3,'white');
  } else {
    ellipse(g,0,0,7,5.4,'#3b2421');ellipse(g,-.5,-1.1,6,4,'#6c5246');
    ellipse(g,-1,-3,4,1.6,'#b9a089');
  }
  g.restore();
}
function trail(g,p,src,i,t){
  // Sweep the real blade tip through the last three sampled poses.
  if(i<7||i>12)return;
  const points=[];
  for(let k=Math.max(5,i-4);k<=i;k++){
    const a=xy(p,src[k].tip),b=xy(p,src[k].grip);
    points.push([a,[mix(a[0],b[0],.29),mix(a[1],b[1],.29)]]);
  }
  g.save();g.globalAlpha*=clamp(1-t/135);
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j];
    g.fillStyle='rgba(255,201,100,'+j*.095+')';g.beginPath();
    for(const pt of [a[0],b[0],b[1],a[1]])g.lineTo(...pt);
    g.closePath();g.fill();stroke(g,'rgba(255,255,223,'+j*.23+')',j*.75,a[0],b[0]);
  }
  g.restore();
}
class Exhibition {
  async init(note,signal,audio){
    this.note=note;this.update=signal;this.audio=audio;
    const resp=await fetch('duel.json');
    if(!resp.ok)throw Error('Duel poses unavailable');
    this.data=await resp.json();
    this.actors=[this.data.aulus,this.data.cassius];
    for(const a of this.actors)for(const k of ['launch','stop','walk','idle','attack','attack2','taunt','block','hit','catch']){
      if(!a.clips[k]?.length)throw Error('Missing pose '+k);
    }
    await Promise.all(this.actors.map(async a=>{
      const image=await loadImage(a.image);
      splitCells(image,Object.values(a.clips).flat());
    }));
    this.reset();
  }
  reset(){
    house.reset();this.now=0;this.started=0;this.jobs=[];this.manual=null;
    this.last=locations([CX,CY,320]);this.turn=0;this.combo=[0,0];this.autoStep=0;
    this.note('The gates open in Roma.',true);this.create({type:'intro'});
  }
  cue(type,who){
    this.manual={type,who};this.jobs=[];
    this.update();
  }
  next(){
    if(this.manual){
      const m=this.manual;this.manual=null;
      if(m.type==='attack')return {type:'attack',side:m.who,block:true,alt:++this.combo[m.who]%2===0,manual:true};
      return {type:m.type,fan:m.who,manual:true};
    }
    if(!this.jobs.length){
      // Four short passages. No cut back to the start between loops.
      const i=this.turn++%4;
      const first=[0,1,0,1][i],s=i%2?1:0;
      const attacks=[
        {type:'attack',side:first,block:true,alt:i>=2},
        {type:'attack',side:1-first,block:i===2,alt:i%2===1,counter:true}
      ];
      const offers=[6,18,27,10,1,15,20,29];
      const k=offers[this.autoStep++%offers.length];
      const response={type:i===1?'stone':i===2?'cheer':'offer',fan:house.people[k]};
      this.jobs.push(...attacks,{type:'break'},response);
      if(s)this.jobs.push({type:'attack',side:first,block:false,alt:true});
    }
    return this.jobs.shift();
  }
  create(job){
    const j=this.job=job;j.from=this.last;
    const {type,fan,side,counter}=j;
    const blockDist=HUMAN*this.data.spacing;
    let goal=home,span=540;
    if(type==='intro'){goal=[CX,CY,277];span=950}
    if(type==='attack'){
      const delta=counter?(side? -28:28):0;
      const center=counter?((j.from[0].x+j.from[1].x)*.5+delta):CX;
      goal=[center,CY,j.block?blockDist:HUMAN*(side?.73:.84)];
      j.wind=(side?352:424)+(j.alt?40:0);
      j.hold=j.block?92:74;
      j.end=j.wind+j.hold+(side?425:505);
      span=j.end+(counter?135:80);
    }
    if(fan){
      if(type==='cheer'){span=1290}
      else {
        j.target=type==='offer'?fan.side:1-fan.side;
        const gap=210,shift=j.target?-gap/2:gap/2;
        // The favored fighter (or rival) steps inside the throwing quadrant.
        // Inverse projection is c-r=(x-CX)/50 and c+r-12=(y-CY)/25.
        const [dx,dy]=[[0,0],[109,0],[0,-100],[-109,0],[0,100]][fan.quadrant];
        goal=[CX+dx+shift,CY+dy,gap];
        j.release=570;j.arrive=j.release+(type==='offer'?855:640);span=j.arrive+660;
      }
    }
    j.to=locations(goal);
    const travel=Math.max(...j.to.map((p,i)=>Math.hypot(p.x-j.from[i].x,(p.y-j.from[i].y)*1.55)));
    j.walk=travel<9?0:Math.min(1460,Math.max(225,travel*5.1));
    if(counter)j.walk=Math.min(174,j.walk);
    j.span=span;j.total=span+j.walk;
    this.last=j.to;
    this.update();
  }
  get elapsed(){return this.now-this.started}
  get beat(){return this.elapsed-this.job.walk}
  advance(dt){
    while(dt>.00001){
      const j=this.job,prev=this.beat;
      const use=Math.min(dt,j.total-this.elapsed);this.now+=use;dt-=use;
      const at=this.beat;
      if(prev<0&&at>=0||!j.begun&&at>=0){
        j.begun=true;
        if(j.fan){
          const f=j.fan;house.animate(f,j.type,this.now-at,j.type==='cheer'?1300:950);
          if(j.type==='cheer'){
            this.note(f.name+' leads a cheer for '+romans[f.side]+'.');
            this.audio('cheer',.46);house.acclaim(f.side,this.now,.94);house.react('hail',this.now);
          }
        }
      }
      if(prev<0&&Math.floor((prev+j.walk)/235)!==Math.floor((at+j.walk)/235))this.audio('step',.26);
      if(j.type==='attack'){
        if(prev<j.wind-130&&at>=j.wind-130)this.audio('whoosh',.47);
        if(prev<j.wind&&at>=j.wind){
          const {side,block,counter}=j,def=1-side;
          this.audio(block?'block':side?'hit':'axe',.72);
          if(!block)this.audio('grunt',.35);
          house.acclaim(block?def:side,this.now,block?.55:.76);
          house.react(block?'hail':'surprise',this.now);
          const who=romans[side],other=romans[def];
          this.note(block?other+' stops '+who+'’s '+(side?'blade':'axe')+' on his shield.':
            who+(counter?' counters. ':' strikes. ')+other+' staggers.');
        }
        if(prev<j.wind+170&&at>=j.wind+170)this.audio('cheer',.22);
      }
      if(j.release&&prev<j.release&&at>=j.release){
        this.audio('whoosh',.32);this.note(j.fan.name+(j.type==='offer'?' tosses an elixir to ':' throws a stone at ')+romans[j.target]+'.');
      }
      if(j.arrive&&prev<j.arrive&&at>=j.arrive){
        const good=j.type==='offer';
        house.react(good?'favor':'surprise',this.now);
        house.acclaim(j.fan.side,this.now,.54);
        this.audio(good?'cheer':'hit',.42);
        if(good)this.note(romans[j.target]+' catches the Health Elixir.');
      }
      if(this.elapsed>=j.total-.00001){
        this.started=this.now;this.create(this.next());
      }
    }
  }
  figure(i){
    const j=this.job,t=this.beat,a=this.actors[i];
    const source=j.from[i],to=j.to[i];
    let x=to.x,y=to.y,name='idle',n=-1;
    if(t<0){
      const u=this.elapsed/j.walk;
      const d=Math.hypot(to.x-source.x,(to.y-source.y)*1.55);
      const forward=(to.x-source.x)*(i?-1:1)>0;
      let l=mix(u,smooth(u),.28);
      if(d>=105&&j.walk>=665){
        // Ease into a whole number of strides so the lead foot plants on
        // the same side as the final walking frame. Reverse on retreat.
        const start=forward?180:230,end=forward?230:180;
        const ms=this.elapsed,run=j.walk-start-end,den=run+(start+end)/2;
        const v=forward?ms:j.walk-ms;
        if(v<180){name='launch';n=sampleFrames(0,5,v/180)}
        else if(v>=180+run){name='stop';n=sampleFrames(0,7,(v-180-run)/230)}
        else {
          const steps=Math.max(1,Math.round(d*run/(den*HUMAN*.554)));
          name='walk';n=Math.floor(frac((v-180)*steps/run)*a.clips.walk.length);
        }
        l=ms<start?ms*ms/(2*start*den):ms>start+run?1-t*t/(2*end*den):(ms-start/2)/den;
      } else if(d>7){
        const z=Math.max(.5,Math.round(2*d/(HUMAN*.554))*.5);
        name='walk';n=Math.floor(frac((forward?l:-l)*z)*a.clips.walk.length);
      }
      x=mix(source.x,to.x,l);y=mix(source.y,to.y,l);
    } else if(j.type==='attack'){
      const b=t-j.wind,def=i!==j.side;
      if(def&&j.evade){
        if(b>-315&&b<315){name='dodge';n=Math.round((b+315)/63)}
      }else if(def&&!j.block){
        if(b>=0&&b<515){name='hit';n=sampleFrames(0,a.clips.hit.length-1,b/515)}
      } else if(t<j.end){
        name=def?'block':j.bash?'bash':j.alt?'attack2':'attack';
        // Emphasise anticipation and accelerate the last part of the strike.
        if(b<0){
          const u=t/j.wind;
          n=u<.68?sampleFrames(0,5,u/.68):sampleFrames(6,9,(u-.68)/.32);
        } else if(b<j.hold)n=10;
        else n=sampleFrames(11,20,(b-j.hold)/(j.end-j.wind-j.hold));
      }
    } else if(j.type==='intro'||(j.type==='cheer'&&j.fan&&i===j.fan.side)){
      const u=t-i*65;if(u>=0&&u<850){name='taunt';n=sampleFrames(0,14,u/850)}
    } else if(j.arrive&&j.target===i){
      const u=t-j.arrive;
      if(j.type==='offer'&&u>=-400&&u<400){name='catch';n=Math.round(6+u*.015)}
      if(j.type==='stone'&&u>=0&&u<520){name='hit';n=sampleFrames(0,10,u/520)}
    }
    if(n<0)n=Math.floor(frac(this.now/1480+i*.34)*a.clips.idle.length);
    const frame=a.clips[name][n];
    return {x,y,name,n,frame,i};
  }
  shake(){
    const j=this.job,u=this.beat-(j.wind||j.arrive||1e6);
    if(j.evade||u<0||u>190||j.type==='offer')return [0,0];
    const k=3.6*(1-u/190)**2;
    return [Math.cos(.105*u)*k,Math.sin(.129*u)*k*.5];
  }
  draw(g,night){
    const j=this.job,t=this.beat,figs=[this.figure(0),this.figure(1)];
    for(const p of figs){
      if(p.fade===0)continue;
      if(p.fade!=null){g.save();g.globalAlpha*=p.fade}
      const {frame:f,x,y}=p;
      haze(g,x+(night?10:24),y+6,67,17,night?'#35153173':'#4a2a1a85',.26);
      for(const foot of f.feet){
        const [a,b]=xy(p,foot);
        haze(g,a,b+4,18,7,foot[2]>.04?'#42222342':'#2e160fbd');
        if(p.name==='walk')dust(g,a,b,(this.elapsed+foot[0]*890+2000)%335,.48);
      }
      if(p.fade!=null)g.restore();
    }
    const order=j.type==='attack'&&(j.block?j.side===1:j.side===0)?[figs[1],figs[0]]:figs;
    for(const p of order){
      if(p.fade===0)continue;
      if(p.fade!=null){g.save();g.globalAlpha*=p.fade}
      const {x,y,n,name,i,frame:f}=p,a=this.actors[i],s=HUMAN/f.unit;
      if(name.startsWith('attack'))trail(g,p,a.clips[name],n,t-j.wind);
      g.drawImage(f.sprite,x-f.ax*s,y-f.ay*s,f.w*s,f.h*s);
      if(night){g.save();g.globalCompositeOperation='lighter';haze(g,x,y-70,46,73,'#ff6b171b');g.restore()}
      if(p.fade!=null)g.restore();
    }
    if(j.type==='attack'&&!j.evade){
      const u=t-j.wind;
      const f=figs[j.side],hit=xy(f,(j.bash?this.guards:this.actors)[j.side].impact);
      glints(g,...hit,u,j.block?'block':'hit');
      const d=figs[1-j.side];dust(g,d.x+(j.side?-12:12),d.y,u-50);
      dust(g,f.x,f.y,u+140,.48);
    }
    if(j.release){
      const {fan:f,target:i}=j,p=figs[i],a=this.actors[i];
      const goal=xy(j.to[i],j.type==='offer'?a.clips.catch[6].catch:a.clips.idle[0].chest);
      if(t>=100&&t<j.arrive){
        const hand=RomaFans.hand(f.x,f.y,f.h,f.k,f.dir,j.type,Math.min(.6,t/950));
        const u=clamp((t-j.release)/(j.arrive-j.release));
        const path=b=>[mix(hand.x,goal[0],b),mix(hand.y,goal[1],b)-4*b*(1-b)*151];
        const [x,y]=path(u);
        if(u>0){
          for(let m=1;m<8;m++){
            const pt=path(Math.max(0,u-m*.011));
            ellipse(g,...pt,3-m*.29,3-m*.29,j.type==='offer'?'#fff3a5cd':'#4934299a');
          }
        }
        object(g,x,y,u*5.9,j.type);
      }
      glints(g,...goal,t-j.arrive,j.type);
      if(t>j.arrive&&j.type==='offer')haze(g,p.x,p.y-56,59,88,'#ffd14b38');
    }
  }
}
