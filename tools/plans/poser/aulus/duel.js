// A 72-frame exchange at 30 fps. Body targets are in the rig's own frame
// (mm, degrees). Both pairs of feet stay planted on their respective tiles.
const DUEL={length:72, fps:30, strike:20, guard:52, scale:.8*32.5/1.85/25.4};
const guard=[0,-94,0,7,-12, -370,1260,330, 220,1100,355, 0,1,-.35,  .38,.08];
const high=[0,-77,-42,-9,-27, -318,1860,-126, 295,1170,425, .08,.03,-1, .46,.05];
const chop=[0,-184,111,26,19, -169,1110,828, 361,1040,199, 0,1,.42, .65,.08];
const brace=[18,-152,65,16,-24, -376,1030,202, 112,1266,496, -.14,1,.11, .07,.09];
const hit=[32,-196,-21,8,-29, -398,1000,88, 125,1223,401, -.1,1,.06, .01,.15];
const wait=[0,-107,0,10,-11, -358,1150,238, 251,1115,339, 0,1,.08, .29,.04];
const catchAxe=[0,-128,65,10,-24, -390,1044,171, 192,1240,414, 0,1,-.14, .1,.12];
const stab=[-8,-172,92,23,22, -287,1067,584, 382,1038,260, 0,1,.05, .58,.09];
const duelTracks=[
  [[0,guard],[6,guard],
    [11,[0,-103,-12,4,-25,-411,1520,235,252,1120,400,0,.58,-.81,.35,.04]],
    [15,high],[16,high],
    [18,[0,-119,49,10,-6,-265,1723,510,301,1089,306,0,.84,-.57,.5,.1]],
    [20,chop],[21,chop],
    [23,[0,-171,81,21,15,-245,1255,667,329,1020,241,0,1,.2,.61,.1]],
    [29,[0,-127,32,14,2,-371,1160,420,231,1061,321,0,1,.05,.4,.11]],
    [35,guard],[42,guard],[50,brace],[52,brace],[54,hit],[56,hit],
    [61,[13,-140,0,10,-22,-376,1137,213,153,1218,412,-.05,1,.09,.2,.1]],
    [69,guard],[72,guard]],
  [[0,wait],[11,wait],[18,catchAxe],[20,catchAxe],
    [22,[12,-180,-6,5,-29,-377,984,169,196,1164,391,0,1,-.21,.07,.12]],
    [24,[12,-170,-12,5,-28,-381,1000,160,204,1141,390,0,1,-.21,.09,.12]],
    [34,wait],[39,wait],
    [46,[0,-126,-35,4,-32,-399,1235,120,275,1260,441,.08,1,-.08,.38,.06]],
    [49,[0,-138,24,14,-8,-316,1190,353,315,1152,358,0,1,.04,.45,.11]],
    [52,stab],[53,stab],
    [56,[-6,-162,70,20,21,-202,1113,603,370,1040,262,0,1,.04,.54,.09]],
    [64,wait],[72,wait]]
];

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

function duelPose(api,side,frame) {
  const [x,y,z,pitch,yaw,rx,ry,rz,lx,ly,lz,tx,ty,tz,sx,sy]=duelSample(duelTracks[side],frame);
  const top=Math.max(0,Math.min(1,(ry-1300)/520));
  const spec={p:[x,y,z],f:{L:[167,212,7],R:[-182,-250,-35]},
    j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1],ch:[pitch*.33,yaw*.25,-1],
       ne:[-pitch*.25,-yaw*.33,0],he:[-pitch*.67-6,-yaw*.6,0]},
    h:{R:[rx,ry,rz],L:[lx,ly,lz]},
    hp:{R:[.62,-1+top*1.25,-.18+top*.9],L:[.91,.22,1.22]}};
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[tx,ty,tz]});
  api.align('L',{o:[sx,sy,1]});
  api.turn.updateMatrixWorld(true);
}
