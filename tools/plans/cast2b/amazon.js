// Tullia Maxima · Syracusae. Cuirass based on the curved, overlapping
// feather bands of the printed Amazonian chest token (armor2 cell 11).
function dressAmazon(T,api,k){
  const b=api.B.rig.bones,{add,ball,patch,seam,bronze,leather,surface,edge,gild,TAU,sin,cos}=k;
  const pi=Math.PI;
  const umber=surface(0x331911),rust=surface(0x842814),thread=surface(0xffbd57);
  const orange=surface(0xda4c0d),persimmon=surface(0xfb7220);
  const smoked=surface(0x533423,.43,.36),patina=surface(0x483f24,.39,.41);
  const shellGold=surface(0xb17a27,.4,.37),honey=surface(0xe7aa4a,.38,.45),cream=surface(0xffda84,.33,.36);
  const silver=surface(0xbac6d2,.41,.42),ink=surface(0x22252b,.4,.3);
  const turquoise=surface(0x128884,.22,.23);
  function part(parent,layer,title,fn,end){
    const g=new T.Group();g.userData.layer=layer;parent.add(g);
    if(end)g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),end.position.clone().normalize());
    rivalDetails(T,g,k,title,fn);
  }
  const lathe=(p,m,r,y,w,h=r)=>add(p,new T.CylinderGeometry(r,h,w,32),m,0,y);
  part(b.ch,'amazon','Pectoral and crossing wings',p=>{
    function form(a,y,lift=0){
      const h=Math.min(1,Math.max(0,(y+142)/228)),s=sin(a),z=cos(a);
      const relief=Math.max(0,1-((y-110)/145)**2);
      const radius=148+73*h+14*sin(pi*h)-35*Math.max(0,(y-101)/143);
      const depth=z>0?137+25*h+relief*(14+24*sin(2.7*a)**2):146+13*h+16*s*s;
      return [(radius+lift)*s,y,(depth+lift)*z];
    }
    const rim=a=>218-176*sin(a)**6-32*Math.max(0,1-Math.abs(sin(a))*1.85)*Math.max(0,cos(a));
    const cut=(u,t,d=0)=>{
      const a=u*TAU,lo=-168-23*cos(a*2);
      return form(a,lo+(rim(a)-lo)*t,d);
    };
    patch(p,shellGold,100,42,cut);
    for(const v of [0,1]){
      patch(p,umber,96,4,(u,t)=>cut(u,v,-42*t));
      seam(p,smoked,7,u=>cut(u,v),96,true);
      seam(p,honey,4,u=>cut(u,v,6),96,true);
    }
    for(const side of [-1,1]){
      // Fitted shoulders and return straps over the back.
      const curve=new T.CatmullRomCurve3([[98,173,157],[110,221,135],[109,297,59],[110,312,0],[109,280,-87],[95,191,-151],[73,96,-166]]
        .map(([x,y,z])=>new T.Vector3(side*x,y,z)));
      const bridge=(u,t,d=0)=>{
        const q=curve.getPoint(t),tan=curve.getTangent(t);
        return [q.x+(u-.5)*78,q.y-d*tan.z,q.z+d*tan.y];
      };
      patch(p,leather,8,25,bridge);
      for(let i=0;i<9;i++)patch(p,i%2?honey:shellGold,8,3,(u,v)=>bridge(u,(i+v*.92)/9,4+3*v));
      for(const u of [0,1])seam(p,edge,3,t=>bridge(u,t,5),30);
      // Offset courses with a dark reveal, chased margins and rolled quills.
      const wing=(u,t,lift=0)=>{
        const a=side*(.63-2.02*t+.46*(u-.5)*Math.sin(t*pi));
        const y=198-342*t+126*(u-.5)+36*Math.sin(pi*t*1.72)-26*(u-.5)*Math.cos(t*pi);
        return form(a,y,lift+(side===1?21:5)+4*sin(pi*u));
      };
      patch(p,smoked,16,58,wing);
      for(let j=0;j<19;j++){
        const leaf=(u,v)=>wing(.07+.86*u,(j+.08+.89*v+.28*u*(1-u))/19,3+3*sin(v*pi)+3*u);
        patch(p,(j<11?[honey,cream,shellGold]:[bronze,shellGold,honey])[j%3],11,3,leaf);
        seam(p,smoked,1.9,u=>leaf(u,0),12);
      }
      for(const u of [.02,.94]){
        seam(p,umber,5,t=>wing(u,t,5),37);
        seam(p,gild,2.6,t=>wing(u,t,10),37);
      }
      for(let j=0;j<23;j++)ball(p,gild,...wing(.095,(j+.55)/23,9),4);
      for(let j=0;j<4;j++){
        const y=-106+j*36;
        seam(p,leather,6,u=>form(side*(1.37+.65*u),y+11*u,7),14);
        ball(p,edge,...form(side*1.53,y+3,13),5);
      }
    }
  });
  // Pleated wrap and longer burnt-orange train behind the hip. Front
  // panels have separate pleats so the planted leg can clear the hem.
  part(b.pe,'cloth','Saffron skirt',p=>{
    const folds=(u,t,d=0)=>{
      const a=u*TAU,z=cos(a),s=sin(a),r=6*cos(22*a+t)+5*sin(11*a+t);
      const len=230+92*(1-z)+35*s+19*cos(a*7);
      return [(191+83*t+r*t+d)*s,100-len*t,(158+(z>0?112:137)*t+r*t+d)*z+9*t];
    };
    patch(p,rust,132,18,folds);
    for(let j=0;j<22;j++){
      const panel=(u,t)=>folds((j+u)/22,t,6+11*sin(u*pi)*t);
      patch(p,[orange,persimmon,orange,rust][j%4],8,14,panel);
      for(const v of [.88,.96])seam(p,v>.9?thread:rust,3,u=>panel(u,v),8);
    }
    const sash=(u,t)=>{
      const a=TAU*u,r=5*sin(a*5+2*t);
      return [(224-38*t+r)*sin(a),14+119*t+18*cos(a+2*t),(200-42*t+r)*cos(a)];
    };
    patch(p,rust,90,14,sash);
    for(let j=0;j<4;j++)seam(p,j%3===0?thread:orange,5,u=>sash(u,.04+j*.302),72,true);
    for(let j=0;j<18;j++)ball(p,gild,...sash(j/18,.4),6);
    ball(p,bronze,0,67,191,43,38,17);ball(p,cream,0,67,204,32,28,12);
    ball(p,turquoise,0,67,216,19,20,8);
  });
  part(b.eR,'cestus','Cestus',p=>{
    for(let i=0;i<7;i++){
      const r=64-3.8*i,y=-72-31*i;
      lathe(p,i%2?umber:leather,r,y,35,r-3);
      lathe(p,i===0?silver:bronze,r+2,y+13,5);
      if(i===0||i===6)for(let n=0;n<9;n++)ball(p,edge,r*sin(TAU*n/9),y,r*cos(TAU*n/9),6);
    }
  },b.wR);
  part(b.wR,'cestus','Knuckle studs',p=>{
    for(let i=0;i<4;i++){
      const x=-75+3*i,y=-61-21*i,z=24-i*10;
      ball(p,leather,x,y,z,15,19,39);ball(p,silver,x-12,y,z,10,10,14);
    }
  });
  aulusBoots(T,api);
  for(const sd of ['L','R']){
    const leg=b['k'+sd],frame=leg.getObjectByName('Greave '+sd);
    frame.userData.layer='boots';
    // Replace the round Soldier knee plate with the long engraved greave.
    for(const m of frame.children)m.visible=false;
    part(frame,'wraps','Padded linen',p=>{
      for(let i=0;i<11;i++){
        const r=88-3.7*i,y=-38-33*i;
        lathe(p,i%2?leather:umber,r,y,35,r-2);
        lathe(p,i%3?smoked:honey,r+2,y+11,6);
      }
    });
    part(frame,'greaves','Flavian greaves',p=>{
      const plate=(u,v,d=0)=>{
        const a=(2*u-1)*1.13,r=101-42*v+9*sin(pi*v)+d;
        return [r*sin(a),22-388*v-42*(2*u-1)**2*(1-1.65*v),r*cos(a)+13-20*v];
      };
      patch(p,patina,32,20,plate);
      for(const u of [.02,.98])seam(p,gild,5,t=>plate(u,t,3),22);
      for(const v of [.01,.99])seam(p,edge,4,t=>plate(t,v,4),30);
      for(const s of [-1,1]){
        for(let i=0;i<4;i++)seam(p,gild,3,t=>plate(.5+s*(.04+.28*sin(t*pi*.57)),.41+i*.102-.21*t,4),18);
        seam(p,bronze,5,t=>plate(.50+s*(.06+.27*t),.15+.77*t,3),20);
      }
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        ball(p,honey,...plate(.5+.223*cos(a),.139+.12*sin(a),4),7,9,6);
      }
      ball(p,bronze,...plate(.5,.14,2),38,36,9);
      ball(p,gild,...plate(.5,.14,9),23,22,6);
      ball(p,ink,...plate(.5,.14,15),10,11,4);
    });
  }
}
