// A costume finishes the mounted weapon and shield, head and fabric.
// Body construction, lower armor, boot contacts and pose lifecycle are shared.
function dressAxeman(T,api,profile) {
  const gear=aulusArms(T,api,.107,profile.pad);
  attire(T,api,gear.shield,profile.pad,true);
  finishBronze(T,gear);
  aulusPatina(api,true);
  return gear;
}
async function buildFighter(T,profile) {
  const api=await newHuman(T,profile);
  aulusCuirass(T,api,profile.style==='axe');
  aulusBoots(T,api);
  const dress={axe:dressAxeman,sword:dressSwordsman}[profile.style];
  const gear=dress(T,api,profile);
  api.B.setOutline(0);
  return {profile,api,...gear,weapon:gear[profile.style]};
}

// Render the two posed models in one depth buffer. Each plinth is 0.8 of
// a tile, at the same 30 degree elevation as the game's isometric camera.
async function arenaDuel(T) {
  const fighters=[];
  for(const profile of FIGHTERS)fighters[profile.slot]=await buildFighter(T,profile);
  const [{api,axe,shield},foe]=fighters,{scene}=api;
  scene.add(foe.api.turn);
  const v=(...a)=>new T.Vector3(...a);
  const round=n=>+n.toFixed(4),xyz=p=>p.toArray().map(round);
  // Signed clearance from the face of a finite disc in its local frame.
  // The ray check in check-motion also measures the embossed surface.
  function contact(item,disc,pad) {
    const mat=disc.matrixWorld.clone().invert().multiply(item.matrixWorld);
    const p=item.geometry.attributes.position;
    let closest=Infinity,point,radius;
    const q=v();
    for(let i=0;i<p.count;i++){
      q.fromBufferAttribute(p,i).applyMatrix4(mat);
      const r=Math.hypot(q.x,q.y);
      const d=Math.max(r-.34,q.z-pad);
      if(d<closest){point=q.clone();closest=d;radius=r}
    }
    return {distance:round(closest),radius:round(radius),local:xyz(point),at:xyz(disc.localToWorld(point))};
  }
  function pose(frame,stock) {
    const stats=[];
    fighters.forEach(({api,axe,sword,shield},i)=>{
      const {turn,B}=api, bones=B.rig.bones;
      turn.position.setScalar(0);turn.rotation.y=0;
      turn.updateMatrixWorld(true);
      if(stock)api.setPose(api.specPose(AN100L.ROWS[stock[i][0]][stock[i][1]]));
      else duelPose(api,i,frame);
      turn.updateMatrixWorld(true);
      const arm=bones.wR.getWorldPosition(v()).sub(bones.eR.getWorldPosition(v())).normalize();
      const shaft=v(0,1,0).transformDirection((axe||sword).matrixWorld);
      const normal=v(0,0,1).transformDirection(shield.matrixWorld);
      const tip=(axe||sword).localToWorld(axe?v(.275,.393,0):v(0,.57,0));
      const feet=['L','R'].map(k=>xyz(bones['a'+k].getWorldPosition(v())));
      stats.push({tip:xyz(tip),normal:xyz(normal),arm:xyz(arm),shaft:xyz(shaft),feet,
        wrists:api.wrists(),elbows:api.elbows().anatOk,clash:api.clash().worst.depth});
      turn.rotation.y=(i?-1:1)*Math.PI/2;
      turn.position.x=(i?1:-1)*.5/DUEL.scale;
      turn.updateMatrixWorld(true);
    });
    return {frame,stats,cut:contact(axe,foe.shield,.015),counter:contact(foe.sword,shield,.063+.015)};
  }
  return {pose,scene,fighters};
}

// Fixed, shared orthographic projection. Opposite view rotates the pair
// as a unit, so the shield arm is visible without mirroring a hand.
function duelCamera(T,fight,w) {
  const {scene}=fight;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  const h=Math.round(w*.75);
  renderer.setSize(w,h);
  const cam=new T.OrthographicCamera(-2,2,1.5,-1.5,.01,30);
  const key=scene.children.find(l=>l.name==='Key');
  key.target.position.y=1;scene.add(key.target);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.003;
  key.shadow.bias=-.00013;
  key.castShadow=true;
  Object.assign(key.shadow.camera,{top:1.75,bottom:-1.75,left:-2,right:2,near:.4,far:15});
  scene.traverseVisible(m=>{
    if(m.isMesh){m.castShadow=true;m.receiveShadow=true}
  });
  const floor=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.ShadowMaterial({opacity:.23}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-3.2*1.85/32.5;
  floor.receiveShadow=true;
  scene.add(floor);
  return {
    view(reverse=false){
      const sign=reverse?-1:1;
      cam.position.set(0,6,sign*5*Math.sqrt(3));cam.lookAt(0,1,0);
      key.position.x=sign*3.6;key.position.z=sign*4.1;
      renderer.render(scene,cam);
      // Record the projected midpoint between bases in the renderer's own
      // pixels. Both camera plates then use the exact board scale at any zoom.
      const px=p=>{const a=p.project(cam);return [(1+a.x)*w/2,(1-a.y)*h/2]};
      const anchor=px(new T.Vector3(0,floor.position.y,0));
      return {url:renderer.domElement.toDataURL('image/webp',.94),anchor,w,h};
    },
    dispose(){renderer.dispose();renderer.forceContextLoss()}
  };
}
