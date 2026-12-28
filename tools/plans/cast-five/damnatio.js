// Damnatio • the home-game record is augmented by 315 at startup.
// Keep the charcoal sash and collar of the original. The iron galea
// and Belt I follow the digital loadout.
const costume={skin:'#ca8860',hair:'#714321',dye:'#504b48',face:0,
  grip:{R:{radius:13,tilt:38},L:{radius:14,tilt:55}},tip:[0,-.362,0]};
function outfit(T,actor,k){
  const {api,right}=actor;
  const {fit,surface,patch,seam,ball,line,TAU,sin,cos,add,leather,gild,bronze,tube}=k;
  const ash=surface(0x494543),coal=surface(0x211e1e),linen=surface(0xb99774),rope=surface(0xe2bd87);
  const iron=surface(0x5d6268,.4,.36),silver=surface(0xb5b3a9,.42,.3),brass=surface(0xbd894f,.38,.27);
  underHelmet(api,0);
  bindings(T,k,ash,coal,leather,iron);
  puttees(k,coal,ash,linen);
  // Hollow the waist slightly. Keep bone lengths and hand positions unchanged.
  const geo=api.B.body.geometry,pts=geo.attributes.position;
  for(let j=0;j<pts.count;j++){
    const x=pts.getX(j),y=pts.getY(j),z=pts.getZ(j);
    if(Math.abs(x)>.21||y<.93||y>1.36)continue;
    const amount=.105*Math.exp(-(((y-1.11)/.11)**2));
    pts.setXYZ(j,x*(1-amount),y,z*(1-.77*amount));
  }
  geo.computeVertexNormals();
  fit('he','Iron galea',p=>{
    const crown=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57);
      return [118*sin(a)*r,138+127*sin(v*1.57)-40*(1-cos(a))*r,139*r*cos(a)-8];
    };
    patch(p,iron,66,18,crown);
    for(const v of [0,.082])seam(p,v?coal:silver,5,u=>crown(u,v),68,true);
    for(let j=0;j<4;j++)seam(p,silver,4,v=>crown(j*.25,v),21);
    for(let j=0;j<14;j++)ball(p,brass,...crown(j/14,.129),5);
    for(const s of [-1,1]){
      ball(p,iron,s*109,84,-10,12,49,32);
      ball(p,brass,s*121,91,-10,7,15,14);
      for(let j=0;j<5;j++)ball(p,j%2?leather:bronze,s*(73+j*6),130-j*9,86-j*13,12,14,12);
    }
    ball(p,coal,0,263,0,23,7,25);
  });
  fit('pe','Grey folds and Belt I',p=>{
    const fold=(u,v)=>{
      const a=u*TAU,r=6*sin(a*19+v);
      return [(175+50*v+r)*sin(a),82-199*v+42*v*sin(a)**2,(150+34*v+r)*cos(a)+12*v];
    };
    patch(p,ash,95,12,fold);
    seam(p,coal,6,u=>fold(u,1),100,true);
    const tab=(u,v)=>[(u-.5)*(193-80*v)-36*v,13-v*(207+20*sin(6*u)),200+12*sin(u*14+v)+15*v];
    patch(p,ash,38,10,tab);
    for(const u of [0,1])seam(p,coal,4,t=>tab(u,t),18);
    const cinch=(u,v)=>[(204-35*v)*sin(TAU*u),23+83*v+7*sin(u*TAU),(192-31*v)*cos(TAU*u)];
    patch(p,coal,64,5,cinch);
    for(const v of [0,.96])seam(p,iron,6,u=>cinch(u,v),62,true);
    for(let j=0;j<15;j++)ball(p,brass,...cinch(j/15,.5),6);
    add(p,new T.BoxGeometry(100,57,18),brass,0,64,186);
    add(p,new T.BoxGeometry(68,31,14),leather,0,64,197);
    for(let j=0;j<3;j++)ball(p,iron,120+j*29,29,163-24*j,31,33,27);
  });
  fit('ch','Worn sash',p=>{
    const arc=new T.CatmullRomCurve3([[-32,-234,111],[5,-119,145],[81,24,155],[136,158,148],[148,262,97],
      [137,311,-13],[151,247,-112],[126,128,-151],[51,18,-140],[-32,-110,-132],[-83,-225,-96]]
      .map(x=>new T.Vector3(...x)));
    const fold=(u,v)=>{
      const r=arc.getPoint(v),n=arc.getTangent(v);
      const h=7*sin(29*u+v*6)+3*sin(12*u);
      return [r.x+(u-.5)*(143-37*sin(Math.PI*v)),r.y-12*(u-.5)-n.z*h,r.z+n.y*h];
    };
    patch(p,ash,46,48,fold);
    for(const u of [0,1])seam(p,coal,5,t=>fold(u,t),38);
    const collar=(u,v)=>[115*sin(TAU*u),253+37*v-15*cos(TAU*u),123*cos(TAU*u)];
    patch(p,iron,46,4,collar);
    for(const v of [0,1])seam(p,coal,5,t=>collar(t,v),50,true);
    ball(p,bronze,0,249,125,14);
    add(p,new T.TorusGeometry(24,6,7,27),silver,0,225,130);
  });
  const sling=actor.sling=new T.Group();
  right.add(sling);
  rivalDetails(T,right,k,'Sling grip',p=>tube(p,coal,13,13,0,112));
  sling.position.y=-.048;
  rivalDetails(T,sling,k,'Braided stone sling',p=>{
    for(const s of [-1,1]){
      const cord=t=>[s*(9+41*sin(Math.PI*t)),5-363*t,8*sin(TAU*t)];
      seam(p,leather,8,cord,34);
      seam(p,rope,4,t=>{const [x,y,z]=cord(t);return [x+4*cos(118*t),y,z+4*sin(118*t)]},95);
    }
    ball(p,leather,0,-362,0,68,53,35);
    ball(p,iron,0,-351,8,41,41,41);
    line(p,linen,7,[[-49,-315,0],[-44,-383,24],[0,-397,23],[44,-383,24],[49,-315,0]],17);

  });
  // Free hanging in guard and a single overhand wind-up for the throw.
  actor.swing=frame=>{
    const a=Number(frame);
    const angle=Number.isFinite(a)?duelSample([[0,[0]],[42,[0]],[45,[.55]],[47,[1.5]],[49,[3.04]],[51,[4.51]],
      [52,[4.93]],[54,[5.51]],[56,[5.9]],[59,[6.46]],[63,[6.38]],[66,[TAU]]],a)[0]:0;
    const swing=frame[0]==='w'?.36*sin(Number(frame.slice(1))*Math.PI/4):0;
    const aim=new T.Vector3(-.4,-cos(angle+swing),-sin(angle+swing)).normalize();
    sling.quaternion.copy(right.getWorldQuaternion(new T.Quaternion())).invert()
      .multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),aim));
    sling.updateMatrixWorld(true);
  };
}
