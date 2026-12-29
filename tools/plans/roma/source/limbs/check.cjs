'use strict';
// Validate track ownership and motion data without a game or browser.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {living,primary,defeat}=require('./plans.js')();
const prefix=process.argv[2]||'';
const plans=[...living,...primary,...defeat].filter(([side,m,c])=>[side,m,c].join('-').startsWith(prefix));
const missing=[],issues=[];
let frames=0;
const near=x=>Number.isFinite(x)&&Math.abs(x)<=2;
const joint=p=>p?.length===2&&p.every(near);
for(const [side,m,c,n] of plans){
 const id=[side,m,c].join('-'),file='frames/'+id+'.json';
 if(!fs.existsSync(file)){missing.push(id);continue}
 const seq=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.equal(seq.length,n);
 for(const [i,f] of seq.entries()){
  const tag=id+'/'+i;
  const held=!(m&2)&&!c.startsWith('bare')&&(c!=='throw'||i<=4);
  const shield=!(m&1)&&c!=='fallen';
  const live=c!=='fallen'&&c!=='collapse', feet=2-+(!!(m&4))-+(!!(m&8));
  assert.equal(f.file,'frames/'+id+'-'+i+'.png',tag);
  const png=fs.readFileSync(f.file);
  assert(f.w>0&&f.w<500&&f.h>0&&f.h<500,tag);
  assert.equal(png.readUInt32BE(16),f.w,tag);
  assert.equal(png.readUInt32BE(20),f.h,tag);
  assert.equal(f.unit,1.7*139,tag);
  assert(joint(f.chest),tag);
  assert(held?joint(f.grip)&&joint(f.tip):f.grip===null&&f.tip===null,tag);
  assert(shield?joint(f.shield):f.shield===null,tag);
  assert.equal(f.feet.length,feet,tag);
  if(live&&feet&&c!=='move'&&!f.feet.some(p=>Math.abs(p[2])<.004))issues.push(tag+' suspended soles');
  if(c==='move'&&feet===1&&i===2)assert(f.feet[0][2]>.03,tag);
  if(['attack','bash','high'].includes(c)&&i===5)assert(joint(f.impact),tag);
  if(c==='throw')assert.equal(!!f.release,i===4,tag);
  frames++;
 }
}
const expected=plans.reduce((n,row)=>n+row[3],0);
console.log(frames+'/'+expected+' verified sprites, '+(plans.length-missing.length)+'/'+plans.length+' tracks');
if(missing.length)console.log('Missing',missing.slice(0,6));
if(issues.length)console.log('Review',issues.length,issues.slice(0,12));
if(missing.length||issues.length||!plans.length)process.exitCode=1;
