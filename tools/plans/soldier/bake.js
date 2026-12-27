// Offline only. Pass the original Astra art studio, raster executable and a scratch directory.
const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),vm=require('node:vm');
const {join,resolve}=require('node:path'),{once}=require('node:events');
const {randomUUID}=require('node:crypto'),{spawnSync}=require('node:child_process');
const [studio,raster,out,mode]=process.argv.slice(2).map((p,i)=>i<3?resolve(p):p);
const root=resolve(__dirname,'../../..');
const read=f=>fs.readFileSync(join(root,f),'utf8');
const layers=['base','skin','tunic','face0','head','hair','beard','longhair','scar','paint','lorica','straps','tassets','wraps','belt','greaves','helmet','shield','gladius','pugio'];
const presets=read('src/studio/15-custom.js'),source=read('src/ui/11-extra.js');
const generate=vm.runInNewContext([...['SKINS','HAIRS','BGS'].map(k=>presets.match(new RegExp('^const '+k+'=.*$','m'))[0]),
  source.slice(source.indexOf('function gladPortrait(')).split('\n}')[0]+'\n}', 'gladPortrait'].join('\n'));
const faces=[{name:'Decimus Triarius',skin:'#c99a72',hair:'#2a1d14'},...['Lucius','Magnus'].map(name=>{
  const seed='soldier-'+name.toLowerCase();
  return {name,seed,...generate(seed,'soldier')};
})];
async function pose({frame,layers}){
  const {api,profile,sword,shield,board}=hero;
  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  // Same phase samples as the pinned match baker, including the 45° plant.
  const i=Number(frame.slice(1));
  let pivot=0;
  switch(frame[0]){
    case 'w':matchWalk(api,1,i/8,profile);break;
    case 'h':matchHit(api,1,i/7,profile);break;
    case 'l':matchLaunch(api,i/5,profile);break;
    case 'g':matchStance(api,i/10,profile);break;
    case 'p':case 's':pivot=matchPlant(api,i/7,frame[0]==='p'?45:0,profile);break;
    default:duelPose(api,1,Number(frame));
  }
  if(!api.elbows().anatOk||api.clash().worst.depth>.015)throw Error('Arm collision '+frame);
  for(const w of Object.values(api.wrists()))
    if(Math.abs(w.flex)>15||Math.abs(w.dev)>10)throw Error('Wrist limit '+frame);
  checkSol(THREE93,api,shield,profile.pad);
  checkMount(THREE93,api,'R',sword,profile.grip.tilt);
  // Project gravity into the plane of the shield. Its central grip stays fixed.
  const up=new THREE93.Vector3(0,1,0).transformDirection(shield.matrixWorld.clone().invert());
  board.rotation.z=Math.atan2(-up.x,up.y);
  api.turn.rotation.y=pivot*Math.PI/180;
  const data=soldierMesh(THREE93,api,layers);
  const frameOf=m=>m.matrixWorld.toArray().filter((v,i)=>i%4!==3).map(v=>+v.toFixed(5));
  const {wL,he,ch,pe,kL,kR}=api.B.rig.bones;
  const grip=wL.children.find(m=>m.userData.shieldPart==='handle');
  if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Mesh transfer failed');
  return {R:frameOf(sword),L:frameOf(grip),shield:frameOf(board),head:frameOf(he),chest:frameOf(ch),
    waist:frameOf(pe),legs:[frameOf(kL),frameOf(kR)]};
}
async function main(){
  const hi=mode==='detail',solo=hi||mode==='idle';
  const [size,ppm,ay]=hi?[960,298,772]:[384,104,300];
  const clips={},sockets={};
  const sourceClips=require(join(studio,'fighters'))[1].clips;
  const live=require('../../../src/board/436-fighterpages.js');
  require('node:assert/strict').deepEqual(sourceClips,live.profiles[1].clips);
  for(const clip of solo?['idle']:Object.keys(sourceClips))clips[clip]=sourceClips[clip].map(String);
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch(),route='/'+randomUUID();
  let mesh;
  const server=http.createServer((req,res)=>{
    if(req.url!==route){res.writeHead(404);res.end();return}
    if(req.method==='GET'){res.setHeader('Content-Type','text/html');res.end('<!doctype html>');return}
    const chunks=[];
    req.on('data',b=>chunks.push(b));
    req.on('end',()=>{mesh=Buffer.concat(chunks);res.end()});
  });
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    const pg=await browser.newPage();
    pg.on('pageerror',e=>console.error(e.message));
    await pg.goto('http://127.0.0.1:'+server.address().port+route);
    for(const f of ['assets/three93.js','assets/tok93.js'])await pg.addScriptTag({path:resolve(studio,'../../../..',f)});
    const game=read('src/board/311-v100anim.js');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    for(const f of ['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride'])
      await pg.addScriptTag({path:join(studio,f+'.js')});
    for(const f of ['portrait','lorica','soldier','mesh'])await pg.addScriptTag({path:join(__dirname,f+'.js')});
    console.log(faces);
    await pg.evaluate(async faces=>{window.hero=await buildSoldier(THREE93,faces)},faces);
    for(const frame of new Set(Object.values(clips).flat())){
      mesh=null;
      sockets[frame]=await pg.evaluate(pose,{frame,layers});
      const run=spawnSync(raster,['-',join(out,frame),size,ppm,ay,...layers],{
        env:{...process.env,OMP_NUM_THREADS:'2'},input:mesh,stdio:['pipe','inherit','inherit']});
      if(run.status!==0)throw run.error||Error('Raster failed on '+frame);
      console.log(new Date().toISOString(),frame);
    }
    fs.writeFileSync(join(out,'index.json'),JSON.stringify({faces,layers,clips,size,ppm,ay}));
    fs.writeFileSync(join(out,'sockets.json'),JSON.stringify(sockets));
  }finally{server.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
