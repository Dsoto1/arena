// Calcei and hammered bronze greaves. Units here are millimetres. Two rigid
// batches per joint keep the toe and tread planted when the shin leans.
function aulusBoots(T,api) {
  const {sin,cos,PI,pow,abs,sign}=Math, V=(...v)=>new T.Vector3(...v);
  const bones=api.B.rig.bones;
  const leather=0x743d24, shadow=0x3a1e17, oxhide=0x552412, russet=0x955027;
  const bronze=0xb87937, dark=0x674225, gilt=0xd99d48, gold=0xfac579;
  const tau=PI*2;
  const mats=[.06,.34].map(metalness=>new T.MeshStandardMaterial({
    vertexColors:true, metalness, roughness:metalness<.1?.71:.39,side:T.DoubleSide
  }));
  function build(parent,name,make) {
    const layers=mats.map(()=>({p:[],n:[],c:[],i:[]}));
    const append=(geo,col)=>{
      const {p,n,c,i}=layers[Number([bronze,dark,gilt,gold].includes(col))];
      const tint=new T.Color(col), offset=p.length/3;
      const {position:q,normal:N}=geo.attributes;
      for(let k=0;k<q.count;k++){
        p.push(q.getX(k)*.001,q.getY(k)*.001,q.getZ(k)*.001);
        n.push(N.getX(k),N.getY(k),N.getZ(k));
        c.push(tint.r,tint.g,tint.b);
      }
      for (const index of geo.index.array) i.push(index+offset);
      geo.dispose();
    };
    function patch(col,w,h,at) {
      const pts=[],tri=[];
      for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
        pts.push(...at(x/w,y/h));
        const k=y*(w+1)+x;
        if(y<h&&x<w)tri.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      geo.setIndex(tri);geo.computeVertexNormals();append(geo,col);
    }
    const pipe=(col,r,at,count=24,closed=false)=>{
      const curve=new T.CatmullRomCurve3(Array.from({length:count+Number(!closed)},(_,i)=>V(...at(i/count))),closed);
      append(new T.TubeGeometry(curve,count,r,5,closed),col);
    };
    const boss=(col,point,x,y=x,z=x,detail=10)=>append(new T.SphereGeometry(1,detail,Math.ceil(.65*detail)).scale(x,y,z).translate(...point),col);
    make(patch,pipe,boss);
    layers.forEach(({p,n,c,i},k)=>{
      if (!p.length) return;
      const geo=new T.BufferGeometry();
      for (const [key,values] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
      geo.setIndex(i);
      const mesh=new T.Mesh(geo,mats[k]);
      mesh.name=name+(k?' metal':' leather');
      parent.add(mesh);
    });
  }

  for(const side of ['L','R']) {
    const a=bones['a'+side],k=bones['k'+side],s=side==='L'?1:-1;
    build(a,'Calceus '+side,(patch,pipe,boss)=>{
      // Cross sections from heel to toe. Toe cap and raised instep share a welt.
      const shoe=(angle,y,r,heel,toe)=>{
        const f=val=>sign(val)*pow(abs(val),.63),z=f(cos(angle))*.5+.5;
        return [s*4*z+r*f(sin(angle))*(.92+.17*z),y-95,heel+(toe-heel)*z];
      };
      const rows=[[0,54,-84,206],[4,62,-88,214],[14,62,-88,214],[18,60,-86,211],
        [26,60,-86,210],[47,60,-86,207],[59,59,-86,191],[66,57,-85,173],
        [82,56,-80,151],[95,55,-75,128],[114,52,-69,69],[134,50,-64,52]];
      const cols=[shadow,oxhide,russet,shadow,leather,leather,leather,leather,leather,leather,oxhide];
      for(let j=0;j<rows.length-1;j++) patch(cols[j],32,1,(u,v)=>shoe(tau*u,...rows[j+v]));
      for(const j of [2,4])pipe(j===2?russet:oxhide,2,u=>shoe(tau*u,...rows[j]),32,true);
      // Turn the ankle opening inward so the two rigid pieces meet even
      // where the planted heel and the leaning shin rotate apart.
      patch(oxhide,32,1,(u,v)=>shoe(tau*u,134-5*v,50-26*v,-64+26*v,52-26*v));
      patch(shadow,32,1,(u,v)=>shoe(tau*u,0,54*(1-v),-84+84*v,206-206*v));
      // Trace leather bands directly over the loft so the straps follow
      // the foot through the raised instep and wrap behind the sole.
      const band=(j,u,v)=>{
        const a=shoe(PI*(u-.5),...rows[j]),b=shoe(PI*(u-.5),...rows[j+1]);
        return a.map((p,i)=>(1-v)*p+v*b[i]+(i===0?3*sin(PI*(u-.5)):2));
      };
      pipe(shadow,2.5,u=>band(6,u,.96));
      pipe(russet,1.5,u=>band(6,u,.86));
      for(const j of [7,8,9]){
        patch(oxhide,16,1,(u,v)=>band(j,u,.2+.52*v));
        pipe(russet,2.4,u=>band(j,u,.2),16);
        boss(gilt,band(j,s>0?.88:.12,.46),5,5,5,6);
      }
      boss(shadow,[0,-46,22],48,33,94);
    });

    const frame=new T.Group();
    frame.name='Greave '+side;
    frame.quaternion.setFromUnitVectors(V(0,-1,0),a.position.clone().normalize());
    k.add(frame);
    build(frame,'Greave '+side,(patch,pipe,boss)=>{
      const ring=(t,d,r,rd=r,z=0)=>[r*sin(t),-d,z+rd*cos(t)];
      const r=d=>45+Math.max(0,374-d)*.109;
      const boot=(u,d,offset=0)=>ring(tau*u,d,r(d)+offset,r(d)+offset+10,-13);
      patch(oxhide,26,9,(u,v)=>boot(u,202+242*v));
      patch(shadow,26,1,(u,v)=>boot(u,202+23*v,6-32*v));
      patch(leather,26,1,(u,v)=>boot(u,201+40*v,7));
      for(const d of [201,232,343,387,416]) {
        patch(leather,24,1,(u,v)=>boot(u,d+15*v,d<242?8:4));
        pipe(russet,2.7,u=>boot(u,d,d<242?9:5),24,true);
      }
      // Laced calf, two spirals alternate over and under one another.
      for (const dir of [-1,1]){
        const lace=v=>boot(dir*(2.95*v+.04),229+188*v,5+dir*1.7);
        pipe(russet,5.8,lace,56);
        pipe(0xbc7740,1.4,v=>lace(v).map((x,i)=>x+(i===1?5.1:0)),56);
      }
      for(const dir of [-1,1]) {
        for(let j=0;j<=4;j++){
          const d=221+j*39;
          boss(gilt,boot(dir*.09,d,8),5.7);
          if(j===4)break;
          const lace=v=>boot(dir*(v-.5)*.18,d+39*v,10+dir*2);
          pipe(russet,4.8,lace,9);
          pipe(0xbc7740,1.4,v=>lace(v).map((x,i)=>x+(i===1?4.3:0)),9);
        }
      }
      boss(dark,boot(0,217,10),13,13,7,14);
      boss(gilt,boot(0,217,15),10,10,6,14);
      // Curved upper shin guard, pointed below the knee. Leave a leather
      // back and two horizontal ties, as on the original miniature.
      patch(shadow,32,8,(u,v)=>ring(u*tau,-14+111*v,71,81,-8));
      for(const d of [-14,97]){
        patch(shadow,32,1,(u,v)=>ring(u*tau,d,71-28*v,81-31*v,-8));
      }
      for(const d of [0,69]){
        patch(leather,30,1,(u,v)=>ring(u*tau,d+19*v,73,83,-8));
        pipe(gilt,1.8,u=>ring(u*tau,d,73,84,-8),30,true);
      }
      const plate=(u,v)=>{
        const t=(u-.5)*3.76, c=cos(t), peak=Math.max(c,0)**3;
        const width=80+5*sin(PI*v)-3*v;
        return ring(t,-20-28*c+v*(112+53*peak),width,80+9*peak+5*sin(PI*v),0);
      };
      patch(bronze,34,10,plate);
      for(const v of [0,.94,1])pipe(v===.94?dark:gilt,v===.94?2:3,u=>plate(u,v),32);
      for(const u of [0,1])pipe(gilt,3,v=>plate(u,v),16);
      for(const u of [.22,.78])pipe(gilt,2,v=>plate(u+(.5-u)*v*.78,.23+v*.67),18);
      for(const u of [.08,.92])for(const v of [.23,.81])boss(gilt,plate(u,v),5);
      boss(dark,[0,-8,71],67,76,26,22);
      boss(bronze,[0,-7,80],59,67,36,24);
      for(const [radius,z,col] of [[63,80,gilt],[56,92,dark],[54,96,gold]]){
        pipe(col,col===gilt?4:2,u=>[radius*cos(u*tau),-8+radius*1.12*sin(u*tau),z],32,true);
      }
      for(let j=0;j<10;j++)boss(gold,[61*cos(j*tau/10),-8+68*sin(j*tau/10),85],3.3,3.3,3.3,6);
    });
  }
}
