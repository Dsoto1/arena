'use strict';
// Feed the original Roma rasterizer directly. Retain only trimmed cells while
// packing this mask. No browser, per-frame temporary files, or studio images.
const {spawn}=require('node:child_process'),sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const layout=require('./rect.cjs');
sharp.concurrency(1);
const ppm=124,unit=ppm*1.7;
async function raster(mesh,size=536,anchor=364){
 const p=spawn(process.env.RASTER,[size,ppm,anchor]),chunks=[],errors=[];
 const exit=new Promise((ok,fail)=>{
   p.on('error',fail);p.on('close',code=>code?fail(Error(String(Buffer.concat(errors)))):ok());
 });
 p.stdout.on('data',c=>chunks.push(c));p.stderr.on('data',c=>errors.push(c));
 p.stdin.on('error',()=>{});p.stdin.end(mesh);
 try{await exit}catch(e){if(size<1088&&e.message.includes('clipped'))return raster(mesh,1088,594);throw e}
 return trim(Buffer.concat(chunks),size,anchor);
}
function trim(rgba,size,anchor){
 if(rgba.length!==4*size*size)throw Error('short raster');
 let l=size,t=size,r=-1,b=-1;
 for(let y=0,k=3;y<size;y++)for(let x=0;x<size;x++,k+=4){
   if(rgba[k]){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}
 }
 if(r<=l||b<=t)throw Error('invisible fighter');
 const w=r-l+1,h=b-t+1,input=Buffer.allocUnsafe(w*h*4);
 for(let i=0;i<h;i++){
   const k=((t+i)*size+l)*4;
   rgba.copy(input,i*w*4,k,k+w*4);
 }
 return {w,h,ax:size/2-l,ay:anchor-t,unit,input};
}
async function pack(key,clips){
 const frames=[...new Set(Object.values(clips).flat())];
 const cells=frames.map((frame,id)=>({id,...frame}));
 const {width,height,xy}=layout(cells);
 const out=path.join(process.env.OUT,key);
 const buf=Buffer.alloc(width*height*4);
 for(const [id,f]of frames.entries()){
   [f.x,f.y]=xy[id];
   for(let y=0;y<f.h;y++)f.input.copy(buf,((y+f.y)*width+f.x)*4,y*f.w*4,(y+1)*f.w*4);
   delete f.input;
 }
 const image='cast/'+key+'.webp';
 const encoded=await sharp(buf,{raw:{width,height,channels:4}}).webp({quality:93,alphaQuality:100,effort:3,smartSubsample:true}).toBuffer();
 const decoded=await sharp(encoded).ensureAlpha().raw().toBuffer();
 for(let i=3;i<buf.length;i+=4)if(buf[i]!==decoded[i])throw Error(key+' lost alpha');
 fs.writeFileSync(out+'.webp',encoded);
 fs.writeFileSync(out+'.json',JSON.stringify({image,width,height,clips}));
 return [frames.length,width,height,encoded.length];
}
module.exports={raster,pack,trim};
