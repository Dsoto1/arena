const vm=require('vm'),fs=require('fs'),path=require('path'),{spawnSync}=require('node:child_process'),sharp=require('sharp');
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
const {weapon}=await buildFighter(THREE93,FIGHTERS[0]);
if(weapon.name!=='Vesper')throw Error('Unexpected axe');
const turn=new THREE93.Group();
turn.add(weapon);
weapon.position.set(0,0,0);
// Counter the board camera's 30 degree pitch for an undistorted side view.
// View right is +X. The greater local Y is, the higher it lands on the page.
weapon.rotation.set(-Math.PI/6,0,0);
weapon.scale.set(1,1,1);
const mesh=Buffer.from(matchMesh(THREE93,{turn,baseG:{userData:{}}}));
const size=240,ppm=200,anchor=158;
const cmd=spawnSync(process.env.RASTER||'../bare/raster',[size,ppm,anchor],{input:mesh,maxBuffer:1024*1024});
if(cmd.status!==0)throw Error(String(cmd.stderr));
const rgba=cmd.stdout;
let left=size,right=0,top=size,bottom=0;
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  if(!rgba[4*(size*y+x)+3])continue;
  left=Math.min(x,left);right=Math.max(x,right);
  top=Math.min(y,top);bottom=Math.max(y,bottom);
}
left-=2;top-=2;
const width=right-left+3,height=bottom-top+3;
const out=sharp(rgba,{raw:{width:size,height:size,channels:4}}).extract({left,top,width,height});
const point=(x,y)=>[size*.5-left+ppm*x,anchor-top-ppm*y].map(x=>+x.toFixed(4));
const meta={w:width,h:height,unit:1.70*ppm,grip:point(0,0),tip:point(.275,.393),eye:point(0,.393)};
await out.clone().png().toFile('axe.png');
const info=await out.clone().webp({lossless:true,effort:6}).toFile('axe.webp');
fs.writeFileSync('axe.json',JSON.stringify(meta)+'\n');
console.log(meta,info);
})().catch(e=>{console.error(e);process.exitCode=1});
