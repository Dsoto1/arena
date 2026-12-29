'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const [root='.',dest='out',mode='q96']=process.argv.slice(2);
const usage=require('./usage.json');
const ids=['aulus','cassius'], seeds=['6','98','49','58','42'], gap=2;
const get=k=>JSON.parse(fs.readFileSync(path.join(root,k+'.json'),'utf8'));
const atlas={duel:get('duel'),guards:get('guards'),bare:get('bare'),pages:{},sizes:{}};
const groups=new Map(),sheets=new Map();
let original=0,decoded=0,saved=0;
const metrics={};
const choices={
  lossless:{lossless:true,effort:2},
  q96:{quality:96,alphaQuality:100,effort:3,smartSubsample:true},
  q91:{quality:91,alphaQuality:100,effort:3,smartSubsample:true}
};
// Bit positions follow seeds; 0 + 1 are common shielded clips, 4 pairs
// unshielded Aulus and Cassius special moves. Later pages are optional.
// Reject newly encountered seed combinations until grouped explicitly.
function choose(group,key){
 const bits=seeds.map(s=>+usage[s].includes(key)).join('');
 if(group==='duel')return ({11111:0,11110:1,10101:1,'00001':2,'00000':3})[bits];
 if(group==='guards'&&key==='aulus:shield:bash')return 8;
 return ({11111:4,11011:4,11110:4,'01011':5,'01110':5,'01010':6,'00010':6,'01000':7})[bits];
}
function place(list){
 let best;
 for(let max=640;max<=3060;max+=10){
  const bands=[],positions=[];
  let width=0,height=0;
  for(const item of list){
   const w=item.w+gap*2,h=item.h+gap*2;
   let band=bands.find(b=>b.end+w<=max);
   if(!band){band={y:height,end:0};height+=h;bands.push(band)}
   positions.push([band.end+gap,band.y+gap]);
   band.end+=w;width=Math.max(width,band.end);
  }
  if(height>3060)continue;
  const area=width*height,score=area+.014*Math.max(width,height)**2;
  if(!best||score<best.score)best={width,height,score,positions};
 }
 if(!best)throw Error('Page exceeds maximum texture size');
 return best;
}
async function collect(){
 for(const group of ['duel','guards','bare'])for(const id of ids){
  const actor=atlas[group][id],file=actor.image;
  delete actor.image;
  if(!sheets.has(file)){
   const src=path.join(root,file);
   const img=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   original+=fs.statSync(src).size;decoded+=img.data.length;sheets.set(file,img);
  }
  const {data,info}=sheets.get(file);
  for(const [name,clip] of Object.entries(actor.clips)){
   const key=[id,group==='bare'?'bare':'shield',name].join(':'),g=choose(group,key);
   if(g===undefined)throw Error('Unknown usage '+key);
   if(!groups.has(g))groups.set(g,{frames:new Map(),usage:new Set()});
   const page=groups.get(g);
   if(group==='duel')page.usage.add('stage');
   for(const s of seeds)if(usage[s].includes(key))page.usage.add(s);
   for(const f of clip){
    let l=f.w,t=f.h,b=-1,r=-1;
    for(let y=0;y<f.h;y++)for(let x=0,p=((f.y+y)*info.width+f.x)*4;x<f.w;x++,p+=4){
     if(!data[p+3])continue;
     if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
    }
    const w=r-l+1,h=b-t+1;
    if(w<=0||h<=0)throw Error('Empty frame');
    saved+=f.w*f.h-w*h;
    const raw=Buffer.alloc(w*h*4);
    for(let y=0;y<h;y++){
     const p=((f.y+t+y)*info.width+f.x+l)*4;
     data.copy(raw,y*w*4,p,p+w*4);
    }
    for(let p=0;p<raw.length;p+=4)if(!raw[p+3])raw.fill(0,p,p+3);
    const hash=crypto.createHash('sha256').update(w+'x'+h).update(raw).digest('hex');
    if(!page.frames.has(hash))page.frames.set(hash,{w,h,raw,refs:[]});
    page.frames.get(hash).refs.push(f);
    f.w=w;f.h=h;f.ax-=l;f.ay-=t;
   }
  }
 }
}
async function emit(g,page){
 const file='r'+g+'.webp',items=[...page.frames.values()].sort((a,b)=>b.h-a.h||b.w-a.w);
 const {width,height,positions}=place(items);
 const raw=Buffer.alloc(width*height*4);
 for(const [i,{w,h,refs,raw:src}] of items.entries()){
  const [x,y]=positions[i];
  for(let row=0;row<h;row++)src.copy(raw,((y+row)*width+x)*4,row*w*4,(row+1)*w*4);
  for(const f of refs)Object.assign(f,{x,y,page:file});
 }
 atlas.sizes[file]=[width,height];
 for(const name of page.usage)(atlas.pages[name]??=[]).push(file);
 const tab=metrics[file]={bytes:{},area:raw.length,poses:items.length};
 for(const codec of mode.split(',')){
  const buf=await sharp(raw,{raw:{width,height,channels:4}}).webp(choices[codec]).toBuffer();
  const check=await sharp(buf).ensureAlpha().raw().toBuffer();
  let n=0,mse=0,max=0;
  for(let p=0;p<raw.length;p+=4){
   const a=raw[p+3];
   if(a!==check[p+3])throw Error('Alpha drift');
   if(!a)continue;
   for(let c=0;c<3;c++){
    const diff=Math.abs(raw[p+c]-check[p+c])*a/255;
    mse+=diff*diff;max=Math.max(max,diff);n++;
   }
  }
  if(codec==='lossless'&&max>0)throw Error('Non-identical decoded pixel');
  tab.bytes[codec]={size:buf.length,n,mse,max};
  const dir=codec===mode.split(',')[0]?dest:dest+'-'+codec;
  fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,file),buf);
 }
 console.log(file,width,height,items.length);
}
(async()=>{
 await collect();
 const jobs=[...groups].sort(([a],[b])=>a-b);
 for(let i=0;i<jobs.length;i+=3)await Promise.all(jobs.slice(i,i+3).map(([g,page])=>emit(g,page)));
 for(const pages of Object.values(atlas.pages))pages.sort();
 fs.writeFileSync(path.join(dest,'atlas.json'),JSON.stringify(atlas));
 fs.writeFileSync(dest+'-stats.json',JSON.stringify({original,decoded,saved,metrics},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
