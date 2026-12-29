// One rig for every role. All dimensions are millimetres in joint-local
// coordinates, metres in stage space. Only finished views ship in the game.
let costume;
async function buildCrew(T,id){
  const [skin,hair,dye,face]={
    slave:['#a46948','#2c1d17','#dfc498',0],
    guard:['#b47850','#453021','#94231a',1],
    charun:['#6f8095','#121014','#262336',2]
  }[id];
  costume={skin,hair,dye,face,grip:{R:{radius:16,tilt:55},L:{radius:16,tilt:55}}};
  const actor=await sculpt(T,{id});
  actor.api.baseG.visible=false;
  return actor;
}
function outfit(T,actor,k){
  const {fit,tube,band,surface,patch,seam,add,ball,line,TAU,sin,cos,gild,edge,bronze,leather,red}=k;
  const {api,role:{id}}=actor;
  const linen=surface(0xebd3a8),clay=surface(0xb84a25),russet=surface(0x873115);
  const iron=surface(0x4e515c,.36,.4),silver=surface(0xc7b9a4,.34,.38);
  const dark=surface(0x201820),black=surface(0x100d12),bone=surface(0xffe0ab);
  const indigo=surface(0x3a394f),hide=surface(0x864627),crimson=surface(0xac1714);
  const guard=id==='guard',grim=id==='charun';
  bindings(T,k,guard?iron:grim?dark:hide,guard?bronze:grim?gild:linen,leather,guard?gild:iron);
  puttees(k,grim?dark:leather,grim?bronze:hide,guard?gild:linen);
  skirt(k,guard?crimson:grim?indigo:linen,grim?black:russet,grim?bronze:clay,true);
  if(id==='slave'){
    fit('he','Twisted madder headband',p=>{
      for(let i=0;i<4;i++)seam(p,i===2?russet:clay,13,t=>{
        const a=t*TAU;
        return [114*sin(a),119+15*i+21*cos(a)-18*sin(a+i*.35),128*cos(a)-9];
      },40,true);
      ball(p,clay,-64,130,-110,40,39,39);
      for(const s of [-1,1])line(p,clay,19,[[-60,130,-105],[-64+s*30,42,-126],[-104+s*20,-36,-154]]);
    });
    fit('ne','Dark iron collar',p=>{
      tube(p,iron,91,99,24,54);band(p,silver,98,0,4);
      for(let j=0;j<3;j++)add(p,new T.TorusGeometry(20,6,6,16),iron,0,-14-32*j,106+15*j).rotation.y=j%2*1.57;
    });
    fit('ch','Ochre sash',p=>{
      const fold=(u,v)=>{
        const a=u*TAU;
        return [157*sin(a)+82*(v-.5),43+199*sin(a),cos(a)*(172+9*sin(15*v)+13*sin(a))+7];
      };
      patch(p,clay,58,17,fold);
      for(const v of [.1,.9])seam(p,linen,4,u=>fold(u,v),56,true);
    });
  }
  if(guard){
    underHelmet(api,1);
    fit('he','Red horsehair crest on a bronze galea',p=>{
      const cap=(u,v)=>{
        const a=u*TAU,r=cos(v*1.57);
        return [122*sin(a)*r,138+136*sin(v*1.57)-38*(1-cos(a))*r,149*r*cos(a)-6];
      };
      patch(p,bronze,64,19,cap);
      for(const v of [0,.08,.14])seam(p,v===.08?iron:gild,6,u=>cap(u,v),70,true);
      for(const s of [-1,1]){
        const cheek=(u,v)=>{
          const a=.48+1.28*u-.17*v;
          return [s*(125-20*v)*sin(a),130-46*u-147*v+24*u*v,(146-21*v)*cos(a)+6];
        };
        patch(p,bronze,24,10,cheek);
        for(const u of [0,1])seam(p,gild,5,t=>cheek(u,t),18);
        seam(p,gild,6,t=>cheek(t,1),27);
        for(let j=0;j<3;j++)seam(p,iron,4,t=>cheek(.23+.15*j,.44+.34*t),12);
        ball(p,gild,115*s,88,0,20,34,33);ball(p,iron,129*s,88,0,8,18,18);
      }
      const crest=(a,r,x=0)=>[x,106+r*cos(a),r*sin(a)];
      for(let i=0;i<39;i++){
        const a=-2.23+i*.09;
        const h=297+11*sin(i*7)+29*cos(a);
        line(p,i%4===1?red:crimson,19,[crest(a,169),crest(a,232),crest(a-.09,h)],9);
        for(const s of [-1,1])
          line(p,i%3?crimson:clay,7,[crest(a,178,s*12),crest(a,232,s*16),crest(a-.112,h,s*18)],9);
      }
      for(const s of [-1,1])seam(p,gild,13,t=>crest(t*2.96-1.76,177,s*25));
      ball(p,edge,0,151,143,32,30,15);
    });
    fit('ch','Segmented iron cuirass',p=>{
      for(let i=0;i<6;i++){
        const y=-129+i*48,rx=192+10*i,rz=162+8*i;
        const rim=(u,v)=>{
          const a=u*TAU;
          return [(rx+12*(1-v))*sin(a),y+56*v,(rz+10*(1-v))*cos(a)];
        };
        patch(p,i%2?iron:silver,50,4,rim);
        seam(p,bronze,5,u=>rim(u,0),50,true);
        for(const s of [-1,1])ball(p,gild,s*41,y+22,rz+6,11);
      }
      ball(p,iron,0,138,0,235,102,205);
      for(const s of [-1,1]){
        const shoulder=(u,v)=>[s*(78+192*u),101-51*u*u+155*sin(v*Math.PI),(194-55*u)*-cos(v*Math.PI)];
        patch(p,bronze,18,28,shoulder);
        for(const u of [.03,.34,.65,.97])seam(p,gild,6,v=>shoulder(u,v));
        ball(p,gild,138*s,138,177,31,31,16);
      }
    });
    for(const s of ['R','L'])fit('s'+s,'Crimson wool sleeve',p=>{
      tube(p,crimson,106,97,-85,152);band(p,gild,97,-146,4);
    },'e'+s);
  }
  if(grim){
    // The blue-grey figure of Charun wears a linen funerary mask inside
    // a hood. Its hollow orbits and teeth are relief, not facial decals.
    underHelmet(api,2);
    fit('he','Bone mask and cowl',p=>{
      ball(p,dark,0,90,-32,158,201,166);
      ball(p,dark,0,-27,-74,167,163,141);
      ball(p,black,0,84,53,136,164,97);
      ball(p,bone,0,111,102,104,115,69);
      ball(p,bone,0,22,102,78,76,53);
      for(const s of [-1,1]){
        ball(p,black,45*s,87,157,41,28,19).rotation.z=s*.32;
        line(p,bone,11,[[4*s,98,169],[49*s,120,163],[93*s,116,133]],16);
        ball(p,bone,74*s,43,140,29,20,18);
        ball(p,bronze,144*s,51,4,33,43,49);
        const horn=(u,v)=>{
          const a=u*TAU,r=39*(1-v);
          return [s*(133+80*v-39*v*v+r*sin(a)),98+175*v*v,-18-110*v+r*cos(a)];
        };
        patch(p,gild,24,18,horn);
        for(const v of [.1,.4,.63])seam(p,bronze,6,u=>horn(u,v),20,true);
      }
      add(p,new T.ConeGeometry(19,42,5),black,0,52,169);
      ball(p,black,0,1,151,61,21,13);
      for(let j=-3;j<=3;j++)ball(p,bone,15*j,6,164-1.1*j*j,6,13,7);
      seam(p,bronze,9,t=>[130*sin(t*TAU),85+161*cos(t*TAU),96],45,true);
    });
    fit('ch','Indigo mantle with crossed cords',p=>{
      const cloak=(u,v)=>{
        const a=u*TAU,r=127+179*v+11*sin(13*a);
        return [r*sin(a),272-192*v-69*v*cos(a)**2+45*v*cos(a),r*.8*cos(a)];
      };
      patch(p,indigo,88,22,cloak);
      for(const v of [.13,.86,.97])seam(p,v===.86?bronze:gild,6,u=>cloak(u,v),84,true);
      for(const s of [-1,1]){
        line(p,leather,25,[[s*158,123,162],[s*37,18,208],[-s*140,-145,134]]);
        ball(p,bronze,s*158,117,182,46,46,22);
        ball(p,gild,s*158,117,202,27,27,11);
      }
      ball(p,bronze,0,-2,207,42,42,18);
    });
  }
}
function crewPose(T,actor,frame){
  const {api,role:{id},right,left}=actor;
  const spec=structuredClone(FIGS[id].rows.find(r=>r[0]===frame)[1]);
  const V=(...v)=>new T.Vector3(...v),point=m=>m.getWorldPosition(V());
  const mm=p=>p.toArray().map(n=>Math.round(1000*n));
  const rake=frame.startsWith('rake'),mallet=id==='charun';
  const raise=frame==='raise',strike=frame==='strike',crack=frame==='crack';
  const goals={};
  if(rake){
    const a=frame==='rakeA';
    goals.R=a?V(-.185,1.075,.198):V(-.201,1.115,.054);
    goals.L=a?V(-.116,.757,.519):V(-.13,.766,.303);
  }else if(frame.startsWith('push')||frame.startsWith('carry')){
    const push=frame.startsWith('push');
    for(const s of [1,-1])goals[s===1?'L':'R']=push?V(s*.32,.96,.5):V(s*.223,.91,.219);
  }else if(mallet){
    if(strike){goals.R=V(-.073,1.025,.489);goals.L=V(-.052,.805,.622)}
    else if(raise){goals.R=V(-.085,1.975,.013);goals.L=V(-.04,1.886,.187)}
    else goals.R=V(-.28,1.31,.24);
  }
  const direction=goals.L&&goals.R?goals.R.clone().sub(goals.L).normalize():
    mallet?V(-.015,.59,-.807):crack?V(0,.75,.67):V(0,1,0);
  // IK targets are at wrists. Correct for the actual palm centre, keeping
  // the wrist straight and turning the hand about the forearm.
  for(let i=0;i<6;i++){
    api.setPose(api.specPose(spec));
    for(const side in spec.h)api.align(side,{tf:direction.toArray()});
    api.turn.updateMatrixWorld(true);
    for(const side in goals){
      const delta=goals[side].clone().sub(point(side==='R'?right:left));
      spec.h[side]=V(...spec.h[side]).addScaledVector(delta,980).toArray();
    }
  }
  const R=point(right),L=point(left);
  actor.tools?.removeFromParent();
  const p=actor.tools=new T.Group();api.turn.add(p);p.userData.layer='handItem';
  const {surface,add,ball,line,bronze,gild,edge,leather,TAU,sin,cos}=dressTools(T);
  const oak=surface(0xb8753c),steel=surface(0x444453,.41,.45),silver=surface(0xcebc94,.36,.39);
  const rod=(a,b,r,m)=>{
    const axis=b.clone().sub(a);
    const shape=add(p,new T.CylinderGeometry(r,r,axis.length(),16),m);
    shape.position.lerpVectors(a,b,.5);
    shape.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());
  };
  const along=(o,d,t)=>o.clone().addScaledVector(d,t);
  const stats={R:mm(R),L:mm(L),ok:api.elbows().anatOk};
  if(rake){
    const d=R.clone().sub(L).normalize(),end=along(R,d,(.105-R.y)/d.y);
    const grip=along(R,d,.31);
    rod(end,grip,.024,oak);
    for(let i=0;i<4;i++)rod(along(grip,d,-i*.021),along(grip,d,-i*.021-.014),.027,leather);
    const x=V(d.z,0,-d.x).normalize(),alongBeam=t=>along(end,x,t);
    rod(alongBeam(-.42),alongBeam(.42),.038,oak);
    rod(end,along(end,d,.16),.034,steel);
    for(const s of [-1,1]){
      rod(alongBeam(s*.32),along(end,d,.25),.013,steel);
      rod(alongBeam(s*.37),alongBeam(s*.412),.042,bronze);
    }
    for(let i=-5;i<=5;i++){
      const top=alongBeam(i*.078);rod(top,top.clone().add(V(0,-.105,-.028)),.013,steel);
    }
    stats.tip=mm(end);
  }
  if(mallet){
    const d=raise||strike?R.clone().sub(L).normalize():direction.clone().normalize();
    if(strike)d.negate();
    const end=along(R,d,strike?(.156-R.y)/d.y:raise?.815:1.046);
    const tail=along(R,d,raise?-.46:-.225);
    rod(tail,end,.035,oak);
    rod(tail,along(tail,d,.048),.049,bronze);
    for(let i=0;i<9;i++)rod(along(tail,d,.056+i*.038),along(tail,d,.08+i*.038),.038,leather);
    const axis=V(d.z,0,-d.x).normalize();
    const head=t=>along(end,axis,t);
    rod(head(-.288),head(.288),.136,oak);
    rod(head(-.057),head(.057),.142,steel);
    for(const s of [-1,1]){
      rod(head(s*.177),head(s*.215),.145,bronze);
      rod(head(s*.244),head(s*.312),.15,steel);
      rod(head(s*.299),head(s*.321),.148,silver);
    }
    ball(p,gild,...along(end,d,.125).toArray(),.055);
    stats.tip=mm(end);
  }
  if(id==='guard'){
    const d=direction.clone().normalize(),tip=along(R,d,crack?.255:-.212);
    rod(along(R,d,crack?-.125:.108),tip,.023,leather);
    for(const t of [-.087,.082])rod(along(R,d,t),along(R,d,t+.025),.027,gild);
    ball(p,bronze,...tip.toArray(),.029);
    if(crack){
      line(p,leather,.014,[tip.toArray(),[-.28,2,.83],[-.22,1.70,1.28],[-.16,1,1.52],[-.08,.44,1.74],[0,.024,1.65]],50);
      stats.tip=[0,24,1650];
    }else{
      for(let i=0;i<4;i++){
        const r=.133-.008*i;
        const coil=add(p,new T.TorusGeometry(r,.012,8,32),i%2?leather:oak,
          tip.x-.013*i,tip.y-r,tip.z);
        coil.rotation.y=.83+.22*i;
      }
    }
  }
  return stats;
}
