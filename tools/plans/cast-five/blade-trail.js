// Included inside the local 437 closure by preview.py. Project the tip at
// the actual pose and facing. Offsets are relative to the base in tile widths.
// bladeTracks is emitted by the offline bake, in millimetres.
const bladeViews=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
// One existing attack cell holds Cato's shorter stroke against a raised
// shield. Read that same cell for both the picture and its point of light.
// Keep the combat clock, contact index and changed-gear sockets intact.
function strikeCell(src,P,changed,i){
  if(src.role!=='cato'||changed||P.name!=='attack')return i;
  if(i===8)return 9;
  return P.outcome==='block'&&(i===6||i===7)?8:i;
}
function bladePoint(track,src,changed,key,face,grip=false){
  if(changed){
    // Use 446's final basis, including its edge-on thickness correction.
    return Hand446.tip(src.sockets?.[key],face,src.role,track.weapon,grip?[0,0]:track.local);
  }
  const [a,b]=bladeViews[face],points=track.points;
  const v=grip?track.grips[key]:(face%2===0&&points['d'+key])||points[key];
  if(!v)return null;
  const [X,Y,Z]=v,k=26/(1850*25.4);
  return {x:k*(a*X+b*Z),y:k*((a*Z-b*X)*.5-(Y+3200*1.85/32.5)*Math.sqrt(.75))};
}
function bladeTrail(p,src,P,changed,face,x,y){
  const shot=playing(p),track=shot?.blade;
  if(!track||track.weapon==='hasta'||shot.p!==p||track.weapon!==p.wR?.key||SETTINGS.fx===false||
      !an100Motion()||an100Still(p))return;
  const i=P.i,contact=src.contact,cut=track.weapon==='sica'||track.weapon==='rudis';
  // Only the forward stroke leaves light. The point stops at the held
  // contact key and the residual light disappears before the wrist returns.
  if(i<contact-2||i>contact+(cut?1:0))return;
  const at=(index,grip)=>bladePoint(track,src,changed,src.profile.clips.attack[strikeCell(src,P,changed,index)],face,grip);
  const head=at(i);
  if(!head)return;
  const now=paintTime??an100Now();
  const fade=i<contact?(i===contact-2 ? .58 : 1):i===contact?
    1-.63*Math.max(0,Math.min(1,(now-shot.impact)/shot.hold)):.18;
  let tx,ty,cx,cy;
  if(cut){
    // Taper the tail through previous rig points, shortening at contact.
    const mid=at(i-1),old=at(i-2);
    if(!mid||!old)return;
    const dx=mid.x-head.x,dy=mid.y-head.y;
    const d=Math.hypot(dx,dy),max=i<contact ? .43 : .29;
    const reach=Math.min(1,max/Math.max(.0001,d));
    const between=Math.hypot(old.x-mid.x,old.y-mid.y);
    const back=i===contact-2?0:Math.max(0,Math.min(.63,(max-d)/Math.max(.0001,between)));
    const mx=dx*reach,my=dy*reach;
    tx=mx+(old.x-mid.x)*back;ty=my+(old.y-mid.y)*back;
    cx=back?mx:tx*.5;cy=back?my:ty*.5;
  }else{
    // The pugio thrusts. The light lies along the actual short blade,
    // even as the fist pitches forward or the tip moves behind a shield.
    const grip=at(i,true);
    if(!grip)return;
    tx=(grip.x-head.x)*.71;ty=(grip.y-head.y)*.71;
    cx=tx*.5;cy=ty*.5;
  }
  const length=Math.hypot(tx,ty);
  const radius=(cut ? .012 : .009)*Math.min(1,Math.max(.45,length/.15));
  const tipX=x+TW*head.x,tipY=y+TW*head.y;
  ctx.save();
  try{
    ctx.translate(tipX,tipY);
    ctx.scale(TW,TW);
    // A soft outer band and a fine ivory edge share one centreline.
    // No new canvas, bitmap, request or animation clock.
    ctx.globalCompositeOperation='lighter';
    if(length>.002){
      const nx=-ty/length,ny=tx/length;
      const band=(r,colour,alpha)=>{
        ctx.globalAlpha=alpha*fade;
        ctx.fillStyle=colour;
        ctx.beginPath();ctx.moveTo(tx,ty);
        ctx.quadraticCurveTo(cx+nx*r,cy+ny*r,nx*r*.45,ny*r*.45);
        ctx.lineTo(-nx*r*.45,-ny*r*.45);
        ctx.quadraticCurveTo(cx-nx*r,cy-ny*r,tx,ty);
        ctx.fill();
      };
      band(radius*3.6,'#ff912e',.15);
      band(radius*1.7,'#ffbc55',.38);
      band(radius*.85,'#fff9d8',.82);
    }
    ctx.globalAlpha=.88*fade;
    ctx.fillStyle='#fff4cf';
    ctx.beginPath();ctx.arc(0,0,radius*.8,0,Math.PI*2);ctx.fill();
  }finally{ctx.restore()}
  if(AN100.trace)AN100.trace.push({id:p.id,vfx:shot.bladeRow,t:Math.round(now),
    tip:[tipX,tipY],base:[x,y],unit:TW,face,i,changed:!!changed});
}
