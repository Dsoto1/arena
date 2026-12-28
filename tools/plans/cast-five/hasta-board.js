// Closure of 437. Native intent, animation time, facing and projectiles
// are untouched. A missing page uses the same resting grip as the image.
function readyHasta(p,socket,face,key,clip){
  let delta;
  if(clip==='attack'&&key){
    const q=playing(p)?.q;
    if(q){
      const a=center(p.r,p.c),b=center(q.r,q.c);
      delta={x:(b.x-a.x)/TW,y:(b.y-a.y)/TW};
    }
  }
  if(!socket){
    const m=hastaGrips[key];
    socket={R:[0,0,0,m[0],m[1],m[2],0,0,0,m[3],m[4],m[5]]};
  }
  return Hasta.pose(socket,face,key,2,delta);
}
function drawHasta(spear,x,y,opt,front){
  ctx.save();
  try{
    if(opt?.dim)ctx.globalAlpha=opt.dim;
    if(opt?.filter)ctx.filter=opt.filter;
    Hasta.paint(ctx,spear,x,y,TW,front);
  }finally{ctx.restore()}
}
function hastaLight(p,src,P,changed,face,x,y,spear){
  const shot=playing(p),i=P.i;
  if(shot?.p!==p||shot.blade?.weapon!=='hasta'||SETTINGS.fx===false||
    !an100Motion()||an100Still(p)||i<src.contact-2||i>src.contact)return;
  const now=paintTime??an100Now(),hold=i===src.contact;
  const fade=hold?1-.75*Math.min(1,Math.max(0,(now-shot.impact)/shot.hold)):i===src.contact-1?.93:.49;
  const {tip,grip,butt}=spear,tx=x+TW*tip.x,ty=y+TW*tip.y;
  const dx=grip.x-tip.x,dy=grip.y-tip.y;
  const tail=Math.min(Math.hypot(dx,dy)*.84,spear.scale*(hold?.36:.64));
  ctx.save();
  try{
    ctx.translate(tx,ty);
    ctx.rotate(Math.atan2(dy,dx));
    ctx.scale(TW,TW);
    ctx.globalCompositeOperation='lighter';
    const band=(r,alpha,color)=>{
      ctx.globalAlpha=alpha*fade;ctx.fillStyle=color;
      ctx.beginPath();ctx.moveTo(tail,0);
      ctx.quadraticCurveTo(0,-r*1.5,0,0);ctx.quadraticCurveTo(0,r*1.5,tail,0);
      ctx.fill();
      ctx.beginPath();ctx.arc(0,0,r*(hold?1:.58),0,2*Math.PI);ctx.fill();
    };
    band(.052,.16,'#ff8523');band(.024,.44,'#ffb442');band(.009,1,'#fffbdf');
  }finally{ctx.restore()}
  if(AN100.trace)AN100.trace.push({id:p.id,vfx:shot.bladeRow,t:Math.round(now),
    tip:[tx,ty],base:[x,y],unit:TW,face,i,changed:!!changed,
    grip:[x+TW*grip.x,y+TW*grip.y],butt:[x+TW*butt.x,y+TW*butt.y]});
}
// A real attack can wait at a card prompt. Consume its generic red line
// even if the pose has since ended. The next attack from the same piece
// always clears the marker, including a throw at that very same target.
const pendingHasta=new WeakMap(),lineBeforeHasta=fxLine;
fxLine=function(from,to,color){
  const q=pendingHasta.get(from);
  if(q&&q===to&&color==='#ff6a55'){
    pendingHasta.delete(from);
    return;
  }
  return lineBeforeHasta.apply(this,arguments);
};
function hastaCell(p,src,P){
  if(src.role!=='trajan'||P.name!=='attack'||p?.wR?.key!=='hasta')return P.i;
  const q=playing(p)?.q;
  if(q&&Math.max(Math.abs(q.r-p.r),Math.abs(q.c-p.c))===1){
    // Short jab. Hold the set a beat longer, then recover on the same
    // side. Both the body and its socket follow the selected cell.
    return [0,1,2,3,3,4,7,7,4,11,11,12,12,13,14][P.i];
  }
  return P.i===7?6:P.i;
}
