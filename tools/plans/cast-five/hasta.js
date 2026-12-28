// One rigid spear, in the same metres and camera as the character sculpt.
// Only the distance of the grip along the shaft changes. A diagonal corner
// and an offset destination can share a pose but never share a target ray.
const Hasta=(()=>{
  const k=26/(1.85*25.4),elevation=Math.sqrt(.75),floor=3.2*1.85/32.5;
  const length=2.92;
  const views=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  // Turn the point onto the line first. Arrest it at the two contact
  // keys, pull back along that line, then lift it clear of the opponent.
  // [aim, advance of the point from the set, raise back into guard]
  const stroke={
    42:[.48,.10,.55],45:[.90,.03,.10],47:[1,0,0],49:[1,.36,0],
    51:[1,.87,0],52:[1,1,0],53:[1,1,0],54:[1,.94,0],56:[.97,.69,.03],
    59:[.74,.40,.26],61:[.43,.26,.57],63:[.15,.16,.85],66:[0,0,1]
  };
  function pose(socket,face,key,tiles=2,delta){
    const m=socket.R,[a,b]=views[face];
    const x=a*m[9]+b*m[11],y=m[10],z=a*m[11]-b*m[9];
    let u=a*m[3]+b*m[5],v=m[4],w=a*m[5]-b*m[3];
    const beat=stroke[key];
    let forward=1.57;
    if(beat){
      const [aim,drive,raise]=beat;
      const distance=tiles*(face%2?Math.SQRT1_2:1);
      const dx=(delta?delta.x:b*distance)/k,dz=(delta?2*delta.y:a*distance)/k;
      const span=Math.hypot(dx,dz),inset=1-.14/span;
      // At contact the point stops on the near face of the cuirass.
      // Wind-up and recovery stay on the same side of the body as the fist.
      const tx=dx*inset-x,ty=1.17-y,tz=dz*inset-z;
      const reach=Math.hypot(tx,ty,tz);
      const travel=Math.min(1.65,span*.63);
      const lead=Math.max(.405,reach-(1-drive)*travel);
      forward=raise*forward+(1-raise)*lead;
      u+=(tx/reach-u)*aim;v+=(ty/reach-v)*aim;w+=(tz/reach-w)*aim;
    }
    const n=Math.hypot(u,v,w);u/=n;v/=n;w/=n;
    // Keep the ferrule above the ground as the hand repositions.
    forward=Math.min(length-.085,Math.max(forward,v>0?length-(y-.05)/v:0));
    const grip={x:k*x,y:k*(z*.5-(y+floor)*elevation)};
    const sx=k*u,sy=k*(w*.5-v*elevation);
    const point=t=>({x:grip.x+sx*t,y:grip.y+sy*t});
    const tip=point(forward),butt=point(forward-length);
    return {tip,butt,grip,forward,length,depth:z,dz:w,scale:Math.hypot(sx,sy)};
  }
  // Cut the shaft around the fingers. Draw the forward and rear portions
  // against the body in two passes. No extra image or offscreen surface.
  function paint(g,p,x,y,tw,front){
    const {grip,tip,forward,scale,depth,dz}=p,back=forward-length;
    const ahead=depth+dz*forward*.53>0,behind=depth+dz*back*.53>0;
    if(ahead!==front&&behind!==front)return;
    const angle=Math.atan2(tip.y-grip.y,tip.x-grip.x);
    g.save();
    try{
      g.translate(x+tw*grip.x,y+tw*grip.y);
      g.rotate(angle);
      g.scale(tw*scale,tw*k);
      const rect=(a,b,y,h,color)=>{g.fillStyle=color;g.fillRect(a,y,b-a,h)};
      const poly=(color,...xy)=>{
        g.fillStyle=color;g.beginPath();g.moveTo(xy[0],xy[1]);
        for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
        g.closePath();g.fill();
      };
      function wood(l,r){
        rect(l,r,-.022,.044,'#301913');
        rect(l,r,-.016,.026,'#92512a');
        rect(l,r,-.013,.010,'#e49d52');
        rect(l,r,-.011,.004,'#ffda8d');
      }
      function ring(at,r){
        rect(at-.012,at+.012,-r,2*r,'#6b371a');
        rect(at-.009,at+.008,-r,1.65*r,'#dd9344');
        rect(at-.009,at+.008,-.84*r,.6*r,'#fff1b8');
      }
      if(behind===front){
        wood(back+.09,-.045);
        poly('#362b30',back,0,back+.14,-.028,back+.14,.028);
        poly('#bcc6ce',back,0,back+.14,-.021,back+.14,-.004);
        ring(back+.14,.027);
      }
      if(ahead===front){
        const f=forward;
        wood(.045,f-.30);
        rect(f-.49,f-.31,-.026,.052,'#462056');
        rect(f-.49,f-.31,-.017,.014,'#a862bd');
        for(const d of [.49,.45,.335])ring(f-d,.031);
        poly('#231923',f-.33,-.024,f-.229,-.067,f,0,f-.229,.067,f-.33,.024);
        poly('#7e8a9c',f-.321,-.019,f-.228,-.059,f,0,f-.228,.057,f-.321,.019);
        poly('#f2f4ed',f-.32,0,f-.228,-.058,f,0);
        poly('#fffde4',f-.233,-.058,f-.203,-.056,f,0);
        poly('#3d4456',f-.32,.002,f,0,f-.229,.041);
        poly('#ffe7af',f-.33,-.006,f,0,f-.33,.006);
      }
    }finally{g.restore()}
  }
  return {pose,paint};
})();
