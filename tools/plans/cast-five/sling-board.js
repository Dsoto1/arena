// Injected into 437 only in the staged game. Own a single real projectile
// for this attack, from loading through the last trace of the impact.
// The fighter, projectile and flash read the same drawLayers93 clock.
const slingPending=new WeakMap(),slingFeedback=new WeakMap();
const slingKeys=[0,42,45,47,49,51,52,53,54,56,59,61,63,66,0];
function armSling(p,src,target,actor,row){
  slingPending.delete(p);
  if(actor?.role!=='damnatio'||row!=='attack'||src?.arm!=='R'||src.thr||
     src.w?.key!=='sling'||p.wR?.key!=='sling'||src.w.ammoLeft<=0||
     !target?.ref||target.kind==='pot'||target.kind==='ship'||!an100Motion()||an100Still(p))return false;
  const q=target.ref,dist=cheb(p,q);
  if(!(dist>=1&&dist<=src.w.r))return false;
  const start=an100Now(),speed=SPEED==='fast'?.54:SPEED==='normal'?.82:1;
  const release=start+400*speed,flight=(260+70*dist)*speed,impact=release+flight;
  const end=impact+440*speed;
  const shot={sling:true,p,q,attacker:actor.profile,defender:actorFor(q)?.profile,
    start,release,flight,impact,end,speed,hold:0,outcome:'pending',game:S,
    from:{r:p.r,c:p.c},to:{r:q.r,c:q.c},height:target.kind==='npc'?.45:.64};
  const before=PROJ.length;
  projectile('stone',()=>scr(shot.from,.62),()=>scr(shot.to,shot.height),{arc:.5,dur:end-start});
  if(PROJ.length!==before+1)return false;
  PROJ[before].sling437=shot;
  plan(p,q);
  if(shot.defender)want(pageFor(q,'hit',facing(q,p)));
  shots.set(p,shot);
  if(shot.defender)shots.set(q,shot);
  motion.delete(q);motion.delete(p);
  slingPending.set(p,shot);
  an100Kick(true);
  return true;
}
function ownsSling(p,src,t){
  const h=slingPending.get(p);
  return !!h&&h.game===S&&h.q===t?.ref&&src.w?.key==='sling'&&src.arm==='R'&&!src.thr;
}
function slingIndex(shot,now){
  const ms=(now-shot.start)/shot.speed;
  if(ms<374)return Math.max(0,Math.floor(6*ms/374));
  if(ms<452)return 6;
  return Math.min(14,7+Math.floor((ms-452)/69));
}
function slingPose(shot,p,src,now){
  if(p===shot.p){
    const i=slingIndex(shot,now);
    return {set:'move',name:i===14?'idle':'attack',i:i===14?0:i,flash:0,next:0,outcome:shot.outcome};
  }
  const elapsed=(now-shot.impact)/shot.speed;
  const block=shot.raised&&(shot.outcome==='block'||elapsed<0);
  const name=block?'block':elapsed>=0&&shot.outcome==='hit'?'hit':'idle';
  const i=block?Math.min(14,Math.max(0,Math.floor(6+elapsed/48))):
    name==='hit'?Math.min(src.frames.hit.length-1,Math.floor(elapsed*src.frames.hit.length/440)):0;
  return {set:'move',name,i,flash:elapsed<0||name==='idle'?0:.35*Math.max(0,1-elapsed/AN100.flashMs),next:0,outcome:shot.outcome};
}
function slingGrip(key){
  const v=slingGrips[key];
  return {R:[0,0,0,0,0,0,0,0,0,...v]};
}
function slingCell(p,socket,key,face,x,y,changed){
  const h=playing(p),shot=h?.sling&&h.p===p?h:null;
  const now=paintTime??an100Now();
  const owned=shot&&now<shot.impact+280*shot.speed;
  const opening=shot?Math.max(0,Math.min(1,(now-shot.release)/(52*shot.speed))):0;
  const art=Sling.pose(socket||slingGrip(key),face,key,!owned&&p.wR.ammoLeft!==0,opening);
  if(shot){
    shot.art={art,x,y,face,changed:!!changed,now,unit:TW,key};
  }
  return art;
}
function slingPaint(art,x,y,opt,front){
  ctx.save();
  try{
    if(opt?.dim)ctx.globalAlpha=opt.dim;
    if(opt?.filter)ctx.filter=opt.filter;
    Sling.paint(ctx,art,x,y,TW,front);
  }finally{ctx.restore()}
}
// The rules call fxLine once the roll is in. Keep the result intact.
// Delay only the matching attack feedback until the visible arrival.
const beforeSlingLine=fxLine,beforeSlingFx=fx;
fxLine=function(from,to,color){
  slingFeedback.delete(to);
  const h=slingPending.get(from);
  if(h&&h.q===to&&h.game===S&&color==='#ff6a55'){
    slingPending.delete(from);
    slingFeedback.set(to,h);
    return;
  }
  return beforeSlingLine.apply(this,arguments);
};
// 277 converts floating damage and misses into its own readout queue.
// Keep its per-target stacking, but don't let a word beat the stone.
const beforeSlingReadout=h100Add;
h100Add=function(key){
  const item=beforeSlingReadout.apply(this,arguments);
  const h=slingFeedback.get(key);
  if(item&&h&&h.game===S)item.t0=Math.max(item.t0,h.impact);
  return item;
};
fx=function(r,c,text){
  const n=FX.length,m=HITFX.length;
  const result=beforeSlingFx.apply(this,arguments);
  if((n!==FX.length||m!==HITFX.length)&&S&&game===S&&actors&&
      (m!==HITFX.length||arguments[3]==='#9fd3ff'||arguments[3]==='#b8b0a4')){
    const q=S.players.find(p=>p.r===r&&p.c===c&&slingFeedback.has(p))||
      S.npcs?.find(p=>p.r===r&&p.c===c&&slingFeedback.has(p));
    const h=q&&slingFeedback.get(q);
    if(h&&h.game===S&&h.impact>an100Now()&&!String(text).startsWith('+')){
      const shift=h.impact-an100Now();
      for(let i=n;i<FX.length;i++)FX[i].t0+=shift;
      for(let i=m;i<HITFX.length;i++){
        if(HITFX[i].kind!=='hit')continue;
        HITFX[i].t0=h.impact;HITFX[i].slingHeight=h.height;
      }
    }
  }
  return result;
};
function paintStone(h){
  const now=paintTime??an100Now(),age=(now-h.impact)/h.speed;
  if(S!==h.game||age>=280||!an100Motion()||an100Still(h.p))return false;
  const frame=h.art?.now===now?h.art:null;
  const face=frame?.face??facing(h.from,h.to),i=slingIndex(h,now);
  const a=center(h.from.r,h.from.c),b=center(h.to.r,h.to.c);
  const key=frame?.key??slingKeys[i],art=frame?.art??Sling.pose(slingGrip(key),face,key);
  const x=frame?.x??a.x,y=frame?.y??a.y;
  const project=pt=>[x+TW*pt.x,y+TW*pt.y];
  const pouch=project(art.pouch),grip=project(art.grip);
  // Reproject the exact release mount on every draw. Camera zoom and
  // rotation never leave the stone in stale screen coordinates.
  const launch=Sling.pose(slingGrip(52),face,52);
  if(now<=h.release)h.cold=!!frame&&+key===0&&i>=5;
  const release=h.cold?Sling.pose(slingGrip(0),face,0):launch;
  const origin=[a.x+TW*release.pouch.x,a.y+TW*release.pouch.y];
  const target=[b.x,b.y-TW*h.height];
  const t=Math.max(0,Math.min(1,(now-h.release)/h.flight));
  const arc=Math.min(.44,.12+cheb(h.from,h.to)*.065);
  const at=u=>[origin[0]+(target[0]-origin[0])*u,
    origin[1]+(target[1]-origin[1])*u-4*arc*TW*u*(1-u)];
  const phase=now<h.release?'windup':now===h.release?'release':age<0?'flight':age<90?'impact':'spent';
  const stone=now<=h.release?pouch:at(t);
  const lit=phase!=='windup'&&phase!=='spent';
  const [sx,sy]=stone;
  ctx.save();
  try{
    if(phase==='flight'){
      const ground=(a.y+release.ground*TW)*(1-t)+b.y*t;
      ctx.fillStyle='rgba(40,19,10,.29)';
      ctx.beginPath();ctx.ellipse(sx,ground,TW*.042,TW*.017,0,0,Math.PI*2);ctx.fill();
      const span=Math.min(t,.33*TW/Math.max(.01,Math.hypot(target[0]-origin[0],target[1]-origin[1])));
      ctx.lineCap='round';
      for(let j=5;j>=1;j--){
        const tail=at(t-span*j/5),head=at(t-span*(j-1)/5);
        ctx.strokeStyle='rgba(112,51,18,'+(.09*(6-j))+')';ctx.lineWidth=TW*.008*(6-j);
        ctx.beginPath();ctx.moveTo(...tail);ctx.lineTo(...head);ctx.stroke();
        ctx.strokeStyle='rgba(255,236,170,'+(.18*(6-j))+')';ctx.lineWidth=TW*.004*(6-j);ctx.stroke();
      }
    }
    if(age>0)ctx.globalAlpha=Math.max(0,1-age/280);
    Sling.rock(ctx,sx,sy,TW);
    if(lit){
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=phase==='flight'?.24:.68;
      ctx.fillStyle='#ffe2a0';
      ctx.beginPath();ctx.arc(sx,sy,TW*.012,0,2*Math.PI);ctx.fill();
      const burst=phase==='impact'&&h.outcome!=='miss';
      ctx.globalAlpha=burst?.9:phase==='release'?.7:.26;
      ctx.lineWidth=TW*.009;ctx.strokeStyle='#ffba54';
      ctx.beginPath();ctx.arc(sx,sy,TW*(.048+(burst?age*.00072:0)),0,Math.PI*2);ctx.stroke();
      if(burst)for(let j=0;j<7;j++){
        const a=j*2*Math.PI/7+.4,dx=Math.cos(a)*TW,dy=Math.sin(a)*TW;
        const r=.062+.001*age;
        ctx.beginPath();ctx.moveTo(sx+r*dx,sy+r*dy);
        ctx.lineTo(sx+(r+.055)*dx,sy+(r+.055)*dy);ctx.stroke();
      }
    }
  }finally{ctx.restore()}
  if(AN100.trace)AN100.trace.push({id:h.p.id,vfx:'sling',phase,stone,pouch,grip,origin,target,fx:lit?stone:null,
    base:[x,y],face,unit:TW,i,changed:!!frame?.changed});
  return true;
}
