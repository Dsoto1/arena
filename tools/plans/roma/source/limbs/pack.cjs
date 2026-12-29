'use strict';
// node pack.cjs <wounds build directory> <output/limbs>
// Optional PACK_ONLY=fallen,0-1 for incremental bake tests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),sharp=require('sharp');
const {living,primary,defeat}=require('./plans.js')();
const jobs=[...living,...primary,...defeat];
const src=path.resolve(process.argv[2]),dest=path.resolve(process.argv[3]),gap=2,max=2048;
const groups=new Map();
for(const row of jobs){
  const [side,mask,name]=row;
  const key=name==='fallen'?'fallen':side+'-'+mask;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row);
}
assert.equal(groups.size,33);
const only=process.env.PACK_ONLY?.split(',').filter(Boolean);
const sheets=new Set(only||['fallen','0-1','1-13','0-3',...groups.keys()]);
const totals={sheets:0,clips:0,frames:0,sprites:0,area:0,width:0,height:0,pixels:0,webp:0,json:0};
const distinct=new Set(),inputs=new Set();
// Maximal free rectangles. Search both axes and several stable orders.
// Each node includes transparent margins on all four sides.
function place(list,W,flip,method,limit){
  let free=[{x:0,y:0,r:W,b:max}],rw=0,rh=0;
  const xy=[];
  for(const item of list){
    const w=(flip?item.h:item.w)+gap*2,h=(flip?item.w:item.h)+gap*2;
    let target,score=Infinity;
    for(const box of free){
      const dw=box.r-box.x-w,dh=box.b-box.y-h;
      if(dw<0||dh<0)continue;
      const d=method?Math.min(dw,dh)*4096+Math.max(dw,dh):box.y*4096+box.x;
      if(d<score){score=d;target=box}
    }
    if(!target)return;
    const {x,y}=target,r=x+w,b=y+h;
    rw=Math.max(rw,r);rh=Math.max(rh,b);
    if(rw*rh>=limit)return;
    xy[item.id]=flip?[y+gap,x+gap]:[x+gap,y+gap];
    const next=[];
    for(const f of free){
      if(x>=f.r||y>=f.b||r<=f.x||b<=f.y){next.push(f);continue}
      if(x>f.x)next.push({...f,r:x});
      if(y>f.y)next.push({...f,b:y});
      if(r<f.r)next.push({...f,x:r});
      if(b<f.b)next.push({...f,y:b});
    }
    free=next.filter((a,i)=>!next.some((z,j)=>i!==j&&a.x>=z.x&&a.y>=z.y&&a.r<=z.r&&a.b<=z.b&&
      (j<i||a.x!==z.x||a.y!==z.y||a.r!==z.r||a.b!==z.b)));
  }
  return {width:flip?rh:rw,height:flip?rw:rh,xy,area:rw*rh};
}
function layout(cells){
  let best;
  const side=Math.sqrt(cells.reduce((s,a)=>s+(a.w+gap*2)*(a.h+gap*2),0));
  for(const sort of [a=>a.h,a=>a.w,a=>a.w*a.h,a=>Math.max(a.w,a.h)]){
    const list=[...cells].sort((a,b)=>sort(b)-sort(a));
    for(const flip of [false,true]){
      const min=Math.max(Math.ceil(side*.60),...list.map(t=>(flip?t.h:t.w)+gap*2));
      const end=Math.min(max,Math.ceil(side*1.72));
      for(let cap=min;cap<=end;cap+=Math.ceil((end-min+1)/32)){
        for(const method of [0,1]){
          const trial=place(list,cap,flip,method,best?.area||Infinity);
          if(trial)best=trial;
        }
      }
    }
  }
  if(!best)throw Error('No packing under '+max+' pixels');
  return best;
}
async function pack(key){
  assert(groups.has(key),'Unknown sheet '+key);
  const image='limbs/'+key+'.webp',clips={},cells=[],seen=new Map(),frames=[];
  for(const [side,mask,name,count] of groups.get(key)){
    const prefix=[side,mask,name].join('-');
    const seq=JSON.parse(fs.readFileSync(path.join(src,'frames',prefix+'.json'),'utf8'));
    assert.equal(seq.length,count,prefix+' count');
    const tag=name==='fallen'?['aulus','cassius'][side]:name;
    assert(!clips[tag],prefix+' duplicate');
    clips[tag]=seq;
    for(const [i,f] of seq.entries()){
      const expected='frames/'+prefix+'-'+i+'.png';
      assert.equal(f?.file,expected);assert(!inputs.has(expected));inputs.add(expected);
      const {data,info}=await sharp(path.join(src,expected)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      assert.equal(info.width,f.w);assert.equal(info.height,f.h);assert.equal(info.channels,4);
      assert([f.ax,f.ay,f.unit].every(Number.isFinite)&&f.unit>0);
      for(const field of ['tip','grip','shield','chest','feet'])assert(Object.hasOwn(f,field),expected+' missing '+field);
      const hash=f.w+'x'+f.h+':'+createHash('sha256').update(data).digest('hex');
      if(!seen.has(hash)){
        const c={w:f.w,h:f.h,id:cells.length,input:data};
        seen.set(hash,c);cells.push(c);distinct.add(hash);
      }
      frames.push([f,seen.get(hash).id]);delete f.file;
    }
  }
  const {width,height,xy,area}=layout(cells);
  const sprites=cells.map(({input,w,h,id})=>{
    const [left,top]=xy[id];
    assert(left>=gap&&top>=gap&&left+w+gap<=width&&top+h+gap<=height);
    for(let j=0;j<id;j++){
      const [x,y]=xy[j];
      assert(left>=x+cells[j].w+gap*2||x>=left+w+gap*2||top>=y+cells[j].h+gap*2||y>=top+h+gap*2,key+' overlap');
    }
    return {input,raw:{width:w,height:h,channels:4},left,top};
  });
  for(const [f,id]of frames)[f.x,f.y]=xy[id];
  const out=path.join(dest,key);
  const data=await sharp({create:{width,height,channels:4,background:'#00000000'}})
    .composite(sprites).webp({quality:94,alphaQuality:100,smartSubsample:true,effort:4}).toBuffer();
  // The alpha plane carries the exact silhouette. Verify every decoded
  // pixel after WebP compression, including fine edges and cloth cutouts.
  const alpha=await sharp(data).extractChannel('alpha').raw().toBuffer();
  for(const {input,left,top,raw}of sprites){
    let at=3;
    for(let j=0;j<raw.height;j++){
      let dest=(top+j)*width+left;
      for(let i=0;i<raw.width;i++,at+=4){
        if(input[at]!==alpha[dest++])throw Error('Changed silhouette in '+key);
      }
    }
  }
  const manifest=JSON.stringify({image,width,height,clips});
  fs.writeFileSync(out+'.webp',data);
  fs.writeFileSync(out+'.json',manifest);
  const json=Buffer.byteLength(manifest),webp=data.length;
  const pixels=cells.reduce((s,a)=>s+a.w*a.h,0);
  totals.sheets++;totals.clips+=Object.keys(clips).length;totals.frames+=frames.length;
  totals.sprites+=cells.length;totals.area+=area;totals.pixels+=pixels;totals.webp+=webp;totals.json+=json;
  totals.width=Math.max(totals.width,width);totals.height=Math.max(totals.height,height);
  console.log(JSON.stringify({key,width,height,frames:frames.length,sprites:cells.length,webp,json,fill:+(pixels/area).toFixed(3)}));
}
(async()=>{
  fs.mkdirSync(dest,{recursive:true});
  for(const key of sheets)await pack(key);
  if(!only){
    assert.equal(totals.clips,jobs.length);
    assert.equal(totals.frames,jobs.reduce((a,j)=>a+j[3],0));
    const extras=fs.readdirSync(path.join(src,'frames')).filter(f=>f.endsWith('.png')&&!inputs.has('frames/'+f));
    assert.deepEqual(extras,[],'Unplanned input PNG files: '+extras.join(','));
  }
  console.log(JSON.stringify({...totals,uniqueRGBA:distinct.size,bytes:totals.webp+totals.json,fill:+(totals.pixels/totals.area).toFixed(3)}));
})().catch(e=>{console.error(e);process.exitCode=1});
