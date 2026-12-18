// Shared weight shifts and footwork. Millimetres and degrees. The
// movement of a boot is authored in the tile frame, before the pivot.
const strideLeft=[167,212,7],strideRight=[-182,-250,-35];
function strideFoot(foot,deg){
  const rad=deg*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  const [x,z,yaw,roll=0,gap=0]=foot;
  return [x*c+z*s,z*c-x*s,yaw+deg,roll,gap];
}

// Keep the head on the target while the hips change direction. Rigid
// weapon sockets, elbow poles, and the shield straps stay on the rig.
function strideGuard(api,kit,body,hand,shield,L,R){
  const [x,y,z,pitch,yaw,bank,look=0]=body;
  const [rx,ry,rz,tip]=hand;
  const spec={p:[x,y,z],j:{
    pe:[pitch*.27,yaw*.4,bank*.25],sp:[pitch*.4,yaw*.35,1+bank*.4],
    ch:[pitch*.33,yaw*.25,-1+bank*.35],ne:[-pitch*.25,-yaw*.33+look*.45,-bank*.4],
    he:[-pitch*.67-6,-yaw*.6+look*.55,-bank*.6]},
    h:{R:[rx,ry,rz]},hp:{R:[.62,-1,-.18]}};
  // rig92 serializes the root to whole mm and degrees before the final solve.
  spec.p=spec.p.map(Math.round);
  spec.j.pe=spec.j.pe.map(Math.round);
  matchSupport(api,spec,[kit.ready[8],kit.ready[9],tip],shield,L,R);
}

function matchLaunch(api,t,profile){
  const kit=strideStyle(profile),rest=kit.ready;
  // Shift over the rear leg, lift the lead boot, then roll off the back toe.
  const pose=keys=>duelSample(keys,t);
  const push=pose([[0,[...rest.slice(0,5),0]],[.38,[-46,-156,-52,13,-19,-3]],
    [.74,[-28,-125,-9,17,-12,-2]],[1,[0,-86,12,11,-6,0]]]);
  const hand=pose([[0,[...rest.slice(5,8),rest[10]]],[.4,kit.push[0]],
    [.78,kit.push[1]],[1,kit.push[2]]]);
  const shield=pose([[0,kit.shield],[.5,[35,35,37,8,20]],[1,[44,38,48,3,16]]]);
  const L=pose([[0,[...strideLeft,0,0]],[.34,[...strideLeft,0,0]],
    [.72,[133,221,6,-7,47]],[1,[111,236,6,-8,0]]]);
  const R=pose([[0,[...strideRight,0,0]],[.56,[...strideRight,0,0]],
    [1,[-111,-235,-8,14,0]]]);
  strideGuard(api,kit,push,hand,shield,L,R);
}

function matchPlant(api,t,arc,profile){
  const kit=strideStyle(profile),rest=kit.ready;
  // Land on the leading heel while the back boot holds. Pivot around
  // that new contact as the back boot picks up and widens the stance.
  const pose=keys=>duelSample(keys,t);
  const [fraction]=pose([[0,[0]],[.23,[.12]],[.55,[.67]],[.83,[1]],[1,[1]]]);
  const theta=arc*fraction;
  const plant=strideFoot(strideLeft,arc),brace=strideFoot(strideRight,arc);
  const L=pose([[0,[111,126,6,-4,43]],[.18,[...plant.slice(0,3),-6,0]],[.34,plant],[1,plant]]);
  const R=pose([[0,[-111,-120,-8,0,0]],[.3,[-111,-120,-8,0,0]],
    [.51,[(brace[0]-111)/2,(brace[1]-120)/2,-12,12,44]],
    [.73,brace],[1,brace]]);
  const body=pose([[0,[-26,-75,12,12,-6,1,arc*.4]],
    [.25,[18,-157,72,19,2,4,arc*.55]],
    [.48,[55,-185,84,16,-5,5,arc*.24]],
    [.75,[8,-142,24,10,-16,1,0]],[.9,[-8,-88,-6,6,-14,-1,0]],
    [1,[...rest.slice(0,5),0,0]]]);
  const hand=pose([[0,kit.brake[0]],[.32,kit.brake[1]],
    [.62,kit.brake[2]],[.88,kit.brake[3]],[1,[...rest.slice(5,8),rest[10]]]]);
  const shield=pose([[0,[43,39,47,5,16]],[.32,[33,28,32,12,23]],
    [.68,[36,33,38,10,21]],[1,kit.shield]]);
  strideGuard(api,kit,body,hand,shield,strideFoot(L,-theta),strideFoot(R,-theta));
  return theta;
}

function matchStance(api,t,profile){
  const kit=strideStyle(profile),rest=kit.ready;
  // A finite settling motion after exertion. The shoulders recover
  // before the shield lowers. Both boots hold until the next command.
  const pose=keys=>duelSample(keys,t);
  const body=pose([[0,[...rest.slice(0,5),0]],[.25,[-22,rest[1]-16,-39,5,-20,-3]],
    [.54,[-9,rest[1]-34,-22,10,-15,-1]],[.81,[12,rest[1]-8,17,10,-10,1]],[1,[...rest.slice(0,5),0]]]);
  const hand=pose([[0,[...rest.slice(5,8),rest[10]]],[.28,kit.settle[0]],
    [.6,kit.settle[1]],[.86,kit.settle[2]],[1,[...rest.slice(5,8),rest[10]]]]);
  const shield=pose([[0,kit.shield],[.34,[35,33,37,9,22]],
    [.66,[42,39,44,4,17]],[1,kit.shield]]);
  strideGuard(api,kit,body,hand,shield,strideLeft,strideRight);
}
