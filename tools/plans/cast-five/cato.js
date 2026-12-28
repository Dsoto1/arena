// Cato Quirinus, Arles. Silver sun helm with brushed cheek pieces, grey
// beard and a blunted wooden rudis. The dark grain is in the blade itself.
const costume={skin:'#b37856',hair:'#bfb4a1',dye:'#eee0be',face:1,lift:65,
  grip:{R:{radius:15,tilt:43},L:{radius:14,tilt:55}},tip:[0,.733,0]};
function outfit(T,{api,right},k){
  const {fit,tube,band,surface,patch,seam,add,ball,line,TAU,sin,cos,gild,edge,bronze,leather}=k;
  const ivory=surface(0xf4e6c9),linen=surface(0xc4ae92),ash=surface(0x705a4d);
  const steel=surface(0x5b6570,.4,.36),silver=surface(0xd9d8ce,.34,.38);
  const hide=surface(0x884624),heart=surface(0xb86834),wood=surface(0xe2a667);
  const ember=surface(0x9e2015);
  bindings(T,k,linen,ivory,hide,silver);
  puttees(k,ash,hide,ivory);
  skirt(k,ivory,ash,bronze);
  underHelmet(api,1);
  fit('he','Flavian sun helm',p=>{
    const cap=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57);
      return [122*sin(a)*r,138+136*sin(v*1.57)-38*(1-cos(a))*r,149*r*cos(a)-6];
    };
    patch(p,silver,64,19,cap);
    for(const v of [0,.08,.14])seam(p,v===.08?gild:bronze,6,u=>cap(u,v),70,true);
    for(let j=-6;j<6;j++)seam(p,steel,3,t=>cap(j/12,.15+.8*t),22);
    for(const s of [-1,1]){
      const cheek=(u,v)=>{
        const a=.48+1.28*u-.17*v;
        return [s*(125-20*v)*sin(a),130-46*u-147*v+24*u*v,(146-21*v)*cos(a)+6];
      };
      patch(p,silver,24,10,cheek);
      for(const u of [0,1])seam(p,gild,5,t=>cheek(u,t),18);
      seam(p,bronze,6,t=>cheek(t,1),27);
      for(let j=0;j<3;j++)seam(p,steel,4,t=>cheek(.23+.15*j,.44+.34*t),12);
      ball(p,gild,115*s,88,0,20,34,33);ball(p,ember,129*s,88,0,8,18,18);
    }
    for(let j=-5;j<=5;j++){
      const a=j*.245;
      const ray=(u,v)=>{
        const x=(a+.082*(2*u-1)*(1-v))*(1+.1*v),r=40+95*v;
        return [r*sin(x),155+r*cos(x),150-60*v*v-33*sin(x)**2+5*sin(Math.PI*u)];
      };
      patch(p,j%2?gild:edge,6,14,ray);
    }
    ball(p,bronze,0,167,135,50,50,17);ball(p,edge,0,167,142,41,40,17);
    ball(p,ember,0,167,153,25,26,10);
  });
  fit('ch','Flavian cuirass',p=>{
    const shell=(u,v)=>{
      const a=TAU*u,x=sin(a),z=cos(a),r=sin(v*2.2);
      return [(181+82*r)*x,-122+(349-157*x**6)*v, (153+36*r+(z>0?25*sin(a*3)**2:0))*z];
    };
    patch(p,hide,88,22,shell);
    for(const v of [0,.08,.93,1])seam(p,v===0||v===1?gild:leather,8,u=>shell(u,v),76,true);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const chevron=(u,v)=>{const [x,y,z]=shell(s*u*.245,.105+j*.175+v*.147+.22*u);
          return [x*1.04,y,z*1.045+9*sin(Math.PI*v)]};
        patch(p,j===3?bronze:heart,32,6,chevron);
        seam(p,j%2?silver:gild,6,t=>chevron(t,0),34);
      }
      line(p,silver,29,[[139*s,142,169],[142*s,256,106],[151*s,280,1],[136*s,219,-122],[111*s,157,-165]],26);
    }
    ball(p,gild,0,119,208,44,53,15);ball(p,ember,0,119,219,22,26,10);
  });
  for(const sd of ['L','R'])fit('s'+sd,'Silver shoulder lames',p=>{
    const s=sd==='L'?1:-1;
    for(let j=0;j<3;j++){
      const plate=(u,v)=>{
        const a=(u-.5)*4.8,t=.14+.52*j+.64*v,r=168-j*5-9*v;
        return [s*(7+r*cos(a)*sin(t)),r*cos(t),r*sin(a)*sin(t)];
      };
      patch(p,silver,35,8,plate);
      seam(p,j===2?gild:steel,6,t=>plate(t,1),38);
      for(const u of [.16,.5,.84])ball(p,bronze,...plate(u,.8),7);
    }
    tube(p,leather,99,95,-95,50);band(p,edge,99,-78,5);
  },'e'+sd);
  rivalDetails(T,right,k,'Rudis',p=>{
    tube(p,hide,15,15,0,165);ball(p,wood,0,-91,0,33,31,30);
    add(p,new T.BoxGeometry(151,37,52),heart,0,86);
    for(const s of [-1,1]){
      ball(p,wood,65*s,86,0,20,21,26);
      const blade=(u,v)=>{
        const r=(50-8*sin(4*v))*Math.sqrt(Math.min(1,(1-v)*6));
        return [(2*u-1)*r,103+630*v,16*s*(1-(2*u-1)**4)];
      };
      patch(p,wood,14,40,blade);
      for(let j=0;j<4;j++)seam(p,j%2?heart:hide,1.9,t=>blade(.11+.23*j+.018*sin(14*t+j),.92*t),22);
    }
  });
}
