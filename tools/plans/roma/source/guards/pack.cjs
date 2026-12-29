// Pack both actors into one atlas. Match the actual antialiased rim
// of each bash to the complementary block at the same beat.
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const {createHash}=require('node:crypto');
const root=process.argv[2];
const duel=JSON.parse(fs.readFileSync(path.join(root,'duel.json'),'utf8'));
const data={},image='guards.webp',deck=[],max=2048,gap=2;
const ids=['aulus','cassius'];
async function contact(side,frame){
 const target=duel[ids[1-side]].clips.block[10];
 const opponent=path.join(root,duel[ids[1-side]].image);
 const rgba=await Promise.all([sharp(frame.file).ensureAlpha().raw().toBuffer(),
   sharp(opponent).extract({left:target.x,top:target.y,width:target.w,height:target.h}).ensureAlpha().raw().toBuffer()]);
 const unit=frame.unit,sign=side?-1:1;
 function leadingEdge(f,buf,s,y){
  const j=y+f.ay;if(j<0||j>=f.h)return -Infinity;
  for(let i=0;i<f.w;i++){
   const x=s<0?i:f.w-1-i;
   if(buf[(j*f.w+x)*4+3]>152)return s*(x-f.ax);
  }
  return -Infinity;
 }
 const candidates=[];
 for(let y=-Math.floor(unit);y<-unit*.25;y++){
  if([target,frame].some(f=>Math.abs(f.shield[1]-y/unit)>.214))continue;
  const x1=leadingEdge(frame,rgba[0],sign,y),x2=leadingEdge(target,rgba[1],-sign,y);
  if(x1<.15*unit||x2<.15*unit)continue;
  candidates.push({x1,x2,y});
 }
 const span=Math.max(...candidates.map(c=>c.x1+c.x2));
 const hits=candidates.filter(v=>v.x1+v.x2>=span-1);
 const hit=hits[Math.floor(hits.length/2)];
 if(!hit||span/unit<.66||span/unit>1.28)throw Error('No shield contact for '+ids[side]);
 const round=v=>+(v/unit).toFixed(6);
 return {spacing:round(span-1),impact:[round(sign*hit.x1),round(hit.y)]};
}
async function pack(){
 for(const [side,id] of ids.entries()){
   const clips={};
   for(const name of ['bash','dodge']){
     const seq=JSON.parse(fs.readFileSync('frames/'+side+'-'+name+'.json'));
     if(seq.length!==(name==='bash'?21:11)||seq.some(f=>!f))throw Error('Incomplete '+id+' '+name);
     clips[name]=seq;deck.push(...seq);
   }
   const {spacing,impact}=await contact(side,clips.bash[10]);
   console.log(id,spacing,impact);
   data[id]={image,contact:10,spacing,impact,clips};
 }
 let width=0,height=0,bands=[],sprites=[];
 const seen=new Map();
 for(const frame of deck.sort((a,b)=>b.h-a.h)){
   const hash=createHash('sha256').update(fs.readFileSync(frame.file)).digest('hex');
   if(seen.has(hash)){Object.assign(frame,seen.get(hash));delete frame.file;continue}
   let band=bands.find(b=>b.h>=frame.h&&b.end+frame.w+gap<max);
   if(!band){band={y:height+gap,h:frame.h,end:gap};height+=frame.h+gap*2;bands.push(band)}
   frame.x=band.end;frame.y=band.y;
   seen.set(hash,{x:frame.x,y:frame.y});
   band.end+=frame.w+gap*2;width=Math.max(width,band.end);
   sprites.push({input:frame.file,top:frame.y,left:frame.x});
   delete frame.file;
 }
 await sharp({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
   .composite(sprites).webp({quality:91,effort:3,alphaQuality:92,smartSubsample:true}).toFile(image);
 console.log(image,width,height,sprites.length,fs.statSync(image).size);
 fs.writeFileSync('guards.json',JSON.stringify(data));
}
pack().catch(err=>{console.error(err);process.exitCode=1});
