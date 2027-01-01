// Hand-mounted equipment normally projected in 460 is real geometry here.
// Bake a continuous ash shaft and the two leather straps to avoid a live
// weapon pass in the forum and title sequence.
function arsenal37(T,actor,id,frame){
  if(!['trajan','damnatio'].includes(id))return;
  const {api,right}=actor,group=new T.Group();
  api.turn.add(group);
  const grip=right.getWorldPosition(new T.Vector3());
  const rod=(from,to,top,base,color,metal=0)=>{
    const dir=to.clone().sub(from);
    const item=new T.Mesh(new T.CylinderGeometry(top,base,dir.length(),12),
      new T.MeshStandardMaterial({color,metalness:metal,roughness:metal?.37:.78}));
    item.position.lerpVectors(from,to,.5);
    item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    group.add(item);
  };
  if(id==='trajan'){
    const axis=new T.Vector3(0,1,0).transformDirection(right.matrixWorld);
    const aim={'42':.48,'47':1,'51':1,'52':1,'56':.97}[frame]||0;
    const drive={'42':.1,'47':0,'51':.87,'52':1,'56':.69}[frame]||0;
    if(aim)axis.lerp(new T.Vector3(.055,-.035,1).normalize(),aim).normalize();
    const point=Math.max(1.57-aim*.67+drive*1.08,axis.y>0?2.92-(grip.y-.05)/axis.y:0);
    const at=t=>grip.clone().addScaledVector(axis,point+t);
    rod(at(-2.92),at(-.24),.016,.018,0x864013);
    rod(at(-2.92),at(-2.8),.021,.018,0xd7a35b,.3);
    rod(at(-.35),at(-.19),.023,.022,0xddab54,.4);
    rod(at(-.24),at(-.175),.057,.022,0xbbdce7,.36);
    rod(at(-.175),at(0),.003,.057,0xc4e0e7,.36);
  }else{
    const sway=frame[0]==='w'?.28*Math.sin(+frame.slice(1)*Math.PI/4):0;
    const a=({'42':.33,'47':1.08,'51':2.38,'52':3.065,'56':5.55})[frame]||sway;
    const tip=grip.clone().add(new T.Vector3(-.11,-.63*Math.cos(a),-.63*Math.sin(a)));
    for(const s of [-1,1]){
      const mid=grip.clone().lerp(tip,.6).add(new T.Vector3(s*.017,-s*.04*Math.sin(a),s*.04*Math.cos(a)));
      rod(grip,mid,.01,.009,0xb77c39);
      rod(mid,tip,.013,.01,0x8e4c27);
    }
    const pouch=new T.Mesh(new T.SphereGeometry(.063,16,12),new T.MeshStandardMaterial({color:0x562a18}));
    pouch.scale.set(.72,1,1.44);pouch.position.copy(tip);pouch.rotation.x=-a;
    group.add(pouch);
  }
  return group;
}
async function costume37(T,role){
  const id=role.id;
  const actor=id==='decimus'?await buildSoldier(T,[{skin:'#c99a72',hair:'#2a1d14'}]):
    id==='tullia'||id==='don'?await makeCast(T,id):await sculpt(T,role);
  const {api}=actor;
  if(id==='decimus')api.turn.traverse(m=>{
    if(['head','hair','beard','longhair','scar','paint','pugio'].includes(m.userData.layer))m.visible=false;
  });
  api.turn.traverse(m=>{delete m.userData.layer});
  api.baseG.visible=false;
  delete api.baseG.userData.stone;
  return actor;
}

function pose37(T,actor,{name,frame,id,menu}){
  const {api}=actor,b=api.B.rig.bones;
  if(id==='decimus'){
    const {profile,shield,board}=actor;
    api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
    switch(frame[0]){
      case 'w':matchWalk(api,1,+frame[1]/8,profile);break;
      case 'g':matchStance(api,+frame[1]/10,profile);break;
      case 'h':matchHit(api,1,+frame[1]/7,profile);break;
      default:duelPose(api,1,+frame);
    }
    const up=new T.Vector3(0,1,0).transformDirection(shield.matrixWorld.clone().invert());
    board.rotation.z=Math.atan2(-up.x,up.y);
  }else if(id==='tullia'||id==='don')castPose(T,actor,frame);
  else positionActor(T,actor,frame);
  // Preserve the entire weapon-hand chain. The salute opens from the
  // shoulder. For the kneel keep the left foot planted and bow the head.
  if(menu&&(id==='decimus'||id==='thraex')&&['idle0','idle1','lift','flex'].includes(name)){
    // In the group portrait, come down out of the fighting guard so
    // the crest and face read clearly over the rim. Lower the arm as
    // one unit from the shoulder. No extra flex in wrist or elbow.
    const q=b.sL.parent.getWorldQuaternion(new T.Quaternion());
    const axis=new T.Vector3(1,0,.32).normalize().applyQuaternion(q.invert());
    b.sL.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,.51));
  }
  if(name==='kneel'){
    b.pe.position.y-=.372;
    b.pe.position.z+=.031;
    b.hL.rotation.set(-1.43,0,.13);
    b.kL.rotation.set(1.49,0,0);
    b.aL.rotation.set(-.1,.15,0);
    b.hR.rotation.set(-.04,0,-.13);
    b.kR.rotation.set(1.54,0,0);
    b.aR.rotation.set(-.16,0,0);
    b.he.rotateX(.31);
    b.ch.rotateX(.09);
  }
  if(name==='flex'||name==='lift'){
    const k=name==='flex'?1:.54;
    b.he.rotateX(-.16*k);
    b.sp.rotateX(-.1*k);
    if(id==='trajan'||id==='don'){
      b.sL.rotateX(-1.69*k);
    }else{
      b.sR.rotateZ(-.53*k);b.sR.rotateX(-.65*k);
    }
  }
  api.turn.updateMatrixWorld(true);
  const prop=arsenal37(T,actor,id,frame);
  const mesh=soldierMesh(T,api,['base']);
  prop?.removeFromParent();
  return mesh;
}
