// A37. Offline only. Reads source rigs from the Aulus and Soldier studies.
const {resolve,join}=require('node:path'),fs=require('node:fs');
const {runInThisContext}=require('node:vm'),{spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=resolve(__dirname,'../../../..'),atelier=join(root,'tools/plans/cast-five');
const [aulus,plans,tmp,...filter]=process.argv.slice(2).map((x,i)=>i<3?resolve(x):x);
const roles=[{id:'decimus',cls:'soldier'},{id:'tullia',cls:'amazonia'},{id:'don',cls:'slave'},
  ...require(join(atelier,'roles.json'))];
const sheets=join(tmp,'sheets');
const walkers=Array.from({length:8},(_,i)=>['walk'+i,'w'+i,255,64]);
// The city carries every direction. In the yard the soldier and hero
// share a training clock and face each other along the court diagonal.
function schedule({cls,id}){
  const pair=cls==='soldier'?32:cls==='hero'?2:0;
  const strike=cls==='amazonia'?['11','17','21','24','27']:['42','47','51','52','56'];
  const rows=[['idle0','0',255,pair?'-':-10],...walkers,['idle1','g2',0,-10],['lift','0',0,-9],['flex','0',0,-7],
    ['hit0','h2',0,15],['hit1','h4',0,15],
    ...strike.map((key,i)=>['atk'+i,key,pair,id==='trajan'?59:70]),['kneel','0',0,44]];
  if(pair)rows.push(['idle0','0',0,-10],['brace','20',pair,'-'],['give','22',pair,'-']);
  return rows;
}
async function bake(){
  fs.mkdirSync(sheets,{recursive:true});
  if(filter.length!==1)throw Error('Pass one name per invocation to keep rig memory bounded.');
  globalThis.window=globalThis;
  globalThis.document={createElement:()=>require('@napi-rs/canvas').createCanvas(256,256)};
  const load=f=>runInThisContext(fs.readFileSync(f,'utf8'),{filename:f});
  const role=roles.find(r=>r.id===filter[0]);assert(role);
  const {id,cls}=role;
  const game=fs.readFileSync(join(root,'src/board/311-v100anim.js'),'utf8');
  for(const f of ['three93','tok93'])load(resolve(aulus,'../../../../assets/'+f+'.js'));
  runInThisContext(game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END')));
  const scripts=(folder,keys)=>keys.map(k=>join(folder,k+'.js'));
  for(const path of [
    ...scripts(aulus,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire',
      'grip-check','rival','duel','match-walk','match-stride']),
    ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
    ...(id==='decimus'?scripts(plans,['soldier/soldier']):
      id==='don'||id==='tullia'?scripts(join(plans,'cast2b'),['weapons',...(id==='don'?['retiarius']:['tullia','amazon'])]):
      scripts(atelier,['atelier',id])),
    join(__dirname,'pose.js')
  ])load(path);
  const actor=await costume37(THREE93,role);
  for(const [name,frame,mask,yaw] of schedule(role)){
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue;
    const data=Buffer.from(pose37(THREE93,actor,{name,frame,id,menu:yaw!=='-'}));
    const run=spawnSync(join(tmp,'render'),[join(sheets,cls+'-'+name),mask,yaw,0],{input:data,stdio:['pipe','inherit','inherit'],
      env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'2'}});
    if(run.status!==0)throw run.error||Error(id+' '+name);
    console.log(cls,name);
  }
}
bake().catch(e=>{console.error(e);process.exitCode=1});
