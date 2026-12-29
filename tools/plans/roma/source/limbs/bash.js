// Forearm horizontal at impact. Dip onto the back boot, transfer into
// the shield shoulder, let the weapon elbow trail the rib cage.
function bashPose(api,side,profile,name,i,n){
 const kit=strideStyle(profile),v=kit.ready;
 if(i===0||i===n-1)return duelPose(api,side,0);
 const rest=[...v,...kit.shield,0];
 const reach=side?158:153;
 const strike=[
  [0,rest],
  [3,[6,-142,-12,8,-3, -363,1156,336,0,1,-.24,35,32,41,7,21,2]],
  [6,[-37,-238,-149,1,18, -417,994,335,.05,.95,-.16,42,31,33,10,24,-5]],
  [7,[-35,-251,-157,1,17, -428,983,308,.05,.96,-.15,43,32,35,10,24,-6]],
  [8,[-12,-240,-71,8,-2, -451,964,231,-.06,1,-.19,36,25,26,7,25,-4]],
  [9,[7,-197,60,18,-24, -461,945,98,-.06,1,-.25,25,19,20,4,28,-1]],
  [10,[21,-186,reach,24,-35, -490,1033,59,-.13,1,-.31,12,10,15,3,28,5]],
  [11,[23,-196,reach-5,24,-35, -505,1062,59,-.14,1,-.30,13,11,16,3,29,6]],
  [13,[24,-201,94,17,-24, -438,1050,117,-.14,1,-.14,28,16,23,11,32,3]],
  [16,[-8,-157,-24,7,-5, -396,1130,254,-.07,1,-.17,45,36,46,11,18,-1]],
  [20,rest]
 ];
 const evade=[
  [0,rest],
  [2,[-33,-162,-26,1,-9,-426,1135,199,-.1,.97,-.25,43,32,42,10,28,-6]],
  [5,[-126,-260,-190,-19,14,-528,988,245,-.23,.98,-.07,48,31,57,21,14,-15]],
  [6,[-131,-259,-183,-16,12,-546,969,236,-.24,.99,-.06,47,34,54,19,15,-12]],
  [8,[-44,-182,-47,6,-6,-439,1007,228,-.11,1,-.08,39,35,47,10,18,-3]],
  [10,rest]
 ];
 const p=duelSample(name==='bash'?strike:evade,i);
 const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=p,lean=p[16];
 const spec={p:[x,y,z].map(Math.round),f:{L:strideLeft,R:strideRight},
   j:{pe:[pitch*.27,yaw*.4,0],sp:[pitch*.4,yaw*.35,1+lean*.6],ch:[pitch*.33,yaw*.25,-1+lean*.4],
      ne:[-pitch*.25,-yaw*.33,-lean*.3],he:[-pitch*.67-6,-yaw*.6,-lean*.5]},
   h:{R:[rx,ry,rz]},hp:{R:[.62,-1,-.18]}};
 const normal=setRoundGuard(api,spec,p.slice(11,16));
 api.setPose(api.specPose(spec));
 api.align('R',{tf:[tx,ty,tz]});
 api.align('L',{o:normal});
 api.turn.updateMatrixWorld(true);
}
