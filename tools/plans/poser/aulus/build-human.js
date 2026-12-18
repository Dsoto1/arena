// Both fitted costumes share one Studio skeleton, skin and socket setup.
// Never mutate a cached stock token. A stale body would have the wrong fist.
async function newHuman(T,profile=FIGHTERS[0]) {
  const rig=window.TOK93LIB(T);
  const opts={res:profile.res,body:{frame:'athlete',face2:1,grip:{R:'hilt',L:'bar'},
    handle:{R:{...profile.grip},L:{radius:11,tilt:90}}}};
  const api=await rig.createToken(opts);
  const {B}=api;
  if(api.baked || api.bodyBaked) throw Error('Stale figure');
  const look={hs:'bald',bs:'none',...profile.look};
  api.apply({look,gear:{}});
  B.group.traverse(m=>{if(m.isMesh&&m!==B.body)m.visible=false});
  // The stock round blank supports both shield reliefs. Gameplay uses
  // profile.shield and keeps its own durability and rules.
  const gear={wR:{t:profile.style,k:profile.weapon},wL:{t:'round',k:'achilles'}};
  api.apply({look,gear,pose:api.standFor(gear)});
  B.group.traverse(m=>{if(m.name.endsWith('_ink'))m.visible=false});
  B.kit.setHarness(false);
  B.body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
  if(profile.beard){
    aulusStance(api);
    aulusVisage(T,api);
  }
  return api;
}

// A short training tunic exposes the shoulder, elbow, knee and ankle bends.
function trainingKit(T,api){
  const {patch,seam,surface,TAU,sin,cos}=dressTools(T), hip=api.B.rig.bones.pe;
  const kilt=new T.Group();
  hip.add(kilt);
  const linen=surface(0xe4c69b),red=surface(0x821913),hide=surface(0x492118);
  const cut=(u,t)=>{
    const a=u*TAU,f=.009*sin(a*28+t)+.003*cos(a*19+t*2);
    return [(.152+.128*t+f)*sin(a),.111-.335*t+.009*t*sin(a*5),
      (.128+.111*t+f)*cos(a)-.033*t*sin(a)+.028*t];
  };
  patch(kilt,linen,200,20,cut);
  for(const v of [.92,.955])seam(kilt,red,.003,u=>cut(u,v),192,true);
  patch(kilt,hide,96,5,(u,t)=>[(.166+.016*t)*sin(u*TAU),.13-.063*t,(.144+.012*t)*cos(u*TAU)]);
  return kilt;
}

function checkSkin(api,T){
  const m=api.B.body, {skinWeight:w,skinIndex:k,position:p}=m.geometry.attributes;
  m.skeleton.update();
  let maxError=0;
  const v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    const total=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);
    maxError=Math.max(maxError,Math.abs(1-total));
    for(let j=0;j<4;j++)if(k.getComponent(i,j)>=m.skeleton.bones.length)throw Error('Invalid joint');
    m.getVertexPosition(i,v);
    if(!Number.isFinite(v.lengthSq())) throw Error('Invalid posed vertex');
  }
  if(!(maxError<.001))throw Error('Invalid skin weights');
  return {vertices:p.count,maxError};
}
