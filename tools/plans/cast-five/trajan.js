// Trajan Falto • Uthina. A trained falconer's asymmetric leather harness,
// silver ridged galea and purple bindings. Zora remains the game's own ability.
const costume={skin:'#78462e',hair:'#17100f',dye:'#79379c',face:0,
  grip:{R:{radius:16,tilt:14},L:{radius:14,tilt:55}},tip:[0,.061,0]};
function outfit(T,{api,right},k){
  const {fit,tube,band,surface,patch,seam,ball,line,add,TAU,sin,cos,gild,edge,bronze,leather}=k;
  const violet=surface(0x733898),mulberry=surface(0x421954),lilac=surface(0xb071cd);
  const iron=surface(0x455065,.37,.37),silver=surface(0xcad5db,.31,.43),coal=surface(0x1f1717);
  const hide=surface(0x442021);
  underHelmet(api,0);
  bindings(T,k,hide,violet,violet,silver);
  puttees(k,mulberry,violet,silver);
  skirt(k,violet,mulberry,silver);
  fit('he','Galea and purple crest',p=>{
    const crown=(u,v)=>{
      const a=u*TAU,r=cos(v*1.57);
      return [(117+5*cos(6*a))*sin(a)*r,123+148*sin(v*1.57)-38*(1-cos(a))*r,145*r*cos(a)-8];
    };
    patch(p,iron,66,22,crown);
    for(const v of [0,.085,.15])seam(p,v===.085?violet:silver,6,u=>crown(u,v),68,true);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const rib=(u,v)=>crown(s*((u-.5)*.046+j*.167),v);
        patch(p,silver,10,18,rib);
        for(const u of [0,1])seam(p,silver,3,t=>rib(u,t),22);
      }
      const cheek=(u,t)=>{
        const a=.62+1.25*u+.08*t;
        return [s*117*sin(a),107-95*t-45*u+26*t*u,143*cos(a)];
      };
      patch(p,iron,22,8,cheek);
      for(const u of [0,1])seam(p,silver,4,t=>cheek(u,t),12);
      ball(p,bronze,112*s,86,6,16,27,28);
      for(let j=0;j<8;j++)ball(p,silver,...crown(s*(j+.5)/16,.09),5);
      const plume=(u,v)=>{
        const a=-.79+u*2.46;
        return [s*(11+7*v),130+(152+64*v)*cos(a)-13*u*v,-(154+86*v)*sin(a)-26*v];
      };
      patch(p,violet,40,8,plume);
      for(let j=0;j<15;j++)seam(p,j%3?mulberry:lilac,2,t=>plume((j+.5)/15,t),9);
    }
    patch(p,mulberry,38,5,(u,v)=>{
      const a=-.79+u*2.46;return [36*v-18,130+216*cos(a)-13*u,-240*sin(a)-26];
    });
    ball(p,silver,0,148,134,24,37,10);ball(p,mulberry,0,144,142,16,23,9);
    line(p,silver,9,[[0,141,137],[0,107,143],[0,62,142]],16);
  });
  fit('ch','Falconer double harness',p=>{
    // Circumferential underarm band keeps the bright buckle visible from behind.
    const torso=(u,v)=>[(204+8*v)*sin(TAU*u),-25+65*v,(153+15*v)*cos(TAU*u)];
    patch(p,hide,60,4,torso);
    for(const v of [0,1])seam(p,iron,5,u=>torso(u,v),60,true);
    for(const s of [-1,1]){
      const arc=new T.CatmullRomCurve3([[-152,-5,101],[-41,80,168],[83,164,167],[146,229,114],[151,296,29],
        [146,251,-96],[101,174,-155],[-18,79,-153],[-153,-15,-98]].map(([x,y,z])=>new T.Vector3(s*x,y,z)));
      const at=(u,v)=>{
        const q=arc.getPoint(v),d=u-.5;
        q.x+=s*d*51;q.y-=(v<.5?1:-1)*38*d*Math.abs(2*v-1);
        q.z+=(v<.5?1:-1)*sin(Math.PI*u)*9;
        return q.toArray();
      };
      patch(p,leather,7,50,at);
      for(const t of [0,1])seam(p,iron,4,v=>at(t,v),55);
      for(const t of [.18,.24,.31,.75,.8,.86])ball(p,gild,...at(.5,t),6);
    }
    ball(p,silver,0,113,177,37,35,13);ball(p,violet,0,113,187,21,21,10);
  });
  fit('sL','Falconer loop',p=>{
    tube(p,violet,104,97,-124,61);
    for(const y of [-101,-148])band(p,silver,103,y,4);
  },'eL');
  // Only the binding in the fingers is baked. The long continuous haft
  // is projected through this socket, including on oblique thrusts.
  rivalDetails(T,right,k,'Falconer grip',p=>{
    tube(p,leather,16,16,0,111);
    for(const y of [-56,56])band(p,gild,17,y,4);
  });
}

// Keep the spear on the outside of the right hip. Pull the elbow back to
// set the point then drive from the rear foot, taking the free hand inside.
function hunterTrack(reach,{phase,walk,hit,step,settle,brace,yielding,draw,drive}){
  // Reserve the duplicate contact cell for the close thrust. The elbow
  // stays bent and clear of the ribs while the torso still drives in.
  if(phase===53)reach('R',[-.60,-.84,-.16],[.28,.21,1],[1.4,1,0]);
  else reach('R',[-.53-.22*drive,-.87+.48*drive+.21*brace,-.16-.8*draw+1.18*drive-.15*walk+.22*brace],
    [.23+.49*drive-.025*draw,.62-.68*drive-.94*draw+.08*settle-.18*hit+.12*brace,1],
    [1.65+.85*drive,1,-.1]);
  reach('L',[.53+.12*draw,-.89+.27*brace,.44+.27*draw+.25*brace-.68*drive+.16*walk+.08*step],
    [-.63-.22*brace,.55+.36*brace+.18*drive-.16*walk+.05*settle,.91-.28*drive-.13*hit],
    [-.24,1,.04]);
}
