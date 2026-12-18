// Each loadout starts and ends at its fitted combat guard. A short blade
// rides closer to the ribs and stays point-up as the shield comes across.
const strideStyles={
  axe:{ready:guard,shield:restA,sway:37,swing:65,tilt:.09,carry:-27,
    push:[[-416,1150,281,-.46],[-394,1190,359,-.47],[-370,1240,395,-.44]],
    brake:[[-388,1250,376,-.411],[-362,1120,414,-.18],[-327,1174,366,-.24],[-377,1288,303,-.41]],
    settle:[[-411,1282,257,-.53],[-390,1184,289,-.24],[-359,1262,353,-.29]]},
  sword:{ready:wait,shield:restB,sway:29,swing:41,tilt:.055,carry:12,
    push:[[-396,1068,237,-.02],[-376,1110,294,.01],[-353,1154,325,.035]],
    brake:[[-367,1162,313,.052],[-341,1088,364,.20],[-325,1125,340,.16],[-365,1160,267,.04]],
    settle:[[-388,1180,226,-.03],[-372,1093,268,.14],[-345,1144,309,.12]]}
};
function strideStyle(profile,side=0){
  const key=profile?.style??(side?'sword':'axe');
  if(!Object.hasOwn(strideStyles,key))throw Error('Missing movement for '+key);
  return strideStyles[key];
}

// The native walk row is one step per tile and eight samples per stride.
// All distances here are millimetres in the figure's own frame.
function matchWalk(api,side,phase,profile){
  const kit=strideStyle(profile,side);
  const t=((phase%1)+1)%1*8, angle=t*Math.PI/4;
  const lead=Math.cos(angle),sway=Math.sin(angle);
  const [,,,pitch,yaw,rx,ry,rz,tx,ty,tz]=kit.ready;
  // Ankle travel, foot pitch, sole clearance, pelvis height. The opposite
  // boot trails by half a cycle. The repeated end keys keep the tangent
  // continuous through heel strike.
  const cycle=[
    [236,-8,0,-86],[141,0,0,-111],[14,0,0,-81],[-120,0,0,-64],
    [-235,14,0,-86],[-263,25,42,-111],[-86,12,73,-81],[126,-4,43,-64]
  ];
  const keys=[cycle[7],...cycle,cycle[0],cycle[1]].map((v,i)=>[i-1,v]);
  // Keep the same integer pelvis in each leg solve and the final rig92 pose.
  const py=Math.round(duelSample(keys,t)[3]),dx=Math.round(kit.sway*sway);
  const spec={p:[dx,py,12],f:{},
    j:{pe:[4,Math.round(-7*lead),Math.round(2*sway)],sp:[5,yaw*.55+9*lead,-2*sway],
       ch:[pitch*.3,yaw*.45+5*lead,-3*sway],ne:[-3,-yaw*.35-3*lead,1.5*sway],
       he:[-11,-yaw*.6-4*lead,1.5*sway]},
    h:{R:[rx+dx*.7,ry+(py+95)*.78+kit.carry-13*sway,rz+kit.swing*lead]},
    hp:{R:[.62,-1,-.18]}};
  const [spread,drop,face,tip,rise]=kit.shield;
  const foot=(left)=>{
    const [z,degrees,gap]=duelSample(keys,left?t:(t+4)%8);
    return [left?111:-111,z,left?6:-8,degrees,gap];
  };
  matchSupport(api,spec,[tx,ty,tz-kit.tilt*lead],
    [spread+4*lead,drop+2*lead,face+2*lead,tip-2*sway,rise+2],foot(true),foot(false));
}

// Solve in the instantaneous support plane. Share the same heel and
// toe contacts across walk, push-off, pivot, and standing guard.
function matchSupport(api,spec,axis,guardArm,L,R){
  const bones=api.B.rig.bones,legs=[];
  const [dx,py,dz]=spec.p;
  for(const sd of ['L','R']){
    const [x,z,yaw,degrees=0,gap=0]=sd==='L'?L:R;
    const foot=[x,z,yaw],rad=degrees*Math.PI/180;
    // The heel and toe of Calceus are 84 and 206 mm from the ankle.
    // Solve the rolling foot about its end so the sole never sinks.
    const lift=gap+95*(Math.cos(rad)-1)+(rad<0?-84:206)*Math.sin(rad);
    const leg=['h','k','a'].map(k=>bones[k+sd]);
    // rig92 pins a foot to y=0. Solve relative to that plane, then carry
    // the local rotations back up with the pelvis to get a lifted boot.
    api.specPose({p:[dx,py-lift,dz],j:spec.j,f:{[sd]:foot}});
    leg[2].rotateX(rad);
    for(const b of leg)legs.push([b,b.quaternion.clone()]);
  }
  const normal=setRoundGuard(api,spec,guardArm);
  api.setPose(api.specPose(spec));
  for(const [bone,q] of legs)bone.quaternion.copy(q);
  api.align('R',{tf:axis});
  api.align('L',{o:normal});
  api.turn.updateMatrixWorld(true);
}

// On an unblocked hit the head and rib cage snap back first. The shield
// opens, the knees take the weight, then the guard closes again.
function matchHit(api,side,phase,profile){
  const kit=strideStyle(profile,side);
  if(phase<=0||phase>=1){duelPose(api,side,0);return}
  const [x,y,z,pitch,yaw,rx,ry,rz,tx,ty,tz]=kit.ready;
  const [snap,sink]=duelSample([[0,[0,0]],[.25,[1,.42]],[.5,[.62,1]],[.75,[.07,.54]],[1,[0,0]]],phase);
  const spec={p:[x-35*sink,y-111*sink,z-121*sink],f:{L:[167,212,7],R:[-182,-250,-35]},
    j:{pe:[pitch*.27-5*snap,yaw*.4+5*snap,snap],sp:[pitch*.4-11*snap,yaw*.35+10*snap,1+5*snap],
       ch:[pitch*.33-8*snap,yaw*.25+6*snap,-1+3*snap],ne:[-pitch*.25-5*snap,-yaw*.33-4*snap,0],
       he:[-pitch*.67-6+8*sink,-yaw*.6+4*snap,-4*snap]},
    h:{R:[rx-109*snap,ry-128*sink+35*snap,rz-188*snap-74*sink]},
    hp:{R:[.62,-1,-.18]}};
  const [spread,drop,face,tip,rise]=kit.shield;
  const normal=setRoundGuard(api,spec,[spread+14*snap,drop+10*snap,face+16*snap,tip-10*snap,rise-3*snap]);
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[tx,ty,tz-.19*snap]});
  api.align('L',{o:normal});
  api.turn.updateMatrixWorld(true);
}
