'use strict';
// Offline bake: one fighter per fresh Node process. Inputs are trusted
// repository sources. See README for pinned checkouts and environment.
const {readFileSync}=require('node:fs');
const {join,resolve}=require('node:path');
const {runInThisContext}=require('node:vm');
const {createCanvas}=require('@napi-rs/canvas');
function loadScript(path,replace=s=>s){
  return runInThisContext(replace(readFileSync(path,'utf8')),{filename:path});
}
function scripts(where,files){for(const f of files)loadScript(join(where,f+'.js'))}
async function loadActor(id,opts={}){
  const {T,P,C}=process.env;
  const root=resolve(T,'../../../..'),cast=join(P,'cast2b'),soldier=join(P,'soldier');
  const extra=require(join(C,'roles.json')).find(r=>r.id===id);
  if(!extra&&!['don','tullia','decimus'].includes(id))throw Error('Unknown gladiator '+id);
  // Printed rigs and the existing Tullia axe/gladius pairing keep their own path.
  const refit=opts.fem===true&&(!!extra||id==='don');
  if(opts.fem===true&&id==='decimus')throw Error('Select the Tullia gladius rig for a female Soldier');
  globalThis.window=globalThis;
  globalThis.document={createElement:()=>createCanvas(256,256)};
  scripts(join(root,'assets'),['three93','tok93']);
  loadScript(join(root,'src/board/311-v100anim.js'),s=>s.slice(s.indexOf('const AN100L='),s.indexOf('/* ANIM100_LIB:END')));
  scripts(T,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','motion','match-mesh','match-walk','match-stride','match-cape']);
  scripts(soldier,['portrait','lorica']);

  const three=globalThis.THREE93;
  const colors={};
  for(const k of ['skin','hair','dye'])if(opts[k]!=null){
    if(!/^#[a-f0-9]{6}$/i.test(opts[k]))throw Error('Invalid '+k);
    colors[k]=opts[k];
  }
  // Parameterize the pinned studio's palette in memory before geometry is
  // merged. No game file changes, material lookup or pixel recoloring at runtime.
  const palette=(key,n)=>colors[key]?parseInt(colors[key].slice(1),16):n;
  const tint=(name,entry,change)=>loadScript(join(name,entry+'.js'),change);
  function amazonLayers(){
      tint(cast,'tullia',s=>s.replace('skin=0xd6996e','skin='+palette('skin',0xd6996e))
        .replace('n=>surface(n,.66)',colors.hair?
          '(n,i)=>surface(new T.Color("'+colors.hair+'").multiplyScalar(.28+.19*i),.66)':'n=>surface(n,.66)'));
      tint(cast,'amazon',s=>s.replaceAll('0xda4c0d',String(palette('dye',0xda4c0d))));
  }
  tint(cast,'rig',s=>s.replace('api.apply({look,gear:{}});',
    'Object.assign(look,'+JSON.stringify({skin:colors.skin,hair:colors.hair,cloth:colors.dye})+');api.apply({look,gear:{}});')
    // Don's costume reshapes the torso. Keep the original body for sculptTullia.
    .replace('dressRetiarius(T,api,kit);',refit?'':'dressRetiarius(T,api,kit);'));
  let actor,act;
  if(extra){
    scripts(C,['atelier']);
    const dye={varinius:'204c98',cato:'f4e6c9',thraex:'24754d',trajan:'733898',damnatio:'494543'}[id];
    tint(C,id,s=>{
      if(colors.dye)s=s.replaceAll('0x'+dye,'0x'+colors.dye.slice(1));
      // Do not apply the male slinger's waist shaping to the shared body.
      if(refit&&id==='damnatio')s=s.replace('const geo=api.B.body.geometry,','const geo=api.B.body.geometry.clone(),');
      return s;
    });
    Object.assign(costume,colors);
    actor=await sculpt(three,extra);
    actor.tip=costume.tip;
    act=frame=>positionActor(three,actor,frame);
  }else if(id==='decimus'){
    tint(soldier,'soldier',s=>s.replace('soldierTraits(T,api);','')
      .replace('skin:\'#c99a72\',hair:\'#2a1d14\',cloth:\'#832016\'','...faces[0],cloth:faces[0].dye||"#832016"')
      .replaceAll('0xbd251d',String(palette('dye',0xbd251d))));
    actor=await buildSoldier(three,[{skin:'#c99a72',hair:'#2a1d14',...colors}]);
    actor.right=actor.sword;
    actor.left=actor.api.B.rig.bones.wL.children.find(m=>m.userData.shieldPart==='handle');
    for(const child of actor.right.children)if(child.userData.layer==='pugio')child.visible=false;
    actor.side=1;
    actor.tip=[0,.57,0];
    actor.role={id,cls:'soldier',weapon:'gladius',shield:null,rig:'cassius'};
    act=frame=>poseSoldier(three,actor,frame);
  }else{
    const amazon=id==='tullia';
    scripts(cast,['weapons']);
    if(amazon){
      amazonLayers();
    }else{
      tint(cast,'retiarius',s=>s.replace("{skin:'#a86642',hair:'#201514'}",
        JSON.stringify({skin:colors.skin||'#a86642',hair:colors.hair||'#201514'}))
        .replaceAll('0xe0a326',String(palette('dye',0xe0a326))));
    }
    if(amazon&&opts.weapon==='gladius'){
      actor=await gladiatrix(three,colors);
      act=frame=>poseSoldier(three,actor,frame);
    }else{
      actor=await makeCast(three,id);
      actor.tip=amazon?[.19,.337,0]:[0,1.225,0];
      actor.role={id,cls:amazon?'amazonia':'slave',weapon:amazon?'axe':'trident',shield:null,rig:amazon?'aulus':'cassius'};
      act=frame=>castPose(three,actor,frame);
    }
  }
  const {api}=actor;
  if(refit){
    if(opts.weapon&&opts.weapon!==actor.role.weapon)throw Error('Unfitted weapon for '+id);
    amazonLayers();
    fitFemaleClass(three,actor);
  }
  api.baseG.visible=false;
  globalThis.hero=actor;
  const point=(obj,pt=[0,0,0])=>obj.localToWorld(new three.Vector3(...pt)).toArray();
  const field=require('./field.cjs');
  const gear=id==='trajan'?field.spear(three,actor):id==='damnatio'?field.sling(three,actor):null;
  const leftParts=api.B.rig.bones.wL.children.filter(m=>m.visible&&(m.userData.layer||m.userData.g102||m.userData.shieldPart));
  globalThis.equipActor=(R=true,L=true)=>{
    actor.right.visible=!!R;
    for(const obj of leftParts)obj.visible=!!(L&&actor.role.shield);
    if(actor.left)actor.left.visible=!!(L&&actor.role.shield);
    if(actor.board)actor.board.visible=!!(L&&actor.role.shield);
  };
  equipActor();
  globalThis.poseActor=(frame,options={})=>{
    frame=String(frame);
    const info=act(frame);
    if(refit&&extra)api.tulliaHair(frame); // Don's castPose calls it directly.
    const item=gear?gear(frame,options):{};
    equipActor(options.R,options.L);
    api.turn.updateMatrixWorld(true);
    const tip=point(actor.right,actor.tip);
    return {...info,...item,grip:point(actor.right),tip,
      left:actor.left&&point(actor.left),butt:actor.butt&&point(actor.right,actor.butt),
      release:item.loaded&&frame==='52'?tip:null};
  };
  return actor;
}
// Keep the class's bind-space hand sockets, true grip geometry, shield bar,
// board, attack and recovery. Replace the outfit and head on that same skeleton.
function fitFemaleClass(T,{api,right,left,board}){
  const keep=new Set([api.B.body]);
  for(const root of [api.baseG,right,left,board])root?.traverse(m=>keep.add(m));
  api.turn.traverse(m=>{if(m.isMesh&&!keep.has(m))m.visible=false});
  const kit=dressTools(T);
  sculptTullia(T,api,kit);
  dressAmazon(T,api,kit);
  const hair=api.tulliaHair;
  api.tulliaHair=frame=>{
    // These six kits use the second strike in the shared timeline. Offset
    // only the swing lag, keeping gravity, footfalls and hits on their keys.
    const n=Number(frame);
    hair(Number.isFinite(n)?(n>=42?n-31:0):frame);
  };
}

async function gladiatrix(T,colors){
  const profile={...FIGHTERS[1],look:{skin:colors.skin||'#d6996e',hair:colors.hair||'#651d10',cloth:colors.dye||'#cc4413'}};
  const api=await newHuman(T,profile),{B}=api,b=B.rig.bones;
  const kit=dressTools(T),sword=b.wR.children.find(m=>m.userData.w4?.k==='gladius');
  B.group.traverse(m=>{if(m.isMesh&&m!==B.body&&m!==sword)m.visible=false});
  B.kit.setHarness(false);
  stoneBase(T,api,kit,true);sculptTullia(T,api,kit);dressAmazon(T,api,kit);
  sword.rotateZ((profile.grip.tilt-15)*Math.PI/180);
  sword.userData.g102.q.copy(sword.quaternion);
  sword.material=kit.surface(0xffffff,.32,.29);sword.material.vertexColors=true;
  return {api,profile,side:1,right:sword,tip:[0,.57,0],role:{
    id:'tullia',cls:'soldier',rig:'cassius',weapon:'gladius',shield:null}};
}

function poseSoldier(T,{api:base,profile},frame){
  const b=base.B.rig.bones,V=(...xyz)=>new T.Vector3(...xyz);
  const walk=frame[0]==='w'?Math.cos(Number(frame.slice(1))*Math.PI/4):0;
  const hit=+frame>0?duelSample([[0,[0]],[47,[0]],[52,[1]],[54,[1]],[61,[0]],[66,[0]]],+frame)[0]:0;
  const api={...base,specPose(spec){
    if(!spec.h?.L)return base.specPose(spec);
    base.specPose(spec);
    // Lower the upper arm, then bring the fist inside the line of attack.
    const shoulder=base.turn.worldToLocal(b.sL.getWorldPosition(V()));
    const upper=V(.37,-.9,.35+.13*walk-.21*hit).setLength(b.eL.position.length());
    const fore=V(-.50,.5+.09*walk,.83-.27*hit).setLength(b.wL.position.length());
    spec.h.L=shoulder.add(upper).add(fore).multiplyScalar(1000).toArray();
    spec.hp.L=upper.sub(fore).toArray();
    return base.specPose(spec);
  },align(sd,o){base.align(sd,sd==='L'?{tf:[-.40,1,-.09]}:o)}};

  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  const i=Number(frame.slice(1));
  let pivot=0;
  switch(frame[0]){
    case 'w':matchWalk(api,1,i/8,profile);break;
    case 'h':matchHit(api,1,i/7,profile);break;
    case 'l':matchLaunch(api,i/5,profile);break;
    case 'g':matchStance(api,i/10,profile);break;
    case 'p':case 's':pivot=matchPlant(api,i/7,frame[0]==='p'?45:0,profile);break;
    default:duelPose(api,1,Number(frame));
  }
  api.tulliaHair?.(frame);
  api.turn.rotation.y=pivot*Math.PI/180;
}
module.exports={loadActor};
