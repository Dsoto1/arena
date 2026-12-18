// Run the study's rig once. Transfer posed triangles over loopback to
// the local eight-view renderer, without putting a model in the game.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {randomUUID}=require('node:crypto');
const out=path.resolve(process.argv[2]||path.join(__dirname,'out/match/pieces'));
const renderer=path.resolve(process.argv[3]||path.join(__dirname,'out/match-raster'));
const axe=[0,11,15,17,18,19,20,21,22,24,27,31,0];
const sword=[0,42,45,47,49,51,52,53,54,56,59,63,0];
const cycle=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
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
    for(const f of ['match-mesh','match-walk'])await pg.addScriptTag({path:path.join(__dirname,f+'.js')});
    const report=await require('./check-motion')(pg);
    save('checks.json',report);
    const manifest={};
    for(const [side,role] of ['axe','sword'].entries()){
      const sequences={idle:[0],walk:cycle(8,i=>'w'+i),attack:side?sword:axe,block:side?axe:sword,hit:[0,'h1','h2','h3',0]};
      const actor=manifest[role]={contact:6},cache=new Map();
      for(const [name,frames] of Object.entries(sequences)){
        actor[name]=[];
        for(const frame of frames){
          if(!cache.has(frame)){
            const bytes=new Promise(resolve=>receive=resolve);
            await pg.evaluate(async({frame,side})=>{
              const {api,axe,shield,sword}=duel.fighters[side];
              const T=THREE93;
              api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
              if(typeof frame==='number')duelPose(api,side,frame);
              else if(frame[0]==='w')matchWalk(api,side,+frame[1]/8);
              else matchHit(api,side,+frame[1]/4);
              if(!api.elbows().anatOk||api.clash().worst.depth>.015)throw Error('Arm collision '+frame);
              for(const w of Object.values(api.wrists()))
                if(Math.abs(w.flex)>15||Math.abs(w.dev)>10)throw Error('Wrist limit '+frame);
              checkSol(T,api,shield,side?0:.063);
              checkMount(T,api,'R',axe||sword,side?SWORD_GRIP:80);
              const r=await fetch(location.href,{method:'POST',body:matchMesh(T,api)});
              if(!r.ok)throw Error('Local mesh transfer failed');
            },{frame,side});
            cache.set(frame,await raster(await bytes,role+'-'+frame+'.webp'));
            console.log(new Date().toISOString(),role,name,frame);
          }
          actor[name].push(cache.get(frame));
        }
      }
    }
    save('manifest.json',manifest);
  }finally{server.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
