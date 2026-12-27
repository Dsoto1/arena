// Run after bake.cjs. Grip centres & shaft orientation are checked on the rig
// by checkMount() during each bake. Verify every clip key and both arms again.
const assert=require('node:assert/strict'),{resolve}=require('node:path');
const F=require('../../../src/board/436-fighterpages');
for(const [i,id] of ['tullia','don'].entries()){
  const data=require(resolve(process.argv[2],id,'all','index.json'));
  const {rows,clips}=data;
  assert.deepEqual(clips,F.profiles[i].clips);
  assert.deepEqual(Object.keys(rows).sort(),[...new Set(Object.values(clips).flat().map(String))].sort());
  assert.equal(Object.keys(rows).length,69);
  const maxima=[-Infinity,0,0];
  for(const [frame,{clash,ok,wrists,hand,tip,butt,left}] of Object.entries(rows)){
    const key=id+' '+frame;
    assert(ok&&Number.isFinite(clash)&&clash<=.015,key+' arms');
    maxima[0]=Math.max(maxima[0],clash);
    assert.equal(wrists.length,2);
    for(const [flex,dev] of wrists){
      assert(Math.abs(flex)<=15&&Math.abs(dev)<=10,key+' wrist');
      maxima[1]=Math.max(maxima[1],Math.abs(flex));maxima[2]=Math.max(maxima[2],Math.abs(dev));
    }
    assert.equal(!!left,id==='tullia',key);
    for(const p of [hand,tip,butt,left].filter(Boolean)){
      assert(p.length===3&&p.every(Number.isFinite)&&p[1]>0,key+' landmark');
    }
    const span=Math.hypot(...tip.map((x,j)=>x-hand[j]));
    assert(Math.abs(span-(i?1.19:Math.hypot(.18,.438)))<.001,key+' grip');
  }
  assert.deepEqual(require(resolve(process.argv[2],id,'detail','index.json')).rows[0],rows[0]);
  console.log(id,'69 poses, max arm depth, wrist flex and deviation',maxima);
}
