// Tullia Maxima. A fitted athletic build with the common bone lengths,
// centre of mass, knee axes and both hands in their original bind space.
// Portrait and diadem take their cues from ptokf81_amazonia.
function sculptTullia(T,api,kit) {
  const {B}=api, he=B.rig.bones.he;
  const {sin,cos,abs,PI}=Math, tau=2*PI;
  const {surface,add,ball,patch,seam,bronze,gild,edge}=kit;
  const bell=(x,w)=>Math.exp(-((x/w)**2));
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const geometry=B.body.geometry.clone(), pos=geometry.attributes.position;
  B.body.geometry=geometry;
  const ids=geometry.index.array,keep=[];
  for(let i=0;i<ids.length;i+=3){
    if(Math.min(pos.getY(ids[i]),pos.getY(ids[i+1]),pos.getY(ids[i+2]))<1.65)
      keep.push(ids[i],ids[i+1],ids[i+2]);
  }
  geometry.setIndex(keep);
  // Reshape around the deltoids and the axes of the two arm segments.
  // The hand blend is exactly zero before the wrist seam.
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=abs(x);
    if(y<.755||y>1.66)continue;
    const arm=smooth((a-.147)/.077)*smooth((y-.98)/.19);
    const shoulder=bell(y-1.44,.094),hip=bell(y-.94,.106),waist=bell(y-1.113,.119);
    const chest=bell(y-1.336,.154),neck=smooth((y-1.479)/.1);
    const width=1+.08*hip-.19*waist-.09*chest-.13*neck-.23*smooth((y-1.6)/.05);
    const depth=1+.04*hip-.12*waist-.06*chest-.12*neck-.25*smooth((y-1.6)/.05);
    const axis=.19+.425*Math.max(0,1.445-y),az=-.04+.015*smooth((y-1.18)/.26);
    const u=lerp(a*width,axis+.82*(a-axis)-.013*shoulder,arm);
    const v=lerp((z+.013)*depth-.013,az+.82*(z-az),arm);
    const weight=smooth((y-.76)/.102)*(1-smooth((a-.29)/.072)*(1-arm));
    pos.setXYZ(i,lerp(x,Math.sign(x)*u,weight),y-.008*shoulder*arm,lerp(z,v,weight));
  }
  geometry.computeVertexNormals();
  const group=(name,layer,parent=he)=>{
    const m=new T.Group();m.name=name;m.userData.layer=layer;parent.add(m);return m;
  };
  const head=group('Tullia portrait','head');
  head.scale.setScalar(.001035);head.position.set(0,-.018,.005);
  const hair=group('Auburn waves','hair',head);
  const tail=group('Bound fall','hair',hair);
  const V=(...args)=>new T.Vector3(...args);
  const skin=0xd6996e,amber=surface(0x905332),dark=surface(0x301513);
  const shades=[0x41191a,0x62211c,0x76281f,0x8b3223,0x9f4131,0xb55132].map(n=>surface(n,.66));
  const jade=surface(0x168b91,.25,.23), glint=surface(0xb3f8e1,.3,.26);
  const iris=surface(0x446055),ivory=surface(0xe2ceaf);
  // A varying ellipse with a narrow chin, wide zygoma and high temples.
  const planes=[
    [-4,4,70,67,69],[1,24,79,42,58],[10,37,82,6,47],[24,49,82,-26,29],
    [41,61,86,-65,10],[65,66,88,-90,-2],[83,72,88,-99,-5],[100,72,86,-103,-7],
    [122,72,90,-107,-9],[148,75,92,-108,-9],[167,74,85,-103,-10],
    [185,66,74,-95,-9],[202,54,52,-77,-10],[215,31,22,-51,-11],[221,1,-9,-13,-11]
  ];
  function slice(y){
    let i=0;
    while(i<planes.length-2&&y>planes[i+1][0])i++;
    const a=planes[Math.max(i-1,0)],b=planes[i],c=planes[i+1],d=planes[Math.min(planes.length-1,i+2)];
    const h=c[0]-b[0],t=(y-b[0])/h;
    return b.map((n,j)=>lerp(n,c[j],smooth(t))
      +h*t*(1-t)*((1-t)*(c[j]-a[j])/(c[0]-a[0])-t*(d[j]-b[j])/(d[0]-b[0])));
  }
  function face(x,y,pad=0) {
    const [,r,z,,mid]=slice(y),a=abs(x);
    const round=Math.sqrt(Math.max(0,1-(x/r)**2));
    const f=(u,v,w,h)=>bell(a-u,w)*bell(y-v,h);
    const nose=14*f(0,90,9,25)+12*f(0,77,11,10)+9*f(11,72,7,6);
    const orbit=-8*f(32,105,19,11)+5*f(29,117+.15*a,23,9)+4*f(8,118,6,13);
    const cheek=10*f(44,83,23,21)-1*f(46,61,14,12)+4*f(12,48,14,14)-1*f(6,31,9,4);
    return [x,y,mid+(z-mid)*round+(nose+orbit+cheek)*Math.min(1,round*2)+pad];
  }
  const skinMaterial=surface(0xffffff);skinMaterial.vertexColors=true;
  const colors=[],skinColor=new T.Color(skin),rose=new T.Color(0xba4a3c);
  const sculpt=patch(head,skinMaterial,88,76,(u,v)=>{
    const y=-4+225*v,[,r,,back,mid]=slice(y),a=tau*(u-.5),x=r*sin(a);
    const c=skinColor.clone();
    if(cos(a)>0){
      const f=(i,j,w,h)=>bell(abs(x)-i,w)*bell(y-j,h);
      c.lerp(rose,.32*f(43,80,25,11)+.25*f(3,76,13,10));
      c.multiplyScalar(1-.71*f(31,105,24,11)-.13*f(44,62,21,13)-.31*f(8,68,15,5)+.17*f(42,87,13,7));
    }
    colors.push(c.r,c.g,c.b);
    return cos(a)>0?face(x,y):[x,y,mid+(mid-back)*cos(a)];
  });
  sculpt.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  for(const s of [-1,1]){
    const eye=(u,v)=>[s*(14+34*u),101+4*u+sin(PI*u)**.74*lerp(-5.3,6.4,v),86-18*u*u+sin(PI*u)*(4+1.2*sin(PI*v))];
    patch(head,ivory,20,7,eye);
    ball(head,iris,s*30,104,87,6.2,5.7,2.5);
    ball(head,dark,s*30,104,88,3.7,4.2,2.4);
    ball(head,ivory,s*30-1.2,106,90,1.4);
    for(const top of [0,1]){
      patch(head,top?amber:surface(0xbc7951),28,5,(u,v)=>{
        const a=eye(u,top),b=face(a[0],a[1]+(top?7:-5));
        return a.map((q,i)=>lerp(q,b[i],v));
      });
      seam(head,top?dark:amber,top?1.65:.9,t=>eye(t,top),28);
    }
    patch(head,dark,22,4,(u,v)=>face(s*(9+48*u),116+10*u+4*sin(u*PI)-8*u**6+v*(1+6*sin(PI*u)**.5),1.6));
    ball(head,amber,s*10,69,face(10,69)[2],3.5,1.8,1.8);
    ball(head,surface(0xc18058),s*71,87,0,12,25,14);
    ball(head,amber,s*78,88,3,6,14,9);
    ball(head,gild,s*78,66,8,6,6,6);
    ball(head,jade,s*78,54,8,5,9,5);
  }
  const mouth=u=>45+1*cos(2*PI*u)-1.1*bell(u-.5,.1);
  for(const top of [0,1])patch(head,surface(top?0x862f28:0xc85b46),30,6,(u,v)=>{
    const h=sin(PI*u);
    return face((u-.5)*52,mouth(u)+h*v*(top?7:-8),h*(3.2+4*sin(PI*v)));
  });
  seam(head,dark,1,u=>face((u-.5)*52,mouth(u),3.6*sin(PI*u)),30);
  // Paired auburn waves sweep back from a centre part to a high tie.
  // Each curl is an asymmetric section, with its own tapered highlight ridge.
  function lock(parent,points,width,shade,slender=false){
    const spline=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    const n=slender?10:19;
    const frames=spline.computeFrenetFrames(n,false);
    const at=(u,v,lift=0)=>{
      const i=Math.round(u*n);
      const r=width*(.012+sin(u*PI)**.48)*(1.38-.76*u)+lift;
      return spline.getPointAt(u)
        .addScaledVector(frames.normals[i],r*sin(v*tau))
        .addScaledVector(frames.binormals[i],r*.81*cos(v*tau)).toArray();
    };
    patch(parent,shades[shade],n,slender?5:8,at);
    if(!slender)for(const v of [.12,.49,.78]){
      patch(parent,shades[Math.min(5,shade+1)],n,3,(u,w)=>at(u,v+.086*w+.13*u,.39));
    }
  }
  const hairRoot=a=>-.43+.62*cos(a)+.23*Math.max(0,cos(a))-.12*bell(sin(a),.21)+.037*sin(a*7);
  const scalp=(a,b,r=0)=>[(83+r)*sin(a)*cos(b),132+(101+r)*sin(b),-9+(112+r)*cos(a)*cos(b)];
  patch(hair,shades[1],72,20,(u,v)=>scalp(tau*u,lerp(hairRoot(tau*u),PI/2,v),3));
  for(const s of [-1,1]){
    // Forward and side sweeps cover the cap all the way to the gather.
    for(let i=0;i<11;i++){
      const q=i/10,a=s*(.02+.16*i),start=hairRoot(a)+.03;
      const guide=[
        scalp(a,start,3),
        scalp(a+.23*s,start+.31,17),
        scalp(a+.62*s,start+.63,19),
        [(72+17*q)*s,234-84*q,-15-80*q],
        [(39+38*q)*s,225-51*q,-91-42*q],
        [s*7,185,-142]
      ];
      lock(hair,guide,17-(i%4),1+(i%3));
      const fine=guide.map(([x,y,z],j)=>[x+3*s,y+6*(j>0),z+8*(j<3)]);
      lock(hair,fine,4,3+(i%2),true);
    }
    for(let i=0;i<6;i++){
      const a=s*(1.73+i*.257),q=i/5;
      lock(hair,[scalp(a,hairRoot(a),1),scalp(a,.18,7),[s*(86-58*q),166,-102-32*q],[s*9,195,-136]],17,1+i%3);
    }
    // Fine curls by the ears, with a loose end curling away from the jaw.
    lock(hair,[[s*48,187,63],[s*76,156,41],[s*80,122,33],[s*67,78,47],[s*78,39,36],[s*70,22,20]],10,2);
    lock(hair,[[s*56,177,59],[s*82,143,38],[s*79,95,39],[s*89,75,24],[s*81,51,18]],5,3,true);
    lock(hair,[[s*77,136,-29],[s*91,81,-40],[s*83,32,-53],[s*109,-8,-54],[s*108,-37,-74]],13,2);
  }
  // Narrow ridges in the part turn over the skull into the topknot.
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const a=i/6;
    lock(hair,[
      [s*(3+32*a),153+37*a,93-11*a],
      [s*(8+33*a),215+16*a,64-15*a],
      [s*(14+38*a),245+9*sin(i*2),19-15*a],
      [s*(19+34*a),243+13*a,-43],
      [s*(15+21*a),218,-103],
      [s*3,183,-137]
    ],14-i*.8,[1,3,2,2,3,2][i]);
  }
  // Blue glass, a gold bezel and chased leaves, like the printed miniature.
  const diadem=group('Syracusan diadem','head',head);
  for(const s of [-1,1]){
    const band=(u,v)=>{
      const a=u*1.69;
      return [s*105*sin(a),134+23*sin(a*1.3)+13*v,121*cos(a)-9+5*sin(a)];
    };
    patch(diadem,bronze,36,3,band);
    for(const v of [0,1])seam(diadem,gild,3,u=>band(u,v),28);
    for(let i=0;i<6;i++){
      const [x,y,z]=band(.13+.135*i,.55);
      const leaf=ball(diadem,i%2?gild:edge,x,y,z,6,15,5);
      leaf.rotation.set(-.42,0,s*.94);
    }
  }
  ball(diadem,gild,0,137,114,19,24,7);
  ball(diadem,jade,0,138,119,14,19,7);
  ball(diadem,glint,-4,146,125,3.5);
  // A gathered fall, weighted toward the back, fans out in overlapping
  // locks with separated tips. Shape is conserved under secondary motion.
  tail.position.set(0,185,-132);
  ball(hair,shades[0],0,190,-120,52,53,48);
  for(let i=0;i<3;i++){
    const hoop=add(hair,new T.TorusGeometry(53-i,5,6,28),i===1?bronze:gild,0,193+i*4,-128-i*8);
    hoop.rotation.x=.42;
  }
  ball(hair,gild,0,249,-118,11,7,11);
  ball(hair,jade,0,252,-118,7,7,7);
  for(let i=0;i<24;i++){
    const q=(i%8-3.5)/3.5,row=Math.floor(i/8),shift=sin(i*13.1),len=393+83*row+58*cos(11*i);
    const path=[
      [12*q,6,-3*row],[44*q,32+11*row,-56-12*row],
      [75*q+17*shift,-21+14*row,-101-27*row],
      [86*q+11*shift,-len*.26,-88-42*row],
      [100*q-24*shift,-len*.48,-70-51*row-22*shift],
      [104*q+26*shift,-len*.68,-96-45*row+13*shift],
      [103*q+35,-len*.87,-110-53*row-22*shift],
      [107*q+33+39*shift,-len,-74-49*row]
    ];
    lock(tail,path,22+4*shift,[1,2,2,3,1,3,2,1][(i+row)%8]);
    if(i%2)lock(tail,path.map(([x,y,z],j)=>[x+13*shift,y-8,z-9-j*1.4]),5,4,true);
  }
  // Deterministic phase sampling keeps mirrored views and cached poses in
  // sync. Tilt toward world gravity, then add the lag of the start or cut.
  api.tulliaHair=key=>{
    he.updateWorldMatrix(true,false);
    const gravity=V(0,-1,0).transformDirection(he.matrixWorld.clone().invert());
    const frame=String(key),phase=frame[0],i=Number(frame.slice(1)),k=Number(frame);
    const gait=phase==='w'?sin(i*PI/4):0;
    const swing=Number.isFinite(k)?bell(k-21,3.9)-.49*bell(k-16,3.8):0;
    const drag=phase==='l'?smooth(i/5):phase==='w'?1:phase==='s'||phase==='p'?1-smooth(i/6):0;
    const hit=phase==='h'?sin(i*PI/7):0;
    tail.rotation.set(Math.max(-.06,Math.min(.28,-.52*gravity.z+.12*drag+.05*gait*gait-.055*hit)),
      -.16*gait-.24*swing,Math.min(.42,Math.max(-.42,.52*gravity.x+.14*gait+.29*swing)));
  };
}
