// A single fitted costume on the Studio skeleton, in rig92 metres.
// All geometry is local to the test figure. No changes to the shared model library.
function aulusDress(T, api) {
  const {B,scene,turn,baseG} = api, bones=B.rig.bones;
  api.setPose(api.specPose({
    p:[0,-114,10], f:{L:[242,235,16],R:[-246,-218,-36]},
    j:{pe:[0,-18,0],sp:[4,3,1],ch:[6,-4,2],ne:[-6,15,0],he:[-11,16,-3]},
    h:{R:[-461,1280,82],L:[271,1150,353]},
    hp:{R:[0.75,-1,-0.8],L:[1.2,-.87,1.37]}
  }));
  api.align('R',{tf:[-0.21,1,0]});
  api.align('L',{o:[.19,.09,1]});
  api.setPose(api.pose());
  turn.updateMatrixWorld(true);
  for(const l of scene.children.slice()) if(l.isLight) scene.remove(l);
  scene.add(new T.HemisphereLight(0xffefdf,0xe9ad8c,0.91));
  function lamp(rgb, strength, x,y,z) {
    const l=new T.DirectionalLight(rgb,strength);
    l.position.set(x,y,z); scene.add(l); return l;
  }
  lamp(0xffebcc,2.57,-4,5,4).name="Key";
  lamp(0xffdda8,3.2,2,3,-3);
  lamp(0xc2dbff,0.76,4,1,3);

  // Keep the generated masks for cloth, hair and sandals. Smooth lighting
  // replaces the four-band toon ramp. Reuse all weights and sculpted gear.
  const ramp = new T.DataTexture(Uint8Array.from({length:128},(_,i)=>Math.round(255*Math.max(0,i/63.5-1))),128,1,T.RedFormat);
  ramp.magFilter=ramp.minFilter=T.LinearFilter;
  ramp.needsUpdate=true;
  B.group.traverseVisible(m=>{
    if(!m.isMesh) return;
    if(m.name.endsWith('_ink')) {m.visible=false; return;}
    if(m.material.isMeshToonMaterial) m.material.gradientMap=ramp;
    if(m.name==='s8_merged'){
      m.material=new T.MeshStandardMaterial({color:0xc1977f,vertexColors:true,side:T.DoubleSide,roughness:0.47,metalness:0.25});
    }
    if(m.name==='body') m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:0.83});
  });

  const kit=dressTools(T);
  const {TAU,sin,cos,surface,bronze,gild,edge,leather,oxblood,sand,madder,red,add,ball,line,patch,seam,disc}=kit;


  // A woven mantle. Pleats spread towards a diagonal double hem.
  // The shoulder yoke follows the chest. The hanging cloth is tailored to this guard pose.
  const cloak=(u,v)=>{
    const a=2*u-1, phi=TAU*(5*u+.16*v+.07*cos(8*u));
    const w=.164+.253*v-.054*sin(Math.PI*v);
    const rest=[a*w-.115*v*v-.009*sin(phi),
      1.406-1.137*v+.094*a*v+.045*v*cos(11*u)+.043*v*sin(3*phi/5)-.068*a*a*(1-v),
      -.137-.324*v-.075*sin(Math.PI*Math.min(1,v*2.5))+.068*a+.038*a*a+(.025*sin(phi)*(1+.98*v)+.011*sin(2*phi)+.031*cos(8*v+2*a))*Math.min(1,8*v)];
    // Start each fold inside the collar. Let it fall under gravity from there.
    if (v>=.1) return rest;
    const joint=cowl(.5-.127*a,.79);
    const start=B.group.worldToLocal(chest.localToWorld(new T.Vector3(...joint)));
    return start.lerp(new T.Vector3(...rest),Math.sqrt(v/.1)).toArray();
  };
  const chest=bones.ch;
  // Bunched folds gathered by a sun brooch over the right clavicle.
  const cowl=(u,v)=>{
    const a=TAU*u, t=cos(a);
    const fold=.008*sin(19*v+6*u);
    return [(.102+.169*v+fold)*sin(a),
      .337-.138*v*v-.067*Math.max(0,t)*(.46+v*.51)+.034*sin(a)*v+fold,
      .003+(.117+.064*v+fold)*t];
  };
  patch(B.group,madder,96,32,cloak);
  for(const v of [.96,.986]) seam(B.group,v>.98?oxblood:gild,.004,u=>cloak(u,v),100);
  for(const u of [0,1]) seam(B.group,oxblood,.009,v=>cloak(u,v));
  patch(chest,red,84,26,cowl);
  seam(chest,madder,.012,u=>cowl(u,1),72,true);
  seam(chest,gild,.003,u=>cowl(u,.95),72,true);
  disc(chest,-.123,.216,.174,.052).rotation.y=-.42;
  // Stepped shoulder plates, open below the arm. The overlap keeps the
  // silhouette from breaking at the armpit in the shield-side view.
  for (const side of ['R','L']) {
    const sign=side==='R'?-1:1;
    const guard=new T.Group();
    bones['e'+side].add(guard);
    guard.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),bones['w'+side].position.clone().normalize());
    add(guard,new T.CylinderGeometry(.076,.046,.193,20),leather,0,-.153,0);
    for(const [y,r] of [[-.058,.077],[-.247,.048]]) {
      add(guard,new T.CylinderGeometry(r,r,.017,24),leather,0,y,0);
    }
    const cuff=(u,v)=>{
      const t=u*TAU;
      const r=.077-.03*v+.003*cos(12*t);
      return [r*cos(t),-.058-.189*v+.008*cos(t)*v,r*sin(t)];
    };
    patch(guard,bronze,48,5,cuff);
    for(const v of [.01,.105,.91,1]) seam(guard,gild,.005,u=>cuff(u,v),40,true);
    for(let i=0;i<8;i++) ball(guard,edge,...cuff(i/8,.18),.005);
    const cap=bones['s'+side];
    const frame=new T.Group();
    cap.add(frame);
    frame.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),bones['e'+side].position.clone().normalize());
    for(let i=0;i<3;i++){
      const plate=(u,v)=>{
        const a=(u-.5)*3.37;
        const t=.40+i*.42+v*.47;
        const r=.119*sin(t)+.01-.006*i;
        return [sign*(r*cos(a)+.009), .102*cos(t)-.011*i-.009+.025*cos(2*a)*v, r*sin(a)];
      };
      patch(frame,i===0?oxblood:bronze,32,9,plate);
      seam(frame,gild,.005,u=>plate(u,1),28);
      if(i!==0)for(const u of [.08,.25,.5,.75,.92])ball(frame,edge,...plate(u,.65),.006);
    }
  }

  // Roman pteruges. Individual straps follow the spread of the thighs.
  const pe=bones.pe;
  const wrap=B.group.getObjectByName('loincloth');
  wrap.visible=false; // the visible skirt replaces the red exercise wrap
  patch(pe,oxblood,84,6,(u,v)=>{
    const a=u*TAU;
    return [(.164+.122*v)*sin(a)-.012*v,.084-.25*v,(.14+.082*v)*cos(a)+.078*v*sin(a)+.049*v];
  });
  for(let k=0;k<18;k++) {
    const theta=k*TAU/18;
    function strap(u,v){
      const a=theta+(u-.5)*.337, dx=sin(a), dz=cos(a);
      const dy=.305+.013*cos(2*theta)+.012*cos(5*theta);
      return [(.178+.133*v)*dx-.012*v+.004*sin(11*theta)*v, .118-v*dy+.013*v**5*Math.abs(2*u-1),
        .15*dz+(.097*v+.006*v*sin(7*theta))*dz+.078*v*dx+.049*v+.008*sin(Math.PI*u)];
    }
    patch(pe,k%2?oxblood:leather,7,8,strap);
    const trim=(v)=>seam(pe,gild,.004,u=>strap(u,v),6);
    trim(.9);trim(.96);
    ball(pe,gild,...strap(.5,.81),.012);
  }
  // Soft lining inside the leather plates, rolled top edge of the belt.
  patch(pe,leather,72,3,(u,v)=>[(.177-.056*v)*sin(TAU*u),.134+.008*v,(.148-.057*v)*cos(TAU*u)]);
  for(const h of [.062,.138]){
    seam(pe,gild,.006,u=>[.175*sin(TAU*u),h,.148*cos(TAU*u)],40,true);
  }
  patch(pe,leather,64,3,(u,v)=>[.175*sin(TAU*u),.065+.069*v,.148*cos(TAU*u)]);
  disc(pe,0,.108,.16,.042);
  for(const side of [-1,1]) for(let n=1;n<=6;n++){
    const a=.44*side*n;
    ball(pe,gild,.18*sin(a),.10,.154*cos(a),.011);
  }

  // Layered leather over the ankle and a rolled bronze lip on each greave.
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const a=bones['a'+side],k=bones['k'+side];
    const sleeve=(u,v)=>{
      const t=u*TAU;
      return [sign*.014*(1-v)+(.053+.025*v)*sin(t),-.377+.32*v,
        -.027*(1-v)+(.059+.033*v)*cos(t)];
    };
    for(const v of [.025,.061,.81,.92]) seam(k,v===.81?leather:gild,v===.81?.012:.006,u=>sleeve(u,v),24,true);
    patch(k,bronze,30,10,(u,v)=>{
      const [x,y,z]=sleeve(u,v);
      return [x,y,z+.007*Math.cos(4*u*TAU)+.009*v];
    });
    seam(k,gild,.005,v=>{const [x,y,z]=sleeve(0,v);return [x,y,z+.019]});
    disc(k,0,-.055,.109,.046);
    add(a,new T.CylinderGeometry(.055,.063,.115,18),leather,0,.01,0);
    for(let n=0;n<3;n++) {
      add(a,new T.TorusGeometry(.059,.008,6,25),n===2?gild:oxblood,0,n*.034-.024,.004).rotation.x=1.53+.19*cos(n*3);
    }
    ball(a,leather,.009*sign,-.078,.051,.069,.022,.133);
    for(const z of [.056,.104]) seam(a,leather,.012,u=>[.009*sign+.061*cos(u*Math.PI),-.061+.05*sin(u*Math.PI),z],14);
  }

  stoneBase(T,api,kit);
}

function dressTools(T){
  const TAU=2*Math.PI, {sin,cos}=Math;
  const surface=(color,r=.78,m=.06)=>new T.MeshStandardMaterial({
    color,roughness:r,metalness:m,side:T.DoubleSide
  });
  const bronze=surface(0x9c5420,.42,.35), gild=surface(0xe6a547,.36,.3);
  const edge=surface(0xffcf6a,.32,.24), leather=surface(0x472218);
  const oxblood=surface(0x7e2515), sand=surface(0x907958);
  const madder=surface(0x881417), red=surface(0x9d1713);
  function add(parent,geo,material,x=0,y=0,z=0) {
    const obj=new T.Mesh(geo,material);
    obj.position.set(x,y,z);
    parent.add(obj); return obj;
  }
  const ball=(p,mat,x,y,z,rx,ry=rx,rz=rx)=>add(p,new T.SphereGeometry(1,12,9).scale(rx,ry,rz),mat,x,y,z);
  function line(p,mat,r,points,n=32,closed=false) {
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed);
    return add(p,new T.TubeGeometry(path,n,r,6,closed),mat);
  }
  function patch(p,mat,w,h,at) {
    const positions=[],indices=[];
    for(let j=0;j<=h;j++) for(let i=0;i<=w;i++){
      positions.push(...at(i/w,j/h).slice(0,3));
      const a=j*(w+1)+i,b=a+w+1;
      if(i<w&&j<h) indices.push(a,b,a+1,b,b+1,a+1);
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return add(p,geom,mat);
  }
  function seam(parent,mat,r,at,n=40,closed=false){
    line(parent,mat,r,Array.from({length:n+Number(!closed)},(_,i)=>at(i/n)),n,closed);
  }
  function disc(p,x,y,z,r) {
    const plate=add(p,new T.CylinderGeometry(r,r,.014,32).rotateX(Math.PI/2),bronze,x,y,z);
    add(plate,new T.TorusGeometry(r*.92,r*.077,6,36),edge,0,0,.008);
    ball(plate,gild,0,0,.008,r*.39,r*.39,r*.21);
    for(let k=0;k<12;k++){
      const a=TAU*k/12;
      ball(plate,k%2?gild:edge,r*.57*sin(a),r*.57*cos(a),.009,r*.057,r*.22,r*.05).rotation.z=-a;
    }
    return plate;
  }
  return {TAU,sin,cos,surface,bronze,gild,edge,leather,oxblood,sand,madder,red,add,ball,line,patch,seam,disc};
}

function stoneBase(T,{B,baseG},kit,laurel=false){
  const {TAU,sin,cos,bronze,gild,edge,leather,sand,add,ball}=kit, bones=B.rig.bones;
  // Bronze-bound stone base. Leave the stock footprint and pivot untouched.
  for(const m of baseG.children) m.visible=false;
  const rad=12.7*1.85/32.5;
  const tier=(r1,r2,h,y,mat)=>add(baseG,new T.CylinderGeometry(r1,r2,h,88),mat,0,y,0);
  tier(rad-.026,rad,.045,-.158,bronze);
  tier(rad-.023,rad-.023,.107,-.088,leather);
  tier(rad-.028,rad-.014,.029,-.029,gild);
  tier(rad-.048,rad-.028,.028,-.014,sand);
  for(const h of [-.132,-.06])add(baseG,new T.TorusGeometry(rad-.024,.006,6,84).rotateX(Math.PI/2),gild,0,h,0);
  if(laurel) {
    // Facing pairs of chased leaves climbing from a continuous central stem.
    const stem=new T.TorusGeometry(rad-.023,.003,5,128).rotateX(Math.PI/2);
    add(baseG,stem,bronze,0,-.095,0);
    const leaf=new T.SphereGeometry(1,9,5).scale(.031,.008,.005);
    for(let i=0;i<96;i++)for(const s of [-1,1]){
      const a=i*TAU/96;
      const bud=add(baseG,leaf,gild,(rad-.021)*sin(a),-.095+s*.016,(rad-.021)*cos(a));
      bud.rotation.set(0,a,s*.64*(i<48?1:-1),'YXZ');
    }
  }else for(let i=0;i<48;i++){
    const a=i*TAU/48;
    ball(baseG,i%4===0?edge:bronze,(rad-.025)*sin(a),-.095,(rad-.025)*cos(a),.012);
  }
  // Staggered limestone joints and contact tone under the sandals.
  const c=document.createElement('canvas'); c.width=c.height=768;
  const g=c.getContext('2d');
  let seed=7047;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#603f2d';g.fillRect(0,0,768,768);
  for(let j=0;j<6;j++) for(let i=-1;i<4;i++) {
    const x=i*192+(j%2)*96,y=j*128;
    g.fillStyle=['#b79b72','#ac8b65','#b99466','#c2a375'][Math.floor(rand()*4)];
    g.beginPath();g.roundRect(x+2,y+2,189,125,6);g.fill();
    g.strokeStyle='#dfbe8b';g.lineWidth=1.5;g.stroke();
  }
  if(laurel) {
    for(let j=0;j<=6;j++){
      const y=j*128;
      for(let i=-1;i<4;i++){
        const x=i*192+(j%2)*96;
        g.strokeStyle='#624631';g.lineWidth=6;
        g.beginPath();g.moveTo(x,y+1);
        for(let k=1;k<=8;k++)g.lineTo(x+rand()*7-3,y+k*16);
        g.stroke();
        g.beginPath();g.moveTo(x,y);
        for(let k=1;k<=12;k++)g.lineTo(x+k*16,y+rand()*6-3);
        g.stroke();
        if(rand()<.32){
          g.beginPath();g.moveTo(x,y);
          for(let k=1;k<7;k++)g.lineTo(x+k*9,y+k*(5+rand()*4));
          g.lineWidth=2;g.stroke();
        }
      }
    }
  }
  for(let i=0;i<24000;i++){
    g.globalAlpha=rand()*.22;g.fillStyle=rand()<.5?'#ffdb93':'#3c2820';
    g.fillRect(rand()*768,rand()*768,rand()*4,rand()*2);
  }
  g.globalAlpha=1;
  // Save the unshaded stone for animated feet. The offline match
  // renderer casts a new contact shadow from each pose.
  if(laurel){
    const floor=document.createElement('canvas');
    floor.width=floor.height=256;
    floor.getContext('2d').drawImage(c,0,0,256,256);
    baseG.userData.stone=floor;
  }
  for(const a of [bones.aL,bones.aR]){
    const p=a.getWorldPosition(new T.Vector3());
    g.save();g.translate(384+p.x*570,384+(p.z+.045)*570);
    g.scale(1,1.5);
    const shade=g.createRadialGradient(0,0,15,0,0,91);
    shade.addColorStop(0,'rgba(28,12,7,.89)');shade.addColorStop(1,'rgba(43,20,9,0)');
    g.fillStyle=shade;g.fillRect(-95,-95,190,190);g.restore();
  }
  const top=new T.CanvasTexture(c);
  top.colorSpace=T.SRGBColorSpace;
  add(baseG,new T.CircleGeometry(rad-.049,88).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:top,roughness:1,color:laurel?0xbba58e:0xffffff}),0,.001,0);
}
