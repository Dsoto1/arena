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
 const normal=setRoundGuard(api,spec,p.slice(11,16));
 api.setPose(api.specPose(spec));
 api.align('R',{tf:[tx,ty,tz]});
 api.align('L',{o:normal});
 api.turn.updateMatrixWorld(true);
}
