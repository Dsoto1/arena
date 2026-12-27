// Offline authored hands. Use the pinned cast and original studio from the
// art branch. No uploads, browser storage or changes to game characters.
const fs=require('node:fs'),{resolve,join}=require('node:path');
const {once}=require('node:events'),{spawnSync}=require('node:child_process');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const [studio,castDir,tmp,id]=process.argv.slice(2).map((x,i)=>i<3?resolve(x):x);
assert(['tullia','don','decimus'].includes(id));
const out=join(tmp,id);
const soldier=id==='decimus';
const clips=require('../src/board/436-fighterpages').profiles[id==='tullia'?0:1].clips;
const keys=[...new Set(Object.values(clips).flat().map(String))];
async function bake(){
  if(soldier){
    const raw=JSON.parse(fs.readFileSync(join(out,'sockets.json')));
    return Object.fromEntries(keys.map(k=>{
      const {R,L,shield}=raw[k];
      return [k,{R,L,shield}];
    }));
  }
  const browser=await chromium.launch();
  const url='/'+require('node:crypto').randomUUID();
  let bytes;
  const local=require('node:http').createServer((req,res)=>{
    if(req.url!==url){res.writeHead(404);return res.end()}
    if(req.method==='GET')return res.end('<!doctype html>');
    const data=[];
    req.on('data',c=>data.push(c));
    req.on('end',()=>{bytes=Buffer.concat(data);res.end()});
  });
  try{
    local.listen(0,'127.0.0.1');await once(local,'listening');
    const pg=await browser.newPage(),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.goto('http://127.0.0.1:'+local.address().port+url);
    for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
    const game=fs.readFileSync(join(__dirname,'../src/board/311-v100anim.js'),'utf8');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    for(const f of ['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride'])
      await pg.addScriptTag({path:join(studio,f+'.js')});
    for(const f of ['../soldier/portrait','../soldier/mesh','rig','weapons',...(id==='tullia'?['tullia','amazon']:['retiarius'])])
      await pg.addScriptTag({path:join(castDir,f+'.js')});
    assert.deepEqual(errors,[]);
    await pg.evaluate(async id=>{
      const T=THREE93;
      const hero=window.hero=await makeCast(T,id);
      hero.left ||= mountCast(T,hero.api,'L','empty',hero.grip.L.tilt);
      hero.right.visible=hero.left.visible=false;
      // Retain Don's digital lower leg wraps only. Resolve all visible
      // surfaces in one pass so the fist occludes the new handle.
      hero.api.turn.traverse(m=>{if(m.userData.layer==='thighs')m.visible=false});
    },id);
    fs.mkdirSync(out,{recursive:true});
    const rows={};
    for(const frame of keys){
      bytes=null;
      rows[frame]=await pg.evaluate(async frame=>{
        const T=THREE93,{api,right,left}=hero;
        const pose=castPose(T,hero,frame);
        if(!pose.ok||pose.clash>.015)throw Error('Pose failed '+frame);
        const layers=['base','body','head','helmet','hair','manica','wraps','cloth','boots','cestus','amazon','greaves','face0','skin','tunic','calves'];
        const data=soldierMesh(T,api,layers);
        if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Missing mesh');
        const frameOf=m=>m.toArray().filter((_,i)=>i%4!==3).map(v=>+v.toFixed(5));
        // A left shield rides ahead of the knuckles and its boss faces outward.
        const m=left.matrixWorld,axis=i=>new T.Vector3().setFromMatrixColumn(m,i);
        const normal=axis(0),up=axis(1);
        const board=new T.Matrix4().makeBasis(up.clone().cross(normal),up,normal);
        board.setPosition(new T.Vector3().setFromMatrixPosition(m).addScaledVector(normal,.11));
        return {R:frameOf(right.matrixWorld),L:frameOf(m),shield:frameOf(board)};
      },frame);
      assert(bytes?.length);
      const r=spawnSync(join(tmp,'proof'),[join(out,frame),360,78,258,-1,-1],
        {env:{...process.env,OMP_NUM_THREADS:'2'},input:bytes,stdio:['pipe','inherit','inherit']});
      if(r.status!==0)throw r.error||Error('Raster failed at '+frame);
      console.log(id,frame);
    }
    assert.deepEqual(errors,[]);
    return rows;
  }finally{local.close();await browser.close()}
}
bake().then(rows=>{
  assert.equal(Object.keys(rows).length,69);
  for(const row of Object.values(rows))for(const m of Object.values(row))
    assert(m.length===12&&m.every(x=>Number.isFinite(x)&&Math.abs(x)<5));
  const dir=resolve(__dirname,'../assets/fighters/grips1');
  fs.mkdirSync(dir,{recursive:true});
  const target=join(dir,id+'-sockets.json'),bytes=JSON.stringify(rows);
  if(fs.existsSync(target))assert.equal(fs.readFileSync(target,'utf8'),bytes,'Existing sockets differ for '+id);
  else fs.writeFileSync(target,bytes);
}).catch(e=>{console.error(e);process.exitCode=1});
