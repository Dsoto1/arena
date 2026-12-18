// Offline equipment-free strips. Use the original artist's study rig as an
// external input. No native or Three.js dependencies ship with the game.
'use strict';
const {chromium}=require('playwright');
const {resolve,join}=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {randomUUID}=require('node:crypto');
const studio=resolve(process.argv[2]),renderer=resolve(process.argv[3]),out=resolve(process.argv[4]);
const profiles=require(join(studio,'fighters'));
const save=(name,data)=>{
  const file=join(out,name);
  fs.writeFileSync(file+'.tmp',JSON.stringify(data));
  fs.renameSync(file+'.tmp',file);
};
async function raster(bytes,file){
  for(const w of [320,368,416]){
    const ppm=104,ay=w-48;
    const cmd=spawn(renderer,['-',join(out,file),w,ppm,ay],{env:{...process.env,OMP_NUM_THREADS:'2'}});
    let msg='';
    cmd.stderr.on('data',s=>msg+=s);
    const exit=once(cmd,'close');
    cmd.stdin.on('error',e=>msg+=e.message);
    cmd.stdin.end(bytes);
    const [code]=await exit;
    if(code===0)return {file,w,h:w,ax:w/2,ay,unit:ppm*1.85*25.4/(.8*32.5)};
    if(!msg.includes('Sprite clipped'))throw Error(file+' '+msg);
  }
  throw Error('Cell too small for '+file);
}

async function pose({frame,side,name,i,n,exportMesh}){
  const {api,weapon,shield,profile}=duel.fighters[side],T=THREE93,t=i/(n-1||1);
  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  let pivot=0;
  if(typeof frame==='number')duelPose(api,side,frame);
  else if(name==='walk')matchWalk(api,side,i/n,profile);
  else if(name==='hit')matchHit(api,side,t,profile);
  else if(name==='launch')matchLaunch(api,t,profile);
  else if(name==='stance')matchStance(api,t,profile);
  else pivot=matchPlant(api,t,name==='plant'?45:0,profile);
  if(!api.elbows().anatOk||api.clash().worst.depth>.015)throw Error('Arm collision '+frame);
  for(const w of Object.values(api.wrists()))
    if(Math.abs(w.flex)>15||Math.abs(w.dev)>10)throw Error('Wrist limit '+frame);
  checkSol(T,api,shield,profile.pad);
  checkMount(T,api,'R',weapon,profile.grip.tilt);
  const cloth=matchCape(T,api,name==='stop'?'plant':name,i,n);
  if(!(cloth.minY>.025&&cloth.maxShift<.48))throw Error('Cape clearance '+frame);
  api.turn.rotation.y=pivot*Math.PI/180;
  api.turn.updateMatrixWorld(true);
  if(!exportMesh)return;
  // Keep the rig mounted through IK and cloth evaluation. Hide the complete
  // mounted set, including straps and bosses, only during mesh serialization.
  const {wL,wR}=api.B.rig.bones;
  const mounts=[...wL.children,...wR.children].filter(m=>m.userData.g102||m.userData.w4);
  const grip=mounts.find(m=>m.parent===wL&&m.userData.shieldPart==='handle');
  if(!grip||!mounts.includes(weapon)||!mounts.includes(shield))throw Error(JSON.stringify(mounts.map(m=>[m.name,m.geometry?.type,m.geometry?.parameters])));
  const frameOf=m=>m.matrixWorld.toArray().filter((v,i)=>i%4!==3).map(v=>+v.toFixed(5));
  const sockets={R:frameOf(weapon),L:frameOf(grip),shield:frameOf(shield)};
  const visible=mounts.map(m=>m.visible);
  let data;
  try{
    mounts.forEach(m=>m.visible=false);
    data=matchMesh(T,api);
  }finally{mounts.forEach((m,i)=>m.visible=visible[i])}
  if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Mesh transfer failed');
  return sockets;
}

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch(),route='/'+randomUUID();
  let receive;
  const server=http.createServer((req,res)=>{
    if(req.url!==route){res.writeHead(404);res.end();return}
    if(req.method==='GET'){res.setHeader('Content-Type','text/html');res.end('<!doctype html>');return}
    if(!receive||req.method!=='POST'){res.writeHead(400);res.end();return}
    const send=receive,chunks=[];receive=null;
    req.on('data',b=>chunks.push(b));
    req.on('end',()=>{send(Buffer.concat(chunks));res.end()});
  });
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    const pg=await browser.newPage();
    await pg.goto('http://127.0.0.1:'+server.address().port+route);
    await require(join(studio,'bake-motion')).setup(pg);
    for(const f of ['match-mesh','match-walk','match-stride','match-cape'])await pg.addScriptTag({path:join(studio,f+'.js')});
    const manifest={},sockets={},cache={};
    for(const {id,contact} of profiles){
      manifest[id]={contact};sockets[id]={};cache[id]=new Map();
    }
    for(const name of Object.keys(profiles[0].clips))for(const {id,slot:side,clips} of profiles){
      const frames=clips[name];
      const actor=manifest[id];actor[name]=[];
      for(const [i,frame] of frames.entries()){
        const file=id+'-'+frame+'.webp',exportMesh=!cache[id].has(frame);
        const bytes=exportMesh?new Promise(resolve=>receive=resolve):null;
        const result=await pg.evaluate(pose,{frame,side,name,i,n:frames.length,exportMesh});
        if(exportMesh){
          sockets[id][frame]=result;
          cache[id].set(frame,await raster(await bytes,file));
          console.log(new Date().toISOString(),id,name,frame);
        }
        actor[name].push(cache[id].get(frame));
        save('sockets.json',sockets);save('manifest.json',manifest);
      }
    }
  }finally{server.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
