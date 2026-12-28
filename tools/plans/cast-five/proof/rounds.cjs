// Offline one-key visual alternatives for the two strapped round shields.
// node rounds.cjs /path/to/poser/aulus /path/to/match-raster scratch
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http');
const {once}=require('node:events'),{spawnSync}=require('node:child_process');
const {resolve,join}=require('node:path'),{randomUUID}=require('node:crypto');
const [studio,renderer,out]=process.argv.slice(2).map(v=>resolve(v));
const holds=[[14,27,28,31,38],[20,32,22,8,42]];
async function make(){
 fs.mkdirSync(out,{recursive:true});
 let bytes;
 const route='/'+randomUUID();
 const server=http.createServer((req,res)=>{
   if(req.url!==route){res.writeHead(404);return res.end()}
   if(req.method==='GET')return res.end('<!doctype html>');
   const chunks=[];req.on('data',b=>chunks.push(b));req.on('end',()=>{bytes=Buffer.concat(chunks);res.end()});
 });
 const browser=await chromium.launch();
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const pg=await browser.newPage();
  await pg.goto('http://127.0.0.1:'+server.address().port+route);
  await require(join(studio,'bake-motion')).setup(pg);
  for(const f of ['match-mesh','match-cape'])await pg.addScriptTag({path:join(studio,f+'.js')});
  const results=[];
  for(const side of [0,1])for(const alt of [false,true]){
    bytes=null;
    const row=await pg.evaluate(async({side,alt,hold,verify})=>{
      const T=THREE93,{api,profile,weapon,shield}=duel.fighters[side],{turn,B}=api,b=B.rig.bones;
      const V=(...p)=>new T.Vector3(...p),joint=k=>b[k].getWorldPosition(V());
      const key=profile.clips.block[profile.contact],entry=shieldTracks[side].find(([t])=>t===key);
      if(!entry)throw Error('Expected a contact hold');
      const old=entry[1];
      for(let i=0;i<=profile.contact;i++){
        turn.rotation.y=0;turn.position.setScalar(0);turn.updateMatrixWorld(true);
        if(alt&&i===profile.contact)entry[1]=hold;
        try{duelPose(api,side,profile.clips.block[i])}finally{entry[1]=old}
        matchCape(T,api,'block',i,profile.clips.block.length);
      }
      const m=checkSol(T,api,shield,profile.pad);
      checkMount(T,api,'R',weapon,profile.grip.tilt);
      const [S,E,W]=['sL','eL','wL'].map(joint),fore=W.clone().sub(E).normalize();
      const normal=V(0,0,1).transformDirection(shield.matrixWorld);
      const band=b.wL.children.find(o=>o.geometry?.type==='TorusGeometry'&&Math.abs(o.geometry.parameters.radius-.046)<1e-5);
      const strap=band.getWorldPosition(V()).distanceTo(E.clone().addScaledVector(fore,.09));
      const mm=x=>Math.round(x*10000)/10;
      const inv=shield.matrixWorld.clone().invert();
      const shell=side?-.015:profile.pad-.015;
      let helmet=Infinity,body=Infinity,kit=Infinity,kitPart="",capegap=Infinity;
      const arms=[new T.Line3(S,E),new T.Line3(E,W)],v=V(),tmp=V();
      turn.traverseVisible(o=>{
        if(!o.isMesh)return;
        for(let a=o;a;a=a.parent)if(a===b.wL)return;
        const p=o.geometry.attributes.position;
        if(o.isSkinnedMesh)o.skeleton.update();
        for(let i=0;i<p.count;i++){
          if(o.isSkinnedMesh)o.getVertexPosition(i,v);else v.fromBufferAttribute(p,i);
          v.applyMatrix4(o.matrixWorld);
          if(side?o.userData.cape:o.name==="Left mantle")for(let j=0;j<2;j++)capegap=Math.min(capegap,arms[j].closestPointToPoint(v,true,tmp).distanceTo(v)-(j?.06:.10));
          v.applyMatrix4(inv);
          const score=Math.max(Math.hypot(v.x,v.y)-.34,shell-v.z);
          if(o.isSkinnedMesh)body=Math.min(body,score);else if(score<kit){kit=score;kitPart=o.name}
          if(o.parent===b.he)helmet=Math.min(helmet,score);
        }
      });
      const wrists=Object.values(api.wrists()).map(o=>[o.flex,o.dev]);
      const row={name:profile.name,key,hold:alt?hold:old,alt,drop:mm(S.y-E.y),rise:mm(W.y-E.y),
        bend:+(E.clone().sub(S).angleTo(fore)*180/Math.PI).toFixed(1),
        outward:mm(E.x-S.x),foreDot:+fore.dot(normal).toFixed(5),facing:+m.forward.toFixed(3),
        strap:mm(strap),shellMm:{helmet:mm(helmet),body:mm(body),kit:mm(kit),kitPart},mantleMm:mm(capegap),wrists,
        anatomical:api.elbows().anatOk,clash:mm(api.clash().worst.depth)};
      if(!row.anatomical||row.clash>15||strap>.003||Math.abs(row.foreDot)>.01||wrists.some(([f,d])=>Math.abs(f)>15||Math.abs(d)>10))throw Error(JSON.stringify(row));
      if(verify)return row;
      const r=await fetch(location.href,{method:'POST',body:matchMesh(T,api)});
      if(!r.ok)throw Error('Local mesh transport');
      return row;
    },{side,alt,hold:holds[side],verify:process.env.VERIFY_ONLY==='1'});
    console.log(row);results.push(row);
    fs.writeFileSync(join(out,'round-review.json'),JSON.stringify(results,null,2)+'\n');
    if(process.env.VERIFY_ONLY==='1')continue;
    const draw=spawnSync(renderer,['-',join(out,row.name+(alt?'-study':'-base')+'.webp'),736,228,578],{input:bytes,env:{...process.env,OMP_NUM_THREADS:'1'},stdio:['pipe','inherit','inherit']});
    if(draw.status!==0)throw draw.error||Error('Render failed');
  }
 }finally{server.close();await browser.close()}
}
make().catch(e=>{console.error(e);process.exitCode=1});
