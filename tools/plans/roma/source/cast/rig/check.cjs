'use strict';
const assert=require('node:assert/strict');
const {loadActor}=require('./actor.cjs');
(async()=>{
  let id=process.argv[2],opts={};
  const plan=require('./manager.cjs');
  if(!plan.isPrinted(id)){
    const job=plan(require('../../../cast/manager.json')).find(j=>j.tag===id);
    assert(job,'Unknown printed actor or Manager sheet tag '+id);
    id=job.model;
    opts=job.opts;
    console.log(job.tag,opts);
  }
  const h=await loadActor(id,opts);
  const keys=[...new Set(Object.values(h.profile.clips).flat().map(String))];
  assert.equal(keys.length,69);
  for(const key of keys){
    const frame=poseActor(key);
    assert(frame.grip.every(Number.isFinite));
    assert(frame.tip.every(Number.isFinite));
    if(key==='0'||key==='52')console.log(id,key,frame.grip,frame.tip);
    if(id==='damnatio'){
      if(key==='52')assert.deepEqual(frame.release,frame.tip);
      if(+key>=53)assert.equal(frame.loaded,false);
    }
    if(id==='thraex'){
      assert(h.board.visible&&h.left.visible);
      equipActor(true,false);
      assert(!h.board.visible&&!h.left.visible);
    }else{
      assert(!h.left?.visible);
    }
    if(key==='0'){
      const left=h.api.B.rig.bones.wL.children.filter(m=>m.visible);
      console.log('Left wrist attachments',left.map(m=>[m.name,m.type,Object.keys(m.userData)]));
      console.log('Mesh bytes',matchMesh(THREE93,h.api).byteLength);
    }
  }
  console.log('OK',id,keys.length,'poses');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
