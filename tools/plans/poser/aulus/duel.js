// A 72-frame exchange at 30 fps. Body targets are in the rig's own frame
// (mm, degrees). Both pairs of feet stay planted on their respective tiles.
const DUEL={length:72, fps:30, strike:20, swordStart:36, guard:52, scale:.8*32.5/1.85/25.4};
const guard=[0,-94,0,7,-12, -370,1260,330,  0,1,-.35];
const high=[0,-77,-42,-9,-27, -318,1860,-126,  .08,.03,-1];
const chop=[0,-184,111,26,19, -169,1110,828,  0,1,.42];
const wait=[0,-107,0,10,-11, -353,1135,284,  .035,1,.09];
const catchAxe=[0,-128,65,10,-24, -390,1044,171,  0,1,-.14];
// The blue fighter draws the right shoulder back, brings the edge through a
// diagonal arc, drives into Sol for a second beat and recovers behind the rim.
const cover=[18,-112,65,16,-24,-376,1030,202, -.14,1,.11];
const slash=[-8,-172,92,23,22,-170,1235,710, -.08,1,.34];
const readySword=[-8,-99,-48,0,-39,-493,1330,135, -.28,1,.08];
const backswing=[-15,-92,-76,-7,-47,-438,1540,-25, -.22,.49,-.84];
// The shield shoulder yields first. The hips finish absorbing the blow
// over the rear leg while the weapon starts its return. Aulus turns the
// gladius aside. The heavier axe compresses the other guard for longer.
// Fractional keys shape the first instant of give between the impact
// frame and the next sample, as the weapon continues to move.
const deflect=[
  [42,guard],[50,cover],[52,cover],
  [52.4,[22,-136,41,14,-26,-389,1010,185, -.124,1,.086]],
  [53,[23,-142,35,13.5,-26.5,-392,1005,181, -.12,1,.08]],
  [54,[34,-176,5,6,-32,-430,983,127, -.10,1,.03]],
  [56,[48,-208,-39,5,-36,-451,946,80, -.08,1,-.06]],
  [58,[42,-197,-43,9,-33,-428,960,106, -.12,1,-.04]],
  [62,[10,-137,-24,13,-20,-386,1112,237, -.13,1,.05]],
  [66,[-4,-88,7,6,-10,-352,1272,340, 0,1,-.30]],
  [69,guard],[72,guard]];
const swing=[
  [38,wait],[43,readySword],[46,backswing],[47,backswing],
  [49,[-16,-118,24,5,-16,-421,1604,359, -.22,.76,-.47]],
  [51,[-12,-159,79,19,14,-259,1410,638, -.16,.96,.11]],
  [52,slash],[53,[-8,-184,99,25,25,-157,1211,731, -.04,1,.36]],
  [54,[-4,-195,120,27,30,-174,1176,688, -.16,1,.28]],
  [56,[9,-197,126,24,31,-269,1118,565, -.33,1,.24]],
  [59,[11,-172,86,15,17,-360,1058,368, -.12,1,.21]],
  [64,[-5,-112,-13,8,-13,-386,1158,239, .02,1,.14]],
  [68,wait],[72,wait]];
const duelTracks=[
  [[0,guard],[6,guard],
    [11,[0,-103,-12,4,-25,-411,1520,235, 0,.58,-.81]],
    [15,high],[16,high],
    [18,[0,-119,49,10,-6,-265,1723,510, 0,.84,-.57]],
    [20,chop],
    [21,[2,-207,137,29,22,-156,1074,864, 0,1,.43]],
    [22,[9,-223,153,31,25,-149,1050,888, 0,1,.39]],
    [24,[19,-222,151,27,28,-185,1118,756, 0,1,-.06]],
    [27,[14,-192,110,19,20,-293,1146,527, 0,1,-.14]],
    [32,[-4,-103,-6,6,-9,-381,1224,332, 0,1,-.23]],
    [35,guard],...deflect],
  [[0,wait],[11,wait],[18,catchAxe],[20,catchAxe],
    [20.09,[2,-133.5,60,8,-23,-391.5,1037,157, 0,1,-.155]],
    [21,[4,-139,55,6,-22,-393,1030,143, 0,1,-.17]],
    [23,[16,-191,-17,-3,-18,-417,992,26, 0,1,-.25]],
    [25,[25,-222,-74,1,-16,-422,966,-34, 0,1,-.33]],
    [27,[21,-213,-91,6,-18,-417,961,-9, 0,1,-.28]],
    [31,[4,-131,-28,12,-17,-383,1074,165, 0,1,-.07]],
    [35,wait],...swing]];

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
    [50,lift],[52,lift],[53,[21.5,10,29,46,43]],[55,[21,17,31,40,39]],
    [58,[30,23,38,27,30]],[62,[42,39,49,4,15]],[69,restA],[72,restA]],
  [[0,restB],[11,restB],[15,[38,31,23,7,36]],
    [18,parry],[20,parry],[21,[41,25,18,10,49]],[23,[41,29,26,15,42]],
    [26,[43,34,25,15,40]],[31,[37,39,40,6,17]],[35,restB],[38,restB],[43,[38,31,36,5,22]],[46,[32,25,29,8,25]],[47,[32,25,29,8,25]],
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

const swordPole=[
  [0,[.62,-1,-.18]],[38,[.62,-1,-.18]],[43,[1,-.66,-.15]],[47,[1,-.47,-.2]],
  [50,[1,.1,.18]],[52,[1,.65,.24]],[53,[1,.64,.24]],[55,[1,.34,.2]],[59,[1,-.56,-.1]],[62,[.8,-.8,-.1]],[68,[.62,-1,-.18]],[72,[.62,-1,-.18]]
];

function duelPose(api,side,frame) {
  const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=duelSample(duelTracks[side],frame);
  const top=Math.max(0,Math.min(1,(ry-1300)/520));
  const track=side?0:duelSample([[0,[0]],[42,[0]],[49,[15]],[52,[15]],[55,[20]],[61,[3]],[69,[0]],[72,[0]]],frame)[0];
  // Side bend is concentrated in the rib cage. Counter-rotate the
  // neck so the gaze stays on the opponent as the shoulders tip.
  const [lean]=duelSample(side?[
    [0,[0]],[20,[0]],[23,[-8]],[26,[-5]],[33,[0]],
    [53,[0]],[55,[5]],[60,[2]],[67,[0]],[72,[0]]
  ]:[
    [0,[0]],[20,[0]],[23,[6]],[27,[3]],[34,[0]],
    [53,[0]],[55,[-6]],[58,[-4]],[65,[0]],[72,[0]]
  ],frame);
  const spec={p:[x,y,z],f:{L:[167,212,7],R:[-182,-250,-35]},
    j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1+lean*.55],ch:[pitch*.33,yaw*.25,-1+lean*.45],
       ne:[-pitch*.25-track*.6,-yaw*.33,-lean*.3],he:[-pitch*.67-6-track*.4,-yaw*.6,-lean*.4]},
    h:{R:[rx,ry,rz]},hp:{R:[.62,-1+top*1.25,-.18+top*.9]}};
  if(side)spec.hp.R=duelSample(swordPole,frame);
  const normal=setRoundGuard(api,spec,duelSample(shieldTracks[side],frame));
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[tx,ty,tz]});
  api.align('L',{o:normal});
  api.turn.updateMatrixWorld(true);
}
