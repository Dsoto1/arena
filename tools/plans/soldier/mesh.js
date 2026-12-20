// Serialize the posed rig, its skin and the attached equipment for the
// offline eight-view renderer. The game consumes the resulting WebPs only.
function soldierMesh(T,api,layers){
  const {turn}=api;
  turn.updateMatrixWorld(true);
  let vertices=0,indices=0;
  const parts=[];
  turn.traverseVisible(m=>{
    if(!m.isMesh)return;
    parts.push(m);
    const g=m.geometry;
    vertices+=g.attributes.position.count;
    indices+=g.index?.count||g.attributes.position.count;
  });
  const top=api.baseG.userData.stone;
  const size=256,tail=top?size*size*4:0;
  const bytes=new ArrayBuffer((2+vertices*11+indices)*4+tail);
  const header=new Uint32Array(bytes,0,2),data=new Float32Array(bytes,8,vertices*11);
  const faces=new Uint32Array(bytes,8+vertices*44);
  header[0]=vertices;header[1]=indices/3;
  const temp=new T.Vector3(),pos=new T.Vector3(),n=new T.Vector3(),delta=new T.Vector3(),v=new T.Vector3(),color=new T.Color();
  let base=0,j=0,f=0;
  for(const m of parts){
    let group=m;while(group&&!group.userData.layer)group=group.parent;
    const layer=layers.indexOf(group?.userData.layer||'base');
    if(layer<0)throw Error('Unknown part '+m.name);
    const g=m.geometry,mat=m.material,{position,normal,skinIndex,skinWeight}=g.attributes;
    const colors=mat.vertexColors?g.attributes.color:null;
    const nm=new T.Matrix3().getNormalMatrix(m.matrixWorld);
    let skin;
    if(m.isSkinnedMesh){
      m.skeleton.update();
      skin=m.skeleton.bones.map((bone,k)=>m.matrixWorld.clone().multiply(m.bindMatrixInverse)
        .multiply(bone.matrixWorld).multiply(m.skeleton.boneInverses[k]).multiply(m.bindMatrix));
    }
    for(let i=0;i<position.count;i++){
      pos.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i);
      if(skin){
        v.setScalar(0);delta.setScalar(0);
        for(let k=0;k<4;k++){
          const w=skinWeight.getComponent(i,k);if(!w)continue;
          const M=skin[skinIndex.getComponent(i,k)];
          v.addScaledVector(temp.copy(pos).applyMatrix4(M),w);
          delta.addScaledVector(temp.copy(n).transformDirection(M),w);
        }
        pos.copy(v);n.copy(delta).normalize();
      }else{pos.applyMatrix4(m.matrixWorld);n.applyNormalMatrix(nm)}
      color.copy(mat.color);
      if(colors){
        color.r*=colors.getX(i);color.g*=colors.getY(i);color.b*=colors.getZ(i);
      }
      pos.toArray(data,j);n.toArray(data,j+3);color.toArray(data,j+6);
      data[j+9]=layer*2+(mat.metalness||0);data[j+10]=mat.roughness??.85;
      j+=11;
    }
    for(let i=0;i<(g.index?.count||position.count);i++)faces[f++]=base+(g.index?g.index.getX(i):i);
    base+=position.count;
  }
  if(top){
    const ctx=top.getContext('2d');
    new Uint8Array(bytes,bytes.byteLength-tail).set(ctx.getImageData(0,0,size,size).data);
  }
  return bytes;
}
