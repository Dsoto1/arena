// Antique tunics with a separate garment mask. One offline rig for
// each of the same six spectator looks. Cr100 still owns the allegiance
// colours, four directions, head/seat anchors and audience interaction.
'use strict';
const {resolve,join}=require('node:path'),fs=require('node:fs'),{runInThisContext}=require('node:vm');
const {spawnSync}=require('node:child_process'),{createCanvas}=require('@napi-rs/canvas');
const [aulus,plans,tmp,look]=process.argv.slice(2).map((p,i)=>i<3?resolve(p):Number(p));
const root=resolve(__dirname,'../../../..'),output=join(tmp,'sheets','s'+look+'-');
const load=(path,transform=x=>x)=>runInThisContext(transform(fs.readFileSync(path,'utf8')),{filename:path});

async function bake(){
  globalThis.window=globalThis;
  globalThis.document={createElement:()=>createCanvas(256,256)};
  for(const f of ['three93','tok93'])load(resolve(aulus,'../../../../assets/'+f+'.js'));
  load(join(root,'src/board/311-v100anim.js'),s=>s.slice(s.indexOf('const AN100L='),s.indexOf('/* ANIM100_LIB:END')));
  for(const f of ['figure','fighters','visage','rival'])load(join(aulus,f+'.js'));
  for(const f of ['mesh','portrait'])load(join(plans,'soldier',f+'.js'));
  load(join(root,'tools/art/crowd100/crowd100.js'),s=>s.slice(s.indexOf('const HP0'),s.indexOf('const SHADE')).replaceAll('export ',''));
  const {look:style,toga}=SPEC_LOOKS[look];
  const T=THREE93,api=await TOK93LIB(T).createToken({res:.009,body:{ath:.65,fem:!!style.fem}});
  api.apply({look:{...style,hs:'bald',bs:'none',noHarness:true},gear:{}});
  const {B}=api,{kit,rig}=B,{GI}=kit;
  api.baseG.visible=false;
  B.group.traverse(m=>{if(m.isMesh)m.visible=m===B.body||m.name==='sandals'});
  B.body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});
  if(style.fem){
    // The female body is created by rig92 already. Fit only the portrait
    // to it. Two different hair dyes and bindings at the same attachment.
    load(join(plans,'cast2b/tullia.js'),s=>s.slice(0,s.indexOf('  // Reshape around')).replace('function sculptTullia','function civilianHead')
      +s.slice(s.indexOf('  geometry.computeVertexNormals();')).replace('0xd6996e',String(parseInt(style.skin.slice(1),16)))
        .replace('n=>surface(n,.66)','(n,i)=>surface(new T.Color("'+style.hair+'").multiplyScalar(.44+.31*i),.66)'));
    civilianHead(T,api,dressTools(T));
  }else{
    soldierHead(T,api,0,style);
    if(style.bs==='full'||style.bs==='goatee'){
      rig.bones.he.getObjectByName('Soldier face0').visible=false;
      soldierHead(T,api,1,style);
    }
  }
  api.turn.traverse(m=>{delete m.userData.layer});
  const ink=look===3?0xa22b29:look===5?0x204f75:look===2?0x925024:0x672620;
  const wool=0xfff6e6,gold=0xf9bd64,trim=look===1?0x35514e:ink;
  const shell=(name,mask,shade,puff,label)=>{
    const piece=kit.shellFrom(name,mask,(p,v,g)=>{
      const c=new T.Color(shade(p,v,g));
      return c.multiplyScalar(.83+.11*Math.sin(p[0]*115+p[1]*10+p[2]*39)+.06*Math.cos(72*p[0]-21*p[1])).toArray();
    },puff,{mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.82})});
    piece.userData.ink.visible=false;
    piece.userData.layer=label||'base';
  };
  const hem=style.fem?.475:.607;
  shell('tunic',([x,y,z],g)=>{
    if(g===GI.T)return Math.min(y-hem,1.54-y);
    if(g===GI.LL||g===GI.LR)return y-hem;
    if(g===GI.AL||g===GI.AR)return Math.min(.354-Math.abs(x),y-1.27);
    return -1;
  },()=>wool,([x,y,z])=>.015+.004*Math.sin(97*x+y*11)+.028*Math.max(0,1.1-y),'cloth');
  const edge=(x,y)=>Math.abs(x)-.096-.012*Math.sin(y*13);
  shell('clavi',([x,y,z],g)=>g===GI.T?Math.min(y-1.04,1.55-y,.023-Math.abs(edge(x,y))):-1,
    ([x,y])=>Math.abs(edge(x,y))>.014?gold:trim,.022);
  shell('belt',([x,y,z],g)=>g===GI.T?.041-Math.abs(y-1.065+.11*x):-1,
    ([x,y])=>Math.abs(y-1.065+.11*x)>.025?gold:0x522b14,.029);
  if(toga||style.fem||look===4){
    const border=(x,y)=>y-.91-1.17*(x+.212);
    shell('mantle',([x,y,z],g)=>{
      if(g===GI.AL)return y-1.2;
      return g===GI.T?Math.min(1.55-y,y-.83,.118-Math.abs(border(x,y))):-1;
    },([x,y])=>Math.abs(border(x,y))>.08?ink:(toga?0xeedebe:0xe49941),
    ([x,y])=>.038+.008*Math.cos(78*border(x,y)));
  }
  const rows={};
  for(const [name,spec,kind] of SPEC_ROWS){
    api.setPose(api.specPose(spec));
    api.turn.updateMatrixWorld(true);
    const pos=k=>rig.bones[k].getWorldPosition(new T.Vector3());
    const seat=pos('hL').lerp(pos('hR'),.5);seat.y-=.1;
    const head=pos('he');head.y+=.186;
    rows[name]={anchor:kind==='s'?seat.toArray():[0,0,0],head:head.toArray(),kind};
    const data=Buffer.from(soldierMesh(T,api,['base','cloth']));
    const q=spawnSync(join(tmp,'render37'),[output+name,170,'-',1],{input:data,stdio:['pipe','inherit','inherit'],
      env:{...process.env,OMP_NUM_THREADS:'1'}});
    if(q.status!==0)throw q.error||Error('Crowd '+look+' '+name);
    console.log(look,name);
  }
  fs.writeFileSync(output+'anchors.json',JSON.stringify(rows));
}
bake().catch(e=>{console.error(e.stack);process.exitCode=1});
