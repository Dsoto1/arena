async function paintPose(a,file){
 const p=spawn('./raster',[500,139,347]);
 const chunks=[],errs=[];
 p.stdout.on('data',c=>chunks.push(c));
 p.stderr.on('data',c=>errs.push(c));
 const end=new Promise((res,rej)=>{p.on('error',rej);p.on('close',code=>code?rej(Error(file+' '+Buffer.concat(errs))):res())});
 p.stdin.on('error',()=>{});p.stdin.end(a.mesh);a.mesh=null;
 await end;
 const {trimOffsetLeft:l,trimOffsetTop:t,width:w,height:h}=await sharp(Buffer.concat(chunks),{raw:{width:500,height:500,channels:4}}).trim({threshold:0}).png({compressionLevel:1}).toFile(file);
 return {file,w,h,ax:250+l,ay:347+t,unit:139*1.7,...a.point};
}
async function bake(list){
 const issues=[];
 for(const [side,mask,name,n] of list){
  const prefix='frames/'+[side,mask,name].join('-');
  if(fs.existsSync(prefix+'.json'))continue;
  const frames=[],pending=[],start=performance.now();
  try{
   for(let i=0;i<n;i++){
    const reusable=['attack','throw','bash','taunt','hit','dodge','collapse'].includes(name)&&
      (i===0||(i===n-1&&['attack','bash','hit','dodge'].includes(name)));
    const idle='frames/'+side+'-'+mask+'-idle';
    if(reusable&&fs.existsSync(idle+'.json')){
      act(side,mask,name,i,n,true);
      const f=JSON.parse(fs.readFileSync(idle+'.json','utf8'))[0];
      const file=prefix+'-'+i+'.png';
      fs.copyFileSync(f.file,file);frames[i]={...f,file};continue;
    }
    const pose=act(side,mask,name,i,n);
    const q=pose.stats;
    if((!q.elbow||q.clash>.015||Object.values(q.wrists).some(w=>Math.abs(w.flex)>15.1||Math.abs(w.dev)>10.1))&&!['collapse','fallen'].includes(name))
     issues.push([prefix,i,q]);
    const file=prefix+'-'+i+'.png';
    pending.push(paintPose(pose,file).then(v=>frames[i]=v).catch(e=>issues.push([prefix,i,e.message])));
    if(pending.length===2)await pending.shift();
   }
  }catch(e){issues.push([prefix,e.message]);console.log(e.stack.split('\n').slice(0,3))}
  await Promise.all(pending);
  if(frames.filter(Boolean).length===n)fs.writeFileSync(prefix+'.json',JSON.stringify(frames));
  console.log(prefix,(performance.now()-start).toFixed(),issues.length);
  if(issues.length)fs.writeFileSync('issues-'+list[0].join('-')+'.json',JSON.stringify(issues));
 }
 if(issues.length)throw Error(issues.length+" failed frame checks");
}
