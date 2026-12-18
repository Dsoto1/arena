// Aulus · fitted leather, bronze scale panels, linen tunic and hanging pteruges.
// Pose first. Cross-sections are lofted between the actual chest and pelvis frames.
function aulusCuirass(T,api,fighting=false) {
  const {B}=api, bones=B.rig.bones, {sin,cos,PI}=Math, tau=2*PI;
  const chest=bones.ch, pelvis=bones.pe;
  api.turn.updateMatrixWorld(true);
  const waistInChest=new T.Matrix4().copy(chest.matrixWorld).invert().multiply(pelvis.matrixWorld);
  const V=(...p)=>new T.Vector3(...p);
  const leather=0x4b2216, hide=0x70351d, shadow=0x311710, wine=0x782015, edge=0xaf673f;
  const brass=0xb67934, gold=0xe4a852, bronze=0x965527, ochre=0xd89b60;
  const ivory=0xf3e0b9, ochreRed=0xa43b24;
  const metallic=new Set([gold,brass,bronze]);
  // Consolidate each attachment into a cloth/leather and a metal batch.
  function fitting(parent,label,draw) {
    const batches=[0,1].map(()=>({pos:[],rgb:[],idx:[]}));
    function add(geometry,tint,values) {
      const {pos,rgb,idx}=batches[+metallic.has(tint)], k=pos.length/3;
      const col=new T.Color(tint);
      const {position:p}=geometry.attributes;
      for(let i=0;i<p.count;i++){
        pos.push(p.getX(i),p.getY(i),p.getZ(i));
        const tone=values?.[i]??1;
        rgb.push(col.r*tone,col.g*tone,col.b*tone);
      }
      for(let i=0;i<geometry.index.count;i++)idx.push(k+geometry.index.getX(i));
      geometry.dispose();
    }
    function panel(color,w,h,fn,shade){
      const pts=[],index=[],values=[];
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        pts.push(...fn(i/w,j/h));
        if(shade)values.push(shade(i/w,j/h));
        const a=j*(w+1)+i,b=a+w+1;
        if(i<w&&j<h)index.push(a,b,a+1,b,b+1,a+1);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      geo.setIndex(index); add(geo,color,values);
    }
    function line(color,r,fn,n=16,loop=false){
      const points=Array.from({length:n+Number(!loop)},(_,i)=>V(...fn(i/n)));
      add(new T.TubeGeometry(new T.CatmullRomCurve3(points,loop),n,r,5,loop),color);
    }
    function stud(color,r,xyz){
      add(new T.SphereGeometry(r,8,5).translate(...xyz),color);
    }
    draw(panel,line,stud);
    for(const [i,b] of batches.entries()){
      if(!b.pos.length)continue;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
      geo.setIndex(b.idx);geo.computeVertexNormals();
      const m=new T.Mesh(geo,new T.MeshStandardMaterial({
        vertexColors:true,roughness:i?.42:.75,metalness:i?.33:.04,side:T.DoubleSide
      }));
      m.name=label+(i?' · bronze':' · hide and linen');
      parent.add(m);
    }
  }

  fitting(chest,'Cuirass',(panel,line,stud)=>{
    function shell(a,t,lift=0){
      const curve=Math.sin(.5*PI*t);
      const s=sin(a),c=cos(a);
      const f=.5-.5*cos(PI*t);
      const top=V(.236*s,.232-.064*s*s,(c>0?.157:.179)*c);
      const bottom=V(.164*s,.081,.127*c).applyMatrix4(waistInChest);
      const p=bottom.lerp(top,t);
      // Rib flare and raised pectoral relief, taper at the waist.
      const breadth=.019*(f-t)+.009*sin(t*PI);
      const relief=.021*Math.exp(-((curve-.87)**2)/.024)*(1-.52*Math.exp(-s*s/.015));
      return [p.x+s*(breadth+lift),p.y,p.z+c*(lift+(c>0?relief+.015*s*s*t:.024*sin(t*PI)+.047*s*s*t))];
    }
    panel(shadow,72,20,(u,v)=>shell(tau*u,v));
    for(let k=0;k<12;k++){
      const a=k*PI/6;
      const plate=(u,v)=>shell(a+(u-.5)*.514,v,.003+.003*sin(u*PI));
      panel([0x844527,0x784126,0x80472b][k%3],9,18,plate,(u,v)=>.62+sin(PI*u)*(.28+.44*sin(v*PI)));
      line(edge,.0026,v=>plate(.94,v));
      for(const v of [.168,.35,.56,.83])stud(brass,.0065,plate(.88,v));
    }
    // Beaded rims and overlapping diagonal baldric straps.
    for(const t of [.22,.248,.54,.953]){
      line(t===.22?shadow:bronze,t===.22?.011:.0035,u=>shell(u*tau,t,.006),64,true);
    }
    for(const side of [-1,1]){
      const strap=(u,v)=>shell(side*(.96-1.76*v)+(u-.5)*.334,.04+.958*v,
        (side>0?.011:.021)+.003*sin(PI*u));
      panel(side>0?leather:hide,7,32,strap);
      for(const u of [.045,.955]){
        line(shadow,.004,v=>strap(u,v),32);
        line(ochre,.0016,v=>strap(u+(u>.5?-.07:.07),v),32);
      }
      for(const v of [.19,.32,.77,.885])stud(gold,.007,strap(.5,v));
      if(side===-1){
        for(const v of [.314,.421])line(brass,.006,u=>strap(u,v),7);
        for(const u of [.02,.98])line(gold,.005,v=>strap(u,.314+.107*v),6);
        line(gold,.003,v=>strap(.5,.355+.084*v),6);
      }
    }
    const sun=shell(0,.562,.032);
    function ray(a,r,d){return [sun[0]+r*sin(a),sun[1]+r*cos(a),sun[2]+d]}
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      panel(i%2?gold:brass,2,2,(u,v)=>ray(a+(u-.5)*.51*(1-v*.99),.013+.024*v,.006*sin(u*PI)));
    }
    line(gold,.003,u=>ray(u*tau,.017,.003),20,true);
    stud(brass,.013,sun);
    // Lining returns at top and waist so the cuirass has a visible thickness.
    for(const h of [0,1])panel(leather,64,1,(u,v)=>shell(u*tau,h,.003-.063*v));
  });

  fitting(pelvis,'Belt and pteruges',(panel,line,stud)=>{
    // Sweep the linen around the raised thigh in the fitted stance.
    const skirt=(a,v,r=0)=>{
      const s=sin(a),c=cos(a);
      const fold=.0085*sin(26*a+.6*v)+.003*cos(43*a-v)-.02*(1-v)**2;
      return [(.175+.12*v+fold+r)*s-.012*v,
        .095-.345*v+.009*v*sin(7*a),
        (.141+.096*v+fold+r)*c-.027*v*s+.018*v];
    };
    panel(ivory,208,8,(u,v)=>skirt(u*tau,v),(u,v)=>.46+.46*v**3+.12*sin(26*u*tau+.6*v));
    for(const v of [.908,.96])line(ochreRed,.0026,u=>skirt(u*tau,v,.001),180,true);
    const N=18;
    for(let i=0;i<N;i++){
      const theta=i*tau/N;
      const strip=(u,v,lift=0)=>{
        const a=theta+(u-.5)*.306, s=sin(a),c=cos(a);
        const r=.007*sin(PI*u)+.003*sin(i*5)*v+.012*sin(PI*v)-.02*(1-v)**2+lift;
        return [(.179+.121*v+r)*s-.012*v,
          .108-v*(.296+.012*cos(i*11))+.011*v**6*Math.abs(2*u-1),
          (.142+.097*v+r)*c-.025*v*s+.017*v];
      };
      panel([wine,leather,hide][i%3],8,8,strip,(u,v)=>.45+.8*sin(u*PI)*Math.min(1,v*1.95));
      for(const u of [.02,.98])line(shadow,.004,v=>strip(u,v),8);
      line(brass,.004,u=>strip(u,.974),8);
      for(const u of [.122,.878])line(edge,.0018,v=>strip(u,v*.96),8);
      stud(brass,.013,strip(.5,.865));
      stud(gold,.007,strip(.5,.84));
      const tongue=(u,v)=>strip(.055+.89*u,.16+.19*v-.029*v**4*(2*u-1)**2,.004+.009*v);
      panel(i%2?leather:hide,6,5,tongue);
      line(brass,.003,u=>tongue(u,.92),6);
      stud(gold,.008,tongue(.5,.61));
    }
    const belt=(a,t,r=0)=>[(.218-.034*t+r)*sin(a),.042+.088*t,(.183-.027*t+r)*cos(a)];
    panel(leather,72,4,(u,v)=>belt(u*tau,v));
    panel(leather,72,2,(u,v)=>belt(u*tau,1,-.046*v));
    for(const t of [.035,.947])line(brass,.005,u=>belt(u*tau,t),64,true);
    for(let j=0;j<14;j++){
      const a=j*tau/14;
      const piece=(u,v)=>belt(a+(u-.5)*.366,.134+.72*v,.004);
      panel(j===0?gold:bronze,8,2,piece);
      panel(hide,8,2,(u,v)=>belt(a+(u-.5)*.305,.194+.60*v,.007));
      if(j===0){
        for(const v of [0,1])line(gold,.004,u=>piece(u,v),8);
        for(const u of [0,1])line(gold,.004,v=>piece(u,v),4);
      }
      stud(brass,j===0?.019:.011,piece(.5,.5));
      for(const x of [.12,.88])for(const y of [.14,.86])stud(gold,.005,piece(x,y));
    }
  });

  // Cream sleeves folded beneath the articulated leather shoulder tabs.
  for(const side of ['R','L']){
    const axis=new T.Group();
    axis.quaternion.setFromUnitVectors(V(0,-1,0),bones['e'+side].position.clone().normalize());
    bones['s'+side].add(axis);
    const sign=side==='L'?1:-1;
    fitting(axis,'Sleeve '+side,(panel,line,stud)=>{
      function sleeve(a,v,lift=0){
        const r=.076+.029*v+(.004+.005*v)*sin(12*a+v)+.003*cos(17*a-v)+lift;
        return [sign*r*cos(a),.021-.191*v+.011*cos(5*a)*v,r*sin(a)];
      }
      panel(ivory,96,8,(u,v)=>sleeve(u*tau,v));
      panel(0xc29669,96,1,(u,v)=>sleeve(u*tau,1,-.055*v));
      for(const v of [.89,.968])line(ochreRed,.0023,u=>sleeve(u*tau,v),96,true);
      if(side==='L'&&!fighting)return; // portrait cloak covers the shield shoulder
      for(let i=-4;i<=4;i++){
        const tab=(u,v)=>{
          const a=.46*i+(u-.5)*.434-(side==='L'?1.45:0);
          const t=.36+1.2*(1-(1-v)**2);
          const r=.113*sin(t)+.004*sin(PI*u);
          return [sign*r*cos(a),.107*cos(t)-.126*v+.01*v**5*Math.abs(2*u-1),r*sin(a)];
        };
        panel(i%2?hide:leather,6,12,tab,(u,v)=>.51+.75*v*sin(u*PI));
        line(bronze,.004,u=>tab(u,.958),7);
        for(const u of [.12,.88])line(edge,.002,v=>tab(u,v),9);
        stud(gold,.009,tab(.5,.86));
      }
    });
  }
}
