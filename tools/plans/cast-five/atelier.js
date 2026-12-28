// The original tok93 skin, joint lengths, pose timings, lighting and base.
// Equipment is modelled in joint-local millimetres, then batched to metres.
async function sculpt(T,role){
  const {skin,hair,dye,grip,face}=costume;
  const rig=window.TOK93LIB(T);
  const look={hs:'bald',bs:'none',skin,hair,cloth:dye};
  const api=role.shield?await newHuman(T,{...FIGHTERS[1],look}):
    await rig.createToken({res:.0045,body:{frame:'athlete',face2:1,grip:{R:'hilt',L:'hilt'},handle:grip}});
  if(api.baked||api.bodyBaked)throw Error('Expected source rig');
  if(!role.shield)api.apply({look,gear:{}});
  const {B}=api,b=B.rig.bones,k=dressTools(T);
  B.group.traverse(m=>{if(m.isMesh&&m!==B.body)m.visible=false});
  B.kit.setHarness(false);
  B.body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
  stoneBase(T,api,k,true);
  aulusBoots(T,api);
  for(const side of ['L','R'])b['k'+side].getObjectByName('Greave '+side).removeFromParent();
  if(face!=null)soldierHead(T,api,face,{skin,hair});
  const actor={role,api,side:1,profile:FIGHTERS[1],grip};
  actor.right=mountCast(T,api,'R','handItem',grip.R.tilt);
  if(role.shield){
    // Keep the actual bar gripped in the fingers. Thraex carries a
    // centre-grip Thracian shield, so the round shield and arm strap stay hidden.
    actor.left=b.wL.children.find(m=>m.userData.shieldPart==='handle');
    actor.left.visible=true;
    actor.left.userData.layer='handItem';
    actor.board=new T.Group();
    actor.board.userData.layer='handItem';
    b.wL.add(actor.board);
  }else actor.left=mountCast(T,api,'L','handItem',grip.L.tilt);
  const fit=(joint,label,draw,end)=>{
    const g=new T.Group();b[joint].add(g);
    if(end)g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),b[end].position.clone().normalize());
    rivalDetails(T,g,k,label,draw);
    return g;
  };
  const tube=(p,m,r,rb,y,h)=>k.add(p,new T.CylinderGeometry(r,rb,h,32),m,0,y);
  const band=(p,m,r,y,w)=>k.add(p,new T.TorusGeometry(r,w,6,36).rotateX(Math.PI/2),m,0,y);
  const tools={...k,fit,tube,band};
  outfit(T,actor,tools);
  // Group zero shares a single depth buffer with group one at stock draw.
  api.turn.traverse(m=>{if(m.userData.layer&&m.userData.layer!=='handItem')m.userData.layer='base'});
  return actor;
}

function positionActor(T,hero,frame,changed=false){
  const {api,right,left,grip}=hero;
  // The trident drives low to put the long point at the ribs. Shorter
  // blades carry the fist higher through contact on the same footwork.
  const lift=Number(frame)?duelSample([[0,[0]],[47,[0]],[51,[1]],[54,[1]],[61,[0]],[66,[0]]],+frame)[0]:0;
  const posed=lift && costume.lift?{...hero,api:{...api,specPose(spec){
    if(spec.h?.R)spec.h.R[1]+=lift*costume.lift;
    return api.specPose(spec);
  }}}:hero;
  const {ok,wrists,clash}=hero.board||hero.role.id==='varinius'||hero.role.id==='cato'||hero.role.id==='trajan'||hero.role.id==='damnatio'?combatPose(T,hero,frame,changed):castPose(T,posed,frame);
  if(!ok||!(clash<=.015)||wrists.some(([x,y])=>!(Math.abs(x)<=15&&Math.abs(y)<=10)))
    throw Error('Anatomy '+frame+' '+JSON.stringify({ok,clash,wrists}));
  const V=(...p)=>new T.Vector3(...p);
  const matrix=m=>m.toArray().filter((_,i)=>i%4!==3).map(v=>+v.toFixed(5));
  const m=left.matrixWorld,axis=i=>V().setFromMatrixColumn(m,i);
  const normal=axis(0),up=axis(1);
  const board=new T.Matrix4().makeBasis(up.clone().cross(normal),up,normal);
  board.setPosition(V().setFromMatrixPosition(m).addScaledVector(normal,.11));
  if(hero.swing)hero.swing(frame);
  const mounts={R:matrix(right.matrixWorld),L:matrix(m),shield:matrix(hero.board?.matrixWorld||board)};
  const item=hero.sling||right,hand=item.localToWorld(V()),tip=item.localToWorld(V(...costume.tip));
  if(!(tip.y>0&&Math.abs(hand.distanceTo(tip)-Math.hypot(...costume.tip))<.0001))throw Error('Tip '+frame);
  return {mounts,wrists,clash,tip:tip.toArray().map(n=>+n.toFixed(4))};
}

function bindings(T,k,cuff,trim,leg,accent){
  const {fit,tube,band,ball,patch,seam,leather,gild,sin,cos,TAU}=k;
  for(const sd of ['L','R']){
    const sign=sd==='L'?1:-1;
    fit('e'+sd,'Braided wraps',p=>{
      for(let j=0;j<6;j++){
        const y=-63-j*34,r=71-j*5;
        tube(p,j%3?cuff:trim,r,r-4,y,39);
        band(p,leather,r,y+15,2.7);
        if(!j||j===5)band(p,accent,r,y+10,3);
        ball(p,gild,sign*r,y,0,4);
      }
    },'w'+sd);
    fit('k'+sd,'Caliga ties',p=>{
      tube(p,leather,54,50,-365,88);
      for(const d of [-1,1]){
        const strap=(u,v)=>{
          const a=d*v*TAU*1.52,r=49+23*v+7*sin(v*3);
          return [r*sin(a),-389+263*v+u*23,-12+(r+10)*cos(a)];
        };
        patch(p,leg,3,65,strap);seam(p,leather,2,v=>strap(0,v),52);
      }
      tube(p,leg,77,76,-119,24);band(p,accent,77,-114,2.4);
    },'a'+sd);
  }
}

// Belt, cloth and purse ride on the pelvis, never on a screen-facing layer.
function skirt(k,color,shadow,hem,purse=false){
  const {fit,patch,seam,sin,cos,TAU,ball,leather,gild,edge,bronze}=k;
  fit('pe','Pleated skirt',p=>{
    const folds=(u,v)=>{
      const a=TAU*u,r=8*sin(17*a+v)+3*cos(29*a-v);
      return [(176+56*v+r)*sin(a),79-238*v+51*v*sin(a)**2+6*v*sin(a*7),
        (150+45*v+r)*cos(a)+14*v];
    };
    patch(p,color,132,13,folds);
    for(const t of [.89,.96])seam(p,t===.89?shadow:hem,4,u=>folds(u,t),130,true);
    {
      const tail=(u,v)=>[(u-.5)*(146-36*v)+22*v-8,
        14-v*(243-52*Math.abs(u-.5))+9*v*sin(u*7),
        190+39*v+10*sin(u*16+v)-38*(u-.5)**2];
      patch(p,color,34,12,tail);
      for(const u of [0,1])seam(p,hem,4,t=>tail(u,t),18);
      for(const v of [.89,.96])seam(p,gild,3,t=>tail(t,v),32);
    }
    const belt=(u,v)=>[(205-31*v)*sin(TAU*u),19+94*v+7*sin(u*TAU),(191-33*v)*cos(TAU*u)];
    patch(p,leather,80,5,belt);
    for(const v of [.05,.95])seam(p,bronze,6,u=>belt(u,v),68,true);
    for(let j=0;j<18;j++)ball(p,gild,...belt(j/18,.48),7);
    ball(p,bronze,0,62,187,60,44,16);ball(p,edge,0,62,198,40,34,12);
    ball(p,shadow,0,62,206,27,23,10);ball(p,gild,0,62,214,14,13,6);
    if(purse){
      ball(p,shadow,194,9,104,58,77,51);ball(p,leather,205,26,118,57,53,54);
      ball(p,bronze,218,11,168,15,15,8);ball(p,gild,219,11,174,9,9,6);
    }
  });
}

function puttees(k,dyed,plain,trim){
  const {fit,tube,band,leather}=k;
  for(const side of ['L','R'])fit('k'+side,'Padded lower leg',p=>{
    for(let j=0;j<10;j++){
      const y=-65-31*j,r=89-3.8*j;
      tube(p,j%3?plain:dyed,r,r-3,y,34);
      band(p,leather,r,y+14,3);
      if(j===0||j===9)band(p,trim,r,y+8,3);
    }
  },'a'+side);
}
function underHelmet(api,face){
  const head=api.B.rig.bones.he.getObjectByName('Soldier face'+face);
  const h=head.geometry.attributes.position;
  for(let i=0;i<h.count;i++){
    const x=h.getX(i),y=h.getY(i)-.119,z=h.getZ(i)+.006;
    const w=Math.max(1,Math.hypot(x/.105,Math.max(0,y)/.128,z/.126));
    if(y>-.05&&w>1)h.setXYZ(i,x/w,.119+y/w,z/w-.006);
  }
  head.geometry.computeVertexNormals();
}

// Drive the elbow and the wrist from the same shoulder after the spine and
// feet have settled. All vectors are in the figure's frame, never the camera.
function combatPose(T,hero,frame,changed){
  const {api,right,role,profile,grip,left}=hero,b=api.B.rig.bones;
  const V=(...p)=>new T.Vector3(...p);
  const diagonal=frame.startsWith('d');
  if(diagonal)frame=frame.slice(1);
  const key=frame[0],i=Number(frame.slice(1)),phase=Number(frame);
  const sample=rows=>Number.isFinite(phase)?duelSample(rows,phase):rows[0][1];
  const walk=key==='w'?Math.cos(i*Math.PI/4):0;
  const hit=key==='h'?Math.sin(i*Math.PI/7):0;
  const step=key==='l'?Math.sin(i*Math.PI/5):key==='p'||key==='s'?Math.sin(i*Math.PI/7):0;
  const settle=key==='g'?Math.sin(i*Math.PI/5):0;
  const [brace,yielding]=sample([[0,[0,0]],[11,[.21,0]],[15,[.62,0]],[18,[.95,0]],
    [20,[1,0]],[21,[1,.36]],[23,[.87,1]],[26,[.71,.68]],[30,[.22,.15]],[35,[0,0]],[72,[0,0]]]);
  const [draw,drive]=sample([[0,[0,0]],[36,[0,0]],[45,[.94,0]],[47,[1,0]],
    [49,[.43,.28]],[51,[0,.87]],[52,[0,1]],[53,[0,1]],[54,[0,.94]],[56,[0,.71]],
    [59,[0,.36]],[63,[0,.07]],[67,[0,0]],[72,[0,0]]]);
  const targets={},shield=!!hero.board;
  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  const posed={...api,specPose(spec){
    if(!spec.h?.L)return api.specPose(spec);
    // Adjacent corners are farther apart. Advance the lead foot, sink
    // into the front knee and drive the shoulder. Leave the plinth planted.
    if(diagonal){
      const k=sample([[47,[0]],[49,[.25]],[51,[.8]],[52,[1]],[53,[1]],[54,[.91]],
        [56,[.65]],[59,[.36]],[61,[.19]],[63,[.06]],[66,[0]]])[0];
      spec.f.L[1]+=95*k;
      spec.p[2]+=195*k;spec.p[1]-=48*k;
      spec.j.sp[0]+=5*k;spec.j.ch[0]+=4*k;spec.j.ne[0]-=7*k;
      spec.h.R[0]+=65*k;spec.h.R[1]-=47*k;spec.h.R[2]+=287*k;
    }
    if(role.id==='cato')veteranStep(spec,phase,diagonal,changed);
    api.specPose(spec);
    function reach(sd,upper,fore,thumb){
      const s=b['s'+sd],e=b['e'+sd],w=b['w'+sd];
      const origin=api.turn.worldToLocal(s.getWorldPosition(V()));
      const u=V(...upper).setLength(e.position.length()),f=V(...fore).setLength(w.position.length());
      spec.h[sd]=origin.add(u).add(f).multiplyScalar(1000).toArray();
      spec.hp[sd]=u.sub(f).toArray();
      targets[sd]=thumb;
    }
    if(shield)shieldTrack(spec,reach,{changed,walk,hit,step,settle,brace,yielding,draw,drive,sample,targets});
    else if(role.id==='damnatio')slingerTrack(reach,{phase,walk,hit,step,settle,brace,yielding,draw,drive});
    else if(role.id==='trajan')hunterTrack(reach,{phase,walk,hit,step,settle,brace,yielding,draw,drive});
    else if(role.id==='cato')veteranTrack(spec,reach,{phase,diagonal,changed,walk,hit,step,settle,brace,yielding,draw,drive,sample,targets});
    else{
      // A free hand protects the throat and ribs, retracting inside the
      // dagger's line. The elbow travels with the hip on the lunge.
      reach('L',[.29+.05*drive,-.89+.29*brace,.47+.33*brace-.075*drive+.12*walk+.06*step],
        [-.46-.14*brace-.09*drive,.54+.38*brace+.11*drive-.12*walk+.10*draw+.06*settle,.90-.07*drive-.07*hit],
        [-.42,1,-.06]);
      reach('R',[-.39+.03*drive,-.87+.25*drive,-.13-.57*draw+1.18*drive-.13*walk],
        [-.16+.41*drive,.24-.48*drive-.16*draw-.13*hit,1],[-.18+.24*drive,1,.35]);
    }
    return api.specPose(spec);
  },align(sd,opts){
    if(sd==='R'&&targets.roll!=null)opts={tf:[targets.roll,...opts.tf.slice(1)]};
    api.align(sd,targets[sd]?{tf:targets[sd]}:opts);
  }};
  let pivot=0;
  switch(key){
    case 'w':matchWalk(posed,1,i/8,profile);break;
    case 'h':matchHit(posed,1,i/7,profile);break;
    case 'l':matchLaunch(posed,i/5,profile);break;
    case 'g':matchStance(posed,i/10,profile);break;
    case 'p':case 's':pivot=matchPlant(posed,i/7,key==='p'?45:0,profile);break;
    default:duelPose(posed,1,phase);
  }
  if(shield)seatShield(T,hero,{brace,drive,draw,hit,yielding,walk});
  api.turn.rotation.y=pivot*Math.PI/180;
  api.turn.updateMatrixWorld(true);
  checkMount(T,api,'R',right,grip.R.tilt);
  checkMount(T,api,'L',left,grip.L.tilt,shield);
  return {ok:api.elbows().anatOk,wrists:Object.values(api.wrists()).map(w=>[w.flex,w.dev]),clash:api.clash().worst.depth};
}
