'use strict';
// Verify atlas coverage, hand and foot availability and visible wound anchors.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||path.join(__dirname,'cast');
const poses=['decimus','tullia','don','varinius','thraex','cato','trajan','damnatio'];
const list=poses.flatMap(id=>Array.from({length:16},(_,m)=>id+'-'+m));
list.push('guardless-4','publius-9','publius-fresh4-13','cornelia-13','decimus-fresh2-15','damnatio-fresh2-15','cato-fresh2-15');
let total=0,cells=0,frames=0,peak=0,live=0;
const size={};
for(const key of list){
 const data=fs.readFileSync(path.join(dir,key+'.json')),p=JSON.parse(data),c=p.clips;
 const mask=Number(key.split('-').at(-1)),alive=(mask&3)!==3;
 live+=Number(alive);
 assert.equal(p.image,'cast/'+key+'.webp');
 const image=fs.readFileSync(path.join(dir,key+'.webp'));
 assert.equal(image.subarray(8,12).toString(),'WEBP');
 assert(p.width<=2048&&p.height<=2048);
 size[key]=data.length+image.length;total+=size[key];peak=Math.max(peak,p.width*p.height*4);
 if(!alive)assert.deepEqual(Object.keys(c),['collapse']);
 assert.equal(c.collapse.length,8);
 if(alive){
   assert.equal(!!c.attack,!(mask&2),key);
   assert.equal(!!c.block,key.startsWith('thraex-')&&!(mask&1),key);
   assert.equal(!!c.punch,!key.startsWith('thraex-')&&!(mask&1),key);
   assert.equal(c.move.length,mask&12?5:4);
 }
 const seen=new Set();
 for(const [name,clip] of Object.entries(c))for(const f of clip){
   frames++;
   const {w,h,x,y}=f;
   assert(x>=0&&y>=0&&x+w<=p.width&&y+h<=p.height,key+' '+name);
   assert.equal(f.wounds.reduce((m,[bit])=>m|bit,0),mask,key);
   assert.equal(f.feet.length,2-Number(!!(mask&4))-Number(!!(mask&8)),key);
   if(mask&1)assert(!f.shield&&!f.left,key);
   if(mask&2)assert(!f.right&&(!f.tip||name==='punch'),key);
   if(['attack','reach','close'].includes(name)||name==='punch'&&f===clip[3])assert(f.tip&&f.grip,key+' '+name);
   for(const [,a,b] of f.wounds)assert(Number.isFinite(a+b));
   seen.add([x,y].join());
 }
 cells+=seen.size;
}
console.log({sheets:list.length,live,cells,frames,peak,total});
for(const keys of [
 ['decimus-13','tullia-4','decimus-fresh2-15'],['don-1','varinius-8'],
 ['thraex-4','cato-13','guardless-4','cato-fresh2-15'],['trajan-8','damnatio-13','damnatio-fresh2-15'],
 ['publius-9','publius-fresh4-13','cornelia-13']]){
  console.log(keys[0],keys.reduce((n,k)=>n+size[k],0));
}
