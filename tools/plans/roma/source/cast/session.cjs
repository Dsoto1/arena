'use strict';
// One independent source rig per worker. Build-time only.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {loadActor}=require('./rig/actor.cjs');
const [id,tag=id,config='{}']=process.argv.slice(2);
const options=JSON.parse(config);
const source=name=>vm.runInThisContext(fs.readFileSync(path.join(process.env.LIMBS,name+'.js'),'utf8'),{filename:name+'.js'});
(async()=>{
 const start=Date.now();
 const h=await loadActor(id,options);
 globalThis.duel={fighters:[null,h]};
 source('injury');
 vm.runInThisContext(fs.readFileSync(path.join(__dirname,'rig/wounds.js'),'utf8'),{filename:'wounds.js'});
 console.log('ready',id,Date.now()-start);
 globalThis.tools={applyLimbMask,applyWeight,groundMesh,topple};
 for(;;){
  const file=process.env.JOB||'./draw.cjs';
  if(fs.existsSync(file)){
   try{
    delete require.cache[require.resolve(file)];
    for(const v of options.variants||[{tag,opts:options}])await require(file)(id,v.tag,v.opts);
    break;
   }catch(e){console.error(e.stack);if(!process.env.RETRY)throw e}
  }
  if(!process.env.RETRY)throw Error('No '+file);
  await new Promise(r=>setTimeout(r,6500));
 }
})().catch(e=>{console.error(e.message);process.exitCode=1})
