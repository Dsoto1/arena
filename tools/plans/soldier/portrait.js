// Derived from the Aulus study at 35522d4. Soldier portraits in millimetres, relative to the rig's HO landmark.
// A single indexed head rides the original head bone. Keep the weighted neck.
// Always construct all layers from the same skull. Equipment and roster
// changes select the layers later, so the shape never depends on a roll.
function soldierTraits(T,api){
  soldierHead(T,api,2,{skin:'#c99a72',hair:'#42291d'},true);
}
function soldierHead(T,api,who,look,modular=false){
  const {B}=api,he=B.rig.bones.he;
  const grey=who===1;
  const {sin,cos,abs,PI}=Math,tau=2*PI;
  const V=(...p)=>new T.Vector3(...p), C=x=>new T.Color(x);
  const mix=(x,y,t)=>x+(y-x)*t;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const bell=(x,w)=>Math.exp(-x*x/(w*w));
  let seed=1331+who*227;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const parts=new Map();
  function part(id){
    const name=modular?id:'face'+who;
    if(!parts.has(name))parts.set(name,{nodes:[],faces:[],colors:[]});
    return parts.get(name);
  }
  let active=part('head');
  const lockShades=[0x341d13,0x4b3120,0x412419,0x2a180e,0x583925];
  function patch(n,m,point,tint,reverse=false) {
    const {nodes,faces,colors}=active;
    const off=nodes.length/3,c=typeof tint==='function'?null:C(tint);
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,p=point(u,v),col=c||tint(p,u,v);
      nodes.push(p.x,p.y,p.z); colors.push(col.r,col.g,col.b);
      if(i&&j){
        const k=off+j*(n+1)+i;
        if(reverse)faces.push(k-n-2,k,k-n-1,k-n-2,k-1,k);
        else faces.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
      }
    }
  }
  function strand(path,width,tint,n=10,m=6) {
    const line=new T.CatmullRomCurve3(path);
    const {normals,binormals}=line.computeFrenetFrames(n,false);
    patch(n,m,(t,v)=>{
      const i=Math.round(t*n),w=width*(.018+sin(PI*t)**.52)*(1.22-.44*t);
      return line.getPointAt(t).addScaledVector(normals[i],cos(tau*v)*w).addScaledVector(binormals[i],-sin(tau*v)*w);
    },tint);
  }
  function oval(x,y,z,a,b,c,tint,n=14){
    patch(n,10,(u,v)=>V(x+a*sin(tau*u)*sin(PI*v),y-b*cos(PI*v),z+c*cos(tau*u)*sin(PI*v)),tint);
  }
  // Height, half breadth, facial and occipital planes, and sagittal axis.
  const levels=[
    [-13,3,71,65,68],[-9,31,84,37,56],[0,47,91,9,44],[14,58,96,-32,32],
    [30,68,91,-62,10],[49,70,94,-79,3],[63,69,91,-85,3],[81,72,88,-97,-3],
    [97,75,86,-103,-7],[108,74,87,-106,-9],[121,74,92,-108,-11],
    [144,75,91,-109,-11],[164,75,88,-107,-11],[178,72,81,-102,-11],
    [193,66,66,-91,-11],[207,50,46,-69,-11],[218,24,13,-40,-11],[221,2,-9,-13,-11]];
  // Cubic interpolation with separate spacing at the chin, orbit and crown.
  function section(y){
    let i=0;
    while(i<levels.length-2&&y>levels[i+1][0])i++;
    const a=levels[Math.max(0,i-1)],b=levels[i],c=levels[i+1],d=levels[Math.min(i+2,levels.length-1)];
    const l=c[0]-b[0],f=clamp((y-b[0])/l);
    return b.map((k,j)=>mix(k,c[j],f*f*(3-2*f))
      +l*f*(1-f)*((1-f)*(c[j]-a[j])/(c[0]-a[0])-f*(d[j]-b[j])/(d[0]-b[0])));
  }
  function plane(x,y){
    const [,r,z,,base]=section(y), a=abs(x);
    const round=clamp(1-(a/r)**2)**.49;
    const f=(i,j,w,d)=>bell(a-i,w)*bell(y-j,d);
    const cheek=14*f(47,86,20,15)-4*f(42,65,16,12)-3.4*f(25-(y-65)*.43,64,3,13);
    const orbit=-8*f(31,104,18,9)+11*f(29,113+.15*a,23,8)+5*f(9,119,6,14)-2*f(6,129,2,11);
    const bridge=18*f(0,89,10,26)+9*f(0,79,12,19)+9*f(0,77,11,9);
    const nose=7*f(0,70,7,5)+17*f(13,73,7,7)-2*f(18,77,3,6);
    const lip=1.5*f(4,60,2,7)+3*f(15,49,12,11)-2*f(10,31,9,4);
    const frown=-1.3*f(11,131,1.8,8)-1*f(20,142+.047*a,23,1.5)-.72*f(16,151+.045*a,20,1.25);
    const temple=-3*f(60,118,11,24)+4*f(52,60,21,24);
    return base+(z-base)*round+(cheek+temple+frown+orbit+bridge+nose+lip)*Math.min(1,round*2);
  }
  function face(x,y,pad=0){return V(x,y,plane(x,y)+pad)}
  function skull(a,y){
    const [,r,,back,base]=section(y);
    const x=r*sin(a);
    return cos(a)>0?face(x,y):V(x,y,base+(base-back)*cos(a));
  }
  const skin=C(look.skin),hair=C(look.hair);
  const jawLine=x=>36+.49*x+35*(x/70)**7-10*bell(x,19)+6*bell(x,8);
  patch(86,78,(u,v)=>skull(tau*(u-.5),-13+234*v),({x,y,z})=>{
    const a=abs(x);
    const col=skin.clone();
    if(z>48) {
      const f=(i,j,w,d)=>bell(a-i,w)*bell(y-j,d);
      col.multiplyScalar(1-.78*f(31,105,24,12)-.26*f(10,69,15,4)-.35*f(42,65,19,11)-.3*f(24-(y-65)*.43,64,4,13)
        +.16*f(42,87,17,8)-.15*f(62,124,16,29)-.22*f(8,123,3,10));
      col.lerp(C(0xbc5b38),.22*f(49,80,19,10)+.26*f(3,76,21,9));
    }
    const beard=clamp((jawLine(a)-y+sin(x*2)*4+rand()*6)/11)*clamp((z+14)/32);
    col.lerp(hair,beard*(grey?.89:who===0?.44:.04));
    if(z>0&&grey)col.lerp(hair,.4*clamp((jawLine(a)-y+10+rand()*9)/12));
    if(z<0 && y>93+z*.55)col.lerp(hair,.85);
    if(y>145+clamp(z/80)*38-27*clamp((a-45)/24))col.lerp(hair,.96);
    return col.multiplyScalar(.94+.12*rand());
  });
  for(const s of [-1,1]){
    // Curved lids meet the inner and outer canthi. Irises painted on the
    // actual almond surface so their upper edges remain under the lash line.
    function lid(u,v){
      const x=s*(16+30*u), base=104+2.65*u;
      const y=base+sin(PI*u)**.82*mix(-3.6,3.95,v);
      const z=87-16*u*u+3*sin(PI*u)+1.55*sin(PI*u)*sin(PI*v);
      return V(x,y,z);
    }
    patch(26,10,lid,({x,y})=>{
      const r=Math.hypot(x-s*31-.8,y-106);
      return C(r<2.9?0x110c09:r<5?0x653315:r<5.9?0x1e120d:0xa38c75);
    },s<0);
    for(const upper of [0,1]){
      const edge=u=>lid(u,upper);
      patch(24,7,(u,v)=>{
        const p=edge(u),dy=upper?6:-5;
        return p.clone().lerp(face(p.x,p.y+dy),v).add(V(0,0,sin(PI*v)*1.2));
      },upper?0x804123:0xa3603f,upper?s<0:s>0);
      strand([0,.2,.4,.6,.8,1].map(edge),upper?1.3:.68,upper?0x241109:0x602d19);
    }
    oval(s*31-1.55,107.3,88.6,1.12,1.1,1.3,0xfff3d8,7);
    active=part('hair');
    const brow=t=>face(s*(9+46*t),113+7*t+4.5*sin(PI*t)-9*t**6,1.3);
    const points=[0,.23,.48,.72,.9,1].map(brow);
    if(s<0&&!modular){
      strand([0,.12,.26,.43,.54,.62].map(brow),4.9,0x251510,14);
      strand([.61,.7,.84,.91,1].map(brow),3.35,0x251510,9);
    }else strand(points,4.85,0x251510,15);
    for(let k=0;k<19;k++){
      const t=k/21;
      if(!modular&&s<0&&t>.49&&t<.63)continue;
      strand([brow(t).add(V(0,-2,1)),brow(t+.04).add(V(0,1.8,2)),brow(t+.09).add(V(0,2.4,1))],.83,k%2?0x211610:0x422518,5,4);
    }
    active=part('head');
    if(s<0&&!modular){
      const scar=[face(-29,142),face(-33,131,1.2),face(-35,125,2.2),face(-36,121,3.2),face(-38,117,1.8),face(-40,111,.8)];
      strand(scar,1.16,0xda9772,16);
    }
    for(let i=0;i<2;i++){
      strand([.12,.3,.6,.9,1].map(t=>face(s*(16+34*t),98-4*sin(PI*t)-2*i,.25)),i?.34:.6,0x925637);
    }
    oval(s*10,69.7,plane(10,69.7),4.2,1.9,1.6,0x482116);
    oval(s*75,89,1,13.6,29,14,0xae6340);
    oval(s*82,89,4,5.2,15,8,0x673622);
    strand([[74,73,5],[85,87,7],[86,108,5],[80,115,-2],[82,102,-12],[81,82,-10],[76,67,-1]].map(([x,y,z])=>V(s*x,y,z)),3.8,0xcb8256,19);
    active=part('hair');
    for(let j=0;j<10;j++){
      const a=1.08+j*.054, l=19*rand()-7;
      strand([138,119,96,83].map((y,i)=>skull(s*(a-.015*i),y+l).add(V(s*2,0,3))),3+2.5*rand(), j%3?0x251711:0x342116);
    }
    active=part('head');
    // Individual, short beard tufts flow down the jawline.
    if(grey)for(let k=0;k<32;k++){
      const a=1.48*(k+.1)/32, v=k/32;
      const bottom=-10+35*v*v;
      const top=jawLine(69*sin(a))+4;
      for(let n=0;n<4;n++){
        const y=mix(bottom,top,(n+.5)/5)+rand()*9;
        const path=[0,.3,.65,1].map(t=>{
          const h=Math.max(-12,y-t*(9+10*rand()));
          const p=skull(s*(a+.035*sin(k*14+t*4)+.01*rand()),h);
          return p.add(V(s*2.7*sin(a),-1,3*cos(a)).multiplyScalar(sin(t*PI)));
        });
        strand(path,1.1+rand()*1.35,[0x655956,0xa59c8c,0xd1cbb8,0x908a7f][Math.floor(rand()*4)],6,4);
      }
    }
    if(grey)for(let k=0;k<11;k++){
      const t=k/11;
      strand([[15*t,64-5*t],[3+16*t,58-4*t],[9+16*t,54-4*t],[11+21*t,51-18*t]]
        .map(([x,y])=>face(s*x,y,2)),4.35, k%3?0xb5ada0:0x817568);
    }
  }
  for(const upper of [0,1]){
    patch(30,6,(u,v)=>{
      const x=(u-.5)*52, h=sin(PI*u);
      return face(x,44+2.6*h-1.2*bell(x,5)+v*h*(upper?6.8:-7.5),h*(2.1+3.7*sin(v*PI)));
    },upper?0x8c432d:0xc37354,!upper);
  }
  strand([-26,-14,-6,0,6,14,26].map(x=>face(x,44+2.6*cos(x*PI/52)-1.2*bell(x,5),2.8)),1,0x35150e);

  active=part('hair');
  // Sweep locks along the tangent to the crown, then curl over at the tips.
  function scalp(a,b,dr){
    return V((78+dr)*sin(a)*cos(b),139+(85+dr)*sin(b),-11+(108+dr)*cos(a)*cos(b));
  }
  const root=a=>-.42+.61*cos(a)+.23*Math.max(0,cos(a))+.08*sin(4*a)+.04*sin(11*a);
  patch(66,16,(u,v)=>scalp(tau*u,mix(root(tau*u),PI/2,v),5),look.hair);
  const shades=modular?lockShades:grey?[0xa69e91,0xe2d7c9,0x99958b,0xada898,0xeee3d7]:[0x24140d,0x312018,0x281811,0x1e130e,0x362216];
  for(let row=0;row<5;row++){
    const N=[25,22,19,14,8][row];
    for(let i=0;i<N;i++){
      const a=tau*(i+.5*row+.73*rand())/N;
      const b=mix(root(a),1.57,(row+.11+rand()*.44)/5);
      const origin=scalp(a,b,4+rand()*4);
      const lat=V(cos(a),0,-sin(a));
      const vert=V(-sin(a)*sin(b),cos(b),-cos(a)*sin(b));
      const norm=V(sin(a)*cos(b),sin(b),cos(a)*cos(b));
      const dir=sin(a+.69)>0?1:-1,r=(who===2?5:9)+rand()*4;
      const twist=1.2+rand()*.9,lift=rand()*7,tilt=rand()*1.9-1;
      const path=(height,sweep)=>Array.from({length:10},(_,j)=>{
        const t=j/9,th=t*(PI*twist)+.66+tilt;
        return origin.clone().addScaledVector(lat,dir*(r*cos(th)+13*t-5))
          .addScaledVector(vert,sweep+r*sin(th)+8-14*t)
          .addScaledVector(norm,height+sin(PI*t)*(9+lift)-6);
      });
      strand(path(0,0),r,shades[i%5],8);
      if(i%3===1)for(let j=-1;j<=1;j+=2)strand(path(r*.89-abs(j)*1.7,4*j),2.35,j>0?shades[(i+j+3)%5]:shades[1],7,4);
    }
  }

  // Tuck shorter irregular curls behind the ears and over the nape.
  for(let i=0;i<32;i++){
    const a=1.91+2.46*i/31;
    const h=54+rand()*16-33*sin(PI*i/31);
    const path=(bias)=>Array.from({length:7},(_,k)=>{
      const t=k/6,th=a+.1*sin(5*t+i*.8);
      const p=skull(th,mix(93,h,t)),r=bias+10*sin(PI*t)+7*t;
      return p.add(V(sin(th)*r,-t*6,cos(th)*r));
    });
    strand(path(0),7+rand()*4,shades[i%5]);
    strand(path(7),2.2,shades[(i+2)%5],9,5);
  }

  if(modular){
    // A tightly trimmed beard. The upper edge follows each hollow under the
    // cheekbones, leaving the lower lip and the corners of the mouth free.
    active=part('beard');
    for(const s of [-1,1]){
      function tuft(a,t,lift){
        const top=28+32*a+32*a**8-11*bell(a-.34,.15)+5*bell(a,.12);
        const bottom=-11+38*a*a;
        const p=skull(s*1.42*a,mix(top,bottom,t));
        const w=2.6+lift+6*sin(PI*.77*t);
        return p.add(V(s*sin(1.4*a)*w,-t*t*12,cos(1.4*a)*w));
      }
      patch(35,14,(a,v)=>tuft(a,v,0),0x301c12,s>0);
      for(let i=0;i<34;i++){
        const a=i/34;
        for(let j=0;j<3;j++){
          const start=j/3+.1*rand(),drift=.02+rand()*.03;
          const path=[0,.3,.6,1].map(t=>tuft(a+drift*sin(t*3+i),start+.31*t,2.4*sin(t*PI)));
          strand(path,1.7+rand()*1.5,lockShades[(i+2*j)%5],6,4);
        }
      }
      for(let k=0;k<12;k++){
        const t=k/12;
        strand([[16*t,64-6*t],[3+16*t,58-5*t],[8+17*t,54-5*t],[10+20*t,51-19*t]]
          .map(([x,y])=>face(s*x,y,2.5)),4.35,lockShades[k%5]);
      }
    }
    // Curls fall behind the ears, flaring clear of the neck, then turn
    // forward at the ends. Keep the brow and the face clear of the locks.
    active=part('longhair');
    function trail(a,t,bias){
      const bend=a+.067*sin(9*t+a*8);
      const w=sin(t*PI),q=sin(a),corner=abs(q)**3;
      const side=Math.sign(q);
      return V((86+15*w+bias)*sin(bend)+side*corner*13*t*t,
        111-(177-18*corner)*t+7*sin(a*13)*t*t,
        -13+(119+bias+15*w)*cos(bend)+t*t*(27*corner-4));
    }
    patch(64,16,(u,v)=>trail(1.61+u*(tau-3.22),.95*v,0),0x2f190f,true);
    for(let i=0;i<28;i++){
      const a=1.56+i*(tau-3.12)/27;
      const length=.89+.155*rand();
      const wave=(d,o)=>Array.from({length:11},(_,j)=>{
        const t=j/10;
        return trail(a+o+.068*sin(9*t+i*.8),t*length,d+5*sin(7*t+2.8*i));
      });
      strand(wave(5,0),11+rand()*3,lockShades[i%5],14);
      strand(wave(14,.025),4.5,lockShades[(i+2)%5],14,5);
    }
    // A pale healed cut with an umber crease and two stitch marks.
    active=part('scar');
    const cut=(t,b)=>face(48-16*t+sin(5*t)+b,99-35*t,1.6);
    const scarPath=[0,.16,.32,.48,.64,.8,1];
    strand(scarPath.map(t=>cut(t,0)),3.55,0x803726,14);
    strand(scarPath.map(t=>cut(t,1.35).add(V(0,0,1.9))),1.84,0xf9bb91,14);
    for(const t of [.32,.65])strand([-1,0,1].map(u=>cut(t+.034*u,5*u).add(V(0,0,1.2))),1.5,0x79392a,6);
    // Hand-brushed woad across the left brow and cheek. Keep the lid free,
    // and vary the brush width for worn pigment along the temple.
    active=part('paint');
    for(const [y0,y1,x0,x1,width] of [[171,128,-28,-39,19],[98,67,-41,-56,18],[94,73,-25,-36,6]]){
      patch(10,20,(u,v)=>{
        const y=mix(y0,y1,v)+sin(7*u)*1.4;
        const x=mix(x0,x1,v)+(u-.5)*width*(1-.44*v*v)+sin(11*v);
        return face(x,y,1.9);
      },(_,u,v)=>C(0x13536b).lerp(C(0x07273e),.25+.19*sin(13*u)+.16*cos(11*v)+.18*rand()),true);
    }
  }
  if(look.scar)strand([0,.3,.7,1].map(t=>face(42-11*t,97-29*t,1.7)),1.65,0x993b2b,6,3);
  for(const [name,{nodes,faces,colors}] of parts){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(nodes,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const detail=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74}));
    detail.name='Soldier '+name;detail.userData.layer=name;
    geo.scale([.00108,.00113,.001][who],who===2?.00109:.00104,.00105);
    detail.position.set(0,-.019,.005);
    he.add(detail);
  }
  if(who)return;
  for(const m of B.group.children)if(/^(hair|beard|body_ink)/.test(m.name))m.visible=false;
  const g=B.body.geometry.clone(), ids=g.index.array,y=g.attributes.position;
  B.body.geometry=g;
  // Taper the old neck inside the new jaw and occipital volume.
  for(let i=0;i<y.count;i++) {
    const shrink=1-.35*clamp((y.getY(i)-1.614)/.037);
    if(y.getY(i)<1.66)y.setXYZ(i,y.getX(i)*shrink,y.getY(i),y.getZ(i)*shrink);
  }
  const kept=[];
  for(let k=0;k<ids.length;k+=3) {
    if(Math.min(y.getY(ids[k]),y.getY(ids[k+1]),y.getY(ids[k+2]))<1.65)
      kept.push(ids[k],ids[k+1],ids[k+2]);
  }
  g.setIndex(kept);
}
