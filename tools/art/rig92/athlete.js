/* Alternate adult human base for rig92. All geometry starts in the skeleton's
   bind space, in metres, and is surfaced, weighted and posed by body.js.
   The shoulder, wrist and ankle centres remain the equipment anchors. */
export function buildAthlete({add_, E, M, C, S, P, ENDS, limbFrame, SOLE_Y, add, mul, gripBar, humanGrip}, opt) {
  const part = g => (b,k=.012,op='add') => ({g,b,k,op});
  const T=part('T');
  const joint=(a,b,w=.5)=>[[a,1-w],[b,w]];
  const span=(a,b,t0=0,t1=1)=>({a,b,t0,t1});
  // Tapered thorax and pelvic bowl. Separate the sternum from the abdomen
  // and keep the sides of the rib cage continuous when flexing the spine.
  add_(E([0,1.331,-.024],[.165,.186,.119],T('ch',.054)));
  add_(E([0,1.445,-.028],[.183,.075,.097],T('ch',.044)));
  add_(E([0,1.194,-.008],[.137,.177,.104],T(span('sp','ch',.31,.9),.05)));
  add_(E([0,1.074,-.014],[.128,.13,.105],T(span('pe','sp',.31,.8),.036)));
  add_(E([0,.958,-.012],[.155,.123,.115],T('pe',.03)));
  add_(C([0,1.473,-.032],[0,1.656,-.014],.074,.058,T(span('ch','ne',.08,.52),.032)));
  add_(E([0,1.412,-.11],[.097,.129,.035],T('ch',.034)));
  for(const [sd,x] of [['L',1],['R',-1]]) {
    const v=(a,b,c)=>[x*a,b,c];
    const s='s'+sd,e='e'+sd,w='w'+sd,h='h'+sd,k='k'+sd,a='a'+sd;
    // Collarbone, pecs (including their insertion), neck tendons and traps.
    add_(M(v(.008,1.456,.061),v(.192,1.472,.013),.017,.016,[0,0,1],T('ch',.028)));
    add_(E(v(.084,1.387,.066),[.094,.062,.048],T('ch',.04),x*7,-x*9));
    add_(C(v(.113,1.393,.076),v(.201,1.423,.014),.033,.027,T(span('ch',s,.5,1),.033)));
    add_(C(v(.052,1.64,-.015),v(.017,1.502,.05),.014,.012,T('ne',.012)));
    add_(M(v(.009,1.597,-.05),v(.195,1.453,-.05),.043,.062,[0,0,1],T(span('ne','ch',0,.49),.044)));
    add_(E(v(.103,1.379,-.111),[.067,.096,.04],T('ch',.023),-x*9));
    add_(E(v(.13,1.317,-.062),[.065,.157,.077],T(span('sp','ch',.12,.46),.038),-x*15));
    add_(E(v(.038,1.148,-.105),[.036,.15,.022],T('sp',.021)));
    add_(C(v(.161,1.31,-.018),v(.112,1.133,-.02),.034,.037,T(span('ch','sp'),.043)));
    add_(E(v(.108,1.132,.02),[.043,.105,.069],T('sp',.026),x*6));
    for(let i=0;i<3;i++)
      add_(E(v(.118-i*.013,1.305-i*.036,.051),[.049,.016,.019],T(joint('ch','sp',.2+.22*i),.024),x*27));
    for(let i=0;i<4;i++)
      add_(E(v(.037,1.292-i*.063,[.086,.088,.086,.079][i]),[.039,.034,.019],T(span('sp','ch',.46,1.4),.021),x*(i-2)));
    add_(E(v(.089,.989,.049),[.069,.093,.048],T('pe',.032),-x*18));
    add_(M(v(.124,1.037,-.017),v(.125,.779,.003),.054,.077,[0,0,1],T(span('pe',h,.39,.84),.044)));
    add_(E(v(.078,.909,-.077),[.079,.101,.08],T(joint('pe',h,.32),.031)));

    // Upper limb. Offset the long heads on opposite sides of the humerus.
    // Recess the elbow crease by ending the biceps above the forearm.
    const A=part('A'+sd), S0=P(s), E0=P(e), W0=P(w);
    const up=limbFrame(S0,E0,x),lo=limbFrame(E0,W0,x);
    const muscle=(q,p0,p1,width,depth,b,mix=.012,area=A)=>
      add_(M(q.at(...p0),q.at(...p1),width,depth,q.f,area(b,mix)));
    add_(C(S0,E0,.059,.042,A(span(s,e,.84,1.14),.015)));
    muscle(up,[-.265,.009],[.513,.027],.069,.081,span('ch',s,.02,.48),.033);
    muscle(up,[-.13,0,.039],[.397,.016,.035],.05,.047,span('ch',s,0,.46),.022);
    muscle(up,[-.135,0,-.039],[.415,.01,-.032],.052,.046,span('ch',s,0,.51),.021);
    muscle(up,[.219,-.012,.031],[.888,-.008,.022],.049,.049,s,.016);
    muscle(up,[.207,.01,-.034],[.827,.007,-.032],.056,.05,s,.019);
    muscle(up,[.413,.032,.004],[.934,.023,.009],.032,.039,s);
    add_(S(E0,.043,A(joint(s,e),.018)));
    add_(S(up.at(.994,.001,-.029),.023,A(joint(s,e),.012)));
    add_(C(E0,W0,.046,.029,A(span(e,w,.85,1.15),.016)));
    muscle(lo,[-.039,.021,.021],[.721,.01,.012],.039,.042,e,.015);
    muscle(lo,[.026,-.02,-.01],[.60,-.008,-.014],.036,.043,e);
    muscle(lo,[.17,-.006,.032],[.941,.002,.021],.026,.021,e,.009);
    muscle(lo,[.06,.012,-.03],[.86,.01,-.017],.024,.019,e);
    add_(S(W0,.031,A(joint(e,w),.012)));
    const tip=ENDS[w],hd=limbFrame(W0,tip,x),Hn=blend=>A(w,blend);
    const grip=opt.grip?.[sd] || 'open';
    if(grip!=='open') {
      const radius=opt.handle?.[sd]?.radius ?? (grip==='bar'?11:15);
      const tilt=opt.handle?.[sd]?.tilt ?? 90;
      humanGrip({add_,M,C,S,hd,Hn,W0,tip,sx:x,grip,gripBar,add,mul,radius,tilt});
    } else {
      muscle(hd,[-.07,0,0],[.66,0,0],.024,.048,w,.011);
      for(const [z,t] of [[.032,.97],[.011,1],[-.011,.96],[-.031,.86]]) {
        add_(C(hd.at(.43,0,z),hd.at(.74,-.01,z),.012,.011,A(w,.004)));
        add_(C(hd.at(.74,-.01,z),hd.at(t,-.026,z),.011,.008,A(w,.003)));
      }
      add_(C(hd.at(.08,-.004,.025),hd.at(.49,-.042,.053),.017,.011,A(w,.007)));
    }

    // A high outer quad, lower medial teardrop, paired hamstrings and
    // asymmetrical calf heads tapering into the Achilles tendon.
    const L=part('L'+sd),hip=P(h),knee=P(k),ankle=P(a);
    const thigh=limbFrame(hip,knee,x), shin=limbFrame(knee,ankle,x);
    const leg=(q,u,v,r,d,b,m)=>muscle(q,u,v,r,d,b,m,L);
    add_(C(thigh.at(-.09),knee,.082,.049,L(span('pe',h,.01,.29),.047)));
    leg(thigh,[.061,.039,.002],[.887,.027,.009],.058,.07,h,.021);
    leg(thigh,[.035,.002,.043],[.85,.005,.041],.056,.05,h,.015);
    leg(thigh,[.476,-.036,.032],[.956,-.023,.026],.039,.039,h,.015);
    leg(thigh,[.053,-.031,-.005],[.61,-.023,.007],.052,.059,h,.024);
    for(const m of [-1,1])
      leg(thigh,[.027,m*.028,-.047],[.951,m*.021,-.033],.043,.046,h,.021);
    add_(S(knee,.053,L(joint(h,k),.014)));
    leg(thigh,[.903,0,.042],[1.086,0,.043],.034,.024,joint(h,k),.014);
    add_(C(knee,ankle,.049,.031,L(span(k,a,.88,1.1),.015)));
    leg(shin,[.089,-.019,-.034],[.614,-.016,-.025],.043,.049,k,.013);
    leg(shin,[.082,.026,-.032],[.503,.019,-.026],.04,.046,k,.014);
    leg(shin,[.21,0,-.024],[.814,0,-.016],.046,.036,k,.022);
    leg(shin,[.056,.018,.024],[.783,.012,.016],.027,.028,k);
    add_(C(shin.at(.36,0,-.045),shin.at(1.1,0,-.044),.019,.016,L(k,.011)));
    for(const m of [-1,1]) add_(S(shin.at(.989+.019*m,.027*m),.014,L(joint(k,a),.009)));
    const foot=(u,y,z)=>add(ankle,v(u,SOLE_Y-ankle[1]+y,z));
    add_(E(foot(0,.041,-.018),[.039,.041,.062],L(a,.018)));
    add_(E(foot(.004,.046,.052),[.044,.035,.094],L(a,.017)));
    add_(E(foot(.01,.023,.126),[.052,.023,.052],L(a,.015)));
    for(let i=0;i<5;i++)
      add_(E(foot(-.029+.019*i,.016,.169-.007*i),[.012-.001*i,.015-.001*i,.03-.002*i],L(a,.004)));
  }
  add_(S([0,1.115,.105],.008,T('sp',.005,'sub')));
}
