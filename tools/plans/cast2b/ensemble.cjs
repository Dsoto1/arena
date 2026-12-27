// Higher resolution idle figures for inspection. Take the original duo
// directly from the pinned studio rather than interpolating the small atlas.
const fs=require('node:fs'),{join,resolve}=require('node:path'),{spawnSync}=require('node:child_process');
const {chromium}=require('playwright');
const [studio,work]=process.argv.slice(2).map(v=>resolve(v));
async function portraits(){
  const browser=await chromium.launch();
  try{
    let body;
    const route='/'+require('node:crypto').randomUUID();
    const server=require('node:http').createServer((req,res)=>{
      if(req.url!==route){res.writeHead(404);return res.end()}
      if(req.method==='GET')return res.end('<!doctype html>');
      const pieces=[];req.on('data',b=>pieces.push(b));req.on('end',()=>{body=Buffer.concat(pieces);res.end()});
    });
    server.listen(0,'127.0.0.1');await require('node:events').once(server,'listening');server.unref();
    const pg=await browser.newPage();
    await pg.goto('http://127.0.0.1:'+server.address().port+route);
    await require(join(studio,'bake-motion')).setup(pg);
    for(const f of ['match-mesh','match-cape'])await pg.addScriptTag({path:join(studio,f+'.js')});
    for(const id of ['aulus','cassius']){
      body=null;
      await pg.evaluate(async id=>{
        const {api,profile}=duel.fighters.find(p=>p.profile.id===id);
        api.turn.position.setScalar(0);api.turn.rotation.y=0;api.turn.updateMatrixWorld(true);
        duelPose(api,profile.slot,0);
        matchCape(THREE93,api,'idle',0,1);api.turn.updateMatrixWorld(true);
        await fetch(location.href,{method:'POST',body:matchMesh(THREE93,api)});
      },id);
      const dest=join(work,id,'detail');fs.mkdirSync(dest,{recursive:true});
      const r=spawnSync(join(work,'proof'),[join(dest,'0'),1024,238,762,-1,-1],
        {env:{...process.env,OMP_NUM_THREADS:'2'},input:body,stdio:['pipe','inherit','inherit']});
      if(r.status!==0)throw r.error||Error('Portrait failed '+id);
      console.log(id,'ready');
    }
    server.close();
  }finally{await browser.close()}
}
portraits().catch(e=>{console.error(e);process.exitCode=1});
