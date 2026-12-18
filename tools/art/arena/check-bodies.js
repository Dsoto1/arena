// Verify raw equipment-free silhouettes before trimming. No dependencies
// beyond Node and the shared artist's studio definitions.
'use strict';
const {readFileSync,statSync}=require('node:fs');
const {join,resolve}=require('node:path');
const assert=require('node:assert/strict');
const profiles=require(join(resolve(process.argv[2]),'fighters')),out=resolve(process.argv[3]);
const read=name=>JSON.parse(readFileSync(join(out,name)));
const manifest=read('manifest.json'),sockets=read('sockets.json');
const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
for(const {id,clips,contact} of profiles){
  const expected=new Set(Object.values(clips).flat().map(String));
  const actor=manifest[id],frames=sockets[id];
  assert.equal(actor.contact,contact);
  assert.deepEqual(new Set(Object.keys(frames)),expected);
  for(const [clip,keys] of Object.entries(clips)){
    assert.equal(actor[clip].length,keys.length);
    for(const [index,key] of keys.entries()){
      const {file,w,h,ax,ay,unit}=actor[clip][index];
      assert.equal(file,id+'-'+key+'.webp');
      assert(statSync(join(out,file)).size>0);
      assert(w===h&&w===2*ax&&h===ay+48&&unit>0);
    }
  }
  let min=Infinity,max=0;
  for(const key of expected){
    const mount=frames[key];
    for(const slot of ['R','L','shield']){
      const t=mount[slot];
      assert(t.length===12&&t.every(Number.isFinite));
      const x=t.slice(0,3),y=t.slice(3,6),z=t.slice(6,9);
      assert(Math.abs(dot(x,x)-1)<.0001&&Math.abs(dot(y,y)-1)<.0001&&Math.abs(dot(z,z)-1)<.0001);
      assert(dot(cross(x,y),z)>.9999);
    }
    const delta=mount.shield.slice(9).map((v,i)=>v-mount.L[9+i]);
    min=Math.min(min,Math.hypot(...delta));max=Math.max(max,Math.hypot(...delta));
    assert(dot(delta,mount.shield.slice(6,9))>0);
  }
  console.log(id,expected.size,'poses, shield standoff (metres)',min,max);
}
