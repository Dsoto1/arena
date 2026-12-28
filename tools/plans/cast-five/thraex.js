// Thraex Murmillo • left Thracian shield, right sica. A narrow fin, barred visor,
// layered manica and enamel green are the Hero miniature's identifying marks.
const costume={skin:'#ac6236',hair:'#181314',dye:'#24754d',face:null,
  grip:{R:{radius:14.5,tilt:60},L:{radius:11,tilt:90}},tip:[.192,.572,0]};

// Left shoulder advances under the guard. At impact the hand pushes
// through the boss, then gives with the knee. During the cut the grip
// moves out of the blade path while the elbow stays behind the board.
function shieldTrack(spec,reach,{changed,walk,hit,step,settle,brace,yielding,draw,drive,sample,targets}){
  // The single changed-equipment sheet also serves unarmed fighters.
  // Draw the lead fist in to cover the chest and bring the trailing fist
  // up off the hip. A retained shield is mounted to this adjusted hand.
  if(changed){
    reach('L',[.23+.12*drive,-.84+.20*brace,.45+.26*brace-.14*drive+.09*walk],
      [-.33-.04*brace+.16*drive,.67+.07*brace+.09*drive-.09*walk,.92-.11*hit],
      [-1,.22,.12]);
  }else reach('L',[.15+.16*drive+.12*hit,-.93+.28*brace-.09*yielding,
    .37+.14*brace-.19*yielding-.20*drive+.11*draw+.085*walk-.07*step],
    [-.10-.025*brace+.34*drive+.07*draw+.12*hit,
      .40+.18*brace+.08*drive+.06*draw+.04*step-.13*hit+.04*settle-.04*walk,1],
    [-1,0,.04]);
  // Open a lane outside the shield, turning the edge into the diagonal
  // cut. Keep the sword elbow under the hand through the recovery.
  const [out,up,z,pole,roll]=sample([
    [0,[42,36,-26,0,-.21]],[11,[42,36,-26,0,-.21]],[20,[22,73,-18,0,-.18]],
    [35,[42,36,-26,0,-.21]],[42,[16,41,-10,0,-.24]],[47,[28,26,0,0,-.14]],
    [49,[18,12,0,-.12,-.15]],[51,[52,-20,22,-.36,-.16]],
    [52,[48,-55,39,-.32,-.13]],[54,[53,-82,35,-.35,-.095]],
    [56,[66,-30,10,-.26,-.14]],[59,[54,30,0,-.12,-.20]],
    [64,[48,42,-16,0,-.24]],[68,[42,36,-26,0,-.21]],[72,[42,36,-26,0,-.21]]]);
  spec.h.R[0]-=out;spec.h.R[1]+=up;spec.h.R[2]+=z;
  spec.hp.R[1]+=pole;
  if(changed){
    const free=1-Math.max(draw,drive);
    spec.h.R[0]+=92*free;spec.h.R[1]+=86*free;
    spec.hp.R[0]*=.65;
  }
  // Keep the face of the blade visible from above in guard.
  targets.roll=roll;
}

function seatShield(T,{api,left,board},{brace,drive,draw,hit,yielding,walk}){
  const v=(...p)=>new T.Vector3(...p);
  // Horizontal bar, palm down. Use the bar itself as the local cross
  // axis, so both mounting posts follow the grip even in a planted turn.
  const cross=v(0,-1,0).applyQuaternion(left.quaternion);
  const toWrist=api.B.rig.bones.wL.getWorldQuaternion(new T.Quaternion()).invert();
  const up=v(0,1,0).applyQuaternion(toWrist);
  const normal=cross.clone().cross(up).normalize();
  const pitch=(3+4*brace+3*yielding-7*drive+2*draw-6*hit-2*walk)*Math.PI/180;
  normal.applyAxisAngle(cross,-pitch);
  if(normal.dot(v(0,0,1).applyQuaternion(toWrist))<.77)throw Error('Reversed shield');
  board.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(cross,normal.clone().cross(cross),normal));
  board.position.copy(left.position).addScaledVector(normal,.092);
  api.turn.updateMatrixWorld(true);
  for(const side of [-1,1]){
    const socket=board.localToWorld(v(.072*side,0,-.092));
    const handle=left.localToWorld(v(0,-.072*side,0));
    if(handle.distanceTo(socket)>.0001)throw Error('Detached shield bar');
  }
}

function outfit(T,{api,right,board},k){
  const {fit,tube,band,add,ball,patch,seam,line,TAU,sin,cos,leather,edge,gild,bronze,surface}=k;
  const green=surface(0x1d773d,.45,.2),forest=surface(0x092e26),lime=surface(0x96c438);
  const silver=surface(0xc7c6af,.39,.35),iron=surface(0x434943,.49,.33),ash=surface(0x191713);
  const fur=surface(0xba8552),hide=surface(0x784027);
  bindings(T,k,hide,forest,leather,silver);
  skirt(k,green,forest,edge);
  puttees(k,green,hide,forest);
  for(const side of ['L','R'])fit('k'+side,'Green leg bindings',p=>{
    for(const sign of [-1,1]){
      const tape=(u,v)=>{
        const a=sign*v*TAU*1.55,r=92-34*v;
        return [r*sin(a),-63-293*v-20*u,r*cos(a)];
      };
      patch(p,forest,4,56,tape);
      seam(p,green,3,t=>tape(.56,t),54);
    }
  },'a'+side);
  fit('he','Thracian helm and cheek guards',p=>{
    ball(p,ash,0,90,0,111,152,130);
    const cap=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57);
      return [131*sin(a)*r,114+147*sin(v*1.57)-38*(1-cos(a))*r,-8+155*r*cos(a)];
    };
    patch(p,silver,56,18,cap);
    const brim=(u,v)=>{
      const a=u*TAU;
      return [(120+69*v)*sin(a),134-27*(1-cos(a))-37*v*v,(151+62*v)*cos(a)];
    };
    patch(p,iron,80,8,brim);
    for(const v of [0,.87,1])seam(p,v===1?silver:gild,4,u=>brim(u,v),80,true);
    const neck=(u,v)=>{
      const a=u*TAU;
      return [(129-9*sin(v*3.14))*sin(a),122-141*v-27*(1-cos(a))*(1-v),155*cos(a)+10*v];
    };
    patch(p,iron,62,12,neck);
    line(p,gild,7,[[-102,119,119],[0,209,126],[102,119,119]]);
    line(p,silver,5,[[-90,123,130],[0,194,142],[90,123,130]]);
    line(p,silver,8,[[0,131,161],[0,48,170],[0,-14,154]]);
    for(let j=-3;j<=3;j++)line(p,edge,4,[[0,125,164],[j*7,138,158],[j*13,168-8*Math.abs(j),155]]);
    for(const s of [-1,1]){
      const cheek=(u,v)=>{
        const a=.07+1.16*u;
        return [s*(119-13*v)*sin(a),96-96*v-23*v*(1-u),162*cos(a)+7*v];
      };
      patch(p,silver,28,9,cheek);
      for(const u of [0,.99])seam(p,iron,4,v=>cheek(u,v),12);
      for(const v of [0,1])seam(p,gild,4,u=>cheek(u,v),20);
      for(const [u,v] of [[.19,.14],[.36,.10],[.53,.09],[.70,.07],[.26,.31],[.44,.28],[.62,.26],[.35,.47],[.53,.44]]){
        const [x,y,z]=cheek(u,v);
        ball(p,ash,x,y,z,9,9,9);
      }
      const [x,y,z]=cheek(.40,.74);
      ball(p,bronze,x,y,z,21,18,19);ball(p,edge,x,y,z+6,15);
      seam(p,edge,5,u=>[s*(23+81*u),129+17*sin(u*3.14)-17*u,158-40*u*u],24);
      const crest=(u,v)=>{
        const a=-.69+u*2.58;
        return [s*(17+21*v),114+(148+v*(98+31*u))*cos(a),-(156+74*v)*sin(a)-v*31];
      };
      patch(p,forest,44,10,crest);
      for(let j=0;j<12;j++)seam(p,j%3?green:gild,3,v=>crest((j+.5)/12,v),10);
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
  rivalDetails(T,board,k,'Thracian shield of Pompeii',p=>{
    const arch=(u,v,d=0)=>{
      const x=(u-.5)*460;
      return [x,(v-.5)*(620-68*Math.abs(2*u-1)**9),19-.00072*x*x+d];
    };
    for(const s of [-1,1]){
      // Each socket cups an end of the 160 mm bar. Both posts seat in
      // the curved backing. Reinforce the back with two ash battens.
      add(p,new T.BoxGeometry(26,34,94),bronze,72*s,0,-47);
      ball(p,gild,72*s,0,-92,17,20,19);
      add(p,new T.BoxGeometry(27,551,18),hide,72*s,0,-11);
      for(const y of [-258,-140,140,258])ball(p,bronze,72*s,y,-21,9);
    }
    patch(p,green,40,24,arch);
    for(let i=1;i<6;i++){
      const tint=surface([0x368a36,0x59a63d,0x74b532,0x91c638,0xafd550][i-1]);
      patch(p,tint,28,20,(u,v)=>arch(.5+(u-.5)*(.98-i*.109),.5+(v-.5)*(.98-i*.086),i*.65));
    }
    patch(p,leather,40,24,(u,v)=>arch(u,v,-20));
    for(const t of [0,1]){
      for(const z of [-14,0]){
        seam(p,silver,14,u=>arch(u,t,z),42);
        seam(p,silver,14,v=>arch(t,v,z),32);
      }
      for(const q of [.041,.959]){
        seam(p,forest,6,u=>arch(u,q,4),36);
        seam(p,forest,6,v=>arch(q,v,4),36);
      }
    }
    for(const s of [-1,1])for(const d of [-1,1]){
      const bolt=(u,v)=>{
        const x=58+111*v+22*sin(TAU*v)+(u-.5)*45*(1-v);
        return [s*x,d*(78+178*v),25-.00072*x*x];
      };
      patch(p,forest,4,21,bolt);
      seam(p,edge,5,t=>bolt(0,t),22);
    }
    for(const [mat,z,r,h] of [[iron,16,119,29],[gild,35,103,30],[silver,48,80,53],[green,93,37,17]])
      ball(p,mat,0,0,z,r,r*1.08,h);
    for(let j=0;j<12;j++)ball(p,edge,96*sin(j*TAU/12),102*cos(j*TAU/12),56,7);
  });
  rivalDetails(T,right,k,'Curved sica',p=>{
    tube(p,leather,15,15,0,156);ball(p,gild,0,-88,0,27);
    for(let j=-3;j<=3;j++)band(p,bronze,15,j*19,3);
    const honed=surface(0xeaf1fa,.27,.46);
    add(p,new T.BoxGeometry(119,23,37),bronze,0,83);
    for(const s of [-1,1]){
      ball(p,gild,s*56,81,0,13,14,22);
      const blade=(u,v)=>{
        const bend=Math.max(0,(v-.44)/.56),r=(u-.5)*89*Math.min(1,(1-v)*4);
        return [192*bend**1.42+r,94+478*v-r*bend,13*s*(1-Math.abs(2*u-1))*(1-v)];
      };
      patch(p,silver,6,32,blade);
      patch(p,iron,6,32,(u,v)=>blade(.08+.42*u,v));
      seam(p,honed,3.5,v=>blade(.98,v),32);
      seam(p,silver,2.2,v=>blade(.5,v),32);
    }
  });
}
