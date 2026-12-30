'use strict';
// Per-process verification of the six additional Manager body fits.
// Exercises the authored rigs directly. No raster, sheet or match is written.
const assert=require('node:assert/strict');
const {runInThisContext}=require('node:vm');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {loadActor}=require('./actor.cjs');
const weapons={thraex:'sica',don:'trident',varinius:'pugio',cato:'rudis',trajan:'hasta',damnatio:'sling'};
const id=process.argv[2];
if(process.argv.includes('--light')){
  // Hook the factory only in this throwaway test process. Build a coarser
  // skin while retaining the authored bones, mounted kit and pose tracks.
  Object.defineProperty(globalThis,'TOK93LIB',{configurable:true,set(factory){
    Object.defineProperty(globalThis,'TOK93LIB',{value(T){
      const rig=factory(T);
      return {...rig,createToken:config=>rig.createToken({...config,res:.011})};
    }});
  }});
}
const opts={fem:true,skin:'#925832',hair:'#462715',dye:'#33767a',weapon:weapons[id]};
const visible=(root,obj)=>{
  let found=false;
  root.traverseVisible(m=>{if(m===obj)found=true});
  return found;
};
(async()=>{
  assert(Object.hasOwn(weapons,id));
  const h=await loadActor(id,opts),root=h.api.turn;
  assert.equal(h.role.weapon,opts.weapon);
  const portrait=root.getObjectByName('Tullia portrait');
  const tail=root.getObjectByName('Bound fall');
  assert(portrait&&tail);
  assert(visible(root,portrait)&&visible(root,tail));
  assert(!h.api.baseG.visible);
  const keys=[...new Set(Object.values(h.profile.clips).flat().map(String))];
  assert.equal(keys.length,69);
  const hair=new Set(),tips=new Set();
  for(const key of keys){
    const sample=poseActor(key);
    assert(sample.tip.every(Number.isFinite)&&sample.grip.every(Number.isFinite));
    tips.add(sample.tip.join(','));
    assert(visible(root,h.right));
    let meshes=0;
    h.right.traverseVisible(m=>{if(m.isMesh)meshes++});
    assert(meshes>0);
    assert.equal(h.api.elbows().anatOk,true,'Elbow '+key);
    hair.add(tail.quaternion.toArray().join(','));
    if(id==='thraex'){
      assert(visible(root,h.board)&&visible(root,h.left));
      equipActor(true,false);
      assert(!visible(root,h.board)&&!visible(root,h.left));
    }
    if(id==='damnatio'){
      if(key==='52')assert.deepEqual(sample.release,sample.tip);
      if(+key>=53)assert(!sample.loaded);
    }
  }
  assert(hair.size>10&&tips.size>10);
  poseActor('52');
  runInThisContext(readFileSync(join(__dirname,'wounds.js'),'utf8'),{filename:'wounds.js'});
  for(let mask=0;mask<16;mask++){
    const restore=applyLimbMask(h.api,mask,mask&6);
    try{
      assert.equal(visible(root,h.right),!(mask&2));
      if(h.board)assert.equal(visible(root,h.board),!(mask&1));
      assert(visible(root,portrait));
    }finally{restore()}
  }
  assert(visible(root,h.right));
  const bytes=matchMesh(THREE93,h.api).byteLength;
  assert(bytes>0);
  console.log('OK',id,opts.weapon,keys.length,'poses',hair.size,'hair states, 16 masks,',bytes,'mesh bytes');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
