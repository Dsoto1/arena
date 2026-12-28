// Cato Quirinus, Arles. Silver sun helm with brushed cheek pieces, grey
// beard and a blunted wooden rudis. The dark grain is in the blade itself.
const costume={skin:'#b37856',hair:'#bfb4a1',dye:'#eee0be',face:1,
  grip:{R:{radius:15,tilt:55},L:{radius:14,tilt:55}},tip:[0,.733,0]};
function outfit(T,{api,right},k){
  const {fit,tube,band,surface,patch,seam,add,ball,line,TAU,sin,cos,gild,edge,bronze,leather}=k;
  const ivory=surface(0xf4e6c9),linen=surface(0xc4ae92),ash=surface(0x705a4d);
  const steel=surface(0x5b6570,.4,.36),silver=surface(0xd9d8ce,.34,.38);
  const hide=surface(0x884624),heart=surface(0xb86834),wood=surface(0xe2a667);
  const ember=surface(0x9e2015);
  bindings(T,k,linen,ivory,hide,silver);
  puttees(k,ash,hide,ivory);
  skirt(k,ivory,ash,bronze);
  // The pale diagonal baldric and inset buckle pick up the printed token.
  fit('pe','Silver buckle',p=>{
    ball(p,silver,-41,53,194,74,41,14);ball(p,bronze,-41,53,202,64,32,11);
    ball(p,edge,-41,53,210,43,23,9);
  });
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
    const strap=(u,v)=>{
      const a=-.175+.05*u+.212*v;
      const [x,y,z]=shell(a,.06+.90*v);
      return [x*1.077,y,z*1.072+16];
    };
    patch(p,linen,8,35,strap);
    for(const u of [0,1])seam(p,ivory,4,t=>strap(u,t),40);
    for(const v of [.19,.23])seam(p,gild,5,t=>strap(t,v),12);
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
  fit('eL','Overlapping silver bracer',p=>{
    for(let i=0;i<4;i++){
      tube(p,silver,62-i*3,60-i*3,-146-25*i,29);
      band(p,steel,62-i*3,-157-25*i,2.5);
    }
  },'wL');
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

// A one-handed descending cut. The left hand covers the ribs and tucks
// in under the chin on the draw. Keep the elbow soft as the weight moves.
function veteranTrack(spec,reach,{phase,diagonal,changed,walk,hit,step,settle,brace,yielding,draw,drive,sample,targets}){
  reach('L',[.26+.16*drive,-.88+.22*brace-.05*yielding,.42+.24*brace-.24*drive+.09*walk+.06*step],
    [-.49-.13*brace+.18*drive,.72+.14*brace+.21*drive-.1*walk+.22*draw+.08*settle,.93-.10*hit],
    [-.49,1,-.04]);
  const [out,up,z,pole,roll]=sample([
    [0,[12,47,-22,0,-.16]],[11,[12,47,-22,0,-.16]],[20,[24,105,-28,0,-.18]],
    [35,[12,47,-22,0,-.16]],[42,[-14,60,24,0,-.25]],[47,[-43,75,33,-.04,-.18]],
    [49,[-25,36,2,-.10,-.18]],[51,[0,5,-12,-.23,-.12]],
    [52,[0,-18,-22,-.26,-.06]],[54,[6,-56,-22,-.34,-.07]],
    [56,[44,-28,-32,-.28,-.11]],[59,[43,23,-11,-.08,-.15]],
    [64,[21,42,-15,0,-.16]],[68,[12,47,-22,0,-.16]],[72,[12,47,-22,0,-.16]]]);
  spec.h.R[0]-=out;spec.h.R[1]+=up;spec.h.R[2]+=z;
  spec.hp.R[1]+=pole;
  if(changed){
    const free=1-Math.max(draw,drive);
    spec.h.R[0]+=73*free;spec.h.R[1]+=114*free;spec.h.R[2]+=52*free;
    spec.hp.R[0]*=.61;
  }
  targets.roll=roll;
  // Position is in the same millimetres as duelPose. The two pole
  // components steer the elbow. Roll controls the face of the rudis.
  function right(x,y,z,poleX,poleY,roll){
    spec.h.R[0]+=x;spec.h.R[1]+=y;spec.h.R[2]+=z;
    spec.hp.R[0]+=poleX;spec.hp.R[1]+=poleY;targets.roll=roll;
  }
  if(phase===51)right(-159,8,-140,-.06,-.20,-.14);
  if(phase===52)diagonal?right(-74,-51,-34,-.214,.057,-.456):right(-131,-46,-190,-.099,-.221,-.302);
  if(phase===53)diagonal?right(-65,-63,-36,-.18,.05,-.42):right(-107,-52,-178,-.11,-.19,-.28);
  if(!changed&&phase===54){
    if(diagonal)right(-191,93,-588,.509,-1.119,.101);
    else right(-145,-19,-497,-.243,-.826,.196);
  }
  if(phase===56)right(-95,38,-97,-.04,-.33,-.18);
  if(phase===59)right(-23,29,-76,-.10,-.04,-.17);
}

// Catch against a braced shield earlier than an unopposed strike. Let
// the weight settle back over the trailing leg before solving either arm.
function veteranStep(spec,phase,diagonal,changed){
  if(changed||phase!==54)return;
  spec.p[2]-=diagonal?238:215;
  const lift=diagonal?3.38:5.77;
  spec.j.ch[0]-=lift;spec.j.sp[0]-=.8*lift;spec.j.ne[0]+=1.5*lift;
}
