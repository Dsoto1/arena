// Varinius Gracchi, Capua. The gilt guard and blue pendants reference
// the owner's Royalty token. A bare off hand keeps the short blade readable.
const costume={skin:'#be774a',hair:'#1d1310',dye:'#204584',face:null,lift:105,
  grip:{R:{radius:14,tilt:38},L:{radius:14,tilt:55}},tip:[0,.417,0]};
function outfit(T,actor,k){
  const {api,right}=actor;
  const {fit,surface,ball,patch,seam,line,add,gild,edge,bronze,leather,TAU,sin,cos}=k;
  const blue=surface(0x204c98),dark=surface(0x101e3d),azure=surface(0x4384d2);
  const steel=surface(0x344052,.39,.41),black=surface(0x14151c,.58,.23);
  const silver=surface(0xd7e9f3,.28,.41),brass=surface(0xffbf41,.37,.34);
  bindings(T,k,black,blue,blue,gild);
  soldierLorica(T,api,k);
  rivalDetails(T,right,k,'Royal pugio',p=>{
    const lathe=(m,r,y,h)=>add(p,new T.CylinderGeometry(r,r,h,24),m,0,y);
    lathe(leather,14,0,156);
    for(let i=-4;i<=4;i++)lathe(i%3?black:gild,15,i*15,4);
    ball(p,gild,0,-88,0,28,24,23);ball(p,blue,0,-88,0,30,15,15);
    add(p,new T.BoxGeometry(112,22,42),bronze,0,79);
    for(const s of [-1,1]){
      ball(p,edge,51*s,77,0,12,15,22);
      ball(p,brass,0,79,18*s,26,19,5);ball(p,blue,0,79,22*s,12,12,5);
      const facet=(u,v)=>{
        const w=(44-9*sin(v*8))*Math.min(1,3.34*(1-v));
        return [(2*u-1)*w,89+328*v,s*14*(1-Math.abs(2*u-1))*(1-v)];
      };
      patch(p,silver,6,25,facet);
      patch(p,steel,6,25,(u,v)=>facet(.08+.42*u,v));
      seam(p,edge,2.5,v=>facet(.5,.65*v),22);
    }
  });
  // A deep brow and swept flutes keep the silhouette of the painted cassis
  // from the front, the board's high oblique projection and behind.
  fit('he','Cassis of Capua',p=>{
    ball(p,black,0,86,-6,106,132,126);
    const dome=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57),f=cos(a);
      return [(118+3*cos(8*a))*sin(a)*r,117+156*sin(v*1.57)-32*(1-f)*r*r,143*f*r-7];
    };
    patch(p,steel,72,24,dome);
    for(let j=-4;j<4;j++)seam(p,j%2?black:bronze,4,v=>dome(j/8,v),28);
    for(const s of [-1,1]){
      const jaw=(u,v)=>{
        const a=.015+1.57*u,r=1-.19*v**3;
        return [s*r*121*sin(a),74+31*sin(a*1.7)-99*v+35*u*u*v,
                (158-9*u)*r*cos(a)+5*(1-u)+13*(1-v)*(1-u)**3];
      };
      patch(p,steel,32,14,jaw);
      for(const v of [0,1])seam(p,gild,6,u=>jaw(u,v),38);
      for(let j=0;j<4;j++)seam(p,black,3,v=>jaw(.25+j*.105,.24+.49*v),9);
      const brow=(u,v)=>{
        const a=1.63*u;
        return [123*s*sin(a),109+39*sin(a*1.8)-42*u**4+v*(65-55*u),-4+159*cos(a)+15*sin(v*3.14)];
      };
      patch(p,bronze,40,6,brow);
      for(const v of [0,1])seam(p,edge,6,u=>brow(u,v),36);
      for(let j=0;j<6;j++)ball(p,brass,...brow(.16+.14*j,.5),6);
      // Black ram's horns with scalloped gold sockets, tapering to the rear.
      const horn=(u,v)=>{
        const a=u*TAU,r=(1-v)**.77*(49+2.8*cos(v*71));
        return [s*(76+144*v+12*sin(a)*r/44),203+58*v-121*v*v+cos(a)*r,
          -3-131*v*v+sin(a)*r];
      };
      patch(p,black,27,46,horn);
      for(const v of [.1,.18,.24])seam(p,v===.18?bronze:gild,5,u=>horn(u,v),26,true);
      for(let j=0;j<6;j++)seam(p,steel,2.6,v=>horn(j/6,.26+.68*v),20);
      ball(p,bronze,112*s,91,-9,16,41,32);
      ball(p,brass,121*s,91,-9,13,31,22);
      ball(p,blue,131*s,91,-9,8,17,12);
      const nape=(u,v)=>{
        const a=1.42+1.73*u;
        return [s*(118+17*v)*sin(a),86-100*v+14*cos(a),-8+(148+30*v)*cos(a)];
      };
      patch(p,black,32,9,nape);
      seam(p,gild,5,u=>nape(u,1),32);
    }
    const diamond=(size,z,mat)=>patch(p,mat,12,14,(u,v)=>{
      const a=2*v-1;return [(2*u-1)*size*.68*(1-Math.abs(a)),158+a*size,z-20*a+7*sin(Math.PI*u)];
    });
    diamond(65,171,brass);diamond(39,175,dark);diamond(24,179,azure);
    line(p,gild,9,[[0,-23,132],[0,77,178],[0,108,173],[0,198,144],[0,276,27],[0,263,-58]],45);
  });
  fit('ch','Embossed gorget and pectoral',p=>{
    for(const s of [-1,1]){
      const curve=(u,v)=>{
        const a=1.84*u;
        return [s*(200+16*v)*sin(a),124+44*sin(a)-56*v,207*cos(a)+19*sin(3*a)**2*cos(a)+9*sin(v*3.14)];
      };
      patch(p,brass,34,8,curve);
      for(const v of [0,1])seam(p,v?bronze:edge,4,u=>curve(u,v),32);
      for(let j=1;j<=5;j++){
        const a=.045+j*.047;
        seam(p,bronze,3,t=>curve(a+.045*t,.25+.65*t),8);
      }
    }
    ball(p,bronze,0,123,209,36,47,14);
    ball(p,edge,0,123,219,29,38,12);
    ball(p,blue,0,123,229,19,27,9);
  });
  skirt(k,blue,dark,azure,true);
}
