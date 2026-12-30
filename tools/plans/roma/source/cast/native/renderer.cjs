'use strict';
// Zero-copy typed-array views. Draw synchronously while the limb mask is active,
// then allow the caller to restore the mesh immediately.
const raster=require('./raster.node');
module.exports=function render(api,size,ppm,anchor){
  const {turn}=api,parts=[],nm=new THREE93.Matrix3();
  turn.updateMatrixWorld(true);
  turn.traverseVisible(m=>{
    if(!m.isMesh)return;
    const g=m.geometry,{position,normal,skinIndex,skinWeight,color}=g.attributes,mat=m.material;
    const tint=mat.vertexColors&&color;
    if(tint&&(tint.normalized||tint.itemSize!==3))throw Error('unsupported material attributes');
    let matrices;
    if(m.isSkinnedMesh){
      m.skeleton.update();
      const bones=m.skeleton.bones,temp=new THREE93.Matrix4();
      matrices=new Float64Array(16*bones.length);
      for(let i=0;i<bones.length;i++){
        temp.copy(m.matrixWorld).multiply(m.bindMatrixInverse).multiply(bones[i].matrixWorld)
          .multiply(m.skeleton.boneInverses[i]).multiply(m.bindMatrix);
        matrices.set(temp.elements,16*i);
      }
    }else matrices=Float64Array.from(m.matrixWorld.elements);
    parts.push([position.array,normal.array,tint?tint.array:null,g.index?.array??null,
      m.isSkinnedMesh?skinIndex.array:null,m.isSkinnedMesh?skinWeight.array:null,matrices,
      Float64Array.from(nm.getNormalMatrix(m.matrixWorld).elements),
      Float64Array.of(mat.color.r,mat.color.g,mat.color.b,mat.metalness||0,mat.roughness??.85)]);
  });
  const rgba=Buffer.alloc(size*size*4);
  raster(parts,size,ppm,anchor,rgba);
  return rgba;
};
