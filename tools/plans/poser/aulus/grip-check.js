// Measure the geometry after mounting, independently of the item's declared
// type. +Z is forward for a standing fighter. Turns are about the board's Y.
function checkAxe(T,api,axe,sd,standing=true){
  const rig=api.B.rig.bones,w=rig['w'+sd],e=rig['e'+sd],V=(...v)=>new T.Vector3(...v);
  if(axe.parent!==w)throw Error('Axe on wrong wrist');
  const p=axe.geometry.attributes.position,edge=V();
  // Exclude the poll, handle, and short decorative rays. A roll baked into
  // the geometry would be invisible in a check of the wrist quaternion alone.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    if(p.getY(i)>.18&&Math.hypot(x,z)>.13)edge.add(V(x,0,z));
  }
  if(!edge.lengthSq())throw Error('No single cutting edge');
  edge.normalize();
  const scores=[];
  const old=api.turn.rotation.y;
  try{
    for(let i=0;i<8;i++){
      api.turn.rotation.y=i*Math.PI/4;
      api.turn.updateMatrixWorld(true);
      const cut=edge.clone().transformDirection(axe.matrixWorld);
      const shaft=V(0,1,0).transformDirection(axe.matrixWorld);
      const forward=V(0,0,1).transformDirection(api.B.group.matrixWorld);
      const arm=w.getWorldPosition(V()).sub(e.getWorldPosition(V())).projectOnPlane(shaft).normalize();
      // Custom poses can flex the wrist away from the elbow. The bit must
      // always lead the knuckles, even when the arm points behind the body.
      const fist=V(sd==='R'?-.064:.064,-.170,.022).transformDirection(w.matrixWorld).projectOnPlane(shaft).normalize();
      const dot=cut.dot(arm),front=cut.dot(forward),hand=cut.dot(fist);
      if(!(hand>.99) || (standing&&!(dot>.96&&front>.35)))throw Error('Axe edge '+sd+' at '+45*i+'°: '+JSON.stringify({dot,front,hand}));
      scores.push({dot,front,hand});
    }
  } finally {api.turn.rotation.y=old;api.turn.updateMatrixWorld(true)}
  return {facings:scores.length,alongFist:Math.min(...scores.map(s=>s.hand)),alongArm:Math.min(...scores.map(s=>s.dot)),forward:Math.min(...scores.map(s=>s.front))};
}

// Independent rest landmarks from rig92/rig.js. Measure the weapon in the
// hand's frame so a reversed weapon cannot pass just by facing the camera.
function gripFrame(T,sd,bar){
  const sign=sd==='R'?-1:1;
  const tip=new T.Vector3(sign*.064,-.170,.022);
  const reach=tip.length()*.52+.02,knuckles=tip.normalize();
  const thumb=new T.Vector3(0,0,1).projectOnPlane(knuckles).normalize();
  const back=new T.Vector3().crossVectors(knuckles,thumb).multiplyScalar(-sign);
  const pivot=knuckles.clone().multiplyScalar(reach).addScaledVector(back,bar?-.026:-.030);
  return {pivot,knuckles,thumb,back};
}
function checkMount(T,api,sd,item,tilt,bar=false){
  const {pivot,knuckles,thumb,back}=gripFrame(T,sd,bar);
  if(item.parent!==api.B.rig.bones['w'+sd]||!(item.position.distanceTo(pivot)<.0001))throw Error('Off-center handle '+sd);
  const shaft=new T.Vector3(0,1,0).applyQuaternion(item.quaternion);
  const actual=Math.atan2(shaft.dot(thumb),shaft.dot(knuckles))*180/Math.PI;
  if(!(Math.abs(actual-tilt)<.01) || !(Math.abs(shaft.dot(back))<.0001))throw Error('Grip '+sd+' expected '+tilt+'° got '+actual);
}

// Check the second fist in weapon coordinates, including shaft direction.
// The main wrist can be correct even when the supporting fist is in space.
function checkSupport(T,api,sd,item,tilt){
  const other=sd==='R'?'L':'R',bone=api.B.rig.bones['w'+other];
  const {pivot,knuckles,thumb}=gripFrame(T,other,false);
  api.turn.updateMatrixWorld(true);
  const p=item.worldToLocal(bone.localToWorld(pivot));
  const rad=tilt*Math.PI/180;
  const axis=knuckles.multiplyScalar(Math.cos(rad)).addScaledVector(thumb,Math.sin(rad)).transformDirection(bone.matrixWorld);
  const shaft=new T.Vector3(0,1,0).transformDirection(item.matrixWorld);
  const error=Math.hypot(p.x,p.z);
  const labrys=item.userData.w4.k==='labrys';
  if(!(error<.008 && Math.abs(p.y-(labrys ? .32 : .20))<.04 && axis.dot(shaft)>.99))
    throw Error('Lost supporting grip '+other+' '+p.toArray());
  if(!labrys){
    item.geometry.computeBoundingBox();
    const size=item.geometry.boundingBox.getSize(new T.Vector3());
    const up=new T.Vector3(-1,0,0).transformDirection(item.matrixWorld);
    if(!(size.z>.5 && size.x<.1 && up.y>.95))throw Error('Crossbow limbs tipped on their side');
  }
  return error;
}

function checkSol(T,api,shield,pad){
  const held=part=>api.B.rig.bones.wL.children.find(m=>m.userData.shieldPart===part);
  const handle=held('handle'),post=held('brace');
  checkMount(T,api,'L',handle,90,true);
  api.turn.updateMatrixWorld(true);
  const toward=new T.Vector3(0,0,1).transformDirection(shield.matrixWorld);
  const forward=toward.dot(new T.Vector3(0,0,1).transformDirection(api.B.group.matrixWorld));
  if(!(forward>0))throw Error('Reversed shield');
  post.geometry.computeBoundingBox();
  const end=post.localToWorld(new T.Vector3(0,0,post.geometry.boundingBox.max.z));
  const local=shield.worldToLocal(end);
  if(!(Math.abs(local.z-pad)<.015 && Math.hypot(local.x,local.y)<.332))throw Error('Detached shield brace');
  return {forward,braceDepth:local.z-pad};
}
