// Run the study's rig once. Transfer posed triangles over loopback to
// the local eight-view renderer, without putting a model in the game.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {randomUUID}=require('node:crypto');
const out=path.resolve(process.argv[2]||path.join(__dirname,'out/match/pieces'));
const renderer=path.resolve(process.argv[3]||path.join(__dirname,'out/match-raster'));
const profiles=require('./fighters');
const save=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data));

async function raster(bytes,file){
  // Keep scale fixed across the entire set. Only enlarge the transparent
  // margins when a high sword tip or a long stride needs more space.
  for(const w of [320,368,416]){
    const ppm=104,ay=w-48;
    const cmd=spawn(renderer,['-',path.join(out,file),w,ppm,ay],{
      env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'3'}
    });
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
    await require('./bake-motion').setup(pg);
    for(const f of ['match-mesh','match-walk','match-stride','match-cape'])await pg.addScriptTag({path:path.join(__dirname,f+'.js')});
    const report=await require('./check-motion')(pg);
    save('checks.json',report);
    const manifest={},motion=[];
    // A culled strip still needs a pose evaluation for cloth inertia.
    // Keep the static guard shared between the starts and ends of clips.
    for(const fighter of profiles){
      const {slot:side,id:role}=fighter;
      const sequences=fighter.clips;
      const actor=manifest[role]={contact:fighter.contact},cache=new Map();
      for(const [name,frames] of Object.entries(sequences)){
        actor[name]=[];
        for(const [i,frame] of frames.entries()){
          const file=role+'-'+frame+'.webp', exportMesh=!cache.has(frame);
          const bytes=exportMesh?new Promise(resolve=>receive=resolve):null;
          const stats=await pg.evaluate(async({frame,side,name,i,n,exportMesh})=>{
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
            const feet=['L','R'].map(s=>{
              const ankle=api.B.rig.bones['a'+s],v=new T.Vector3();
              let sole=Infinity;
              ankle.traverseVisible(m=>{
                if(!m.isMesh)return;
                const pos=m.geometry.attributes.position;
                for(let j=0;j<pos.count;j++)
                  sole=Math.min(sole,v.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld).y);
              });
              return {sole,at:ankle.getWorldPosition(v).toArray()};
            });
            if(Math.abs(Math.min(...feet.map(f=>f.sole)))>.003)throw Error('No support '+frame);
            if(exportMesh){
              const r=await fetch(location.href,{method:'POST',body:matchMesh(T,api)});
              if(!r.ok)throw Error('Local mesh transfer failed');
            }
            return {feet,pivot,cloth};
          },{frame,side,name,i,n:frames.length,exportMesh});
          motion.push({role,name,frame,...stats});
          if(exportMesh){
            cache.set(frame,await raster(await bytes,file));
            console.log(new Date().toISOString(),role,name,frame);
          }
          actor[name].push(cache.get(frame));
        }
      }
    }
    save('movement.json',motion);
    save('manifest.json',manifest);
  }finally{server.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
