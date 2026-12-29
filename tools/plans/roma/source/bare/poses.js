// Accent the silhouette on wind-up, keep exact weapon contact.
const angle= Math.PI/2;
const unit=1.70; // neutral standing silhouette in projected metres
const combatSample=[
 [0,6.5,9.4,11.8,13.8,15,16,17.25,18.2,19.08,20,20.52,21.25,22.2,23.75,25.4,27.2,29.1,31.4,33,35],
 [36,38,40,42.6,44.7,46,47,48.5,50,51,52,52.5,53,54,55.6,57,59,61.6,64,66,68]
];
// Follow the impulse through the knees and into the shoulder rather than
// simply increasing the wrist angle. Use long planted pauses on the apex.
duelTracks[0].splice(2,3,[10,[0,-134,-35,9,-29,-411,1460,222,0,.58,-.81]],
 [14.85,[0,-55,-84,-14,-32,-333,1876,-169,.08,-.12,-1]],
 [16,[0,-55,-84,-14,-32,-333,1876,-169,.08,-.12,-1]]);
for (const key of duelTracks[1]) {
  if(key[0]===46||key[0]===47)key[1]=[-20,-66,-105,-10,-50,-448,1605,-67,-.22,.44,-.89];
  if(key[0]===59)key[1]=[18,-182,92,17,19,-391,1046,309,-.14,1,.33];
}
function livePose(api,side,profile,name,i,n){
  const t=i/(n-1);
  if(name==='attack2')return i===10?duelPose(api,side,combatSample[side][i]):risePose(api,side,i);
  if(name==='attack')return duelPose(api,side,combatSample[side][i]);
  if(name==='hit')return matchHit(api,side,t,profile);
  const kit=strideStyle(profile),v=kit.ready;
  const start=[...v,...kit.shield,0];
  let p;
  const hand=(a,b)=>side?b:a;
  if(name==='idle'){
    const ts=i/n, u=2*Math.PI*ts;
    const inhale=.5-.5*Math.cos(u),shift=Math.sin(u);
    p=start.slice();
    p[0]+=shift*6;p[1]-=23*inhale;p[2]+=21*shift;p[3]+=3*inhale;p[4]+=4.5*shift;
    p[5]-=11*inhale;p[6]+=21*shift-47*inhale;p[7]+=shift*31;p[10]+=shift*.115;
    p[11]-=shift*3;p[12]+=4*inhale;p[13]-=5*inhale;p[14]+=shift*3;p[15]+=shift*6;
    p[16]=-2*inhale;
  }
  if(name==='taunt'){
    // A brief victory salute. The weapon never leaves the grip.
    const up=hand([-10,-43,-40,-10,-16,-375,1920,213,0,1,.14],[-15,-50,-40,-9,-25,-425,1850,305,-.15,1,.20]);
    const tall=[...up,52,50,54,-6,10,-17];
    p=duelSample([[0,start],[.18,[-24,-173,22,14,-16,-459,1127,176,.1,1,-.25,47,31,33,11,16,10]],
      [.38,tall],[.58,[up[0]+14,up[1]-9,up[2],up[3],up[4],up[5],up[6]-64,up[7]-46,up[8],1,.33,56,43,58,-4,7,-15]],
      [.83,[14,-129,8,8,-9,-462,1300,373,0,1,.23,44,46,39,4,16,-6]],[1,start]],t);
  }
  if(t===0||t===1&&name!=='idle')return duelPose(api,side,0);
  const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=p,look=p[16];
  const spec={p:[x,y,z].map(Math.round),f:{L:strideLeft,R:strideRight},
    j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1],ch:[pitch*.33,yaw*.25,-1],
       ne:[-pitch*.25+look*.45,-yaw*.33,0],he:[-pitch*.67-6+look*.55,-yaw*.6,0]},
    h:{R:[rx,ry,rz]},hp:{R:[.62,-1+Math.max(0,(ry-1300)/600),-.18+Math.max(0,(ry-1300)/750)]}};
  const normal=setRoundGuard(api,spec);
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[tx,ty,tz]});
  api.align('L',{o:normal});
  api.turn.updateMatrixWorld(true);
}
function xyzXY(v){return [v.x/unit,(-.8660254*v.y+.5*v.z)/unit].map(z=>+z.toFixed(5))}
// Follow the unarmed shoulder. Generate a new left wrist and elbow pole
// at the rig's true bone lengths for each frame before solving the IK.
function freeHand(clip,i,n){
 const steady=[.29,-.91,.34,-.55,.53,.83];
 const wind=[.4,-.66,.57,-.39,.69,.8];
 const balance=[.65,-.80,-.37,.17,-.44,.86];
 const high=[.37,-.81,.38,-.48,.77,.65];
 const low=[.45,-.89,-.23,.21,-.65,.68];
 const track=clip==='dodge'?[[0,steady],[.5,high],[1,steady]]:
  clip==='taunt'?[[0,steady],[.18,high],[.43,low],[.59,low],[1,steady]]:
  clip==='hit'?[[0,steady],[.3,high],[.62,low],[1,steady]]:
  clip==='idle'?[[0,steady],[.5,[.30,-.91,.31,-.52,.43,.84]],[1,steady]]:
  [[0,steady],[.3,wind],[.38,wind],[.5,balance],[.66,low],[.8,steady],[1,steady]];
 return duelSample(track,i/(clip==='idle'?n:n-1));
}
// Override only the wrist solver of the in-memory duel source. The old
// shield orientation columns stay available in its original keyframes.
function setRoundGuard(api,spec){
 const {sL,eL,wL}=api.B.rig.bones, v=api.free;
 const axis=(x,y,z)=>sL.position.clone().set(x,y,z);
 const upper=axis(...v.slice(0,3)).setLength(eL.position.length());
 const fore=axis(...v.slice(3)).setLength(wL.position.length());
 api.specPose(spec);
 const shoulder=api.turn.worldToLocal(sL.getWorldPosition(axis(0,0,0)));
 spec.h.L=shoulder.add(upper).add(fore).multiplyScalar(1000).toArray();
 spec.hp.L=upper.sub(fore).toArray();
 return [1,.18,.4];
}
// Dip into the back leg, protect the rib cage, then recover.
function dodgePose(api,side,profile,name,i,n){
 const kit=strideStyle(profile),v=kit.ready;
 if(i===0||i===n-1)return duelPose(api,side,0);
 const rest=[...v,...kit.shield,0];
 const evade=[
  [0,rest],
  [2,[-33,-162,-26,1,-9,-426,1135,199,-.1,.97,-.25,43,32,42,10,28,-6]],
  [5,[-126,-260,-190,-19,14,-528,988,245,-.23,.98,-.07,48,31,57,21,14,-15]],
  [6,[-131,-259,-183,-16,12,-546,969,236,-.24,.99,-.06,47,34,54,19,15,-12]],
  [8,[-44,-182,-47,6,-6,-439,1007,228,-.11,1,-.08,39,35,47,10,18,-3]],
  [10,rest]
 ];
 const p=duelSample(evade,i);
 const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=p,lean=p[16];
 const spec={p:[x,y,z].map(Math.round),f:{L:strideLeft,R:strideRight},
   j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1+lean*.6],ch:[pitch*.33,yaw*.25,-1+lean*.4],
      ne:[-pitch*.25,-yaw*.33,-lean*.3],he:[-pitch*.67-6,-yaw*.6,-lean*.5]},
   h:{R:[rx,ry,rz]},hp:{R:[.62,-1,-.18]}};
 const normal=setRoundGuard(api,spec);
 api.setPose(api.specPose(spec));
 api.align('R',{tf:[tx,ty,tz]});
 api.align('L',{o:normal});
 api.turn.updateMatrixWorld(true);
}
async function frameAct({name,i,n,side,exportMesh}){
 const {api,profile,weapon}=duel.fighters[side],T=THREE93;
 const V=(...a)=>new T.Vector3(...a), b=api.B.rig.bones;
 api.baseG.visible=false;
 api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
 api.free=freeHand(name,i,n);
 (name==='dodge'?dodgePose:livePose)(api,side,profile,name,i,n);
 for(const m of b.wL.children)if(m.userData.g102||m.name==='_ink')m.visible=false;
 const cloth=matchCape(T,api,name,i,n);
 checkMount(T,api,'R',weapon,profile.grip.tilt);
 const stats={elbow:api.elbows().anatOk,clash:api.clash().worst.depth,cloth:cloth.minY,wrists:api.wrists()};
 api.turn.rotation.y=side?-angle:angle;api.turn.updateMatrixWorld(true);
 const on=(bone,x=0,y=0,z=0)=>xyzXY(bone.localToWorld(V(x,y,z)));
 const point={tip:side?on(weapon,0,.570):on(weapon,.275,.393),grip:on(weapon),hand:on(b.wL),chest:on(b.ch,0,.07,.09),feet:['L','R'].map(s=>{const foot=b['a'+s];const v=V();let sole=Infinity;
   foot.traverseVisible(m=>{if(!m.isMesh)return;
     const pos=m.geometry.attributes.position;
     for(let j=0;j<pos.count;j++)sole=Math.min(sole,v.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld).y);
   });const ankle=foot.getWorldPosition(v);ankle.y=0;
   return [...xyzXY(ankle),+sole.toFixed(4)]
 })};
 return {point,stats,mesh:exportMesh?Buffer.from(matchMesh(T,api)):null};
}
// Alternate sequence. Hips sink before the blade is driven forward and up,
// starting almost at the sand. Matched guard and contact at the same tick.
const riseTracks=[
 [[0,guard],[2,[14,-143,39,10,2,-366,1150,480,0,1,.08]],
 [4,[-19,-209,-66,13,-25,-411,950,78,-.22,.80,-.24]],
 [6,[-41,-261,-118,21,-39,-467,829,-65,-.3,.73,.23]],
 [7,[-44,-268,-120,22,-41,-478,807,-77,-.35,.61,.32]],
 [8,[-33,-262,-29,22,-17,-519,760,314,-.39,.67,.47]],
 [9,[-15,-234,58,24,-1,-396,838,648,-.24,.84,.55]],
 [10,chop],[11,[0,-163,131,25,26,-135,1266,786,.01,.94,.06]],
 [12,[22,-109,120,16,35,-120,1458,672,.04,.91,-.15]],
 [13,[31,-67,87,9,47,-89,1591,551,.18,.79,-.35]],
 [14,[28,-52,57,3,47,-103,1595,522,.23,.74,-.41]],
 [16,[0,-85,10,-3,13,-306,1320,490,.10,.88,-.33]],
 [18,[-16,-126,-33,9,-19,-382,1173,240,-.15,.8,-.37]],
 [20,guard]],
 [[0,wait],[2,[16,-161,26,12,-6,-276,1069,404,.10,1,.25]],
 [4,[-25,-199,-64,8,-28,-390,1049,44,-.11,.8,.56]],
 [6,[-41,-252,-118,13,-49,-375,1005,-103,-.21,.57,.77]],
 [7,[-44,-253,-115,13,-49,-372,1004,-108,-.20,.55,.8]],
 [8,[-26,-234,-2,15,-19,-411,1011,270,-.14,.61,.8]],
 [9,[-19,-208,55,20,4,-343,1112,577,-.13,.77,.6]],
 [10,slash],[11,[-2,-164,130,21,30,-169,1322,754,-.04,1,.34]],
 [12,[10,-114,95,17,27,-169,1394,681,-.02,1,.27]],
 [13,[17,-120,64,13,20,-209,1395,616,-.02,1,.11]],
 [15,[15,-156,-26,6,-16,-343,1191,242,-.05,.98,.23]],
 [17,[-24,-159,-67,13,-20,-370,1123,159,.02,.97,.3]],[20,wait]]
];
function risePose(api,side,i){
 const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=duelSample(riseTracks[side],i);
 const [r1,r2,r3]=duelSample([[0,[.62,-1,-.18]],[5,[.94,-.26,-.55]],
   [7,[.85,-.13,-.31]],[9,[.72,-.15,-.02]],[10,side?[1,.65,.24]:[.62,-1,-.18]],
   [12,side?[1,.64,.24]:[.62,-.7,.12]],[15,[.69,-.63,-.29]],[18,[.62,-1,-.18]],[20,[.62,-1,-.18]]],i);
 const [lean]=duelSample([[0,[0]],[6,[-15]],[8,[-11]],[10,[0]],[13,[8]],[17,[0]],[20,[0]]],i);
 const spec={p:[x,y,z],f:{L:strideLeft,R:strideRight},
  j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1+lean*.55],ch:[pitch*.33,yaw*.25,-1+lean*.45],
   ne:[-pitch*.25,-yaw*.33,-lean*.3],he:[-pitch*.67-6,-yaw*.6,-lean*.4]},
   h:{R:[rx,ry,rz]},hp:{R:[r1,r2,r3]}};
 const normal=setRoundGuard(api,spec);
 api.setPose(api.specPose(spec));
 api.align('R',{tf:[tx,ty,tz]});
 api.align('L',{o:normal});
 api.turn.updateMatrixWorld(true);
}
