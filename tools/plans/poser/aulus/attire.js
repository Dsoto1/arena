// The cloak is tailored to this pose. Coordinates are in the chest frame.
function attire(T,api,shield,pad,fighting=false) {
  const {B}=api,bones=B.rig.bones;
  const kit=dressTools(T);
  const {TAU,sin,cos,add,surface,gild,edge,leather,disc,patch,seam}=kit;
  const p=bones.ch, dark=surface(0x4c0b0d), rim=surface(0xb63521);
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
  const a=new T.Color(0x420714),b=new T.Color(0xb42318);
  function cloth(w,h,at) {
    const m=patch(p,fabric,w,h,at),colors=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const t=at(i/w,j/h)[3];
      const c=a.clone().lerp(b,Math.max(0,Math.min(t,1)));
      colors.push(c.r,c.g,c.b);
    }
    m.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return m;
  }
  // The folds begin between the shoulder blades and flare downwind. The
  // doubled return at each edge exposes the darker lining along the hem.
  function fall(u,v) {
    const s=2*u-1, t=TAU*(9*u+.11*sin(13*u+4*v)+.25*v*(1-u));
    const f=sin(t)+.24*sin(t*2-.9),lift=Math.pow(1-u,6);
    const x=s*(.271+.347*v)+.026*sin(5*v+2*u)*v-.11*v*v+.026*cos(t)*v;
    const y=.275-.087*s*s-v*(1.353-.205*s*s-.317*lift)
       +v*v*(.038*sin(6*u+2)+.017*cos(t)+.015*sin(24*u));
    const z=-.174-.214*v-.09*sin(3.1*v)+(.121+.221*v)*s**4
       +(.02+.043*v)*f-.025*(1-v)*cos(8*u+v);
    return [x,y,z,(.41-.21*f)*(.73+.27*v)+.16*cos(3*v+9*u)];
  }
  const start=p.children.length;
  cloth(190,55,fall);
  for(const u of [0,1]) {
    seam(p,rim,.005,v=>fall(u,v),68);
    seam(p,dark,.004,v=>fall(u===0?.009:.991,v),68);
  }
  seam(p,rim,.004,u=>fall(u,1),180);
  // The back panel and its five piped edges share the same drape.
  if(fighting)for(const mesh of p.children.slice(start))mesh.userData.cape=true;
  // Fan pleats converge on one fibula. Each pair of control points describes
  // opposite edges of the cloth, starting at the clasp, crossing the shoulder
  // and finally folding into the back.
  // Ease the mantle behind the top of the disc. Work in the mounted shield
  // frame so the trim and the fabric return the same point at the rim.
  api.turn.updateMatrixWorld(true);
  const toDisc=new T.Matrix4().makeTranslation(0,0,-pad).multiply(shield.matrixWorld.clone().invert()).multiply(p.matrixWorld);
  const fromDisc=toDisc.clone().invert();
  let tucked=0;
  function tuck(r){
    const q=r.clone().applyMatrix4(toDisc),d=Math.hypot(q.x,q.y);
    if(d>=.382 || q.z<=-.026)return;
    const t=Math.min(1,(.382-d)/.035);
    q.z+=(-.026-q.z)*(t*t*(3-2*t));
    r.copy(q.applyMatrix4(fromDisc));
    tucked++;
  }
  function swag(pairs,folds,name) {
    const guides=[0,1,2].map(i=>new T.CatmullRomCurve3(pairs.map(row=>new T.Vector3(...row[i]))));
    function at(u,v) {
      const [A,M,C]=guides.map(c=>c.getPoint(u));
      const normal=guides[1].getTangent(u).cross(C.clone().sub(A)).normalize();
      const r=A.multiplyScalar((1-v)**2).addScaledVector(M,2*v*(1-v)).addScaledVector(C,v*v);
      const t=(folds*v+.086*sin(14*u+v*3)+.13*u)*TAU;
      const f=.76*sin(t)-.25*cos(2*t+.2)+.21*sin(3*t+.8+u*17);
      r.addScaledVector(normal,-(.003+.010*sin(Math.PI*u*.91))*f);
      r.y+=.008*sin(11*u+5*v)+.003*sin(37*u+23*v)+.002*cos(55*u-29*v);
      if(u>.69){
        const t=(u-.69)/.31;
        r.z+=.126*t*t;
        r.y-=.04*t*t;
      }
      tuck(r);
      return [...r.toArray(),.4+.38*f-.065*v+.1*cos(18*u+v*5)];
    }
    cloth(88,60,at).name=name;
    seam(p,rim,.004,u=>at(u,0),85);
    seam(p,dark,.004,u=>at(u,1),85);
    seam(p,rim,.002,u=>at(u,.97),85);
  }
  // In a fight, gather the left fold at the collar and pass it behind
  // the shoulder. The portrait's long front drape would trap the forearm
  // as the shield lifts. Both cuts share the fibula and back panel.
  swag(fighting?[
    [[-.15,.251,.182],[-.142,.223,.199],[-.15,.175,.182]],
    [[.02,.27,.113],[.017,.226,.226],[.017,.156,.201]],
    [[.087,.316,.073],[.125,.292,.174],[.132,.192,.159]],
    [[.103,.327,-.011],[.185,.333,.072],[.262,.308,.088]],
    [[.085,.324,-.088],[.197,.342,-.049],[.296,.293,-.087]],
    [[.03,.311,-.127],[.227,.303,-.211],[.321,.058,-.183]],
    [[-.07,.306,-.126],[.163,.202,-.317],[.13,-.044,-.304]],
    [[-.146,.272,-.109],[-.066,.131,-.288],[-.134,-.032,-.279]]
  ]:[
    [[-.15,.251,.182],[-.142,.223,.199],[-.15,.175,.182]],
    [[.02,.27,.113],[.017,.213,.268],[.017,.132,.214]],
    [[.087,.316,.073],[.18,.281,.232],[.19,.086,.259]],
    [[.103,.327,-.011],[.339,.314,.21],[.395,.032,.324]],
    [[.085,.324,-.088],[.389,.312,.024],[.466,.018,.147]],
    [[.03,.311,-.127],[.299,.291,-.237],[.319,-.025,-.136]],
    [[-.07,.306,-.126],[.163,.202,-.317],[.13,-.044,-.304]],
    [[-.146,.272,-.109],[-.066,.131,-.288],[-.134,-.032,-.279]]
  ],3.8,'Left mantle');
  swag([
    [[-.125,.241,.184],[-.146,.213,.19],[-.15,.197,.189]],
    [[-.074,.284,.089],[-.183,.291,.151],[-.234,.188,.14]],
    [[-.072,.312,.012],[-.192,.334,.024],[-.269,.226,.077]],
    [[-.077,.308,-.079],[-.227,.309,-.117],[-.289,.148,-.127]],
    [[-.015,.304,-.13],[-.196,.245,-.234],[-.253,.02,-.219]],
    [[.051,.295,-.15],[-.119,.181,-.311],[.011,-.035,-.309]]
  ],2.3,'Right mantle');
  // One continuous gathered panel covers the returns of both shoulder pieces.
  cloth(98,46,(u,v)=>{
    const s=u*2-1,t=TAU*(v*3.22+.09*sin(10*u+6*v));
    const f=sin(t)-.23*cos(2*t);
    return [(.238+.022*v)*s,.312-.083*s*s-v*(.379-.269*s*s)+.007*sin(13*u+v),
      -.159-.176*sin(1.62*v)**.63+s*s*(.086+.04*v)-.013*f,.41+.31*f-.12*v];
  });
  disc(p,-.139,.215,.202,.062).rotation.y=-.33;

  for(const side of ['L','R']) {
    const e=bones['e'+side],w=bones['w'+side];
    const axis=w.position.clone().normalize();
    for(let i=0;i<4;i++) {
      const point=w.position.clone().addScaledVector(axis,-.016-i*.018);
      const r=.041+i*.003;
      const band=add(e,new T.CylinderGeometry(r,r+.003,.022,32),i===1?leather:surface(0x65341d),...point.toArray());
      band.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
      band.rotateX(i%2?.1:-.07);
      add(band,new T.TorusGeometry(r+.001,.003,7,32).rotateX(Math.PI/2),i===3?edge:gild,0,.008,0);
    }
  }
  stoneBase(T,api,kit,true);
  humanLights(T,api);
  return tucked;
}

function humanLights(T,{scene}) {
  for(const l of scene.children.slice()) if(l.isLight)scene.remove(l);
  scene.add(new T.HemisphereLight(0xfde8d5,0xefab86,.58));
  function lamp(rgb,strength,x,y,z) {
    const l=new T.DirectionalLight(rgb,strength);
    l.position.set(x,y,z);scene.add(l);return l;
  }
  lamp(0xffedd6,2.89,3.6,5.4,4.1).name='Key';
  lamp(0xffcd8b,4.9,-3,4,-3);
  lamp(0xb3d7ff,.6,-4,1,3);
}

// Keep the original shield and axe dimensions. Darken the brass on exposed
// edges and break up the highlights on the lacquer with hammered patina.
function finishBronze(T,{axe,shield}) {
  for (const m of [axe,shield]) {
    const {position:p,color:c}=m.geometry.attributes;
    for(let i=0;i<c.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const wear=.93+.055*Math.sin(x*87+4*Math.cos(y*112))+.04*Math.cos(z*167-y*39);
      if(c.getX(i)>c.getZ(i)*1.3)c.setXYZ(i,.84*c.getX(i)*wear,.69*c.getY(i)*wear,.64*c.getZ(i)*wear);
      else if(m===shield)c.setXYZ(i,.8*c.getX(i),.63*c.getY(i),.62*c.getZ(i));
    }
    m.material.roughness=.59;
  }
}

// Cassius wears a short, square-cut sagum. The compact pleats leave room
// for his sword elbow. As on Aulus the piping belongs to the moving panel.
function cassiusMantle(T,api,kit){
  const {TAU,sin,cos,patch,seam,surface,ball,gild}=kit;
  const ch=api.B.rig.bones.ch;
  const wool=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});
  const binding=surface(0x5883ae,.66),silver=surface(0xb9cee0,.43,.25);
  const shade=new T.Color(0x0a1b42),light=new T.Color(0x2365a6);
  const start=ch.children.length;
  const fall=(u,v)=>{
    const s=2*u-1,t=TAU*(6*u+.095*sin(u*11+3*v)+.14*v*s);
    const fold=cos(t)+.18*cos(2*t+.54);
    const x=s*(.152+.269*v)+.012*v*sin(t)+.027*v*v;
    const y=.247-.043*s*s-v*(.887-.101*s*s)+.013*v*sin(t+.4);
    const z=-.219-.146*v-.062*sin(Math.PI*v)+.039*s**4+(.012+.029*v)*fold;
    return [x,y,z,.48-.31*fold+.08*sin(7*u-5*v)];
  };
  const w=144,h=52,colors=[];
  const panel=patch(ch,wool,w,h,fall);
  panel.name='Sagum';
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const t=fall(i/w,j/h)[3],c=shade.clone().lerp(light,t);
    // A repeated lozenge on the woven band between the two silver lines.
    if(j>=h-4){
      const d=Math.abs(j-h+2)/2+Math.abs(i%12-6)/6;
      c.lerp(d<.74?silver.color:binding.color,d<.74?.63:.22);
    }
    colors.push(c.r,c.g,c.b);
  }
  panel.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  for(const u of [0,1])seam(ch,binding,.006,v=>fall(u,v),48);
  seam(ch,silver,.006,u=>fall(u,.914),144);
  seam(ch,binding,.006,u=>fall(u,.965),144);
  seam(ch,silver,.006,u=>fall(u,1),144);
  for(const mesh of ch.children.slice(start))mesh.userData.cape=true;

  // Turn the wool over the collar under a pair of enamelled clasps.
  const blue=surface(0x19477d,.86);
  for(const side of [-1,1]){
    const path=new T.CatmullRomCurve3([
      [.109,.211,-.228],[.111,.292,-.143],[.117,.326,-.006],
      [.106,.288,.115],[.088,.204,.184]
    ].map(([x,y,z])=>new T.Vector3(x*side,y,z)));
    function tab(u,v){
      const p=path.getPoint(v);
      p.x+=side*(u-.5)*(.057+.017*cos(Math.PI*v));
      p.y+=.01*sin(4*Math.PI*u)-.012*u;
      return p.toArray();
    }
    patch(ch,blue,16,36,tab);
    seam(ch,binding,.004,v=>tab(.08,v),40);
    const x=.088*side;
    ball(ch,silver,x,.201,.184,.036,.036,.012);
    ball(ch,gild,x,.201,.194,.027,.027,.009);
    ball(ch,blue,x,.201,.20,.018,.018,.01);
  }
}
