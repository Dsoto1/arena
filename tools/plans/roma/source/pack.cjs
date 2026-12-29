const fs=require('fs'),sharp=require('sharp');
const imp=JSON.parse(fs.readFileSync('imp.json'));
const {createHash}=require('node:crypto');
const data={spacing:imp.spacing};
async function sheet(id,side){
 const path='frames/', max=3072,gap=2;
 const clips={},deck=[];
 for(const file of fs.readdirSync(path)){
   if(!file.startsWith(side+'-')||!file.endsWith('.json'))continue;
   const name=file.slice(2,-5),seq=JSON.parse(fs.readFileSync(path+file));
   if(seq.some(x=>!x))continue;
   clips[name]=seq;
   seq.forEach(frame=>deck.push(frame));
 }
 if(Object.values(clips).flat().length!==144)throw Error(id+' has incomplete clips');

 // Place contact at the visible lip, accounting for the oblique view of
 // both shields and a small offering radius, at the apex of a catch.
 clips.catch.forEach((frame,i)=>{
   const weight=Math.max(0,1-0.25*Math.abs(i-6));
   if(side)frame.catch[0]=+(frame.catch[0]-.053*weight).toFixed(5);
   else frame.catch[1]=+(frame.catch[1]-.028*weight).toFixed(5);
 });
 const image=id+'.webp';
 let width=0,height=0,bands=[],sprites=[];
 const seen=new Map();
 for(const frame of deck.sort((a,b)=>b.h-a.h)){
   const hash=createHash('sha256').update(fs.readFileSync(frame.file)).digest('hex');
   if(seen.has(hash)){
     Object.assign(frame,seen.get(hash));
     delete frame.file;
     continue;
   }
   let band=bands.find(b=>b.h>=frame.h&&b.end+frame.w+gap<max);
   if(!band){
      band={y:height+gap,h:frame.h,end:gap};
      height+=frame.h+gap*2;bands.push(band);
   }
   frame.x=band.end;frame.y=band.y;
   seen.set(hash,{x:frame.x,y:frame.y});
   band.end+=frame.w+gap*2;width=Math.max(width,band.end);
   sprites.push({input:frame.file,top:frame.y,left:frame.x});
   delete frame.file;
 }
 await sharp({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
   .composite(sprites).webp({quality:91,effort:3,alphaQuality:92,smartSubsample:true}).toFile(image);
 console.log(image,width,height,sprites.length,fs.statSync(image).size);
 data[id]={image,contact:10,impact:imp.attack[side],clips};
}
(async()=>{await sheet('aulus',0);await sheet('cassius',1);fs.writeFileSync('duel.json',JSON.stringify(data))})().catch(err=>{console.error(err);process.exitCode=1});
