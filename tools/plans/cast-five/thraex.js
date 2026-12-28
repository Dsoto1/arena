// Thraex Murmillo • left scutum, right sica. A narrow fin, barred visor,
// layered manica and enamel green are the Hero miniature's identifying marks.
const costume={skin:'#ac6236',hair:'#181314',dye:'#24754d',face:null,
  grip:{R:{radius:14.5,tilt:60},L:{radius:11,tilt:90}},tip:[.192,.572,0]};

function shieldPose(T,{api,shield,right,board,profile},frame){
  const i=Number(frame.slice(1));
  api.turn.rotation.y=0;api.turn.position.setScalar(0);api.turn.updateMatrixWorld(true);
  let pivot=0;
  switch(frame[0]){
    case 'w':matchWalk(api,1,i/8,profile);break;
    case 'h':matchHit(api,1,i/7,profile);break;
    case 'l':matchLaunch(api,i/5,profile);break;
    case 'g':matchStance(api,i/10,profile);break;
    case 'p':case 's':pivot=matchPlant(api,i/7,frame[0]==='p'?45:0,profile);break;
    default:duelPose(api,1,Number(frame));
  }
  checkSol(T,api,shield,profile.pad);
  checkMount(T,api,'R',right,profile.grip.tilt);
  const up=new T.Vector3(0,1,0).transformDirection(shield.matrixWorld.clone().invert());
  board.rotation.z=Math.atan2(-up.x,up.y);
  api.turn.rotation.y=pivot*Math.PI/180;
  api.turn.updateMatrixWorld(true);
  return {ok:api.elbows().anatOk,wrists:Object.values(api.wrists()).map(w=>[w.flex,w.dev]),clash:api.clash().worst.depth};
}

function outfit(T,{api,right,board},k){
  const {fit,tube,band,add,ball,patch,seam,line,TAU,sin,cos,leather,edge,gild,bronze,surface}=k;
  const green=surface(0x137249,.45,.2),forest=surface(0x092e26),lime=surface(0x6daf40);
  const silver=surface(0xc7c6af,.39,.35),iron=surface(0x434943,.49,.33),ash=surface(0x191713);
  const fur=surface(0xba8552),hide=surface(0x784027);
  bindings(T,k,hide,forest,leather,silver);
  skirt(k,green,forest,edge);
  for(const sd of ['L','R'])fit('h'+sd,'Padded thigh',p=>{
    for(let j=0;j<5;j++){
      const r=116-5*j,y=-114-34*j;
      tube(p,j%2?leather:hide,r,r-4,y,39);
      band(p,j===4?gild:ash,r,y+14,3);
    }
  },'k'+sd);
  fit('he','Murmillo grille and dorsal fin',p=>{
    ball(p,ash,0,90,0,111,152,130);
    const cap=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57);
      return [131*sin(a)*r,114+147*sin(v*1.57)-38*(1-cos(a))*r,-8+155*r*cos(a)];
    };
    patch(p,iron,56,18,cap);
    const brim=(u,v)=>{
      const a=u*TAU;
      return [(120+69*v)*sin(a),134-27*(1-cos(a))-37*v*v,(151+62*v)*cos(a)];
    };
    patch(p,green,80,8,brim);
    for(const v of [0,.87,1])seam(p,v===1?silver:gild,4,u=>brim(u,v),80,true);
    const neck=(u,v)=>{
      const a=u*TAU;
      return [(129-9*sin(v*3.14))*sin(a),122-141*v-27*(1-cos(a))*(1-v),155*cos(a)+10*v];
    };
    patch(p,forest,62,12,neck);
    for(const s of [-1,1]){
      for(let j=0;j<=6;j++)seam(p,silver,4,v=>neck(s*(j+.35)*.023,v),14);
      const crest=(u,v)=>{
        const a=-.69+u*2.58;
        return [s*(17+21*v),114+(148+v*(98+31*u))*cos(a),-(156+74*v)*sin(a)-v*31];
      };
      patch(p,green,44,10,crest);
      for(let j=0;j<12;j++)seam(p,j%3?forest:gild,3,v=>crest((j+.5)/12,v),10);
      seam(p,edge,5,u=>crest(u,1),38);
      ball(p,silver,118*s,60,-7,19,51,45);
      ball(p,green,131*s,60,-7,13,37,31);
    }
    patch(p,forest,42,6,(u,v)=>[(2*v-1)*38,114+(246+31*u)*cos(-.69+u*2.58),-230*sin(-.69+u*2.58)-31]);
    for(const v of [.46,.9,1])seam(p,v===1?gild:iron,6,u=>neck(u,v),60,true);
  });
  fit('sL','Fur and bronze manica',p=>{
    const cap=(a,t,r)=>[12+r*cos(a)*sin(t),r*cos(t),r*sin(a)*sin(t)];
    patch(p,fur,90,26,(u,v)=>cap((u-.5)*5.2,.03+v*2.47,150+9*sin(124*u+7*v)+11*cos(47*v-70*u)));
    for(let j=0;j<3;j++){
      const plate=(u,v)=>cap((u-.5)*(4.3-.37*j),.16+.44*j+.54*v,177-7*j-6*v);
      patch(p,j===1?forest:green,34,8,plate);
      seam(p,silver,6,u=>plate(u,1),36);
      for(const u of [.1,.33,.67,.9])ball(p,gild,...plate(u,.72),6);
      tube(p,iron,106-7*j,102-7*j,-113-48*j,54);
      band(p,edge,106-7*j,-98-48*j,4);
    }
  },'eL');
  rivalDetails(T,board,k,'Scutum of Pompeii',p=>{
    const arch=(u,v,d=0)=>{
      const x=(u-.5)*550;
      return [x,(v-.5)*(796-84*Math.abs(2*u-1)**9),19-.00072*x*x+d];
    };
    patch(p,green,40,24,arch);patch(p,leather,40,24,(u,v)=>arch(u,v,-20));
    for(const t of [0,1]){
      for(const z of [-14,0]){
        seam(p,silver,14,u=>arch(u,t,z),42);
        seam(p,silver,14,v=>arch(t,v,z),32);
      }
      for(const q of [.041,.959]){
        seam(p,forest,6,u=>arch(u,q,2),36);
        seam(p,forest,6,v=>arch(q,v,2),36);
      }
    }
    for(const s of [-1,1])for(const d of [-1,1]){
      const bolt=(u,v)=>{
        const x=59+148*v+29*sin(TAU*v)+(u-.5)*54*(1-v);
        return [s*x,d*(85+244*v),25-.00072*x*x];
      };
      patch(p,lime,4,21,bolt);
      seam(p,edge,5,t=>bolt(0,t),22);
    }
    for(const [mat,z,r,h] of [[iron,16,147,29],[gild,35,127,37],[silver,48,99,70],[green,104,44,20]])
      ball(p,mat,0,0,z,r,r*1.08,h);
    for(let j=0;j<12;j++)ball(p,edge,118*sin(j*TAU/12),128*cos(j*TAU/12),56,7);
  });
  rivalDetails(T,right,k,'Curved sica',p=>{
    tube(p,leather,15,15,0,156);ball(p,gild,0,-88,0,27);
    add(p,new T.BoxGeometry(119,23,37),bronze,0,83);
    for(const s of [-1,1]){
      ball(p,gild,s*56,81,0,13,14,22);
      const blade=(u,v)=>{
        const bend=Math.max(0,(v-.44)/.56),r=(u-.5)*89*Math.min(1,(1-v)*4);
        return [192*bend**1.42+r,94+478*v-r*bend,13*s*(1-Math.abs(2*u-1))*(1-v)];
      };
      patch(p,silver,6,32,blade);
      patch(p,iron,6,32,(u,v)=>blade(.08+.42*u,v));
    }
  });
}
