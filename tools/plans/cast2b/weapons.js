// Card profiles from weapons.jpg, cells 7, 11 and 12. All dimensions in mm.
function castFork(T,root,k){
  const {add,surface,patch,line,seam,gild,edge,bronze,leather,ball}=k;
  // Clock the tines across the palm to show the three points in front guard.
  const socket=new T.Group();root.add(socket);socket.rotation.y=1.2;root=socket;
  const shaft=surface(0x872412),metal=surface(0x535265,.37,.4),steel=surface(0xcad7de,.28,.46);
  rivalDetails(T,root,k,'Tridenti',p=>{
    const lathe=(m,y0,y1,r1,r2=r1)=>add(p,new T.CylinderGeometry(r2,r1,y1-y0,18),m,0,(y0+y1)/2);
    lathe(shaft,-682,924,15.5,15.5);
    for(const y of [-688,-642,828,888,909])lathe(bronze,y,y+18,20);
    lathe(metal,-699,-648,17,18);lathe(metal,851,933,17,26);
    for(let i=-8;i<=8;i++)lathe(i%2?leather:shaft,13*i,13*i+13,16,16.7);
    for(const y of [-111,109,835,851,886,920,-661])lathe(gild,y,y+7,19,20);
    add(p,new T.BoxGeometry(266,22,24),metal,0,933);
    add(p,new T.BoxGeometry(262,5,26),steel,0,939);
    for(const s of [-1,0,1]){
      const x=s*123,tip=s?1157:1225;
      add(p,new T.CylinderGeometry(8,13,tip-990,10),metal,x,(tip+876)/2);
      for(const t of [-1,1]){
        const face=(u,v)=>[x+(2*u-1)*(22*(1-v)+3)*Math.min(1,v*7),tip-70+70*v,t*(1-Math.abs(2*u-1))*(1-v)*14];
        patch(p,steel,8,10,face);
        patch(p,metal,5,10,(u,v)=>face(.53*u,v));
      }
      add(p,new T.CylinderGeometry(12,12,14,12),gild,x,tip-70);
      for(const t of [-1,1])ball(p,edge,x,932,12*t,8);
    }
  });
}

function castAxe(T,root,k){
  const {surface,leather,edge,bronze,ball,seam,patch,line}=k;
  const wood=surface(0x6d3017),cord=surface(0x2d1613),steel=surface(0x687482,.32,.45),silver=surface(0xe7f0ed,.23,.5);
  rivalDetails(T,root,k,'Single bit axe',p=>{
    // A recurved ash haft with a straight run through the palm.
    const curve=new T.CatmullRomCurve3([[33,-199,0],[8,-117,0],[0,-68,0],[0,68,0],[-5,148,0],[-35,266,0],[-32,363,0],[-21,419,0]].map(v=>new T.Vector3(...v)));
    const grip=t=>curve.getPoint(t).toArray();
    seam(p,wood,18,grip,72);
    for(const [a,b,r,m] of [[0,.19,21,cord],[.185,.46,18,leather],[.57,.65,21,cord],[.7,.87,23,leather]]){
      const point=t=>grip(a+(b-a)*t);
      seam(p,m,r,point,24);
      for(let i=0;i<5;i++){
        const [x,y,z]=point(i*.23);
        k.add(p,new T.TorusGeometry(r,2,5,18).rotateX(1.57),!i?bronze:wood,x,y,z);
      }
    }
    ball(p,cord,31,-197,0,24,24,23);
    // Beard drops towards the fist. Convex polished bevel faces the cut.
    for(const sign of [-1,1]){
      const bit=(u,v)=>[-51+u*(209+40*Math.sin(v*3.14)),356+(2*v-1)*(36+68*u**2)-21*u,sign*(32-29*u+13*Math.sin(u*3.14))];
      patch(p,steel,18,22,bit);
      patch(p,silver,5,24,(u,v)=>bit(.84+.16*u,v));
      for(const v of [0,1])patch(p,steel,18,2,(u,t)=>bit(u,v).map((a,i)=>i===2?a*t:a));
      seam(p,bronze,3,v=>bit(.24,v),18);
      ball(p,bronze,-23,359,33*sign,16,16,6);
      ball(p,edge,-23,359,37*sign,8,8,4);
    }
    k.add(p,new T.BoxGeometry(68,82,62),steel,-50,357);
    k.add(p,new T.BoxGeometry(17,91,72),cord,-83,357);
    ball(p,bronze,-21,419,0,21,11,21);
  });
}

function castFalcata(T,root,k){
  const {patch,add,ball,edge,surface,leather,bronze,seam,line}=k;
  const blade=surface(0xb6c5d6,.33,.49),bright=surface(0xf2ffff,.25,.39),shadow=surface(0x4a5368,.38,.46);
  rivalDetails(T,root,k,'Falcata',p=>{
    add(p,new T.CylinderGeometry(14,14,149,14),leather,0,0);
    add(p,new T.BoxGeometry(94,17,39),bronze,0,70);
    line(p,bronze,13,[[0,-57,0],[4,-92,0],[36,-105,0],[58,-74,0],[49,-53,0]],24);
    ball(p,edge,45,-51,0,11,17,14);
    for(let i=-3;i<=3;i++)add(p,new T.TorusGeometry(15,2,5,18).rotateX(Math.PI/2),bronze,0,17*i);
    for(const s of [-1,1]){
      const at=(t,v)=>{
        const w=(39-12*Math.sin(5.84*t)+13*t)*Math.min(1,4.3*(1-t));
        return [9*t+81*t*t+w*(2*v-1),73+555*t,s*(.6+11*Math.sin(v*Math.PI)**.65)*(1-.87*t**8)];
      };
      patch(p,blade,48,8,at);
      patch(p,bright,48,3,(u,v)=>at(u,.8+.2*v));
      for(const f of [.18,.48])seam(p,shadow,2,t=>at(.037+.8*t,f+.12*t),26);
      ball(p,edge,0,67,19*s,14,12,5);
    }
  });
}
