'use strict';
// Pose on the authored rig first, then resolve the support foot, lost limbs
// and board-facing anchors. A handed action never comes from a flipped image.
const fs=require('node:fs'),path=require('node:path');
const native=fs.existsSync(path.join(__dirname,'native/raster.node'))?require('./native/renderer.cjs'):null;
const {raster,pack,trim}=require('./art.cjs');
const initial={decimus:13,tullia:4,don:1,varinius:8,thraex:4,cato:13,trajan:8,damnatio:13};
const project=({x,y,z})=>[x/1.70,(-.8660254*y+.5*z)/1.70].map(v=>+v.toFixed(5));
const V=(...p)=>new THREE93.Vector3(...p);
const at=(bone,p=[])=>project(bone.localToWorld(V(...p)));
function pose(mask,track,i,key,kit){
 const {api,right,board}=hero,root=api.turn,b=api.B.rig.bones,legs=mask&12;
 const {applyLimbMask,applyWeight,groundMesh,topple}=tools;
 const falling=track==='collapse'&&i>0;
 root.rotation.set(0,0,0);root.position.setScalar(0);root.updateMatrixWorld(true);
 const saved=api.specPose;
 if(!falling&&(legs===4||legs===8)){
   api.specPose=function(spec){
     if(spec.f){
       const sd=legs===4?'R':'L';
       spec.f[sd]=[sd==='R'?-28:28,48,sd==='R'?-7:7];
     }
     return saved.call(api,spec);
   };
 }
 try{poseActor(key,{spent:kit.spent,mask,tiles:kit.tiles||2})}finally{api.specPose=saved}
 // Adapt the original hand path to the defender's height. The grip,
 // thumb, blade and armor stay together on the skeleton.
 let slide=0;
 if(track==='attack'||track==='close'||track==='reach'){
   const u=[0,.12,.27,.56,.88,1,.96,.73,.34,.12,0][i];
   const pitch=track==='reach'?-.36:hero.role.id==='thraex'&&mask===4?.42:
     kit.axe&&mask===4?.40:hero.role.id==='cato'&&mask===13?-.37:0;
   if(pitch){
     const axis=V(1,0,0).applyQuaternion(b.sR.parent.getWorldQuaternion(new THREE93.Quaternion()).invert());
     b.sR.quaternion.premultiply(new THREE93.Quaternion().setFromAxisAngle(axis,pitch*u));
   }
   // Draw the fork back in the hand for close fighting. The long track
   // remains available for a second-tile target.
   if(track==='close'){
     slide=-.60*u;
     for(const obj of right.children)obj.position.y+=slide;
   }
 }
 if(falling)topple(api,mask,i);
 else if(track==='punch'){
   // Raise the free left hand, extend, and return it to its own guard.
   const drive=[0,.16,.64,1,.74,.23,0][i],s=b.sL,e=b.eL;
   const dir=(bone,target,amount)=>{
     const q=new THREE93.Quaternion().setFromUnitVectors(bone.children[0].position.clone().normalize(),V(...target).normalize());
     bone.quaternion.slerp(q,amount);
   };
   dir(s,[.05,-.22,1],drive);dir(e,[0,-1,.04],drive);
 }else if(track==='salute'){
   const arm=mask&2?b.sL:b.sR;
   const k=[0,.55,1,.86,0][i];
   arm.quaternion.premultiply(new THREE93.Quaternion().setFromAxisAngle(V(1,0,0),-k*(hero.role.id==='varinius'?.78:1.19)));
 }
 if(!falling)applyWeight(api,mask,track,i);
 if(legs&&track==='move'&&legs!==12){
   root.position.y+=[0,-.028,.02,.008,-.026][i];
   b.pe.rotateX([.01,.10,.07,-.04,.05][i]);
 }
 root.rotation.y=(kit.side?-1:1)*Math.PI*.46;
 root.position.x=root.position.z*(kit.side?-1:1);root.position.z=0;
 root.updateMatrixWorld(true);
 const held=!(mask&2)&&!kit.empty,guard=!(mask&1)&&kit.guard;
 if(typeof equipActor==='function')equipActor(held,guard);
 else {right.visible=held;if(hero.role.id==='thraex')board.visible=hero.left.visible=guard}
 const restore=applyLimbMask(api,mask,mask&~(kit.entry??mask));
 try{
   root.updateMatrixWorld(true);
   const punch=track==='punch';
   const point={
     tip:punch?at(b.wL,[0,-.085,0]):held?at(right,[hero.tip[0],hero.tip[1]+slide,hero.tip[2]]):null,
     wounds:['sL','sR','hL','hR'].flatMap((joint,j)=>{
       if(!(mask&(1<<j)))return [];
       const dir=b[['eL','eR','kL','kR'][j]].position.clone().setLength(j<2?.215:.279);
       return [[1<<j,...at(b[joint],dir.toArray())]];
     }),
     grip:punch?at(b.wL):held?at(right):null,
     shield:guard?at(hero.left):null,
     chest:at(b.ch,[0,.075,.09]),head:at(b.he,[0,.072,.06]),
     left:mask&1?null:at(b.eL),right:mask&2?null:at(b.eR),
     feet:['L','R'].filter(sd=>!(mask&(sd==='L'?4:8))).map(sd=>{
       const p=b['a'+sd].getWorldPosition(V());
       const height=Math.max(0,p.y-.10);p.y=0;return [...project(p),+height.toFixed(4)];
     })
   };
   if(native){
     let pixels;
     try{pixels=trim(native(api,536,124,364),536,364)}
     catch(e){if(!/clipped/.test(e.message))throw e;pixels=trim(native(api,1088,124,594),1088,594)}
     return {pixels,point};
   }
   const mesh=Buffer.from(matchMesh(THREE93,api));
   groundMesh(mesh);
   return {mesh,point};
 }finally{if(slide)for(const obj of right.children)obj.position.y-=slide;restore()}
}
async function sheet(tag,mask,kit){
 const key=tag+'-'+mask;
 const out=path.join(process.env.OUT,key+'.json');
 if(fs.existsSync(out)&&!process.env.OVERWRITE)return;
 const clips={},known=new Map(),start=performance.now();
 const alive=(mask&3)!==3,legs=mask&12;
 const tracks={};
 if(alive){
   tracks.idle=[0,'g3','g6','g8'];
   tracks.move=legs?[0,'g4','g7','g9',0]:['w0','w2','w4','w6'];
   tracks.hit=[0,'h1','h3','h5',0];
   if(!(mask&2)&&!kit.empty)tracks.attack=kit.axe?[0,13,16,18,19,20,22,25,29,33,0]:[0,45,47,49,51,52,53,56,59,63,0];
   if(tracks.attack&&hero.role.id==='trajan')tracks.attack[5]=tracks.attack[6]=kit.tiles===1?53:52;
   if(tracks.attack&&hero.role.id==='don'&&mask===1)tracks.close=tracks.attack;
   if(tracks.attack&&kit.weapon==='gladius'&&mask===13)tracks.reach=tracks.attack;
   if(!(mask&1)&&kit.guard)tracks.block=[0,15,18,20,22,26,0];
   if(!(mask&1)&&!kit.guard)tracks.punch=[0,0,0,0,0,0,0];
   tracks.salute=[0,0,0,0,0];
 }
 tracks.collapse=[0,0,0,0,0,0,0,0];
 const pending=[];
 for(const [name,keys] of Object.entries(tracks)){
   clips[name]=[];
   for(const [i,k]of keys.entries()){
     const rest=k===0&&(name==='collapse'?i===0:name==='move'?!legs:i===0||i===keys.length-1);
     const cache=rest?'rest':name+i;
     if(!known.has(cache)){
       const {mesh,point,pixels}=pose(mask,name,i,String(k),kit);
       const job=(pixels?Promise.resolve(pixels):raster(mesh)).then(data=>({...data,...point}));
       known.set(cache,job);
       pending.push(job);if(pending.length>1)await pending.shift();
     }
     clips[name].push(await Promise.resolve({cell:known.get(cache)}));
   }
 }
 await Promise.all(pending);
 for(const [name,seq]of Object.entries(clips))clips[name]=await Promise.all(seq.map(q=>q.cell));
 const result=await pack(key,clips);
 console.log(key,...result,Math.round(performance.now()-start)+'ms');
}
module.exports=async(id,tag,opts)=>{
 const side=opts.side??Number(['tullia','varinius','cato','damnatio'].includes(id));
 const kit={side,guard:id==='thraex',axe:id==='tullia'&&opts.weapon!=='gladius',...opts};
 const order=opts.order||[initial[id],initial[id]|2,13,14,0,1,2,4,5,6,8,9,10,12,3,7,11,15];
 for(const mask of new Set(order)){
   await sheet(tag,mask,kit);
   // Review tapes include a final-arm loss for these three fighters.
   // Store only the mixed dressings actually reached during the bout.
   if(mask===15&&['decimus','cato','damnatio'].includes(tag)){
     await sheet(tag+'-fresh2',15,{...kit,entry:13});
   }
 }
};
module.exports.sheet=sheet;
