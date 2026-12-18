// A 72-frame exchange at 30 fps. Body targets are in the rig's own frame
// (mm, degrees). Both pairs of feet stay planted on their respective tiles.
const DUEL={length:72, fps:30, strike:20, swordStart:36, guard:52, scale:.8*32.5/1.85/25.4};
const guard=[0,-94,0,7,-12, -370,1260,330,  0,1,-.35];
const high=[0,-77,-42,-9,-27, -318,1860,-126,  .08,.03,-1];
const chop=[0,-184,111,26,19, -169,1110,828,  0,1,.42];
const wait=[0,-107,0,10,-11, -358,1150,238,  0,1,.08];
const catchAxe=[0,-128,65,10,-24, -390,1044,171,  0,1,-.14];
// The blue fighter draws the right shoulder back, brings the edge through a
// diagonal arc, drives into Sol for a second beat and recovers behind the rim.
const cover=[18,-112,65,16,-24,-376,1030,202, -.14,1,.11];
const absorb=[29,-172,4,11,-29,-408,980,159, -.1,1,.05];
const slash=[-8,-172,92,23,22,-196,1130,660, -.065,1,.07];
const readySword=[-8,-99,-48,0,-39,-504,1400,50, -.76,.46,-.41];
const backswing=[-15,-92,-76,-7,-47,-408,1610,-163, -.37,.03,-.93];
const deflect=[
  [42,guard],[50,cover],[52,cover],[54,absorb],[55,absorb],
  [60,[16,-161,-24,10,-24,-395,1060,200, -.16,1,.04]],
  [69,guard],[72,guard]];
const swing=[
  [38,wait],[43,readySword],[46,backswing],[47,backswing],
  [49,[-16,-118,24,5,-16,-453,1575,300, -.38,.56,-.71]],
  [51,[-12,-159,79,19,14,-301,1315,577, -.39,.90,-.27]],
  [52,slash],[53,[-8,-184,99,25,25,-178,1109,684, -.04,1,.07]],
  [55,[-3,-173,50,21,26,-129,1175,572, .07,1,-.14]],
  [59,[0,-152,19,15,12,-247,1127,443, .17,1,-.07]],
  [68,wait],[72,wait]];
const duelTracks=[
  [[0,guard],[6,guard],
    [11,[0,-103,-12,4,-25,-411,1520,235, 0,.58,-.81]],
    [15,high],[16,high],
    [18,[0,-119,49,10,-6,-265,1723,510, 0,.84,-.57]],
    [20,chop],[21,chop],
    [23,[0,-171,81,21,15,-245,1255,667, 0,1,.2]],
    [29,[0,-127,32,14,2,-371,1160,420, 0,1,.05]],
    [35,guard],...deflect],
  [[0,wait],[11,wait],[18,catchAxe],[20,catchAxe],
    [22,[12,-180,-6,5,-29,-377,984,169, 0,1,-.21]],
    [24,[12,-170,-12,5,-28,-381,1000,160, 0,1,-.21]],
    [34,wait],...swing]];

// Shape-preserving cubic interpolation. Stop at a local extremum, keep
// momentum through a passing target, never extrapolate a wrist through a shield.
function duelSample(keys,time) {
  const i=Math.max(0,keys.findIndex(([t])=>t>=time)-1);
  const [a,from]=keys[i], [b,to]=keys[i+1], t=(time-a)/(b-a);
  return from.map((v,j)=>{
    const slope=k=>(keys[k+1][1][j]-keys[k][1][j])/(keys[k+1][0]-keys[k][0]);
    function tangent(k){
      if(!k||k===keys.length-1)return 0;
      const x=slope(k-1),y=slope(k);
      return x*y<=0?0:2*x*y/(x+y);
    }
    return v+(to[j]-v)*t*t*(3-2*t)+(b-a)*t*(1-t)*((1-t)*tangent(i)-t*tangent(i+1));
  });
}

// Left arm angles in degrees. Spread and drop place the elbow from the
// moving shoulder. Yaw and pitch aim the shield, rise lifts the fist
// across its back. The two guards are independent of the weapon tracks.
const restA=[40,40,46,3,14], restB=[39,41,44,3,15];
const lift=[23,8,29,48,44];
const parry=[40,22,13,10,52];
const shieldTracks=[
  [[0,restA],[6,restA],[12,[35,36,38,4,16]],[16,[34,30,37,6,18]],
    [20,[53,46,68,-5,14]],[21,[53,46,68,-5,14]],[27,[47,44,60,-3,13]],
    [35,restA],[42,restA],[47,[32,22,32,25,30]],
    [50,lift],[52,lift],[54,[20,12,29,44,42]],[55,[20,12,29,44,42]],
    [60,[32,29,37,22,24]],[69,restA],[72,restA]],
  [[0,restB],[11,restB],[15,[38,31,23,7,36]],
    [18,parry],[20,parry],[22,[42,27,17,10,48]],[24,[43,29,20,10,43]],
    [34,restB],[38,restB],[43,[38,31,36,5,22]],[46,[32,25,29,8,25]],[47,[32,25,29,8,25]],
    [52,[53,44,65,-4,15]],[53,[53,44,65,-4,15]],[56,[50,46,60,-3,13]],[61,[44,44,54,1,14]],[68,restB],[72,restB]]
];

function setRoundGuard(api,spec,hold) {
  const {sL,eL,wL}=api.B.rig.bones;
  const [spread,drop,yaw,tip,rise]=hold.map(k=>k*Math.PI/180);
  const {sin,cos}=Math;
  const axis=(x,y,z)=>sL.position.clone().set(x,y,z);
  const upper=axis(sin(spread)*cos(drop),-sin(drop),cos(spread)*cos(drop)).multiplyScalar(eL.position.length());
  const facing=axis(sin(yaw)*cos(tip),sin(tip),cos(yaw)*cos(tip));
  const inward=axis(-cos(yaw),0,sin(yaw));
  const upward=inward.clone().cross(facing);
  const fore=inward.multiplyScalar(cos(rise)).addScaledVector(upward,sin(rise)).multiplyScalar(wL.position.length());
  // Resolve the planted legs and spine first. The two IK targets are
  // derived from the resulting shoulder, even as the fighter crouches.
  api.specPose(spec);
  const shoulder=api.turn.worldToLocal(sL.getWorldPosition(axis(0,0,0)));
  const wrist=shoulder.add(upper).add(fore);
  spec.h.L=wrist.multiplyScalar(1000).toArray();
  // The IK pole points from the shoulder/wrist midpoint to the elbow.
  spec.hp.L=upper.sub(fore).toArray();
  return facing.toArray();
}

function duelPose(api,side,frame) {
  const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=duelSample(duelTracks[side],frame);
  const top=Math.max(0,Math.min(1,(ry-1300)/520));
  const track=side?0:duelSample([[0,[0]],[42,[0]],[49,[15]],[52,[15]],[55,[20]],[61,[3]],[69,[0]],[72,[0]]],frame)[0];
  const spec={p:[x,y,z],f:{L:[167,212,7],R:[-182,-250,-35]},
    j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1],ch:[pitch*.33,yaw*.25,-1],
       ne:[-pitch*.25-track*.6,-yaw*.33,0],he:[-pitch*.67-6-track*.4,-yaw*.6,0]},
    h:{R:[rx,ry,rz]},hp:{R:[.62,-1+top*1.25,-.18+top*.9]}};
  const normal=setRoundGuard(api,spec,duelSample(shieldTracks[side],frame));
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[tx,ty,tz]});
  api.align('L',{o:normal});
  api.turn.updateMatrixWorld(true);
}
