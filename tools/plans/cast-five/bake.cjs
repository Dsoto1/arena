// Offline only. The mesh goes over a private loopback path to the CPU renderer.
const fs=require('node:fs'),{resolve,join}=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{once}=require('node:events'),{spawnSync}=require('node:child_process');
const [studio,plans,tmp,id,mode='all']=process.argv.slice(2).map((x,i)=>i<3?resolve(x):x);
const role=require('./roles.json').find(f=>f.id===id);
assert(role,'Expected a printed fighter ID');
const out=join(tmp,id,mode==='detail'?'detail':'strips');
const profile=require('../../../src/board/436-fighterpages').profiles.find(f=>f.id===role.rig);
const keys=[...new Set(Object.values(profile.clips).flat().map(String))];
assert.equal(keys.length,69);
// Only the stock mesh can vary its stride per facing. Changed gear
// shares hand sockets across all eight directions.
const diagonal=(require('./diagonal.json')[id]||[]).map(k=>'d'+k);
const poses=keys.concat(diagonal);
const attacks=[...new Set(profile.clips.attack.map(String))];
const selected=mode==='tips'?attacks.concat(diagonal):['all','check','study'].includes(mode)?poses:mode==='diagonal'?diagonal:mode==='detail'?['0']:mode.split(',');
assert(selected.every(k=>poses.includes(k)));
async function bake(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch();
  let mesh;
  const route='/'+require('node:crypto').randomUUID();
  const server=require('node:http').createServer((req,res)=>{
    if(req.url!==route){res.writeHead(404);return res.end()}
    if(req.method==='GET')return res.end('<!doctype html>');
    const data=[];
    req.on('data',c=>data.push(c));req.on('end',()=>{mesh=Buffer.concat(data);res.end()});
  });
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    const pg=await browser.newPage(),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.goto('http://127.0.0.1:'+server.address().port+route);
    for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
    const game=fs.readFileSync(join(__dirname,'../../../src/board/311-v100anim.js'),'utf8');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    const scripts=(base,files)=>files.map(f=>join(base,f+'.js'));
    for(const path of [
      ...scripts(studio,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride']),
      ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
      ...scripts(__dirname,['atelier',id])
    ])await pg.addScriptTag({path});
    assert.deepEqual(errors,[]);
    await pg.evaluate(async role=>{window.actor=await sculpt(THREE93,role)},role);
    const rows={},sockets={},grips={};
    for(const frame of selected){
      const check=mode==='tips'||mode==='check'||(mode==='study'&&!['0','52','20'].includes(frame));
      // Thraex and Cato have separate guards when starting gear changes.
      // The hand matrices belong to the second pass, never the stock guard.
      const passes=mode==='detail'?['detail']:mode==='tips'||frame.startsWith('d')?['stock']:role.shield||id==='cato'?['stock','hands']:['both'];
      const stats={};
      for(const pass of passes){
        mesh=null;
        const q=await pg.evaluate(async({frame,check,pass})=>{
          const T=THREE93,pose=positionActor(T,actor,frame,pass==='hands');
          if(!check){
            const data=soldierMesh(T,actor.api,['base','handItem']);
            if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Mesh transfer');
          }
          return pose;
        },{frame,check,pass});
        const {mounts,...pose}=q;
        if(pass==='hands')stats.changed=pose;else Object.assign(stats,pose);
        if(pass!=='stock')sockets[frame]=mounts;
        if(pass!=='hands'&&id==='varinius'&&attacks.includes(frame))
          grips[frame]=mounts.R.slice(9).map(v=>Math.round(1000*v));
        if(!check){
          assert(mesh?.length);
          const args=[join(out,frame)];
          if(pass!=='both')args.push(pass);
          const r=spawnSync(join(tmp,'render'),args,{input:mesh,stdio:['pipe','inherit','inherit'],
            env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'4'}});
          if(r.status!==0)throw r.error||Error('Render failed at '+frame);
        }
      }
      rows[frame]=stats;
      console.log(new Date().toISOString(),id,frame,JSON.stringify(stats));
    }
    assert.deepEqual(errors,[]);
    if((mode==='tips'||mode==='all')&&['thraex','varinius','cato'].includes(id)){
      const mm=xyz=>xyz.map(v=>Math.round(1000*v));
      const local=mm(await pg.evaluate(()=>costume.tip));
      const points=Object.fromEntries(attacks.concat(diagonal).map(k=>[k,mm(rows[k].tip)]));
      fs.writeFileSync(join(out,'tips.json'),JSON.stringify({weapon:role.weapon,local,points,grips:id==='varinius'?grips:undefined},null,2)+'\n');
    }
    if(mode==='all'){
      fs.writeFileSync(join(out,'sockets.json'),JSON.stringify(sockets));
      fs.writeFileSync(join(out,'poses.json'),JSON.stringify(rows));
    }
  }finally{server.close();await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
