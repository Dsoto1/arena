// Offline proof. The material channels are resolved in one physical depth pass.
const fs=require('node:fs'),{join,resolve}=require('node:path'),{spawnSync}=require('node:child_process');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const [studio,work,id,mode='all',selection]=process.argv.slice(2).map((v,i)=>i<2?resolve(v):v);
const amazon=id==='tullia';
assert(amazon||id==='don');
const out=join(work,id,mode);
const layers=['base','body','head','helmet','hair','manica','wraps','thighs','cloth','boots','cestus','amazon','greaves','axe','falcata','trident','face0','skin','tunic','calves'];
const clips=require(join(studio,'fighters'))[amazon?0:1].clips;
assert.deepEqual(clips,require('../../../src/board/436-fighterpages.js').profiles[amazon?0:1].clips);
const camera=mode==='detail'?[1024,238,762]:[480,104,344];
const keys=selection?selection.split(','):mode==='detail'?['0']:[...new Set(Object.values(clips).flat().map(String))];
async function bake(){
  const url=await require('../../perf95/serve')(join(__dirname,'blank.html'));
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage(),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.goto(url);
    for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
    const game=fs.readFileSync(join(__dirname,'../../../src/board/311-v100anim.js'),'utf8');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    for(const f of ['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride'])
      await pg.addScriptTag({path:join(studio,f+'.js')});
    for(const f of ['../soldier/portrait','../soldier/mesh','rig','weapons',...(amazon?['tullia','amazon']:['retiarius'])])
      await pg.addScriptTag({path:join(__dirname,f+'.js')});
    assert.deepEqual(errors,[]);
    let mesh;
    const sink=require('node:http').createServer((req,res)=>{
      res.setHeader('Access-Control-Allow-Origin',new URL(url).origin);
      if(req.method!=='POST'){res.writeHead(405);res.end();return}
      const data=[];req.on('data',c=>data.push(c));req.on('end',()=>{mesh=Buffer.concat(data);res.end()});
    });
    sink.listen(0,'127.0.0.1');await require('node:events').once(sink,'listening');sink.unref();
    const dest='http://127.0.0.1:'+sink.address().port;
    await pg.evaluate(async id=>{window.cast=await makeCast(THREE93,id)},id);
    fs.mkdirSync(out,{recursive:true});
    const rows={};
    for(const frame of keys){
      mesh=null;
      const row=await pg.evaluate(async({frame,layers,dest,mode})=>{
        const q=castPose(THREE93,cast,frame);
        if(mode!=='pose'){
          const data=soldierMesh(THREE93,cast.api,layers);
          if(!(await fetch(dest,{method:'POST',body:data})).ok)throw Error('Transfer failed');
        }
        return q;
      },{frame,layers,dest,mode});
      rows[frame]=row;
      if(mode!=='pose'){
        const r=spawnSync(join(work,'proof'),[join(out,frame),...camera,layers.indexOf(amazon?'falcata':'thighs'),layers.indexOf('calves')],{env:{...process.env,OMP_NUM_THREADS:'3'},input:mesh,stdio:['pipe','inherit','inherit']});
        if(r.status!==0)throw r.error||Error('Raster failed at '+frame);
      }

      console.log(new Date().toISOString(),id,frame,JSON.stringify(row));
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(join(out,'index.json'),JSON.stringify({clips,camera,rows}));
    sink.close();
  }finally{await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
