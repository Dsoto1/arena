// Damnatio • the home-game record is augmented by 315 at startup.
// Keep the charcoal sash and collar of the original. The iron galea
// and Belt I follow the digital loadout.
const costume={skin:'#ca8860',hair:'#714321',dye:'#504b48',face:0,
  grip:{R:{radius:13,tilt:38},L:{radius:14,tilt:55}},tip:[0,-.046,0]};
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
  // Retention loop in the fingers. The two moving cords, pouch and stone
  // are drawn through that same hand mount in sling.js.
  rivalDetails(T,right,k,'Slingsman finger loop',p=>{
    tube(p,leather,12,12,0,88);
    for(const y of [-43,43])k.band(p,rope,12,y,3);
  });
}

// Load the back leg, raise the throwing elbow outside the helmet and
// lead with it. After the release, let the hand cross down past the ribs.
function slingerTrack(reach,{phase,walk,hit,step,settle,brace,yielding,draw,drive}){
  const track={
    42:[[-.55,-.73,-.42],[-.46,.49,.87]],
    45:[[-.72,-.19,-.87],[-.52,.85,.19]],
    47:[[-.8,.10,-.78],[-.45,.94,-.06]],
    49:[[-.92,.44,-.04],[-.24,1,-.28]],
    51:[[-.67,.46,.58],[-.14,1,.07]],
    52:[[-.47,.46,.79],[-.11,.60,.88]],
    53:[[-.35,.11,.97],[.15,.21,1]],
    54:[[-.19,-.28,.96],[.41,-.24,.91]],
    56:[[-.05,-.63,.78],[.79,-.38,.55]],
    59:[[-.17,-.78,.58],[.58,-.28,.84]],
    61:[[-.33,-.91,.37],[.08,-.13,.98]],
    63:[[-.41,-.93,.06],[-.15,.18,.97]]
  };
  const [u,f]=track[phase]||[[-.43,-.87+.23*brace,-.06+.39*brace-.18*walk],
    [-.08,.27+.33*brace+.1*walk-.18*hit+.05*settle,.97]];
  reach('R',u,f,[-.35,1,.14]);
  reach('L',[.47+.10*drive,-.83+.46*draw+.22*brace,.46+.54*draw-.74*drive+.17*walk+.06*step],
    [-.48+.51*drive,.42+.35*brace-.32*draw+.16*drive-.09*walk+.09*hit,.88-.16*drive],
    [-.19,1,0]);
}
