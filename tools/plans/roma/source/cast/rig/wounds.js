// Rig-space variant for the offline generator. Keep the costume, cape,
// pauldrons and skirt on their original bones. Restore after serializing.
const applyLimbMask=(()=>{
  const rigs=new WeakMap(),noop=()=>{};
  function cuff(T,axis,arm,fresh){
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
    if(!fresh){
      pad(new T.SphereGeometry(r*.97,32,12),0x936037,.029).scale.y=.46;
      band(-.022,r,.111,0x4c2b1d);
      band(-.015,r+.002,.049,0xe0bd86).rotation.z=.084;
      band(.011,r+.002,.032,0xe8cd99).rotation.x=-.098;
      band(.032,r*.993,.015,0x744126);
      band(.026,r+.004,.012,0xd6932c);
      band(.022,r+.005,.003,0xffdc79);
      return g;
    }
    // Linen at the tied end, dark soaked folds toward the wound. Use
    // actual geometry on the joint so a shield or skirt occludes the stain.
    pad(new T.SphereGeometry(r*.98,32,12),0x721b18,.032).scale.y=.46;
    band(-.022,r,.111,0x481614);
    band(-.034,r+.003,.040,0xdac598).rotation.z=.078;
    band(-.014,r+.004,.028,0xb97750).rotation.x=-.117;
    band(.002,r+.005,.031,0x982c22).rotation.z=-.122;
    band(.022,r+.004,.033,0x641414).rotation.x=.08;
    band(.034,r+.001,.009,0x94211b);
    // Uneven stain edge, knots and dried streaks. No per-frame browser effects.
    for(let j=0;j<9;j++){
      const a=j*2.399,drip=.6+.4*Math.sin(j*7.65);
      const fold=pad(new T.SphereGeometry(1,10,6),j%3?0x811914:0x531110,.003-drip*.021);
      fold.position.x=Math.sin(a)*(r+.003);
      fold.position.z=Math.cos(a)*(r+.003);
      fold.rotation.y=a;fold.rotation.z=drip*.29;
      fold.scale.set(.009+.006*drip,.015+.026*drip,.0036);
    }
    const scab=pad(new T.SphereGeometry(r*.66,20,9),0x4a1011,.046);
    scab.position.x=r*.12;scab.scale.y=.49;
    return g;
  }
  function prepare(T,api){
    const m=api.B.body,b=api.B.rig.bones,sk=m.skeleton;
    const g=m.geometry,index=g.index;
    const {position,skinIndex,skinWeight}=g.attributes;
    const defs=[['sL','eL','wL'],['sR','eR','wR'],['hL','kL','aL'],['hR','kR','aR']];
    const joints=[],limbs=defs.map(([a,d,c],i)=>{
      const bone=b[a],child=b[d],axis=child.position.clone().normalize(),arm=i<2;
      const def={bone,child,axis,bit:1<<i,limit:arm?.149:.212,caps:[cuff(T,axis,arm,false),cuff(T,axis,arm,true)]};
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
  return function applyLimbMask(api,mask,fresh=0){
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
      l.cap=l.caps[Number(Boolean(fresh&l.bit))];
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
