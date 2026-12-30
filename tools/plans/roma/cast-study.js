/* Roma's printed fighters. Each comparison swaps one authored pose sheet.
 * The study illustrates injuries without changing a match or its rules. */
'use strict';
class CastStudy extends InjuryStudy {
  constructor(){
    super();
    this.actors=castTags.slice(0,4).flat();
    const read=(key,max)=>{
      const n=Number(params.get(key));
      return Number.isInteger(n)&&n>=0&&n<=max?n:0;
    };
    this.actor=read('roster',this.actors.length-1);
    this.mask=read('mask',15);
  }
  async tape(i){
    const pair=this.actors.slice(i&~1,(i&~1)+2).join('-');
    if(this.record?.pair===pair)return this.record;
    const res=await fetch('cast/'+pair+'.json');
    if(!res.ok)throw Error('Missing match '+pair);
    const data=await res.json();
    if(data.initial.players.map(p=>p.actor).join('-')!==pair)throw Error('Wrong cast in '+pair);
    return data;
  }
  async load(){this.record=await this.tape(this.actor)}
  async init(note,signal,audio){
    this.now=this.started=0;this.audio=audio;
    this.tracker=await loadTracker();
    house.reset();
    await this.choose(this.actor,this.mask);
    if(reduced&&!this.row.alive)this.advance(this.duration);
  }
  stepActor(delta){
    return this.selectPose((this.actor+delta+this.actors.length)%this.actors.length,this.mask);
  }
  framing(clips,mask){
    // One steady camera for the entire kit, including the long spear's
    // follow-through, the fall and the half-tile stride in either direction.
    let l=0,r=0,t=0,b=0;
    for(const [key,frames] of Object.entries(clips)){
      const dx=key==='move'?25.35:0,dy=dx/2;
      for(const f of frames){
        const s=HUMAN/f.unit;
        l=Math.min(l,-f.ax*s-dx);r=Math.max(r,(f.w-f.ax)*s+dx);
        t=Math.min(t,-f.ay*s-dy);b=Math.max(b,(f.h-f.ay)*s+dy);
      }
    }
    const pad=12,z=Math.min(4.25,WIDTH/(r-l+2*pad),HEIGHT/(b-t+2*pad));
    const w=WIDTH/(2*z)-pad,h=HEIGHT/(2*z)-pad;
    return {x:CX+clamp(0,r-w,l+w),y:CY+clamp((mask&12)===12?-39:-61,b-h,t+h),z};
  }
  async choose(i,mask){
    if(this.busy||!this.actors[i]||!Number.isInteger(mask)||mask<0||mask>15)return;
    if(this.page&&this.actor===i&&this.mask===mask)return;
    this.busy=true;
    this.picker.disabled=true;
    $('study').setAttribute('aria-busy','true');
    let incoming;
    try{
      // Resolve the tape first. A failed match fetch must never strand a
      // decoded atlas. Keep the current pose usable until its replacement is ready.
      const tape=await this.tape(i);
      incoming=await artPage(this.actors[i]+'-'+mask,'cast');
      const alive=(mask&3)!==3,clips=incoming.clips;
      if(!clips.collapse?.length||alive&&!clips.idle?.length)throw Error('Incomplete pose sheet');
      const previous=this.page;
      this.studyView=this.framing(clips,mask);
      if(this.record!==tape)for(const fan of house.people)fan.backing=undefined;
      this.actor=i;this.side=i&1;this.mask=mask;this.record=tape;
      const fighter=tape.initial.players[this.side];
      this.row={name:fighter.name,cls:fighter.cls,mask,alive,
        R:mask&2?null:fighter.R,L:mask&1?null:fighter.L};
      this.page=incoming;
      if(previous&&previous.image!==incoming.image)sprites.release(previous.image);
      for(const p of tape.initial.players)romans[p.id]=p.name;
      house.sync(tape.initial);
      // Keep the motion for side-by-side comparisons when both kits have it.
      const current=this.job?.type;
      if(alive&&current&&current!=='collapse'&&clips[current])this.play(current);
      else this.reset();
      if(loaded)ringside(true);
      const url=new URL(location.href);
      url.searchParams.set('roster',i);url.searchParams.set('mask',mask);
      try{history.replaceState(history.state,'',url)}catch{/* Embedded read-only preview. */}
    }catch(err){
      if(incoming&&incoming!==this.page)sprites.release(incoming.image);
      if(!this.page||incoming===this.page)throw err;
      $('reason').textContent='Could not load that pose. Please try again.';
    }finally{
      this.picker.value=String(this.actor);this.picker.disabled=false;
      this.busy=false;$('study').removeAttribute('aria-busy');
    }
  }
  play(name){
    const duration={idle:1600,move:970,hit:630,attack:1110,punch:760,block:1080,salute:1440,collapse:855}[name];
    if(!duration||!this.page.clips[name]?.length||(!this.row.alive&&name!=='collapse'))return;
    this.started=this.now;this.job={type:name,walk:0,side:this.side};
    this.duration=duration;this.update();changed=true;
  }
  figure(){
    // The artwork already faces the right direction. InjuryStudy uses side
    // to reverse travel for each second fighter without mirroring the rig.
    const p=super.figure();
    p.ranged=this.row.R==='sling';
    return p;
  }
  draw(g,night){
    const p=this.figure();
    drawPose(g,p,night,this.tracker,this.elapsed);
    if(!p.ranged||p.name!=='attack'||p.n<6)return;
    // Key 52 is the final closed pouch. Key 53 is the first open one.
    const t=frac(this.elapsed/(1.22*this.duration))*1.22;
    const u=(t-6/p.clip.length)/.39;
    if(u<0||u>1)return;
    const [x,y]=xy(p,p.clip[5].tip),sx=x+(p.i?-1:1)*245*u,sy=y+32*u-96*u*(1-u);
    ellipse(g,sx,sy,4.1,3.8,'#3c2617');
    ellipse(g,sx-.6,sy-.8,3,2.6,'#a78d67');
    ellipse(g,sx-1.4,sy-1.6,1.5,1.1,'#fbe0a4');
  }
  update(){
    const {name,cls,mask,alive,R,L}=this.row,fall=this.job.type==='collapse';
    const legs=mask&12,arms=mask&3;
    const title=s=>s[0].toUpperCase()+s.slice(1);
    $('who').textContent=name;
    document.querySelector('.painting .eyebrow').textContent='Roma  ◆  '+title(cls);
    $('view').setAttribute('aria-label',name+' · '+title(cls)+' injury study. Drag to pan when zoomed.');
    for(const bit of [1,2,4,8]){
      const lost=!!(mask&bit);
      press('bit'+bit,lost);
      $('bit'+bit).querySelector('small').textContent=lost?'Lost':'Intact';
    }
    const gear=[R&&title(R),L&&title(L)+' shield',this.page.clips.punch&&'Left fist'].filter(Boolean);
    $('equipment').textContent=fall?'The tracker marks the fallen fighter.':gear.join(' · ');
    $('mobility').textContent=fall?'Fallen':(legs===12?'Seated':legs?'One leg':'On foot')+' · '+(arms?'One arm':'Both arms');
    $('reason').textContent=!alive?'Both arms lost. The fighter is eliminated.':
      fall?'Fall preview when head or chest HP reaches zero.':
      L&&!R?'Only the shield remains. Thraex can still block.':
      legs===12?'Both legs lost. One base move remains.':
      legs?'One leg lost. Movement is reduced.':
      arms?'One arm lost. One fewer attack.':'All four limbs intact. Select a limb to see its loss.';
    $('act-attack').textContent=R==='sling'?'Sling':R==='hasta'||R==='trident'?'Thrust':'Strike';
    $('study').classList.toggle('eliminated',!alive);
    $('act-collapse').textContent=alive?'Vital injury':'Replay fall';
    for(const b of document.querySelectorAll('#study [data-motion]')){
      const key=b.dataset.motion;
      b.hidden=!this.page.clips[key]?.length||(!alive&&key!=='collapse');
      press(b.id,key===this.job.type);
    }
    $('castMatch').href='?cast='+(this.actor>>1)+'&view=ringside';
  }
  controls(){
    super.controls();
    document.body.classList.add('castStudy');
    document.querySelector('.board').setAttribute('aria-label','Printed fighter study');
    const select=this.picker=document.createElement('select');
    select.className='castSelect';select.id='castFighter';
    select.setAttribute('aria-label','Printed fighter');
    this.actors.forEach((id,i)=>select.add(new Option(id[0].toUpperCase()+id.slice(1),i)));
    select.value=String(this.actor);select.disabled=true;
    select.onkeydown=e=>e.stopPropagation();
    select.onchange=()=>this.selectPose(Number(select.value),this.mask);
    document.querySelector('.pair span').replaceWith(select);
    for(const [id,direction,text] of [['aulus','left','Previous fighter'],['cassius','right','Next fighter']]){
      const b=$(id);b.title=text;b.setAttribute('aria-label',text);
      b.replaceChildren(b.querySelector('i'));icon(id,direction);
    }
    for(const bit of [1,2,4,8])$('bit'+bit).onclick=()=>this.selectPose(this.actor,this.mask^bit);
    // Preserve the original controls' pause, focus and keyboard behavior.
    for(const [old,key,label] of [['bash','punch','Punch'],['taunt','salute','Salute']]){
      const b=$('act-'+old);b.dataset.motion=key;b.id='act-'+key;b.textContent=label;
    }
    const hit=document.createElement('button');
    hit.id='act-hit';hit.dataset.motion='hit';hit.textContent='Take hit';
    hit.onclick=()=>{if(loaded){this.play('hit');pause(false);ringside(true)}};
    $('act-salute').before(hit);
    document.querySelector('#study .manage').innerHTML=
      '<a id="castMatch">Watch duel</a><a href="?limbs">Aulus &amp; Cassius</a>';
  }
}
