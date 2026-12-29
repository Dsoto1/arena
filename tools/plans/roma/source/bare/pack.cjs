// Bake one shared alpha atlas for two unshielded fighters. The source
// duel still owns camera scale, stance spacing and the weapon sockets.
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const {createHash}=require('node:crypto');
const duel=JSON.parse(fs.readFileSync(path.join(process.argv[2],'duel.json'),'utf8'));
const data={spacing:duel.spacing},image='bare.webp',deck=[],max=3072,gap=2;
const ids=['aulus','cassius'];
async function pack(){
 for(const [side,id] of ids.entries()){
   const {contact,impact}=duel[id];
   const clips={};
   const plans={idle:16,attack:21,attack2:21,hit:11,taunt:15,dodge:11};
   for(const [name,n] of Object.entries(plans)){
     const seq=JSON.parse(fs.readFileSync('frames/'+side+'-'+name+'.json'));
     if(seq.length!==n||seq.some(f=>!f))throw Error('Incomplete '+id+' '+name);
     if(name!=='dodge')seq.forEach((f,i)=>{
       const base=duel[id].clips[name][i];
       for(const key of ['tip','grip','unit','chest','feet']){
         if(JSON.stringify(f[key])!==JSON.stringify(base[key]))throw Error('Duel mismatch '+[side,name,i,key].join('/'));
       }
     });
     clips[name]=seq;deck.push(...seq);
   }
   data[id]={image,contact,impact,clips};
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
 if(width>4096||height>4096)throw Error("Texture exceeds 4096");
 await sharp({create:{width,height,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
   .composite(sprites).webp({quality:91,effort:3,alphaQuality:92,smartSubsample:true}).toFile(image);
 console.log(image,width,height,sprites.length,fs.statSync(image).size);
 fs.writeFileSync('bare.json',JSON.stringify(data));
}
pack().catch(err=>{console.error(err);process.exitCode=1});
