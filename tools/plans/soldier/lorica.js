// Lorica Squamata, armor2 cell 8. One rigid article on the Soldier chest.
// All dimensions in millimetres before rivalDetails batches the fitting.
function soldierLorica(T,api,kit){
  const {sin,cos,TAU,patch,seam,ball,surface,gild,edge,bronze,leather}=kit;
  const pi=Math.PI;
  const mount=new T.Group();
  mount.userData.layer='lorica';
  api.B.rig.bones.ch.add(mount);
  rivalDetails(T,mount,kit,'Lorica Squamata',p=>{
    const lining=surface(0x351b11),ox=surface(0x642916);
    const brass=[0xad6020,0xd79033,0xc17b2a,0xe5a64f,0xae6727].map(c=>surface(c,.42,.32));
    // Scoop each armhole above the flared ribs. The waist overlaps
    // the top of Belt II, but does not depend on a pelvis transform.
    function shell(a,t,lift=0){
      const x=sin(a),z=cos(a),top=207-161*x**6+(z<0?23*z*z:0);
      const y=-115+9*x*x+(top+115-9*x*x)*t;
      const rib=Math.max(0,Math.min(1,(y+110)/196));
      const width=184+70*rib+18*sin(pi*rib)-19*Math.max(0,(y-95)/135);
      const relief=Math.max(0,1-((y-105)/146)**2);
      const depth=z>0?164+20*relief+19*relief*sin(3*a)**2:148+16*rib+29*x*x;
      return [(width+lift)*x,y,(depth+lift)*z];
    }
    patch(p,lining,96,24,(u,v)=>shell(u*TAU,v));
    // Stagger and roll the free edge of each scale over the one below.
    // Keep courses straight across the breast and crop at the armhole.
    for(let row=0;row<12;row++){
      const count=40;
      for(let k=0;k<count;k++){
        const angle=(k+.5*(row%2))*TAU/count;
        const at=(u,v)=>{
          const a=angle+(u-.5)*.97*TAU/count;
          const t=.057+(row+1.12-1.26*v+.20*v*v*(2*u-1)**4)/13.2;
          const ridge=sin(u*pi);
          return shell(a,t,2+8*v+ridge*(3+2*v));
        };
        const color=brass[(k*7+row*13+(k*row)%3)%brass.length];
        patch(p,color,6,5,at);
        patch(p,bronze,6,1,(u,v)=>at(u,.90+.1*v));
      }
    }
    // Rolled edge over a narrow leather binding.
    for(const t of [0,1]){
      patch(p,ox,96,3,(u,v)=>shell(u*TAU,t+(t?-1:1)*.063*v,12));
      patch(p,leather,96,3,(u,v)=>shell(u*TAU,t,12-47*v));
      seam(p,gild,5,u=>shell(u*TAU,t,12),96,true);
      seam(p,bronze,4,u=>shell(u*TAU,t+(t?-.053:.053),14),96,true);
    }
    // Paired shoulder bridges and their overlapping transverse lames.
    for(const side of [-1,1]){
      const arc=new T.CatmullRomCurve3([[131,133,175],[132,218,133],
        [134,287,75],[135,311,0],[135,281,-92],[134,212,-147],[132,151,-160]]
        .map(([x,y,z])=>new T.Vector3(side*x,y,z)));
      const bridge=(u,t,lift)=>{
        const q=arc.getPoint(t),tangent=arc.getTangent(t);
        q.x+=side*91*(u-.5);
        q.y-=tangent.z*lift;
        q.z+=tangent.y*lift;
        return q.toArray();
      };
      patch(p,leather,8,36,(u,t)=>bridge(u,t,0));
      for(const u of [0,1])seam(p,bronze,6,t=>bridge(u,t,1),36);
      for(let j=0;j<11;j++){
        const plate=(u,v)=>bridge(.025+.95*u,(j+.96*v)/11,5+6*v+4*sin(pi*u));
        patch(p,j%2?brass[2]:brass[0],9,4,plate);
        seam(p,gild,3,u=>plate(u,.90),10);
        if(j===0||j===10)for(const u of [.15,.85])ball(p,edge,...plate(u,.43),6);
      }
    }
  });
  return mount;
}
