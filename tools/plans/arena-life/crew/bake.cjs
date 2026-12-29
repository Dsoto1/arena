// Offline only. The mesh goes over a private loopback path to the CPU renderer.
const fs=require('node:fs'),{resolve,join}=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{once}=require('node:events'),{spawnSync}=require('node:child_process');
const [scratch,id,which]=process.argv.slice(2);
const tmp=resolve(scratch),out=join(tmp,id);
const studio=join(tmp,'atelier/tools/plans/poser/aulus'),plans=join(tmp,'studies/tools/plans');
const poseFile=fs.readFileSync(join(__dirname,'../../../art/clean96/crew.js'),'utf8');
const specs=poseFile.slice(poseFile.indexOf('const legsA'),poseFile.indexOf('/* ---------------- helpers')).replace('export const FIGS', 'window.FIGS');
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
    const game=fs.readFileSync(join(tmp,'atelier/src/board/311-v100anim.js'),'utf8');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    const scripts=(base,files)=>files.map(f=>join(base,f+'.js'));
    for(const path of [
      ...scripts(studio,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride']),
      ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
      ...scripts(plans,['cast-five/atelier']),...scripts(__dirname,['crew'])
    ])await pg.addScriptTag({path});
    assert.deepEqual(errors,[]);
    await pg.addScriptTag({content:'{'+specs+'}'});
    const names=await pg.evaluate(async id=>{
      window.actor=await buildCrew(THREE93,id);
      return FIGS[id].rows.map(row=>row[0]);
    },id);
    const rows={};
    for(const frame of which?which.split(','):names){
      mesh=null;
      rows[frame]=await pg.evaluate(async frame=>{
        const stats=crewPose(THREE93,actor,frame);
        const data=soldierMesh(THREE93,actor.api,['base','handItem']);
        if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Mesh transfer');
        return stats;
      },frame);
      console.log(id,frame,JSON.stringify(rows[frame]));
      assert(mesh?.length);
      const r=spawnSync(join(tmp,'render'),[join(out,frame)],{input:mesh,stdio:['pipe','inherit','inherit'],
        env:{...process.env,OMP_NUM_THREADS:'1'}});
      if(r.status!==0)throw r.error||Error('Render failed at '+frame);
    }
    if(!which)fs.writeFileSync(join(out,'rows.json'),JSON.stringify(rows,null,2));
    assert.deepEqual(errors,[]);
  }finally{server.close();await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
