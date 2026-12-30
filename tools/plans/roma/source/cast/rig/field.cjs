'use strict';
// Offline 3D versions of 460's projected weapons. All distances are metres.
// The meshes, marker and released stone share the same wrist-space point.
function materials(T){
  const metal=(color,m=.33,r=.36)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
  return {brass:metal(0xc88841),gold:metal(0xffdf86),ash:metal(0xa35a27,.03,.77),
    cord:metal(0xe4a857,.01,.87),black:metal(0x321910,.02,.91),leather:metal(0x74351e,.01,.83),
    steel:metal(0xa7b6c9,.44),edge:metal(0xe3edf3,.33),violet:metal(0x66348d,.03,.72),stone:metal(0xa89f90,.02,.96)};
}
function decorate(T,parent){
  const add=(g,m)=>{const item=new T.Mesh(g,m); parent.add(item); return item};
  const sphere=(r,m)=>add(new T.SphereGeometry(r,16,11),m);
  function cylinder(r1,r2,m,y=0,h=1){
    const obj=add(new T.CylinderGeometry(r2,r1,h,14),m);
    obj.position.y=y;return obj;
  }
  const v=(...xyz)=>new T.Vector3(...xyz),up=v(0,1,0);
  function between(obj,a,b){
    obj.position.copy(a).lerp(b,.5);
    const d=b.clone().sub(a);
    obj.scale.y=d.length();obj.quaternion.setFromUnitVectors(up,d.normalize());
  }
  return {add,v,sphere,cylinder,between,up};
}

function spear(T,hero){
  const weapon=new T.Group(),k=materials(T);
  weapon.name='Hasta';hero.right.add(weapon);
  const {v,cylinder,up}=decorate(T,weapon);
  const length=2.92;
  cylinder(.017,.019,k.ash,-(length+.30-.10)/2,length-.30-.10);
  cylinder(.004,.026,k.steel,-length+.057,.114);
  cylinder(.025,.025,k.violet,-.40,.18);
  for(const d of [.11-length,-.495,-.45,-.337,-.29]){
    cylinder(.026,.026,k.brass,d,.025);
    cylinder(.027,.027,k.gold,d+.006,.005);
  }
  const blade=cylinder(.060,0,k.edge,-.114,.228);
  const spur=cylinder(.021,.060,k.steel,-.268,.086);
  for(const m of [blade,spur]){
    m.scale.z=.275;
    m.rotation.y=.47;
  }
  // Aim and advance through the same two consecutive contact keys as 460.
  const phases={42:[.48,.10,.55],45:[.90,.03,.10],47:[1,0,0],49:[1,.36,0],51:[1,.87,0],
    52:[1,1,0],53:[1,1,0],54:[1,.94,0],56:[.97,.69,.03],59:[.74,.4,.26],61:[.43,.26,.57],
    63:[.15,.16,.85],66:[0,0,1]};
  return (key,{tiles=2,mask=0}={})=>{
    const right=hero.right,p=right.getWorldPosition(v()),q=right.getWorldQuaternion(new T.Quaternion());
    const axis=up.clone().applyQuaternion(q);
    const sitting=(mask&12)===12;
    const y=p.y-(sitting?hero.api.B.rig.bones.pe.position.y-.282:0);
    let forward=1.57;
    const phase=phases[key];
    if(phase){
      const [aim,drive,raise]=phase;
      const span=tiles*1.7*101.4/127/Math.sin(.46*Math.PI);
      const target=v(0,sitting||mask===8?.65:1.17,span-.14);
      const line=target.sub(p);
      line.y+=p.y-y;
      const lead=Math.max(.405,line.length()-(1-drive)*Math.min(1.65,span*.63));
      forward=raise*forward+(1-raise)*lead;
      axis.lerp(line.normalize(),aim).normalize();
    }
    forward=Math.min(length-.085,Math.max(forward,axis.y>0?length-(y-.05)/axis.y:0));
    const direction=axis.applyQuaternion(q.invert());
    weapon.position.copy(direction).multiplyScalar(forward);
    weapon.quaternion.setFromUnitVectors(up,direction);
    hero.tip=weapon.position.toArray();
    hero.butt=direction.multiplyScalar(forward-length).toArray();
    return {};
  };
}

function sling(T,hero){
  const root=new T.Group(),k=materials(T);
  root.name='Sling';hero.right.add(root);
  const {v,cylinder,between,sphere}=decorate(T,root);
  const cords=[];
  for(const side of [0,1]){
    const chain=[];
    for(let i=0;i<8;i++)chain.push(cylinder(.009,.009,i%2?k.cord:k.leather));
    cords.push(chain);
  }
  const stone=sphere(.044,k.stone),cup=sphere(.064,k.leather),rim=sphere(.063,k.cord);
  cup.scale.set(.73,.47,1.22);rim.scale.set(.83,.24,1.28);
  const turns={42:[.33,0],45:[.63,0],47:[1.08,0],49:[1.69,0],51:[2.38,0],
    52:[3.065,0,-.04],53:[3.81,.78,1.36],54:[4.59,1,2.39],56:[5.55,1,3.66],
    59:[6.4,.95,4.83],61:[6.65,.69,5.04],63:[6.45,.31,5.69],66:[6.30,.08,6.26]};
  return (key,{spent=false,mask=0}={})=>{
    const sway=key[0]==='w'?.28*Math.sin(Number(key.slice(1))*Math.PI/4):0;
    const [angle,open,tail=0]=turns[key]||[sway,0,0];
    const q=hero.right.getWorldQuaternion(new T.Quaternion()).invert();
    const cos=Math.cos(angle),sin=Math.sin(angle),lateral=-.10-.08*Math.max(0,sin);
    // When seated, gather the cord at the fist as it comes down. Pay it
    // out on the upswing. The full radius is always available on release.
    let span=Math.sqrt(.64**2-lateral**2);
    const seated=(mask&12)===12;
    const clearance=seated?hero.right.getWorldPosition(v()).y-hero.api.B.rig.bones.pe.position.y+.25-.125:Infinity;
    if(cos>0)span=Math.min(span,Math.max(.16,clearance/cos));
    const pouch=v(lateral,-span*cos,-span*sin);
    const loose=pouch.clone().add(v(-.08,-.54*Math.cos(tail),-.54*Math.sin(tail))).multiplyScalar(open);
    if(seated)loose.y=Math.max(-clearance,loose.y);
    const toward=v(0,cos,sin),across=v(0,-sin,cos);
    const center=pouch.clone().addScaledVector(toward,.014);
    stone.position.copy(center).applyQuaternion(q);
    stone.visible=!spent&&open===0;
    for(const [obj,offset] of [[cup,-.026],[rim,-.011]]){
      obj.position.copy(pouch).addScaledVector(toward,offset).applyQuaternion(q);
      obj.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),angle));
    }
    for(const side of [0,1]){
      const line=side?loose.clone():v();
      line.addScaledVector(across,side?.009:-.009);
      const edge=pouch.clone().addScaledVector(across,side?.072:-.072);
      let prev=line.clone().applyQuaternion(q);
      for(let i=1;i<=8;i++){
        const u=i/8,at=line.clone().lerp(edge,u);
        at.y-=(open?.042:.009)*Math.sin(Math.PI*u);
        between(cords[side][i-1],prev,at.applyQuaternion(q));prev=at;
      }
    }
    hero.tip=stone.position.toArray();
    return {loaded:stone.visible};
  };
}
module.exports={spear,sling};
