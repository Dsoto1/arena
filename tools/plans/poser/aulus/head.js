// Aulus only, fitted to the Studio face2 head. Coordinates below are millimetres
// from rig92's HO in bind space. Pack all additions into one head-bone mesh.
function aulusHead(T, api) {
  const {B}=api, he=B.rig.bones.he, V=(...p)=>new T.Vector3(...p);
  if(he.getObjectByName('Aulus head')) return;
  const xyz=[], rgb=[], idx=[];
  function surface(n,m,point,tint) {
    const offset=xyz.length/3, c=new T.Color(tint);
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){
      const u=i/n,v=j/m;
      xyz.push(...point(u,v).toArray());
      rgb.push(c.r,c.g,c.b);
      if(i&&j){const k=offset+j*(n+1)+i; idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1);}
    }
  }
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  function lock(points,r,tint,n=10,m=6) {
    const spline=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    const {normals,binormals}=spline.computeFrenetFrames(n,false);
    surface(n,m,(u,v)=>{
      const i=Math.round(n*u), a=2*pi*v, w=r*(.025+Math.pow(sin(pi*u),.45))*(1.3-.6*u);
      return spline.getPointAt(u).addScaledVector(normals[i],w*cos(a)).addScaledVector(binormals[i],w*sin(a));
    },tint);
  }
  function oval(x,y,z,rx,ry,rz,color,n=12){
    surface(n,8,(u,v)=>V(x+rx*cos(2*pi*u)*sin(v*pi),y-ry*cos(v*pi),z+rz*sin(2*pi*u)*sin(v*pi)),color);
  }
  const {position:p,color:c}=B.body.geometry.attributes;
  const skin=new T.Color(0xc1845b),sable=new T.Color(0x281814);
  B.group.getObjectByName('beard').visible=false;
  const bell=(x,w)=>Math.exp(-x*x/(w*w));
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i))*1000,y=p.getY(i)*1000-1605,z=p.getZ(i)*1000;
    if(y<0||z<0) continue;
    // Restore the skin beneath the inset eyes. Tint sockets, cheeks and chin.
    // Soften the step below the cheekbone and deepen the orbit.
    if(z>40 && y>60 && y<150){
      const cheek=bell(x-48,17)*bell(y-91,10), orbit=bell(x-32,17)*bell(y-100,9);
      const front=Math.min(1,(z-40)/21);
      p.setXYZ(i,p.getX(i)*(1-.067*cheek*front),p.getY(i),
        p.getZ(i)+front*(.003*bell(x-42,17)*bell(y-78,9)-.004*cheek-.002*orbit));
    }
    const shadow=.56*bell(x-31,19)*bell(y-104,12)+.28*bell(x-40,16)*bell(y-70,10)+.21*bell(x,50)*bell(y-162,18);
    const col=skin.clone().multiplyScalar(1-shadow-.19*bell(x-30,30)*bell(y-136,27));
    const jaw=(z>35?52-9*bell(x,27)+.48*x:79);
    const stubble=Math.min(1,Math.max(0,(jaw-y+sin(x)*2)/16));
    if(x<71)col.lerp(sable,stubble*Math.min(1,z/35,y/15));
    c.setXYZ(i,col.r,col.g,col.b);
  }
  c.needsUpdate=p.needsUpdate=true;

  for(const s of [-1,1]){
    // Narrow almond, shadowed upper lid, warm iris and catchlight.
    const lid=(u,high)=>[s*(16+28*u),99+3*u+(high?4:-3.2)*sin(pi*u),90+2*sin(pi*u)-7*u*u];
    surface(20,6,(u,v)=>V(...lid(u,false)).lerp(V(...lid(u,true)),v),0xb69c84);
    oval(s*30,101,90.9,4.8,4.4,1.9,0x23130e);
    oval(s*30,101,92.3,2.9,3,1.1,0x100908);
    oval(s*30-1.4,102.3,93.3,.78,.78,.65,0xffdda1,6);
    for(const high of [false,true])lock([0,.25,.5,.75,1].map(u=>lid(u,high)),high?1.4:1,high?0x351810:0x724027);
    lock([[s*8,114,100],[s*21,116,99],[s*38,122,91],[s*49,118,78]],4.9,0x2a1711);
    lock([[s*22,95,88],[s*36,93,85],[s*49,97,78]],1.5,0xac6947);
    oval(s*9,68,109,3.5,1.7,1.9,0x4d2618);
    // Short sideburn and beard following cheek, jaw and chin.
    for(let k=0;k<13;k++){
      const t=k/12, angle=t*pi/2;
      const x=s*63*sin(angle),z=81*cos(angle)-6*t;
      const top=37+35*t+24*t**5,y=-6+51*t**2+2*sin(k*4);
      lock([[x,top,z-4],[x*1.03+s*4*sin(k),top*.67+y*.33,z+1+sin(k*4)],[x*.97-s*3*cos(k),top*.28+y*.72,z+4],[x*.9-s*6,y,z-6]],9+sin(k),k%3?0x321e15:0x392218);
      const dx=s*sin(angle)*7, dz=cos(angle)*8;
      lock([[x+dx,top-7,z+dz-3],[x+dx+s*3*sin(k),top*.68+y*.32,z+dz+1],
        [x*.96+dx-s*3*cos(k),top*.27+y*.73,z+dz+4],[x*.88+dx,y,z+dz-4]],3.1,
        k%3?0x281510:0x41251a,7,5);
    }
    lock([[0,55,92],[s*9,54,94],[s*20,49,88],[s*27,32,83]],7,0x322019);
    lock([[0,54,94],[s*11,51,97],[s*20,45,91],[s*25,32,87]],2.2,0x41261a);
  }
  lock([[-20,39,87],[-9,41,90],[0,40,91],[9,41,90],[20,39,87]],1.5,0x4a241b);
  lock([[-16,38,87],[0,35,91],[16,38,87]],3.1,0xab6448);

  // Compact curls set in offset rows that flow away from the part.
  let seed=58;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let row=0;row<6;row++) {
    const count=[23,21,18,15,11,5][row];
    for(let i=0;i<count;i++){
      const a=2*pi*(i+.5*row+.22*rnd())/count;
      const start=-.63+.6*Math.max(0,cos(a))+.3*cos(a)+.13*sin(a*3);
      const b=start+(1.58-start)*row/6+.06*rnd();
      const x=83*sin(a)*cos(b),y=149+95*sin(b),z=105*cos(a)*cos(b)-12;
      const r=10+4*rnd(),k=rnd()*6;
      const points=[];
      for(let j=0;j<=7;j++){
        const t=j/7, th=4.75*t+k, d=17-6*t, dr=(r-6)*sin(t*pi);
        const dx=d*cos(th),dy=d*sin(th)+12-23*t;
        points.push([x+cos(a)*dx+sin(a)*dr,y+dy,z-sin(a)*dx+cos(a)*dr]);
      }
      lock(points,r,[0x2a1711,0x372017,0x291611,0x22120e][i%4],10);
      if(row<3){
        const offset=points.map(([xx,yy,zz],j)=>[xx+sin(a)*r*.8,yy-1.5*sin(j),zz+cos(a)*r*.8]);
        lock(offset,3.3,i%3?0x27140f:0x402218,9,4);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const detail=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}));
  detail.name='Aulus head';
  detail.scale.setScalar(.001);
  detail.position.set(0,-.02,.005);
  he.add(detail);
}
