// Decimus Triarius. Geometry in millimetres unless attached directly to the rig.
// The Centurian is a bronze/red variation of the Cassius study's helmet.
function centurion(T,head,kit) {
  const {sin,cos,TAU,add,ball,gild,edge,bronze,surface,patch,seam}=kit;
  const iron=surface(0xbd7221,.4,.38),silver=surface(0xffd47a,.39,.32);
  const shade=surface(0x151518),blue=surface(0xa51016),light=surface(0xef4631),dark=surface(0x530812);
  rivalDetails(T,head,kit,'Centurian',p=>{
    const bowl=(u,v)=>{
      const a=u*TAU, w=cos(v*1.57), drop=(1-cos(a))*21;
      return [112*w*sin(a),116+145*sin(v*1.57)-drop*w*w,137*w*cos(a)-6];
    };
    patch(p,iron,56,16,bowl);
    for(const side of [-1,1])seam(p,silver,3,v=>bowl(side*.15,v),22);
    // Neck flare, brow visor, and shadow recessed under the cheek pieces.

    const rear=(u,v)=>{
      const a=1.23+3.82*u;
      return [(111+31*v*v)*sin(a),114-100*v,(139+37*v*v)*cos(a)-5];
    };
    patch(p,iron,38,8,rear);
    for(const v of [.67,1])seam(p,gild,3,u=>rear(u,v),52);
    const brim=(u,v)=>{
      const a=TAU*u,x=Math.max(0,cos(a)),r=v*(5+16*x*x);
      return [(112+r)*sin(a),139-21*(1-cos(a))-15*v+9*Math.cos(a*6)*x*x*x,(136+r)*cos(a)-5];
    };
    patch(p,gild,96,6,brim);
    for(const v of [0,1])seam(p,v?edge:bronze,4,u=>brim(u,v),96,true);
    for(let k=0;k<24;k++)ball(p,gild,...bowl(k/24,.134),4);
    for(const s of [-1,1]) {
      const cheek=(u,v)=>{
        const a=(.38+1.14*u)+v*.07;
        const r=1-.165*v*v;
        return [s*r*112*sin(a),62+15*u+30*u**4-100*v+36*u**3*v+9*cos(TAU*u)*v,133*r*cos(a)+3];
      };
      patch(p,iron,24,12,cheek);
      for(const v of [0,1])seam(p,edge,3,u=>cheek(u,v),28);
      seam(p,gild,3,v=>cheek(0,v),16);
      for(let k=0;k<4;k++)for(let j=0;j<3;j++)ball(p,shade,...cheek(.12+.095*k+j*.021,.29+j*.155),5);
      ball(p,bronze,s*109,93,8,11,37,37);
      ball(p,gild,s*118,93,8,10,27,27);
      ball(p,iron,s*124,93,8,10,18,18);
      ball(p,edge,s*132,93,8,6);
    }
    patch(p,gild,8,10,(u,v)=>[(2*u-1)*(9+13*v**4),134-41*v,128+17*sin(Math.PI*v)+7*sin(Math.PI*u)]);
    // Acanthus-like brow relief and inset garnet from the Soldier card.
    for(const s of [-1,1]){
      for(let i=0;i<7;i++){
        const a=(i+.7)*s*.025;
        const leaf=(t)=>bowl(a+s*.02*t,.125+t*(.23-.013*i));
        seam(p,edge,3,leaf,12);
        ball(p,bronze,...leaf(.03),6);
        ball(p,gild,...leaf(.1),5);
      }
    }
    ball(p,bronze,0,162,132,20,29,9);ball(p,edge,0,162,137,16,24,7);
    ball(p,dark,0,162,142,11,17,6);ball(p,light,3,167,146,5,8,3);
    // A ridged oxblood horsehair crest. The tufts splay away from the curved
    // bronze channel, and the last row trails down behind the neck.
    const plume=(u,v,s)=>{
      const a=-1.05+2.59*u;
      const length=v*(113+19*cos(3*u)+4*sin(158*u)+6*sin(72*u));
      return [s*(18+9*v+2*cos(41*u)),126+(173+length)*cos(a)-23*u*v,(157+length)*-sin(a)-5-29*v];
    };
    for(const s of [-1,1]){
      patch(p,dark,100,6,(u,v)=>plume(u,v,s));
      patch(p,bronze,48,3,(u,v)=>plume(u,-.52*v,1.23*s));
      seam(p,edge,4,u=>plume(u,0,s*1.2),48);
      for(let k=0;k<=8;k++)ball(p,gild,...plume(k/8,-.16,s*1.24),5);
      for(let k=0;k<30;k++) {
        const color=k%5===2?light:k%3===0?dark:blue;
        patch(p,color,5,5,(u,v)=>plume((k+u)/30,v,s*(1+.2*sin(u*Math.PI))));
      }
    }
    for(const v of [1,-.52])patch(p,v===1?blue:bronze,94,4,(u,t)=>plume(u,v,2*t-1));
    for(const u of [0,1])patch(p,dark,6,5,(t,v)=>plume(u,v,2*t-1));
  });
}


async function buildSoldier(T,faces){
  const profile={...FIGHTERS[1],look:{skin:'#c99a72',hair:'#2a1d14',cloth:'#832016'}};
  const api=await newHuman(T,profile),B=api.B,b=B.rig.bones;
  const kit=dressTools(T),{surface,ball,add,patch,seam,TAU,sin,cos,bronze,gild,edge,leather}=kit;
  const black=surface(0x29171b),ox=surface(0x713619),hide=surface(0x99461e),brass=surface(0xdf9630,.38,.39);
  const wine=surface(0x940f18),red=surface(0xbd251d),bone=surface(0xd8b473);
  const iron=surface(0x484453,.48,.38),silver=surface(0xb8ccd3,.32,.37);
  const group=(parent,layer)=>{const g=new T.Group();g.userData.layer=layer;parent.add(g);return g};
  const joint=(name,to,layer)=>{
    const g=group(b[name],layer);
    g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),b[to].position.clone().normalize());
    return g;
  };
  // Retain the rig's grip calibration. Retire the original waist decoration.
  const sword=b.wR.children.find(m=>m.userData.w4?.k==='gladius');
  const shield=b.wL.children.find(m=>m.userData.g102&&m.geometry.parameters?.radiusTop===.34);
  B.group.traverse(m=>{
    if(m.isMesh&&m!==B.body&&m!==sword&&m.parent!==b.wL)m.visible=false;
  });
  B.body.userData.layer='skin';
  stoneBase(T,api,kit,true);
  aulusBoots(T,api);
  for(const s of ['L','R'])b['k'+s].getObjectByName('Greave '+s).userData.layer='greaves';
  soldierHead(T,api,0,faces[0]);
  soldierTraits(T,api);
  soldierLorica(T,api,kit);
  const galea=group(b.he,'helmet');galea.position.y=.024;
  centurion(T,galea,kit);
  const circle=(p,m,r,t,y)=>add(p,new T.TorusGeometry(r,t,6,40).rotateX(Math.PI/2),m,0,y);
  const tube=(p,m,rt,rb,h,y)=>add(p,new T.CylinderGeometry(rt,rb,h,36),m,0,y);

  // Sand linen, criss-crossed bindings and two overlapping leather hip skirts.
  rivalDetails(T,group(b.pe,'tunic'),kit,'Linen',p=>{
    const cut=(u,t)=>{
      const a=u*TAU,k=6*sin(a*18+t)+3*sin(a*13+2*t);
      return [(186+41*t+k)*sin(a),99-211*t+10*t*sin(a*5),(151+42*t+k)*cos(a)+18*t];
    };
    patch(p,bone,112,12,cut);
    for(const v of [.91,.97])seam(p,ox,3,u=>cut(u,v),94,true);
    patch(p,leather,56,3,(u,v)=>[(181-11*v)*sin(u*TAU),106-38*v,(155-10*v)*cos(u*TAU)]);
    for(const s of [-1,1]) {
      const corner=(u,t)=>[s*(91-83*t)*(u*2-1),-52-t*183+46*Math.abs(2*u-1)*t,201+6*t-37*(u-.5)**2+s*1];
      if(s===1){
        patch(p,bone,17,6,corner);for(const u of [0,1])seam(p,ox,4,v=>corner(u,v),10);
      }
    }
  });
  for(const side of ['L','R']){
    const sg=side==='L'?1:-1;
    rivalDetails(T,joint('h'+side,'k'+side,'tassets'),kit,'Thigh lames',p=>{
      for(let j=0;j<3;j++){
        const cut=(u,t)=>{
          const a=(u-.50)*3.4+.28, r=152-15*j-7*t;
          return [sg*(r*cos(a)+18),40-j*87-120*t-14*sin(Math.PI*u),r*sin(a)-9];
        };
        patch(p,j===2?ox:hide,39,7,cut);
        for(const t of [.09,.91])seam(p,leather,5,u=>cut(u,t),32);
        for(const u of [.19,.42,.65,.87])ball(p,brass,...cut(u,.78),6);
        for(const u of [.04,.96]){seam(p,black,4,t=>cut(u,t),14);ball(p,brass,...cut(u,.78),7)}
      }
    });
    rivalDetails(T,joint('e'+side,'w'+side,'wraps'),kit,'Wrapped forearm',p=>{
      for(let j=0;j<6;j++){
        const r=68-j*4.8,y=-70-34*j;
        tube(p,j%2?black:iron,r,r-3,39,y);
        circle(p,j%2?ox:leather,r,3,y+15);
        if(!j||j===5)circle(p,brass,r,3,y+13);
        ball(p,brass,sg*(r-3),y,11,4);
      }
    });
    rivalDetails(T,joint('k'+side,'a'+side,'base'),kit,'Calf ties',p=>{
      const radius=t=>79-36*t;
      for(const s of [-1,1]){
        const tie=(u,t)=>{
          const a=s*t*TAU*1.23+(side==='L'?.17:0),r=radius(t)+2*s;
          return [r*sin(a),-86-249*t+24*u,(r+12)*cos(a)-6];
        };
        patch(p,leather,2,72,tie);
        seam(p,ox,2,t=>tie(0,t),52);
      }
      for(const t of [0,1])tube(p,leather,radius(t)+8,radius(t)+7,25,-80-242*t);
    });
  }

  // The card's paired leather straps meet at a ring above Belt II.
  rivalDetails(T,group(b.ch,'straps'),kit,'Harness',p=>{
    for(const s of [-1,1]) {
      for(const back of [false,true]){
        const curve=new T.CatmullRomCurve3((back?
          [[137,310,0],[129,255,-98],[97,104,-148],[54,-6,-149],[10,-106,-141]]:
          [[137,310,0],[135,282,89],[125,196,150],[100,138,189],[74,68,205],[46,-5,171],[10,-80,155]]
        ).map(([x,y,z])=>new T.Vector3(x*s,y,z)));
        const strap=(u,v)=>{
          const pt=curve.getPoint(v);pt.x+=s*(u-.5)*52;
          pt.z+=(back?-1:1)*sin(u*Math.PI)*5;return pt.toArray()
        };
        patch(p,ox,6,34,strap);
        for(const u of [.035,.965])seam(p,leather,3,v=>strap(u,v),30);
        for(const v of [.26,.33,.69,.87]){
          seam(p,brass,4,u=>strap(u,v),8);ball(p,edge,...strap(.5,v-.039),5);
        }
      }
    }
    add(p,new T.TorusGeometry(24,6,8,36),gild,0,-97,159);
    patch(p,leather,4,4,(u,v)=>[(u-.5)*41,-116-92*v,162+5*sin(u*Math.PI)]);
  });
  rivalDetails(T,group(b.pe,'belt'),kit,'Balteus',p=>{
    const band=(u,t)=>{
      const a=u*TAU;
      return [(223-40*t)*sin(a),-12+209*t+29*cos(a*2)*t,(191-23*t)*cos(a)];
    };
    patch(p,black,80,8,band);
    for(const v of [.03,.95])seam(p,gild,6,u=>band(u,v),72,true);
    for(let j=0;j<24;j++)ball(p,brass,...band(j/24,.18),4);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const petal=(u,v)=>{
          const a=(j*.36+.18), l=(88+20*j)*v, w=sin(Math.PI*v)*14*(2*u-1);
          const x=s*(6+sin(a)*l+cos(a)*w);
          return [x,67+cos(a)*l-sin(a)*w,199-.0022*x*x+9*sin(u*Math.PI)];
        };
        patch(p,j%2?brass:edge,6,14,petal);
      }
      seam(p,gild,5,t=>band(s*(.055+.24*t),.49+.2*sin(t*6)),36);
    }
    ball(p,brass,0,68,201,26);ball(p,wine,0,70,222,15);
  });

  sword.rotateZ((profile.grip.tilt-15)*Math.PI/180);
  sword.userData.g102.q.copy(sword.quaternion);
  sword.material=kit.surface(0xffffff,.32,.29);sword.material.vertexColors=true;
  sword.userData.layer='gladius';
  for(const item of ['gladius','pugio']){
    rivalDetails(T,group(sword,item),kit,item,p=>{
      ball(p,gild,0,-79,0,25);ball(p,leather,0,-58,0,21);
      add(p,new T.BoxGeometry(106,19,38),brass,0,68,0);
      for(const s of [-1,1])ball(p,edge,42*s,68,0,11,12,21);
      if(item==='pugio'){
        const blade=(u,v)=>{
          const w=(39+10*cos(v*10))*Math.min(1,4*(1-v));
          return [(2*u-1)*w,74+327*v,10*(1-Math.abs(2*u-1))*(1-v)];
        };
        for(const s of [-1,1])patch(p,s===1?silver:iron,4,27,(u,v)=>{
          const [x,y,z]=blade(u,v);return [x,y,z*s]
        });
        tube(p,leather,13,14,122,0);
      }
    });
  }
  // The red, curved shield is optional. Leave its original wrist frame,
  // handle and straps active, replacing only the old round shield surface.
  for(const m of b.wL.children)if(m.isMesh)m.userData.layer='shield';
  for(const m of b.wL.children)if(m.isMesh&&m.geometry.type==='SphereGeometry')m.visible=false;
  shield.geometry=new T.BufferGeometry();
  shield.geometry.setAttribute('position',new T.Float32BufferAttribute([],3));
  shield.geometry.setAttribute('normal',new T.Float32BufferAttribute([],3));
  const board=group(shield,'shield');
  rivalDetails(T,board,kit,'Scutum',p=>{
    const arch=(u,v,d=0)=>{
      const x=(u-.5)*558;
      return [x,(v-.5)*(830-60*Math.abs(2*u-1)**10),15-.00072*x*x+d];
    };
    patch(p,red,46,24,arch);
    patch(p,ox,46,24,(u,v)=>arch(u,v,-21));
    for(const u of [0,1])for(const v of [0,1]){
      seam(p,gild,15,t=>arch(u,t,-18*v),30);
      seam(p,gild,14,t=>arch(t,u,-18*v),40);
    }
    for(const t of [.044,.956]){
      seam(p,wine,5,u=>arch(u,t,1),24);seam(p,wine,5,v=>arch(t,v,1),24);
      for(let i=1;i<14;i++)ball(p,edge,...arch(t,i/14,5),6);
    }
    ball(p,bronze,0,0,18,139,158,34);
    ball(p,brass,0,0,30,123,143,34);
    ball(p,gild,0,0,48,95,107,69);
    for(let i=0;i<12;i++)ball(p,edge,117*sin(TAU*i/12),131*cos(TAU*i/12),48,7);
    for(const s of [-1,1])for(const d of [-1,1]){
      const bolt=(u,v)=>{
        const x=75+128*v+sin(v*TAU)*22+(u-.5)*31*(1-v);
        return [s*x,d*(122+222*v),23-.00072*x*x];
      };
      patch(p,gild,3,16,bolt);
    }
  });
  B.setOutline(0);
  return {api,sword,shield,board,profile};
}
