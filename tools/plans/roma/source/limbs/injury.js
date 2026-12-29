// Resolve one planted support under the pelvis. The kit-aware hand
// and spinal solves still come from the master tracks.
function resolveSupport(api,spec,hold){
 const {mask,sink}=api.balance;
 if((mask&12)===4)spec.f={R:[-24,48,-7]};
 if((mask&12)===8)spec.f={L:[24,48,7]};
 if(sink){
  spec.p[1]+=sink;spec.h.R[1]+=sink;
 }
 return stockRoundGuard(api,spec,hold);
}
function topple(api,mask,i){
 // Centre of mass sinks before rolling onto the back. Keep the chin
 // tucked during descent and rotate each planted boot onto its heel.
 const rows=[
 // hip y,z; hip,lumbar,ribs,neck,head; ankle z; ankle angle
  [.88,  0,   2,   4,  3, -3,-12, .05,0],
  [.78,-.035, 3,   5,  3, -5,  7, .11,0],
  [.63,-.09, -9, -11, -3,  8, 14, .19,0],
  [.42,-.17,-17, -13,-12, 12, 12, .34,8],
  [.24,-.22,-24, -21,-16, 11, 14, .46,23],
  [.167,-.27,-33,-26,-20, 7, 12, .53,54],
  [.154,-.29,-39,-27,-25, 2,  2, .55,74],
  [.167,-.29,-42,-26,-22, 4, -1, .55,78]
 ];
 const [height,z,pe,sp,ch,ne,he,ankleZ,toe]=rows[i],t=i/7,noFeet=(mask&12)===12;
 const y=noFeet?[.286,.287,.269,.247,.215,.167,.154,.167][i]:height;
 const foot={};
 const spec={p:[0,(y-.975)*1000,z*1000],j:{pe:[pe,0,0],sp:[sp,0,0],ch:[ch,0,0],ne:[ne,0,0],he:[he,-8*t,6*t]},f:foot};
 for(const sd of ['L','R']){
  const d=sd==='L'?1:-1;
  foot[sd]=[d*(105+90*t),ankleZ*1000+d*(1-t)*134,d*(6+t*13)];
  // Counter-rotate at the shoulder as the upper body hits the ground.
  // The shield and blade remain on their own sockets.
  spec.j['s'+sd]=[-28+40*t,d*8,d*(11+54*t)];
  spec.j['e'+sd]=[-44+27*t,0,0];
 }
 api.setPose(api.specPose(spec));
 const b=api.B.rig.bones;
 if(i>=5){
  const k=[.45,.84,1][i-5];
  api.align("L",{o:[1-k,k,.09]});
  if(api===duel.fighters[1].api)api.align("R",{tf:[0,1-k,-k]});
 }
 for(const sd of ['L','R'])b['a'+sd].rotateX(-toe*Math.PI/180);
 api.turn.updateMatrixWorld(true);
}
function fieldPose(api,side,profile,mask,name,i,n){
 const legs=mask&12;
 api.balance={mask,sink:0};
 if(name==='fallen')name='collapse';
 if(name==='throw')name='attack';
 if(name==='hit')return matchHit(api,side,i/(n-1),profile);
 if(name==='dodge')return dodgePose(api,side,profile,name,[0,2,4,5,6,8,10][i],11);
 if(name==='collapse'&&i>0)return topple(api,mask,i);
 if(name==='block')return livePose(api,side,profile,'block',[0,4,7,9,10,12,15,18,20][i],21);
 if(name==='high'){
  livePose(api,side,profile,'attack',[0,2,4,6,8,10,11,13,15,17,20][i],21);
  // Pitch the shoulder through the high line while keeping the wrist
  // and the grip rigid on the weapon.
  const b=api.B.rig.bones,T=THREE93,d=[0,0,0,-4,-17,-29,-28,-19,-9,-3,0][i];
  const q=b.sR.parent.getWorldQuaternion(new T.Quaternion());
  const worldX=new T.Vector3(1,0,0).applyQuaternion(q.invert());
  b.sR.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(worldX,d*Math.PI/180));
  api.turn.updateMatrixWorld(true);
  return;
 }
 if(name==='attack')return livePose(api,side,profile,'attack',[0,2,4,6,8,10,11,13,15,17,20][i],21);
 if(name==='bash')return bashPose(api,side,profile,'bash',[0,3,5,7,9,10,11,13,16,18,20][i],21);
 if(name==='move'&&!legs)return matchWalk(api,side,i/n,profile);
 if(name==='move'&&legs){
  api.balance.sink=[-25,-108,12,18,-58][i];
  livePose(api,side,profile,'idle',[0,2,4,10,13][i],16);
  return;
 }
 if(name==='taunt'){
  if(mask&2)return bashPose(api,side,profile,'bash',[0,7,11,16][i],21);
  return livePose(api,side,profile,'taunt',[0,3,6,10][i],15);
 }
 return livePose(api,side,profile,'idle',i*4,16);
}
function applyWeight(api,mask,name,i){
 const legs=mask&12,root=api.turn,b=api.B.rig.bones;
 if(name==='collapse'&&i>0)return;
 if(legs===12){
  const moving=name==='move';
  const y=moving?[.27,.25,.295,.315,.25][i]:.282+.175*(b.pe.position.y-.88);
  root.position.y=y-b.pe.position.y;
  root.position.z=moving?[0,-.046,.035,.084,.028][i]:0;
  if(moving)b.pe.rotateZ([.06,.15,.045,-.135,-.08][i]);
 }else if(name==='move'&&legs){
  root.position.y=[0,0,.077,.050,0][i];
 }
 root.updateMatrixWorld(true);
}
// Compress loose cloth against the sand. No vertices may cross the
// ground plane, even on the final collapse pose.
function groundMesh(buf){
 const count=buf.readUInt32LE(0),data=new Float32Array(buf.buffer,buf.byteOffset+8,count*11);
 let min=Infinity;
 for(let i=1;i<data.length;i+=11){
  const y=data[i];if(y<min)min=y;
  if(y<.017)data[i]=.017*Math.exp((y-.017)*53);
 }
 return min;
}
function act(side,mask,name,i,n,skipMesh=false){
 const empty=name.startsWith('bare')||(name==='throw'&&i>4),broken=name==='fallen';
 if(name.startsWith('bare'))name=name[4].toLowerCase()+name.slice(5);
 if(broken)name='collapse';
 const {api,profile,weapon,shield}=duel.fighters[side],T=THREE93;
 const V=(...a)=>new T.Vector3(...a),b=api.B.rig.bones;
 api.baseG.visible=false;
 api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
 fieldPose(api,side,profile,mask,name,i,n);
 if(name!=='collapse'||i===0){
  if(!(mask&1))checkSol(T,api,shield,profile.pad);
  if(!(mask&2))checkMount(T,api,'R',weapon,profile.grip.tilt);
 }
 const stats={elbow:api.elbows().anatOk,clash:api.clash().worst.depth,wrists:api.wrists()};
 applyWeight(api,mask,name,i);
 matchCape(T,api,name==='move'?'walk':name,i,n);
 api.turn.rotation.y=side?-angle:angle;
 api.turn.position.x=api.turn.position.z*(side?-1:1);api.turn.position.z=0;
 api.turn.updateMatrixWorld(true);
 const on=(bone,x=0,y=0,z=0)=>xyzXY(bone.localToWorld(V(x,y,z)));
 const point={tip:mask&2?null:side?on(weapon,0,.570):on(weapon,.275,.393),
   grip:mask&2?null:on(weapon),shield:mask&1?null:on(shield,0,0,profile.pad+.014),chest:on(b.ch,0,.07,.09),
   feet:['L','R'].filter(sd=>!(mask&(sd==='L'?4:8))).map(sd=>{
     const foot=b['a'+sd],v=V();let sole=Infinity;
     foot.traverseVisible(m=>{if(!m.isMesh)return;
      const pos=m.geometry.attributes.position;
      for(let j=0;j<pos.count;j++)sole=Math.min(sole,v.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld).y);
     });
     const ankle=foot.getWorldPosition(v);ankle.y=0;
     return [...xyzXY(ankle),+Math.max(0,sole).toFixed(4)];
   })};
 if(i===5&&(name==='attack'||name==='high'||name==='bash')){
  const base=name==='bash'?point.shield:point.tip;
  const offset=name==='bash'?(side?[-.047435,-.033267]:[.044308,.031982]):(side?[.03558,.03617]:[-.00048,-.00395]);
  point.impact=base.map((v,j)=>+(v+offset[j]).toFixed(6));
 }
 if(skipMesh)return {point,stats};
 const hidden=[];
 for(const [bone,remove] of [[b.wR,empty],[b.wL,broken]])if(remove)
   for(const c of bone.children)if(c.userData.g102){hidden.push([c,c.visible]);c.visible=false}
 if(empty){point.palm=on(b.wR);point.tip=null;point.grip=null;}
 if(broken)point.shield=null;
 if(name==='throw'&&i===4)point.release=true;
 const restore=applyLimbMask(api,mask);
 let mesh;
 try{mesh=Buffer.from(matchMesh(T,api))}finally{restore();for(const [m,v] of hidden)m.visible=v}
 stats.low=groundMesh(mesh);
 return {mesh,point,stats};
}
