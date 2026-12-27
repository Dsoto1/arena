// Don Retiarius • Leptis Magna. Dimensions are in the local joint frames in mm.
// Keep hand anchors, head pivot and foot contact consistent with Decimus.
function dressRetiarius(T,api,kit){
  const b=api.B.rig.bones,{surface,add,ball,patch,seam,TAU,sin,cos,gild,edge,leather}=kit;
  const brass=surface(0xc09a42,.43,.32),patina=surface(0x45606a,.41,.35);
  const black=surface(0x241817),iron=surface(0x3f4752,.43,.32),silver=surface(0xc6c0ae,.35,.32);
  const slate=surface(0x5d5650),linen=surface(0xd9b582),ochre=surface(0xe0a326),deep=surface(0x9d5215);
  const hide=surface(0x864422),umber=surface(0x4c291b),reed=surface(0xfcdb74);
  const at=(key,layer,label,fn,end)=>{
    const g=new T.Group();
    b[key].add(g);g.userData.layer=layer;
    if(end)g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),b[end].position.clone().normalize());
    rivalDetails(T,g,kit,label,fn);
  };
  const tube=(p,m,r,rb,y,h)=>add(p,new T.CylinderGeometry(r,rb,h,32),m,0,y);
  const band=(p,m,r,y,w)=>add(p,new T.TorusGeometry(r,w,6,40).rotateX(Math.PI/2),m,0,y);
  const bell=(x,s)=>Math.exp(-(x*x)/(s*s));
  // Short, dark curls beneath a riveted galea. High cheekbones, heavy brows,
  // flatter temples and a broad nose with a slight break above the bridge.
  soldierHead(T,api,0,{skin:'#a86642',hair:'#201514'});
  const head=b.he.getObjectByName('Soldier face0');
  head.name='Don portrait';head.userData.layer='head';
  const {position:h,color:hc}=head.geometry.attributes;
  for(let i=0;i<h.count;i++){
    const x=h.getX(i)*1000,y=h.getY(i)*1000,z=h.getZ(i)*1000;
    const cheek=bell(y-82,24),bridge=bell(x,20)*bell(y-76,18);
    h.setXYZ(i,.001*x*(1+.07*cheek+.28*bridge-.05*bell(y-144,39)),.001*y*1.04,
      .001*(z+(z>50?5*cheek-6*bridge:0)));
    // Closely cropped curls remain below the fitted dome at every facing.
    const xx=h.getX(i), yy=h.getY(i)-.119, zz=h.getZ(i)+.006;
    const k=Math.max(1,Math.hypot(xx/.101, Math.max(0,yy)/.126,zz/.129));
    if(y>57&&k>1)h.setXYZ(i,xx/k,.119+yy/k,zz/k-.006);
    if(y<44&&z>2)hc.setXYZ(i,hc.getX(i)*.58,hc.getY(i)*.55,hc.getZ(i)*.59);
  }
  head.geometry.computeVertexNormals();
  const skin=api.B.body.geometry;
  const v=skin.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i),a=Math.abs(x);
    if(y<.88||y>1.58||a>.25)continue;
    const core=bell(y-1.08,.132)*bell(a,.186),rib=bell(y-1.36,.091)*bell(a-.086,.075);
    v.setXYZ(i,x*(1-.14*core+.035*rib),y,z*(1-.067*core+.052*rib));
  }
  skin.computeVertexNormals();
  at('he','helmet','Galea',p=>{
    const bowl=(u,v,d=0)=>{
      const a=u*TAU,t=v*Math.PI*.5,r=cos(t);
      return [(107+d)*r*sin(a),123+137*sin(t)-r*r*(31*(1-cos(a))-11*sin(2*a)**2),-6+(136+d)*r*cos(a)];
    };
    patch(p,patina,72,22,bowl);
    for(const u of [0,.25,.5,.75]) {
      const rib=(a,t)=>bowl(u+(a-.5)*.057,t,3);
      patch(p,brass,10,18,rib);
      for(const a of [0,1])seam(p,iron,2,t=>rib(a,t),20);
      for(const t of [.1,.32,.55,.8])ball(p,edge,...rib(.5,t),4);
    }
    const rim=(u,v)=>bowl(u,.112*v,5+3*cos(v*3.14));
    patch(p,brass,80,4,rim);
    for(const t of [0,1])seam(p,t?iron:edge,3,u=>rim(u,t),80,true);
    for(let i=0;i<24;i++)ball(p,gild,...rim(i/24,.45),4);
    const guard=(u,v)=>[(2*u-1)*(10+12*bell(v-.91,.08)+19*(1-v)**7),138-80*v,
      134-4*v+5*sin(u*Math.PI)];
    patch(p,brass,8,21,guard);
    seam(p,edge,3,v=>guard(.5,v),16);ball(p,patina,0,65,137,5);
    ball(p,iron,0,259,-6,26,7,26);ball(p,brass,0,263,-6,16,9,16);
  });
  // The class miniature has a sand-coloured veil tied below the eyes.
  // Its underside curls below the jaw, keeping it clear of the breast straps.
  at('he','cloth','Ochre veil',p=>{
    const wrap=(u,v)=>{
      const a=u*TAU,front=Math.max(0,cos(a));
      const r=3*sin(19*v+2*a)+3*cos(13*v-4*a);
      return [(95+4*v+r)*sin(a),54-19*v-(77+66*front**4)*v
        +12*sin(a*2-v*4)+8*cos(a*3),-4+(113+r+12*front+8*v)*cos(a)];
    };
    patch(p,ochre,62,26,wrap);
    for(const v of [.01,.84,.96])seam(p,v<.1?reed:deep,2.8,u=>wrap(u,v),64,true);
    for(const v of [.1,.35,.58]){
      const pleat=t=>wrap(.5*t-.25,v+.16*sin(t*3.14));
      seam(p,v===.35?linen:deep,3,pleat,32);
    }
  });
  // The fur-lined shoulder piece rides the upper left arm only.
  at('sL','manica','Manica',p=>{
    const cap=(a,t,r)=>[11+r*cos(a)*sin(t),r*cos(t),r*sin(a)*sin(t)];
    const fur=(u,v)=>{
      const a=(u-.5)*4.8,t=.02+v*2.5;
      return cap(a,t,130+8*sin(47*a+2*t)*sin(12*t)+8*cos(a*22));
    };
    patch(p,umber,108,36,fur);
    for(let j=0;j<4;j++){
      const shoulder=(u,v)=>{
        const a=(u-.5)*(4.05-.2*j),t=.11+.43*j+.53*v;
        return cap(a,t,156-4*j-5*v);
      };
      patch(p,j%2?iron:slate,38,8,shoulder);
      seam(p,silver,4,u=>shoulder(u,1),42);
      seam(p,black,3,u=>shoulder(u,.94),42);
      for(const u of [.06,.33,.67,.94])ball(p,brass,...shoulder(u,.78),6);
    }
    for(let j=0;j<3;j++){
      const r=101-j*6,y=-97-45*j;
      tube(p,j===0?hide:iron,r,r-5,y,52);band(p,silver,r,y+20,3);
      ball(p,brass,r,y,0,6);
    }
    // Rounded metal badge over the forward-facing leather gusset.
    ball(p,leather,78,-32,100,75,90,31);
    ball(p,iron,78,-32,118,65,73,25);
    seam(p,silver,3,t=>[78+63*sin(t*TAU),-32+73*cos(t*TAU),123],42,true);
    for(let i=0;i<8;i++)ball(p,brass,78+54*sin(i*TAU/8),-32+60*cos(i*TAU/8),134,5);
  },'eL');
  aulusBoots(T,api);
  for(const side of ['L','R']){
    const s=side==='L'?1:-1;
    const greave=b['k'+side].getObjectByName('Greave '+side);
    greave.removeFromParent();
    for(const part of b['a'+side].children)if(part.name.startsWith('Calceus'))part.userData.layer='boots';
    at('e'+side,'wraps','Linen cuffs',p=>{
      for(let j=0;j<6;j++){
        const y=-66-j*34,r=71-j*5;
        tube(p,s<0?j%2?ochre:linen:j%2?iron:slate,r,r-4,y,39);
        band(p,j%2?black:linen,r,y+15,3);
        if(!j||j===5)band(p,brass,r,y+9,3);
        ball(p,gild,s*r,y,0,4);
      }
    },'w'+side);
    at('k'+side,'boots','Sandal ties',p=>{
      tube(p,umber,51,50,-366,84);
      for(const d of [-1,1]){
        const strap=(u,v)=>{
          const a=d*v*TAU*1.72,r=46+18*v+6*sin(v*3);
          return [r*sin(a),-386+262*v+u*22,-14+(r+10)*cos(a)];
        };
        patch(p,deep,3,72,strap);seam(p,leather,2,v=>strap(0,v),52);
      }
      tube(p,leather,69,70,-118,28);band(p,brass,69,-113,2);
    },'a'+side);
    // The digital starting kit uses the lower padded wraps. Keep them
    // separate from the upper lames on the printed Slave card.
    at('k'+side,'calves','Lower padded wraps',p=>{
      for(let j=0;j<10;j++){
        const y=-65-31*j,r=90-3.9*j;
        tube(p,j%2?slate:iron,r,r-3,y,33);
        band(p,black,r,y+14,3.4);
        band(p,j===0||j===9?brass:linen,r,y+9,2);
      }
    },'a'+side);
    at('h'+side,'thighs','Thigh wraps',p=>{
      for(let j=0;j<3;j++){
        const plate=(u,v)=>{
          const a=(u-.5)*3.76+.35,r=117-7*j-9*v;
          return [s*(5+r*cos(a)),-52-j*67-83*v-18*sin(u*Math.PI),r*sin(a)+4];
        };
        patch(p,j===1?umber:hide,36,8,plate);
        for(const v of [.04,.95])seam(p,leather,4,u=>plate(u,v),40);
        for(const u of [.1,.9])ball(p,brass,...plate(u,.54),5);
      }
    },'k'+side);
  }
  at('pe','cloth','Ochre loincloth',p=>{
    const kilt=(u,v)=>{
      const a=u*TAU,r=7*cos(a*17-v)+4*sin(a*13+v);
      // Draw the pleats inward where the leather sash compresses the cloth.
      const tuck=Math.max(0,1-v/.58);
      return [(174+47*v+r-31*tuck)*sin(a),108-213*v+23*v*sin(a)**2,
        (158+36*v+r-43*tuck)*cos(a)+8*v];
    };
    patch(p,ochre,100,12,kilt);
    for(const v of [.91,.96])seam(p,v===.91?deep:reed,3,u=>kilt(u,v),98,true);
    const tail=(u,v)=>[(u-.5)*(217-98*v)+42*v,-13-232*v+26*v*cos(u*TAU),
      193+17*v+8*sin(23*u+v)-43*(u-.5)**2];
    patch(p,ochre,58,14,tail);
    for(const u of [0,1])seam(p,deep,4,v=>tail(u,v),18);
    for(const v of [.87,.93])seam(p,deep,3,u=>tail(u,v),50);
    const belt=(u,v)=>[(201-35*v)*sin(TAU*u),25+83*v+13*sin(u*TAU),-3+(188-39*v)*cos(TAU*u)];
    patch(p,hide,64,5,belt);
    for(const v of [.05,.95])seam(p,leather,6,u=>belt(u,v),56,true);
    patch(p,leather,56,4,(u,v)=>[sin(u*TAU)*(166-44*v),108-12*v,cos(u*TAU)*(149-41*v)-3]);
    for(let i=0;i<18;i++)ball(p,gild,...belt(i/18,.54),6);
    ball(p,leather,0,62,181,62,43,13);ball(p,brass,0,62,191,37,34,11);
    ball(p,iron,0,62,199,24,22,7);
  });
  at('ch','cloth','Cross harness',p=>{
    for(const s of [-1,1])for(const back of [false,true]){
      const pts=back?[[136,284,-8],[148,234,-100],[106,160,-138],[34,74,-138],[-90,-4,-108],[-144,-22,-60],[-172,-38,0]]:
        [[136,284,-8],[138,251,72],[114,193,115],[73,140,143],[0,69,139],[-105,-6,112],[-150,-21,67],[-172,-38,0]];
      const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(s*x,y,z)));
      const strap=(u,v)=>{
        const point=curve.getPoint(v);
        point.x+=(u-.5)*s*46*(1-v*v);point.y-=(u-.5)*v*41;
        point.z+=(back?-1:1)*v*v*(u-.5)*18;
        point.z+=(back?-1:1)*sin(Math.PI*u)*4;
        return point.toArray();
      };
      patch(p,hide,6,38,strap);
      for(const u of [0,1])seam(p,leather,3,t=>strap(u,t),40);
      for(const t of [.29,.37,.79])ball(p,brass,...strap(.5,t),5);
    }
    add(p,new T.TorusGeometry(29,7,7,36),brass,0,69,145);
  });
}
