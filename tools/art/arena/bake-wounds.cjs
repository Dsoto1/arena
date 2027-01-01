// Offline with Roma A25's pinned studios. Run from its source/cast using session.cjs.
// One compressed, optional sheet per body and missing-limb mask.
'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const root=process.env.D,native=require(root+'/native/renderer.cjs'),trim=require(root+'/art.cjs').trim;
// Keep the finer edge on Tullia's hair and Thraex's ornate crest.
const detailed=['tullia','thraex'].includes(process.argv[2]);
const ppm=detailed?86:74,size=detailed?360:320,anchor=detailed?230:200,unit=ppm*1.85*25.4/26;
sharp.concurrency(1);
const bits=[1,2,4,8];
const vec=(...p)=>new THREE93.Vector3(...p);
function pose(mask,key){
  const {api}=hero,root=api.turn,b=api.B.rig.bones,legs=mask&12;
  const fall=key[0]==='f';
  root.rotation.set(0,0,0);root.position.setScalar(0);root.updateMatrixWorld(true);
  const saved=api.specPose;
  if(!fall&&(legs===4||legs===8)){
    api.specPose=function(spec){
      if(spec.f){ const side=legs===4?'R':'L';spec.f[side]=[side==='R'?-28:28,48,side==='R'?-7:7] }
      return saved.call(api,spec);
    };
  }
  try{poseActor(fall||key==='jab'?0:key,{mask,R:false,L:false})}finally{api.specPose=saved}
  if(fall)tools.topple(api,mask,+key[1]);
  else {
    if(key==='jab'){
      for(const [bone,target] of [[b.sL,[.05,-.22,1]],[b.eL,[0,-1,.04]]]){
        const q=new THREE93.Quaternion().setFromUnitVectors(bone.children[0].position.clone().normalize(),vec(...target).normalize());
        bone.quaternion.copy(q);
      }
    }
    tools.applyWeight(api,mask,'idle',0);
  }
  root.updateMatrixWorld(true);
  return +root.position.y.toFixed(5);
}
function raster(mask,face){
  const {api}=hero,root=api.turn,b=api.B.rig.bones;
  root.rotation.y=face*Math.PI/4;
  const render=fresh=>{
    const restore=tools.applyLimbMask(api,mask,fresh);
    try{return native(api,size,ppm,anchor)}finally{restore()}
  };
  const main=render(0),blood=render(mask),stamps=[];
  const points=bits.map((bit,j)=>{
    if(!(mask&bit))return;
    const dir=b[['eL','eR','kL','kR'][j]].position.clone().setLength(j<2?.18:.247);
    const joint=b[['sL','sR','hL','hR'][j]].localToWorld(dir);
    const {x,y,z}=joint;
    return {x:size/2+x*ppm,y:anchor+(.5*z-.8660254*y)*ppm,bit,img:Buffer.alloc(main.length),r:j<2?10:13,n:0};
  }).filter(Boolean);
  // Compare the actual cuff renders and keep only the visible, changed
  // folds. A single pose can then carry old and new injuries at once.
  for(let j=0;j<main.length;j+=4){
    if(!blood[j+3])continue;
    const d=Math.abs(blood[j]-main[j])+Math.abs(blood[j+1]-main[j+1])+Math.abs(blood[j+2]-main[j+2]);
    if(d<24)continue;
    const x=(j/4)%size,y=Math.floor(j/4/size);
    let best,dist=1;
    for(const p of points){
      const k=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);
      if(k<dist){dist=k;best=p}
    }
    if(!best)continue;
    blood.copy(best.img,j,j,j+4);best.n++;
  }
  for(const p of points)if(p.n>=5){
    try{stamps.push({bit:p.bit,...trim(p.img,size,anchor)})}catch{}
  }
  return {...trim(main,size,anchor),stamps};
}
function pack(rows){
  const parts=[];
  for(const row of Object.values(rows))for(const f of row)parts.push(f,...f.stamps);
  const ordered=parts.slice().sort((a,b)=>b.h-a.h);
  let best;
  for(let width=512;width<=1728;width+=32){
    let x=2,y=2,h=0,xy=[];
    for(const f of ordered){
      if(x+f.w+2>=width){x=2;y+=h+4;h=0}
      xy.push([x,y]);x+=f.w+4;h=Math.max(h,f.h);
    }
    const height=y+h+2;
    if(height<=2048&&(!best||height*width<best.height*best.width))best={width,height,xy};
  }
  const {width,height,xy}=best;
  const pix=Buffer.alloc(width*height*4);
  for(const [i,f] of ordered.entries()){
    const [x,y]=xy[i];
    for(let j=0;j<f.h;j++)f.input.copy(pix,4*((y+j)*width+x),4*j*f.w,4*(j+1)*f.w);
    f.rect=[x,y,f.w,f.h,f.ax,f.ay];
  }
  for(const k in rows)rows[k]=rows[k].map(f=>[...f.rect,...f.stamps.flatMap(s=>[s.bit,...s.rect])]);
  return {width,height,pix};
}
async function bake(id,mask,jab){
  const filename=path.join(process.env.OUT,id+'-'+mask);
  if(fs.existsSync(filename+'.json'))return;
  const start=Date.now(),rows={},offset={};
  const legs=mask&12,both=(mask&3)===3;
  const keys=both?['f1','f3','f5','f7']:['0','h3',...(legs?['g4','g8']:['w0','w2','w4','w6']),'f3','f5','f7'];
  if(!(mask&2))keys.push(...(id==='tullia'?['15','18','19','20','22','27']:['45','49','51','52','53','56','61']));
  if(!(mask&1)){
    keys.push(...(id==='tullia'?['47','52']:['15','20']));
    if(mask&2)keys.push('jab');
  }
  for(const key of keys){
    const dy=pose(mask,key);
    if(dy)offset[key]=dy;
    rows[key]=Array.from({length:8},(_,face)=>raster(mask,face));
  }
  const {width,height,pix}=pack(rows);
  const img=await sharp(pix,{raw:{width,height,channels:4}}).webp({quality:detailed?89:81,alphaQuality:100,effort:3,smartSubsample:true}).toBuffer();
  fs.writeFileSync(filename+'.webp',img);
  fs.writeFileSync(filename+'.json',JSON.stringify({width,height,unit:+unit.toFixed(5),rows,offset,jab:(mask&3)===2?jab:undefined}));
  console.log(id,mask,width,height,img.length,Date.now()-start+'ms');
}
function mount(id){
  const {api}=hero,b=api.B.rig.bones;
  poseActor(0,{R:false,L:false});
  const base=b.wL.matrixWorld.clone().invert(),T=THREE93;
  const source=path.resolve(__dirname,'../../../assets/fighters')+'/',dir=fs.readdirSync(source).find(d=>d.startsWith(id+'-'));
  const {L,shield}=require(source+dir+'/grips1/'+id+'-sockets.json')[0];
  const mat=m=>new T.Matrix4().fromArray([...m.slice(0,3),0,...m.slice(3,6),0,...m.slice(6,9),0,...m.slice(9),1]);
  for(const [bone,target] of [[b.sL,[.05,-.22,1]],[b.eL,[0,-1,.04]]]){
    const q=new T.Quaternion().setFromUnitVectors(bone.children[0].position.clone().normalize(),new T.Vector3(...target).normalize());
    bone.quaternion.copy(q);
  }
  api.turn.updateMatrixWorld(true);
  const replace=m=>b.wL.matrixWorld.clone().multiply(base).multiply(mat(m)).toArray().filter((v,i)=>i%4!==3).map(x=>+x.toFixed(5));
  return {L:replace(L),shield:replace(shield)};
}
module.exports=async (id,tag,options)=>{
  const jab=mount(id);
  for(const n of options.order||[1,2,4,8,12,13,14,3,5,6,7,9,10,11,15])await bake(id,n,jab);
};
