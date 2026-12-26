// Create an offline, layer-addressable art handoff. The existing 436
// validator accepts only fixed figures. print-proof.py supplies that control.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const FighterPages=require('../../../src/board/436-fighterpages.js');
const out=path.join(__dirname,'art');
const study=JSON.parse(fs.readFileSync(path.join(out,'index.json')));
const sockets=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const profile=FighterPages.profiles.find(p=>p.id==='cassius');
const keys=new Set(Object.values(profile.clips).flat().map(String));
const ppm=study.ppm*study.scale;
assert.equal(ppm,104);
const unit=+(ppm*1.85*25.4/(.8*32.5)).toFixed(6);
const pages={},bytes=[],pinned=new Set();
const ids=new Set(study.layers.concat('plinth'));
const optional=new Set(['scar','paint']); // occluded completely on back views
const parts=study.layers.filter(n=>!optional.has(n));
const clips=Object.fromEntries(Object.entries(profile.clips).map(([k,a])=>[k,a.map(String)]));
assert.deepEqual(study.clips,clips);
assert.equal(keys.size,69);
assert.deepEqual(new Set(Object.keys(study.cells)),keys);
assert.deepEqual(new Set(Object.keys(sockets)),keys);
for(const [id,page] of Object.entries(study.pages)){
  const {file,w,h,bytes:size}=page;
  assert.equal(file,id+'.webp');
  assert.equal(fs.statSync(path.join(out,file)).size,size);
  assert([w,h].every(v=>Number.isInteger(v)&&v>0&&v<=2048)&&4*w*h<=3*1024**2);
  bytes.push(size);pages[id]={file,w,h};
}
const cells={};
const hidden={scar:0,paint:0};
for(const key of keys){
  const {R,L,shield,head,chest,waist,legs}=sockets[key];
  for(const m of [R,L,shield,head,chest,waist,...legs]){
    assert.equal(m.length,12);assert(m.every(Number.isFinite));
  }
  assert.equal(legs.length,2);
  const row=study.cells[key];assert.equal(row.length,8);
  cells[key]=row.map((view,dir)=>{
    for(const name of parts)assert(view[name],key+'/'+dir+' missing '+name);
    for(const name of optional)if(!view[name])hidden[name]++;
    const order=Object.keys(view);
    assert(order.indexOf('belt')<order.indexOf('lorica'));
    return Object.entries(view).map(([name,[page,x,y,w,h,dx,dy]])=>{
      assert(ids.has(name)&&pages[page]);
      if(key==='0')pinned.add(page);
      const rect=pages[page];
      assert([x,y,w,h].every(Number.isInteger));
      assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=rect.w&&y+h<=rect.h);
      assert([dx,dy].every(Number.isFinite));
      // No hidden render-space origin. Every layer uses the same foot,
      // scale and sample grid as a single cell in the shipping schema.
      return [name,[page,x,y,w,h,-dx,-dy,unit]];
    });
  });
}
const decoded=key=>pages[key].w*pages[key].h*4;
const sum=a=>a.reduce((t,n)=>t+n,0);
const resident=sum([...pinned].map(decoded));
const transient=Object.keys(pages).filter(k=>!pinned.has(k)).map(decoded).sort((a,b)=>b-a);
assert(resident+sum(transient.slice(0,2))<=FighterPages.limits.ultra*1024**2);
const payload={kind:'composed',version:1,quality:'ultra',id:'soldier',contact:profile.contact,
  clips,pages,cells:{soldier:cells},sockets,looks:study.faces};
const raw=Buffer.from(JSON.stringify(payload)),gz=gzipSync(raw,{level:9});
fs.writeFileSync(path.join(out,'composed.json'),raw);
fs.writeFileSync(path.join(out,'composed.gz'),gz);
console.log(JSON.stringify({poses:keys.size,facings:8,ppm,unit,hidden,pages:bytes.length,
  pageBytes:sum(bytes),manifestBytes:raw.length,manifestGzip:gz.length,pinnedDecoded:resident,
  twoLargestDecoded:transient.slice(0,2),aliases:study.aliases||{}}));
