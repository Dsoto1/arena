// Sparring partner. Same rig and scale as Aulus, fitted to the stock
// gladius and round shield. All decorative work stays in the joint frames.
const SWORD_GRIP=60;
async function newRival(T) {
  const rig=window.TOK93LIB(T);
  const api=await rig.createToken({res:.005,body:{frame:'athlete',face2:1,grip:{R:'hilt',L:'bar'},
    handle:{R:{radius:14.5,tilt:SWORD_GRIP},L:{radius:11,tilt:90}}}});
  const {B}=api, {wR,wL,he}=B.rig.bones;
  const look={skin:'#a86642',hair:'#23170e',hs:'bald',bs:'none',cloth:'#184474'};
  const gear={wR:{t:'sword',k:'gladius'},wL:{t:'round',k:'achilles'}};
  api.apply({look,gear:{}});
  B.group.traverse(m=>{if(m.isMesh&&m!==B.body)m.visible=false});
  api.apply({look,gear,pose:api.standFor(gear)});
  B.group.traverse(m=>{if(m.name.endsWith('_ink'))m.visible=false});
  B.kit.setHarness(false);
  B.body.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79});
  const sword=wR.children.find(m=>m.userData.w4?.k==='gladius');
  const shield=wL.children.find(m=>m.userData.g102&&m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop===.34);
  if(!sword||!shield)throw Error('Missing sparring partner mounts');
  // The stock sword is mounted 15 degrees from the knuckles. Turn
  // about the local blade normal at the fist to match the sculpt above.
  sword.rotateZ((SWORD_GRIP-15)*Math.PI/180);
  sword.userData.g102.q.copy(sword.quaternion); // restored on every rig92 pose
  sword.name='Rival gladius';
  shield.name='Rival shield';
  sword.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.25,side:T.DoubleSide});
  const kit=dressTools(T);
  shield.material=kit.surface(0x184477,.48,.28);
  aulusCuirass(T,api);
  aulusBoots(T,api);
  stoneBase(T,api,kit,true);
  rivalKit(T,B,kit,shield,sword);
  rivalHelm(T,he,kit);
  return {api,sword,shield};
}

// Conserve draw calls by batching relief and colored trim in the same
// local frame. Build dimensions below are millimetres.
function rivalDetails(T,parent,kit,name,draw) {
  const g=new T.Group(), metal=[], cloth=[];
  draw(g);
  g.updateMatrixWorld(true);
  g.traverse(o=>{if(o.isMesh)(o.material.metalness>.19?metal:cloth).push(o)});
  for(const batch of [metal,cloth]) {
    if(!batch.length)continue;
    const p=[],n=[],c=[],i=[],isMetal=batch===metal;
    for(const mesh of batch) {
      const geo=mesh.geometry;
      geo.applyMatrix4(mesh.matrixWorld);
      const {position:v,normal:N}=geo.attributes,base=p.length/3,tint=mesh.material.color;
      for(let k=0;k<v.count;k++) {
        p.push(v.getX(k)*.001,v.getY(k)*.001,v.getZ(k)*.001);
        n.push(N.getX(k),N.getY(k),N.getZ(k));
        c.push(tint.r,tint.g,tint.b);
      }
      for(let k=0;k<(geo.index?.count||v.count);k++)i.push(base+(geo.index?geo.index.getX(k):k));
      geo.dispose();
    }
    const geo=new T.BufferGeometry();
    for(const [k,a] of [['position',p],['normal',n],['color',c]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
    geo.setIndex(i);
    const mat=kit.surface(0xffffff,isMetal?.41:.87,isMetal?.31:.035);
    mat.vertexColors=true;
    kit.add(parent,geo,mat).name=name+(isMetal?' trim':' inlay');
  }
}

function rivalHelm(T,head,kit) {
  const {sin,cos,TAU,add,ball,gild,edge,bronze,surface,patch,seam}=kit;
  const iron=surface(0x505e6e,.4,.38),silver=surface(0xacbcc9,.39,.32);
  const shade=surface(0x151518),blue=surface(0x124c94),light=surface(0x327bb5),dark=surface(0x102548);
  rivalDetails(T,head,kit,'Galea',p=>{
    const bowl=(u,v)=>{
      const a=u*TAU, w=cos(v*1.57), drop=(1-cos(a))*21;
      return [112*w*sin(a),116+133*sin(v*1.57)-drop*w*w,137*w*cos(a)-6];
    };
    patch(p,iron,56,16,bowl);
    for(const side of [-1,1])seam(p,silver,3,v=>bowl(side*.15,v),22);
    // Neck flare, brow visor, and shadow recessed under the cheek pieces.
    ball(p,shade,0,73,-1,100,98,128);
    const rear=(u,v)=>{
      const a=1.23+3.82*u;
      return [(111+31*v*v)*sin(a),114-100*v,(139+37*v*v)*cos(a)-5];
    };
    patch(p,iron,38,8,rear);
    for(const v of [.67,1])seam(p,gild,3,u=>rear(u,v),52);
    const brim=(u,v)=>{
      const a=TAU*u,x=Math.max(0,cos(a)),r=v*(5+35*x*x);
      return [(112+r)*sin(a),130-21*(1-cos(a))-15*v+9*Math.cos(a*6)*x*x*x,(136+r)*cos(a)-5];
    };
    patch(p,gild,96,6,brim);
    for(const v of [0,1])seam(p,v?edge:bronze,4,u=>brim(u,v),96,true);
    for(let k=0;k<24;k++)ball(p,gild,...bowl(k/24,.134),4);
    for(const s of [-1,1]) {
      const cheek=(u,v)=>{
        const a=(.083+1.38*u)+v*.07;
        const r=1-.165*v*v;
        return [s*r*112*sin(a),72+22*u+30*u**4-99*v+36*u**3*v+9*cos(TAU*u)*v,133*r*cos(a)+3];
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
    patch(p,gild,8,10,(u,v)=>[(2*u-1)*(9+13*v**4),124-74*v,128+17*sin(Math.PI*v)+7*sin(Math.PI*u)]);
    // A ridged blue horsehair crest. The tufts splay away from the curved
    // bronze channel, and the last row trails down behind the neck.
    const plume=(u,v,s)=>{
      const a=-1.05+2.59*u;
      const length=v*(98+18*cos(3*u)+4*sin(158*u)+6*sin(72*u));
      return [s*(18+9*v+2*cos(41*u)),126+(151+length)*cos(a)-23*u*v,(157+length)*-sin(a)-5-29*v];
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

// A second livery on the shared armor. Recolor only the fitted clothing
// batches, keeping the leather shading and the bright bronze studs.
function rivalKit(T,B,kit,shield,sword) {
  const {sin,cos,TAU,surface,add,ball,seam,patch,gild,edge,leather}=kit;
  const iron=surface(0x566c80,.41,.34),steel=surface(0xcadce1,.32,.36),blue=surface(0x1c4b8b);
  B.group.traverse(m=>{
    if(!m.isMesh||!/^(Cuirass|Sleeve|Greave|Belt and pteruges)/.test(m.name))return;
    const c=m.geometry.attributes.color;if(!c)return;
    const isMetal=m.material.metalness>.19;
    for(let k=0;k<c.count;k++) {
      const r=c.getX(k),g=c.getY(k),b=c.getZ(k);
      if(isMetal) {
        if(r<.55)c.setXYZ(k,r*.43,r*.61,r*.82);
      } else if(g>r*.56) c.setXYZ(k,r*.04,r*.169,r*.44);
      else if(m.name.startsWith('Cuirass')) c.setXYZ(k,r*.53,r*.74,r*1.01);
      else if(r>g*8) c.setXYZ(k,r*.14,r*.37,r*.84);
    }
  });
  // Short articulated upper-arm scales cover the exposed shoulders.
  for(const side of ['R','L']) {
    const sign=side==='R'?-1:1,{bones}=B.rig;
    const joint=(name,next)=>{
      const g=new T.Group();
      bones[name+side].add(g);
      g.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),bones[next+side].position.clone().normalize());
      return g;
    };
    rivalDetails(T,joint('s','e'),kit,'Pauldron '+side,p=>{
      for(let j=0;j<3;j++) {
        const plate=(u,v)=>{
          const a=(u-.5)*4.48,t=.14+.40*j+.64*v, r=133*sin(t)-4*j;
          return [sign*(6+r*cos(a)),126*cos(t)-6*j-8+8*cos(2*a),r*sin(a)];
        };
        patch(p,iron,32,7,plate);
        seam(p,j?steel:gild,4,u=>plate(u,1),32);
        for(let k=1;k<8;k++)ball(p,gild,...plate(k/8,.83),5);
      }
    });
    rivalDetails(T,joint('e','w'),kit,'Bracer '+side,p=>{
      for(let j=0;j<4;j++){
        const r=68-j*7,y=-107-39*j;
        add(p,new T.CylinderGeometry(r,r-6,43,24),j%2?iron:leather,0,y);
        add(p,new T.CylinderGeometry(r+1,r+1,5,24),gild,0,y+18);
      }
    });
  }
  // Blue parma with twin silver wings. Keep the stock radius, boss and
  // shield plane. The handle and strap stay on the wrist with the board.
  rivalDetails(T,shield,kit,'Parma',p=>{
    const band=(r,w,z,m)=>add(p,new T.TorusGeometry(r,w,6,66),m,0,0,z);
    band(327,12,9,gild);
    band(309,4,16,steel);
    band(253,4,16,gild);
    band(84,6,16,gild);
    band(59,10,17,iron);
    for(let k=0;k<32;k++)ball(p,edge,282*sin(k*TAU/32),282*cos(k*TAU/32),16,6);
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const wing=(u,v)=>{
        const a=.44-.205*j+.125*(v-.5)+.48*u*u;
        const d=93+u*(142-9*j);
        return [s*d*cos(a),d*sin(a),18+4*sin(v*Math.PI)];
      };
      patch(p,j%2?steel:gild,14,4,wing);
    }
    for(const s of [-1,1])patch(p,edge,8,5,(u,v)=>[(u-.5)*55*(1-v)+s*10*sin(v*6),s*(93+142*v),18+3*sin(Math.PI*u)]);
  });
  rivalDetails(T,sword,kit,'Hilt',p=>{
    ball(p,gild,0,-64,0,27);
    add(p,new T.BoxGeometry(95,16,41),gild,0,60,0);
    for(const s of [-1,1])ball(p,blue,36*s,60,0,12,9,22);
  });
}
