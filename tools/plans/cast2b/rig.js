// Hand axes are defined by the same joints that carve the holes in the
// fingers. Local +Y runs up the shaft and +X is the sharpened edge.
function mountCast(T,api,sd,key,tilt){
  const {pivot,knuckles,thumb}=gripFrame(T,sd,false),r=tilt*Math.PI/180;
  const shaft=knuckles.clone().multiplyScalar(Math.cos(r)).addScaledVector(thumb,Math.sin(r));
  const edge=knuckles.clone().projectOnPlane(shaft).normalize();
  const g=new T.Group();
  api.B.rig.bones['w'+sd].add(g);
  g.userData.layer=key;g.position.copy(pivot);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(edge,shaft,edge.clone().cross(shaft)));
  return g;
}
async function makeCast(T,id){
  const amazon=id==='tullia',side=amazon?0:1,profile=FIGHTERS[side];
  const grip={R:amazon?{radius:18,tilt:80}:{radius:16,tilt:55},L:{radius:14,tilt:55}};
  const rig=window.TOK93LIB(T);
  const api=await rig.createToken({res:.0045,body:{frame:'athlete',face2:1,grip:{R:'hilt',L:'hilt'},handle:grip}});
  if(api.baked||api.bodyBaked)throw Error('Expected the authored rig');
  const look={hs:'bald',bs:'none',skin:amazon?'#d6996e':'#a86642',hair:amazon?'#651d10':'#1d1310',cloth:amazon?'#cc4413':'#aa650e'};
  api.apply({look,gear:{}});
  const {B}=api;
  B.group.traverse(m=>{if(m.isMesh&&m!==B.body)m.visible=false});
  B.kit.setHarness(false);
  B.body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
  B.body.userData.layer='body';
  const kit=dressTools(T);
  stoneBase(T,api,kit,true);
  const right=mountCast(T,api,'R',amazon?'axe':'trident',grip.R.tilt);
  const left=amazon?mountCast(T,api,'L','falcata',grip.L.tilt):null;
  if(amazon){sculptTullia(T,api,kit);dressAmazon(T,api,kit);castAxe(T,right,kit);castFalcata(T,left,kit)}
  else{dressRetiarius(T,api,kit);castFork(T,right,kit)}
  return {api,profile,grip,side,right,left};
}

// Use the studio foot, spine, shoulder and impact tracks. The lead arm
// counters the cut with a blade, or stays free to cover the trident hand.
function castPose(T,hero,frame){
  const {api,side,profile,grip,right,left}=hero;
  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  const n=Number(frame),i=Number(frame.slice(1)),walk=frame[0]==='w'?Math.cos(i*Math.PI/4):0;
  const sample=keys=>Number.isFinite(n)?duelSample(keys,n):keys[0][1];
  const [chop,high,parry]=sample([[0,[0,0,0]],[11,[0,.4,0]],[15,[0,1,0]],[20,[1,0,0]],[23,[1,0,0]],[33,[0,0,0]],[42,[0,0,0]],[50,[0,0,1]],[53,[0,0,1]],[64,[0,0,0]]]);
  const [draw,thrust]=sample([[0,[0,0]],[38,[0,0]],[46,[1,0]],[47,[1,0]],[52,[0,1]],[54,[0,1]],[58,[0,.48]],[66,[0,0]]]);
  const V=(...p)=>new T.Vector3(...p);
  const targets={};
  const posed={...api,specPose(spec){
    if(!spec.h?.L)return api.specPose(spec);
    api.specPose(spec);
    const b=api.B.rig.bones;
    function reach(sd,upper,fore,thumb){
      const s=b['s'+sd],e=b['e'+sd],w=b['w'+sd];
      const origin=api.turn.worldToLocal(s.getWorldPosition(V()));
      const u=V(...upper).setLength(e.position.length()),f=V(...fore).setLength(w.position.length());
      spec.h[sd]=origin.add(u).add(f).multiplyScalar(1000).toArray();
      spec.hp[sd]=u.sub(f).toArray();
      targets[sd]=thumb;
    }
    if(!side){
      // Open the neutral guard so the blade and the axe clear her
      // face in front view. Keep the studio arc for the downward cut.
      const spread=Number.isFinite(n)?duelSample([[0,[1]],[6,[1]],[11,[0]],[31,[0]],[35,[1]],[42,[1]],[49,[0]],[61,[0]],[67,[1]]],n)[0]:1;
      spec.h.R[0]-=138*spread;
      spec.hp.R[0]-=.6*spread;
      reach('L',[.47+.25*chop,-.86+.53*parry,.26+.4*high+.58*parry-.54*chop+.16*walk],
        [.23-.91*parry+.14*chop,.29+.19*parry+.1*high-.64*chop,1],
        [.47-1.4*parry,1,-.04]);
    }else{
      reach('R',[-.40+.32*thrust,-.87+.33*thrust,-.14-.59*draw+1.1*thrust-.13*walk],
        [-.19+.37*thrust,.19-.94*thrust-.18*draw,1],[-.24+.37*thrust,1,.52]);
      reach('L',[.5,-.77+.44*chop,.44+.45*chop-.79*thrust+.15*walk],
        [-.64-.44*chop,.35+.63*chop-.74*thrust,1],[0,1,.25]);
    }
    return api.specPose(spec);
  },align(sd,opts){api.align(sd,targets[sd]?{tf:targets[sd]}:opts)}};
  let pivot=0;
  switch(frame[0]){
    case 'w':matchWalk(posed,side,i/8,profile);break;
    case 'h':matchHit(posed,side,i/7,profile);break;
    case 'l':matchLaunch(posed,i/5,profile);break;
    case 'g':matchStance(posed,i/10,profile);break;
    case 'p':case 's':pivot=matchPlant(posed,i/7,frame[0]==='p'?45:0,profile);break;
    default:duelPose(posed,side,n);
  }
  api.turn.rotation.y=pivot*Math.PI/180;
  api.turn.updateMatrixWorld(true);
  api.tulliaHair?.(frame);
  checkMount(T,api,'R',right,grip.R.tilt);
  if(left)checkMount(T,api,'L',left,grip.L.tilt);
  const pt=(g,x,y,z=0)=>g.localToWorld(V(x,y,z)).toArray().map(k=>+k.toFixed(4));
  const clash=api.clash().worst.depth,ok=api.elbows().anatOk;
  const wrists=Object.values(api.wrists()).map(w=>[w.flex,w.dev]);
  return {clash,ok,wrists,hand:pt(right,0,0),tip:pt(right,side?0:.18,side?1.19:.438),
          butt:pt(right,0,side?-.69:-.195),left:left&&pt(left,.065,.665)};
}
