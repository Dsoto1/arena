// Offline only. The same authored cast rigs and eight-view renderer as A12.
const {chromium}=require('playwright');
const {join,resolve}=require('node:path');
const {readFileSync}=require('node:fs');
const {once}=require('node:events');
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
const [studio,plans,cast,out]=process.argv.slice(2,6).map(p=>resolve(p));
const roles=[...require(join(cast,'roles.json')),{id:'decimus',cls:'soldier'},
  {id:'tullia',cls:'amazonia'},{id:'don',cls:'slave'}];
async function run(){
  let mesh;
  const server=require('node:http').createServer((req,res)=>{
    if(req.method==='GET')return res.end('<!doctype html>');
    const chunks=[];
    req.on('data',c=>chunks.push(c));
    req.on('end',()=>{mesh=Buffer.concat(chunks);res.end()});
  });
  const browser=await chromium.launch();
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    for(const role of roles){
      if(process.argv[6]&&role.cls!==process.argv[6])continue;
      const pg=await browser.newPage(),errors=[];
      pg.on('pageerror',e=>errors.push(e.message));
      await pg.goto('http://127.0.0.1:'+server.address().port+'/');
      for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
      const game=readFileSync(join(__dirname,'../../../src/board/311-v100anim.js'),'utf8');
      await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
      const scripts=(base,files)=>files.map(f=>join(base,f+'.js'));
      for(const path of [
        ...scripts(studio,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride']),
        ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
        ...role.rig?scripts(cast,['atelier',role.id]):role.id==='decimus'?scripts(plans,['soldier/soldier']):
          scripts(join(plans,'cast2b'),['weapons',...role.id==='tullia'?['tullia','amazon']:['retiarius']])
      ])await pg.addScriptTag({path});
      assert.deepEqual(errors,[]);
      mesh=null;
      await pg.evaluate(async role=>{
        const T=THREE93,actor=role.rig?await sculpt(T,role):role.id==='decimus'?
          await buildSoldier(T,[{name:'Decimus Triarius',skin:'#c99a72',hair:'#2a1d14'}]):await makeCast(T,role.id);
        const {api}=actor,G=api.B.group;
        api.turn.rotation.y=0;
        api.turn.position.setScalar(0);
        api.baseG.visible=false;
        // Items are in the loot pile. Keep the forearms loose, turn the
        // cheek off the sand, and leave one knee slightly bent.
        for(const m of [actor.right,actor.left,actor.board,actor.shield,actor.sword])if(m)m.visible=false;
        api.turn.traverse(m=>{
          if(['handItem','gladius','shield','axe','falcata','trident'].includes(m.userData.layer))m.visible=false;
          if(m.userData.layer)m.userData.layer='base';
        });
        const pose=AN100L.ROWS.fall.at(-1);
        const other=['hero','slave','veteranus','damnatio'].includes(role.cls);
        const j={...pose.j,sL:[2,0,other?54:21],sR:[0,0,other?-23:-53],
          eL:[-15,0,0],eR:[-10,0,0],he:[-5,other?51:-47,0],hR:[-12,0,-12],kR:[22,0,0]};
        api.setPose(api.specPose({...pose,j}));
        G.rotation.set(Math.PI/2,0,0);
        G.position.set(0,.16*G.scale.x,-.85*G.scale.x);
        G.updateMatrixWorld(true);
        const data=soldierMesh(T,api,['base']);
        if(!(await fetch(location.href,{method:'POST',body:data})).ok)throw Error('Transfer failed');
      },role);
      assert.deepEqual(errors,[]);
      assert(mesh?.length);
      const r=spawnSync(join(out,'fallen'),[join(out,role.cls+'.png')],{
        input:mesh,env:{...process.env,OMP_NUM_THREADS:'2'},stdio:['pipe','inherit','inherit']});
      assert.equal(r.status,0);
      console.log(role.cls);
      await pg.close();
    }
  }finally{server.close();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
