// Rig-space variant for the offline generator. Keep the costume, cape,
// pauldrons and skirt on their original bones. Restore after serializing.
const applyLimbMask=(()=>{
  const rigs=new WeakMap(),noop=()=>{};
  function cuff(T,axis,arm){
    const g=new T.Group();
    g.name=arm?'Bound sleeve':'Bound tunic';
    g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),axis);
    const r=arm?.070:.095,at=arm?.178:.242;
    function pad(geo,col,offset){
      const part=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.89}));
      part.position.y=-at-offset;g.add(part);
      return part;
    }
    const band=(y,rad,h,c)=>pad(new T.CylinderGeometry(rad,rad*.975,h,32),c,y);
    pad(new T.SphereGeometry(r*.97,32,12),0x936037,.029).scale.y=.46;
    band(-.022,r,.111,0x4c2b1d);
    band(-.007,r+.002,.043,0xd1a873).rotation.z=.084;
    band(.016,r+.002,.023,0xe8cd99).rotation.x=-.098;
    band(.033,r*.993,.014,0x744126);
    band(.029,r+.002,.003,0xb7844b);
    return g;
  }
  function prepare(T,api){
    const m=api.B.body,b=api.B.rig.bones,sk=m.skeleton;
    const g=m.geometry,index=g.index;
    const {position,skinIndex,skinWeight}=g.attributes;
    const defs=[['sL','eL','wL'],['sR','eR','wR'],['hL','kL','aL'],['hR','kR','aR']];
    const joints=[],limbs=defs.map(([a,d,c],i)=>{
      const bone=b[a],child=b[d],axis=child.position.clone().normalize(),arm=i<2;
      const def={bone,child,axis,bit:1<<i,limit:arm?.149:.212,cap:cuff(T,axis,arm)};
      [bone,child,b[c]].forEach((p,k)=>{
        const id=sk.bones.indexOf(p);
        if(id<0)throw Error('Missing body joint '+a);
        joints[id]={def,distal:k>0,toLocal:sk.boneInverses[id].clone().multiply(m.bindMatrix)};
      });
      return def;
    });
    // Classify vertices in bind space. Truncate under the padded end,
    // avoiding cuts through unrelated surfaces in a crossed or bent pose.
    const flags=new Uint8Array(position.count),p=new T.Vector3();
    for(let i=0;i<position.count;i++){
      let best=0,id;
      for(let k=0;k<4;k++){
        const w=skinWeight.getComponent(i,k);
        if(w>best){best=w;id=skinIndex.getComponent(i,k)}
      }
      const joint=joints[id];if(!joint)continue;
      const {def,distal,toLocal}=joint;
      if(distal||p.fromBufferAttribute(position,i).applyMatrix4(toLocal).dot(def.axis)>def.limit)flags[i]=def.bit;
    }
    const indices=new Map();
    function filtered(mask){
      if(!indices.has(mask)){
        const src=index.array,dst=new src.constructor(src.length);
        let n=0;
        for(let j=0;j<src.length;j+=3){
          const a=src[j],b=src[j+1],c=src[j+2];
          if(mask&(flags[a]|flags[b]|flags[c]))continue;
          dst[n++]=a;dst[n++]=b;dst[n++]=c;
        }
        indices.set(mask,new T.BufferAttribute(dst.slice(0,n),1));
      }
      return indices.get(mask);
    }
    return {g,index,limbs,filtered,undo:noop};
  }
  return function applyLimbMask(api,mask){
    if(!Number.isInteger(mask)||mask<0||mask>15)throw Error('Expected a four-bit limb mask');
    let r=rigs.get(api);
    if(r)r.undo();
    if(!mask)return noop;
    if(!r){r=prepare(THREE93,api);rigs.set(api,r)}
    r.g.setIndex(r.filtered(mask));
    const hidden=[];
    for(const l of r.limbs)if(mask&l.bit){
      hidden.push([l,l.child.visible]);
      l.child.visible=false; // Elbow or knee and all attached wrist/ankle gear.
      l.bone.add(l.cap);
    }
    const restore=()=>{
      if(r.undo!==restore)return;
      for(const [l,v]of hidden){l.child.visible=v;l.bone.remove(l.cap)}
      r.g.setIndex(r.index);r.undo=noop;
    };
    return r.undo=restore;
  };
})();
