const vm=require('vm'),fs=require('fs'),path=require('path'),{spawn}=require('node:child_process'),sharp=require('sharp');
const {createCanvas}=require('@napi-rs/canvas');
const {T}=process.env, root=path.resolve(T,'../../../..');
const ink=(s,f)=>vm.runInThisContext(s,{filename:f||'script.js'});
const source=(file)=>ink(fs.readFileSync(file,'utf8'),file);
globalThis.window=globalThis;globalThis.document={createElement(){return createCanvas(256,256)}};


(async()=>{
const start=performance.now();
for(const f of ['three93','tok93'])source(path.join(root,'assets',f+'.js'));
const game=fs.readFileSync(path.join(root,'src/board/311-v100anim.js'),'utf8');
ink(game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END')));
for(const f of ['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','motion','match-mesh','match-walk','match-stride','match-cape'])source(path.join(T,f+'.js'));
source(path.join(__dirname,'poses.js'));
globalThis.duel=await arenaDuel(THREE93);
globalThis.stockRoundGuard=setRoundGuard;
for(const f of ['bash','dodge','injury','masks','bake','plans'])source(path.join(__dirname,f+'.js'));
globalThis.setRoundGuard=resolveSupport;
Object.assign(globalThis,{fs,sharp,spawn});
fs.mkdirSync('frames',{recursive:true});
const {living,primary,defeat}=woundPlans();
const list=[...living,...primary,...defeat];
console.log('Ready after',performance.now()-start,'ms');
const chosen=process.argv[2];
const jobs=chosen?list.filter(([s,m,n])=>[s,m,n].join('-').startsWith(chosen)):list;
if(!jobs.length)throw Error('No clips match '+chosen);
await bake(jobs);
})().catch(err=>{console.error(err);process.exitCode=1});
