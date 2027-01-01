// A37. Tholo, Commodus and Zora. Model space is mm, +Z forward.
// Offline only. Share A36's brushes, lighting, projection and transfer.
#define ARENA_SCULPT_LIBRARY
#include "fauna.cpp"

namespace {
const Vec gold=dye(0xffbf42),bronze=dye(0x995326),leather=dye(0x633327),
  wine=dye(0x741b21),red=dye(0xbe3025),steel=dye(0xd4e1ee),iron=dye(0x465368),
  ivory=dye(0xfceed1),black=dye(0x191116),umber=dye(0x46221a);
struct Print {Vec foot;float radius;};
struct Actor:Sculpt {
  std::vector<Print> contacts;
  float walk=0,passing=0,gather=0,raise=0,drive=0,follow=0,reel=0,fall=0;
  int frame;
  bool walking,swing,dying;
  Actor(std::string pose){
    frame=pose.back()-'0';pose.pop_back();
    walking=pose=="walk";swing=pose=="attack";dying=pose=="die";
    if(walking){
      walk=cosf(frame*pi/3);
      passing=sinf(frame*pi/3);
    }
    if(swing){
      gather=std::vector<float>{1,.47f,0,0,.12f}[frame];
      raise=std::vector<float>{.31f,1,.06f,0,.07f}[frame];
      drive=std::vector<float>{0,.13f,1,.83f,.24f}[frame];
      follow=std::vector<float>{0,0,0,1,.3f}[frame];
    }
    if(pose=="hit")reel=std::vector<float>{.44f,1,.26f}[frame];
    if(dying){
      reel=std::vector<float>{1,.59f,.33f,0,0}[frame];
      fall=std::vector<float>{0,.18f,.52f,.89f,1}[frame];
    }
  }
  // Move a completed component into its bone space. Keep its normal field.
  void place(size_t start,Vec at,float tilt,float yaw){
    for(size_t i=start;i<m.v.size();i++){
      auto& v=m.v[i];
      v.position=at+swivel(pitch(v.position,tilt),yaw);
      v.normal=swivel(pitch(v.normal,tilt),yaw);
    }
  }
  void metal(size_t start,float amount=.45f){
    for(size_t i=start;i<m.v.size();i++){m.v[i].metal=amount;m.v[i].roughness=.39f;}
  }
  void rod(Vec a,Vec b,float r,Vec c,float end=-1,bool shine=false){
    size_t start=m.v.size();
    Vec d=unit(b-a);if(end<0)end=r;
    sweep({{a,.01f,.01f,c},{a+d*.03f,r,r,c},{b-d*.03f,end,end,c},{b,.01f,.01f,c}},
          0,10,false,fabs(d.x)<.78f?X:Z);
    if(shine)metal(start);
  }
  void bead(Vec o,float r,Vec color){
    oval(o,{r,r,r},color,0,0,.38f);
  }
  // Tapered blade, tongue of leather, leaf or feather with a raised spine.
  void quill(Vec a,Vec b,Vec across,float width,Vec color,float ridge=.28f){
    Vec d=unit(b-a),n=unit(cross(across,d)),u=cross(d,n);
    const float widths[]={.24f,.94f,1,.79f,.43f,0};
    for(int i=0;i<6;i++){
      float w=width*widths[i];
      Vec p=mix(a,b,.2f*i);
      for(int j=-1;j<=1;j++){
        auto ix=add(p+u*(w*j)+n*(j==0?w*ridge:0),unit(n+u*(ridge*j)),color*(j==0?1.25f:.71f));
        if(i&&j>-1)quad(ix-4,ix-3,ix,ix-1);
      }
    }
  }
  void finish(){
    for(auto& v:m.v){
      v.position.y=std::max(0.f,v.position.y);
      v.position=v.position*mm;
    }
  }
};

struct Champion:Actor {
  bool king;
  Vec skin,hair,hip,chest;
  float turn,tilt;
  Champion(bool commodus,std::string pose):Actor(pose),king(commodus){
    skin=dye(king?0xc7865c:0xb57452);hair=dye(king?0x502719:0xbbbab0);
    float sink=1.7f*gather+1.3f*drive+3*fall+.44f*reel;
    hip={.45f*passing,17.3f+.55f*passing*passing-sink,1.6f*drive-1.16f*gather-.7f*reel};
    turn=-.32f-.26f*walk-.52f*gather+.8f*drive+.38f*follow+.32f*reel;
    tilt=-.13f+.17f*gather-.22f*drive+.41f*reel+.13f*fall;
    auto torso=m.v.size();
    body();
    place(torso,hip,tilt,turn);
    chest=spine({0,10.1f,0});
    cape();
    size_t neck=m.v.size();
    face();
    place(neck,spine({0,14.25f,.48f}),.14f+.08f*raise+.31f*reel-.11f*drive,turn*.22f+.43f*reel);
    for(float side:{-1.f,1.f}){leg(side);arm(side);}
    if(fall){
      // Hips buckle first, then the shoulders roll back onto the cloak.
      float low=100;
      for(auto& v:m.v){
        v.position=pitch(v.position-hip,fall*1.61f)+hip;
        v.normal=pitch(v.normal,fall*1.61f);
        low=std::min(low,v.position.y);
      }
      for(auto& v:m.v){
        v.position.y-=low+.9f*fall;
        // Relieve the pressure of the fallen body into the sand.
        if(fall>.84f)v.position.y-=std::min(2.7f,.26f*v.position.y);
      }
      contacts.clear();
      for(auto& v:m.v)if(v.position.y<.18f && contacts.size()<9){
        Vec p=v.position;
        if(std::none_of(contacts.begin(),contacts.end(),[&](auto& q){
          return dot(p-q.foot,p-q.foot)<20.f;
        }))contacts.push_back({p,4.48f});
      }
    }
    finish();
  }
  Vec spine(Vec p){return hip+swivel(pitch(p,tilt),turn);}
  void body(){
    // Interlocking muscle masses under a cinched belt. The emperor wears
    // a cuirass with overlapping steel lames, gold rolled edges and bosses.
    sweep({{{0,-2,0},.7f,1,skin},{{0,0,0},3.54f,2.74f,leather},{{0,3,0},3.22f,2.44f,skin},
           {{0,6,0},4.02f,2.62f,skin},{{0,9.42f,0},5,3.09f,skin},
           {{0,11.13f,0},4.13f,2.28f,skin},{{0,12.4f,0},1.91f,1.84f,skin},
           {{0,14,.33f},1.69f,1.78f,skin}},0,28);
    if(king){
      for(int i=0;i<5;i++){
        float y=2.65f+i*1.76f,w=3.92f+i*.42f,h=2.96f+i*.21f;
        auto f=m.v.size();
        sweep({{{0,y-.31f,0},w*.84f,h*.87f,iron},{{0,y,0},w,h,iron},{{0,y+.18f,0},w,h,steel},
               {{0,y+1.64f,0},w-.11f,h-.06f,steel},{{0,y+1.8f,0},w*.85f,h*.84f,iron}},0,32);
        metal(f,.38f);
        for(float s:{-1.f,1.f})bead({s*1.75f,y+.66f,h-.18f},.19f,gold);
      }
      for(float s:{-1.f,1.f})rod({s*1.8f,11.95f,.1f},{s*3.5f,9.9f,3.09f},.54f,bronze);
      boss({0,9.5f,3.79f},Z,1.34f);
    }else{
      for(float s:{-1.f,1.f}){
        oval({2.14f*s,9.1f,2.02f},{2.57f,1.85f,1.44f},skin*1.13f,-.16f);
        oval({2.14f*s,9.f,-1.81f},{2.27f,2.61f,1.13f},skin);
        bead({2.94f*s,8.41f,3.19f},.25f,skin*.57f);
        for(int i=0;i<3;i++)oval({1.07f*s,3.89f+i*1.37f,2.23f+i*.097f},{1.13f,.99f,.6f},skin);
      }
    }
    // Pteruges, with a dark lining and separate leather tongues.
    Vec kilt=king?ivory:red;
    sweep({{{0,-3.84f,0},5.35f,4.23f,wine},{{0,-2,0},4.93f,3.75f,kilt},
           {{0,1.3f,0},3.74f,3.17f,kilt}},0,32);
    for(int i=0;i<22;i++){
      float a=i*pi/11;
      Vec v=swivel(Z,a),t=swivel(X,a);
      Vec top=v*Vec{3.91f,0,3.37f}+Y*1.35f;
      Vec b=v*Vec{5.99f,0,4.9f}-Y*(5.37f+.4f*cosf(2*a));
      quill(top,b,t,.99f,kilt*(i%2?.82f:1));
      bead(mix(top,b,.81f)+v*.18f,.15f,gold);
    }
    sweep({{{0,.62f,0},3.82f,3.2f,bronze},{{0,.85f,0},4,3.59f,gold},
      {{0,1.11f,0},4,3.62f,leather},{{0,2.38f,0},3.86f,3.23f,leather},
      {{0,2.65f,0},3.85f,3.23f,gold},{{0,2.73f,0},3.52f,3.16f,bronze}},0,32);
    boss({0,1.65f,3.48f},Z,1.01f);
    for(int i=1;i<14;i++)bead(swivel(Z,i*pi/7)*Vec{3.92f,0,3.46f}+Y*1.63f,.25f,gold);
  }
  void boss(Vec a,Vec d,float r){
    rod(a-d*.25f,a+d*.13f,r,umber);
    rod(a+d*.14f,a+d*.36f,r*.97f,gold,r*.93f,true);
    rod(a+d*.34f,a+d*.45f,r*.77f,bronze);
    bead(a+d*.43f,r*.44f,gold);
  }
  void cape(){
    // Gathered shoulders stay attached to the thorax. The lower pleats
    // trail the turn with a separate swing and come to rest on the sand.
    Vec cloth=king?wine:dye(0xd6bb8d);
    float hem=king?16.f:22.f;
    for(int j=0;j<=44;j++){
      float t=j/44.f;
      for(int i=0;i<=64;i++){
        float s=i/32.f-1;
        float pleat=cosf(s*pi*5+.62f*t*walk);
        float offset=1.15f*walk*t+2.61f*t*(follow-drive);
        Vec root=spine({s*5.1f,12.62f,-4.43f+1.96f*s*s});
        Vec end=hip+Vec{s*7.9f+offset,10-hem+.71f*s*s,-8.4f-2.3f*drive-1.4f*raise+5.3f*fall};
        // The rear of the cuirass remains inside the fabric even on a lunge.
        Vec back=spine({s*6.4f,7.73f,-5.21f+1.34f*s*s});
        Vec p=mix(root,end,t)+ (back-mix(root,end,.26f))*(sinf(pi*std::min(1.f,t*1.93f)));
        p.y-=.51f*(1-s*s)+t*.47f*cosf(s*6+walk);
        p.z+=pleat*(.24f+.4f*t)-1.25f*sinf(pi*t);
        auto c=(j==42||i==1||i==63)?gold:(j>=39||i<3||i>61)?(king?red:wine):cloth;
        Vec n=unit(Vec{sinf(s*pi*5+.62f*t*walk),-.36f,-1});
        auto ix=add(p,n,c*(.85f-.23f*pleat));
        if(i&&j)quad(ix-66,ix-65,ix,ix-1);
      }
    }
    // Fold over the top of the cuirass, including the centre back.
    sweep({{spine({0,10.96f,-3.14f}),4.26f,1.62f,cloth},
           {spine({0,12.13f,-3.12f}),4.89f,1.78f,cloth},
           {spine({0,12.64f,-2.43f}),3.72f,1.91f,cloth},
           {spine({0,12.7f,-1.31f}),2.17f,1.16f,cloth}},0,24);
    for(float s:{-1.f,1.f}){
      Vec a=spine({s*4.04f,11.2f,1.94f});
      rod(spine({s*4,10.89f,-2.29f}),a,1.48f,cloth);
      boss(a,swivel(pitch(Z,.83f),turn+s*.46f),1.55f);
    }
  }
  void face(){
    const Vec dark=king?umber:dye(0x65616b);
    sweep({{{0,-1.94f,.44f},.61f,.86f,skin},{{0,-1.21f,.21f},1.63f,1.81f,skin},
           {{0,.22f,0},1.97f,2.17f,skin},{{0,.98f,0},2.09f,2.07f,skin},
           {{0,2,0},1.83f,1.76f,skin},{{0,2.62f,0},.42f,.88f,skin}},0,24);
    for(float s:{-1.f,1.f}){
      oval({s*1.97f,0,0},{.41f,.72f,.3f},skin);
      oval({s*1.21f,-.23f,1.49f},{.57f,.57f,.44f},skin*1.09f);
      oval({s*.82f,.32f,1.99f},{.49f,.23f,.23f},black);
      oval({s*.81f,.3f,2.16f},{.32f,.11f,.1f},ivory*.86f);
      bead({s*.78f,.32f,2.26f},.13f,black);
      rod({s*.18f,.6f,2.18f},{s*1.43f,.89f,1.64f},.23f,dark,.26f);
      rod({s*.05f,-.66f,2.06f},{s*1.07f,-1.19f,1.72f},.29f,hair,.25f);
    }
    oval({0,.08f,2.06f},{.32f,.74f,.51f},skin*1.2f,-.36f);
    oval({0,-.4f,2.34f},{.41f,.24f,.36f},skin);
    sweep({{{0,king?-2.54f:-3.6f,1.23f},.24f,.26f,dark},{{0,-2.06f,.83f},1.42f,1.48f,hair},
       {{0,-1.39f,.51f},1.95f,1.94f,dark},{{0,-.88f,.16f},1.96f,1.82f,hair}},-.33f,21);
    oval({0,-1.15f,2.34f},{.72f,.15f,.12f},umber);
    if(king)lion();
    else{
      sweep({{{0,1.12f,0},2.12f,2.24f,dark},{{0,2.15f,0},2.04f,2.04f,hair},
           {{0,2.58f,0},1.61f,1.66f,dark},{{0,2.9f,0},.32f,.45f,hair}},.32f,22);
      for(float s:{-1.f,1.f})for(int i=0;i<11;i++){
        float angle=(.1f+i*.28f)*s;
        Vec v=swivel(Z,angle),u=swivel(X,angle)*s;
        Vec p=v*2.41f+Y*(1.51f+.15f*v.z);
        rod(p,p+u*.77f,.18f,bronze);
        quill(p-u*.4f,p+u*.91f+Y*1.26f+v*.24f,v*.23f+u,.47f,gold);
        bead(p,.2f,gold);
      }
    }
  }
  void lion(){
    Vec pelt=dye(0xc58437),mane=dye(0x814121);
    for(int i=0;i<22;i++){
      float a=(i/21.f-.5f)*4.51f+pi;
      Vec d=swivel(Z,a);
      for(int j=0;j<3;j++){
        Vec p=d*(2.1f+.39f*j)+Y*(1.7f+j*.74f);
        sweep({{p,.31f,.38f,mane},{p+d*.33f-Y*1.71f,.73f,.8f,j==2?pelt:mane},
               {p+d*.59f-Y*(4+1.4f*rnd()),.01f,.01f,mane*.48f}},0,9);
      }
    }
    oval({0,3,0},{2.65f,2,2.66f},pelt);
    for(int i=0;i<28;i++){
      Vec v=swivel(Z,i*pi/14);
      Vec p=v*2.41f+Y*3;
      if(v.z<.54f)quill(p+Y*.94f,p+v*(.37f+rnd()*.46f)-Y*1.76f,cross(Y,v),.71f,mane*(.88f+.85f*rnd()));
      if(v.z<.14f)quill(v*1.21f+Y*4.78f,p+v*.83f+Y*.55f,cross(Y,v),.49f,pelt*(.7f+.56f*rnd()));
    }
    for(float s:{-1.f,1.f}){
      oval({s*2.18f,4.17f,-.78f},{.86f,.92f,.55f},mane);
      oval({s*2.26f,4.24f,-.37f},{.62f,.58f,.27f},umber);
      oval({s*1.8f,2.83f,1.31f},{.95f,1,.83f},pelt);
      oval({s*1.17f,3.68f,2.14f},{.65f,.36f,.33f},black);
      bead({s*1.14f,3.65f,2.45f},.22f,gold);
      rod({s*.53f,3.93f,2.46f},{s*1.96f,4.2f,1.49f},.28f,pelt,.38f);
      oval({s*.68f,2.74f,2.46f},{.83f,.57f,.87f},ivory);
      rod({s*1.22f,2.62f,2.43f},{s*1.42f,1.45f,2.28f},.32f,ivory,.04f);
    }
    oval({0,3.39f,2.49f},{.92f,.76f,1.11f},pelt);
    oval({0,3.17f,3.54f},{.75f,.42f,.42f},black);
  }
  // Two-bone solution. Both hands and the weapon transform share a grip.
  Vec joint(Vec a,Vec b,float l,float r,Vec hint){
    Vec d=b-a,v=unit(d),u=unit(hint-v*dot(v,hint));
    float f=.5f*(l*l-r*r+dot(d,d))/sqrtf(dot(d,d));
    return a+v*f+u*sqrtf(std::max(.12f,l*l-f*f));
  }
  void leg(float s){
    float forward=walking?s*walk*5.6f:s*(4.2f+drive*1.64f);
    float lifted=walking?std::max(0.f,-s*passing)*2.88f:0;
    Vec a=hip+Vec{s*2.28f,0,0};
    Vec b={s*(walking?2.75f:4.59f)+fall*(s-2),1.62f+lifted+fall*(2+s),forward};
    b=mix(b,Vec{s*4.81f,.22f+s,-3.21f},fall);
    Vec k=joint(a,b,8.78f,8.29f,{s*.49f,0,1});
    auto mid=mix(k,b,.43f);
    sweep({{a,2.18f,2.32f,skin},{mix(a,k,.47f),2.26f,2.31f,skin},{k,1.36f,1.54f,skin},
      {mid,1.57f,1.72f,skin},{b,.89f,.99f,skin}},0,18);
    oval(k+Z*.69f,{1.27f,1.33f,1.02f},skin);
    Vec d=unit(k-b);
    Vec fold=mix(a,k,.46f);
    sweep({{a,2.24f,2.36f,wine},{mix(a,k,.35f),2.43f,2.5f,king?ivory:red},
      {fold,2.56f,2.57f,bronze},{mix(a,k,.48f),2.56f,2.56f,gold}},0,21);
    if(king){
      auto f=m.v.size();
      sweep({{b,1.21f,1.33f,bronze},{b+d*.36f,1.38f,1.43f,gold},{b+d*.61f,1.28f,1.4f,steel},
        {mid,1.87f,2.12f,steel},{k,1.73f,1.93f,iron},{k+d*.42f,1.84f,2.02f,gold}},0,18);
      metal(f);boss(k+Z*1.53f,Z,1.38f);
      rod(b+Z*1.27f,mid+Z*2,.17f,gold);
    }else for(int i=0;i<4;i++){
      float h=i*1.91f,r=1.15f+i*.22f;
      rod(b+d*h,b+d*(h+.74f),r,leather,r+.11f);
      bead(b+d*(h+.31f)+Z*r,.24f,gold);
    }
    auto start=m.v.size();
    oval({0,-1.23f,.8f},{1.38f,.43f,2.54f},umber);
    oval({0,-.58f,.73f},{1.29f,.78f,2.18f},king?leather:skin);
    for(int i=0;i<3;i++)oval({0,-.54f,.24f+i*.81f},{1.36f,.86f,.29f},leather);
    place(start,b,-.17f*lifted-.03f,s*(s>0?.14f:.62f));
    if(lifted==0)contacts.push_back({b+Z*.7f,3.88f});
  }
  void arm(float s){
    Vec shoulder=spine({s*5.43f,10.1f,0});
    Vec hand=chest+(s<0?Vec{-6.f-1.1f*gather+5*drive+9*follow-.71f*raise,-3.7f+4*gather+7.3f*raise-.8f*drive-3*follow-3*fall,
        7.97f+walk*2-4*gather-7.1f*raise+7*drive-5*follow-4*fall}:
        Vec{5.01f+4*drive+1.7f*reel,-2.21f-4*drive-4*fall,9.23f-walk*2+1.81f*gather-10*drive-5*fall});
    hand=mix(hand,hip+Vec{s*14,2.88f-s*3,-3.97f},fall);
    Vec e=joint(shoulder,hand,6.02f,6.35f,{s*.66f,-1,-.3f});
    Vec d=unit(hand-e);
    sweep({{shoulder+Y*1.27f,1.22f,1.42f,skin},{shoulder,2.1f,2.14f,skin},{mix(shoulder,e,.43f),1.85f,1.96f,skin},
      {e,1.36f,1.41f,skin},{e+d*2,1.72f,1.66f,skin},{hand,1.09f,1,skin}},0,16,false,Z);
    oval(shoulder,{2.12f,2.11f,2.15f},skin);
    if(king){
      for(int j=0;j<4;j++){
        Vec b=mix(shoulder,e,j*.16f);
        rod(b-unit(e-shoulder)*.54f,b+unit(e-shoulder)*.64f,2.57f-j*.17f,j%2?steel:iron,2.5f-j*.17f,true);
      }
    }
    for(int j=0;j<5;j++){
      Vec a=e+d*(1.38f+j*.87f);
      rod(a,a+d*.88f,1.97f-j*.13f,j==4||!j?gold:king?steel:leather,1.81f-j*.12f,true);
    }
    Vec axis=unit({s<0?-.22f+.46f*drive+.6f*follow:.45f,.78f+.21f*gather-.86f*drive-.61f*follow,
      .65f-gather*.65f-1.5f*raise+.45f*drive});
    if(fall)axis=unit(mix(axis,{-1,0,0},fall));
    if(s<0)weapon(hand,axis);
    Vec across=unit(cross(d,axis));
    oval(hand,{1.42f,1.49f,1.31f},skin);
    for(int j=0;j<4;j++){
      Vec a=hand+axis*(.78f-j*.52f)+d*.91f;
      rod(a-across*.71f,a+across*.7f,.37f,skin);
    }
    oval(hand+axis*.77f+d*.52f-across*.69f,{.59f,.62f,.81f},skin);
  }
  void weapon(Vec p,Vec d){
    Vec tip=p+d*(king?14.2f:13.2f);
    rod(p-d*2.26f,p+d*2,.62f,umber);
    bead(p-d*2.04f,.92f,gold);
    Vec u=unit(cross(d,fabs(d.x)>.85f?Z:X)),v=cross(d,u);
    if(king){
      rod(p+d*1.77f-u*2.21f,p+d*1.77f+u*2.21f,.53f,gold,.58f,true);
      bead(p+d*1.91f,.95f,bronze);
      auto start=m.v.size();
      sweep({{p+d*2.08f,.99f,.28f,iron},{p+d*3.4f,.96f,.34f,steel},
        {p+d*7.42f,.78f,.29f,steel},{tip-d*3,.99f,.27f,steel},{tip,.04f,.04f,ivory}},0,8,false,u);
      metal(start,.37f);
      for(int s:{-1,1})rod(p+d*2.82f+v*(s*.31f),tip-d*2+v*(s*.25f),.11f,iron,.06f);
    }else{
      sweep({{p+d*1.46f,.7f,.76f,leather},{p+d*5.8f,.92f,.96f,umber},
        {tip-d*4,1.78f,1.81f,leather},{tip-d*1.21f,1.92f,1.89f,leather},{tip,.4f,.46f,umber}},0,16,false,u);
      for(float t:{1.f,4.31f})rod(tip-d*t,tip-d*(t+.61f),t>2?1.83f:2.f,bronze);
      for(int j=0;j<8;j++){
        Vec q=v*cosf(j*pi*.25f)+u*sinf(j*pi*.25f);
        bead(tip+q*1.82f-d*(j%2?2.3f:3.41f),.38f,gold);
      }
    }
  }
};

// Zora rests on the surface supplied by the board. No baked stone:
// a perch on a pillar must end at exactly the same anchor as on sand.
struct Eagle:Actor {
  Vec crown=dye(0xe5a54e),mantle=dye(0x9e5527),dark=dye(0x39252a),rust=dye(0x6f3d29);
  Vec shoulder,breast,rump;
  float flight,stroke,fold;
  Eagle(std::string pose):Actor(pose){
    flight=walking?1.f:std::min(1.f,.35f*gather+raise+drive);
    stroke=walking?.73f*walk+.13f*passing:.18f+.59f*gather-.54f*raise+.61f*drive-.76f*follow+.4f*reel;
    fold=walking?.41f*std::max(passing,0.f):.21f+.37f*raise;
    breast={0,7.39f+flight*6.24f-2*drive-1.19f*reel-1.32f*walk,9.24f*drive-1.74f*gather-2.53f*reel};
    shoulder=breast+Vec{0,1.38f,.91f};
    rump=breast+Vec{0,-1.9f+flight*2.52f,-4.68f};
    Vec neck=breast+Vec{.83f*reel,3.06f-1.94f*flight,2.37f};
    sweep({{rump-Z,1.3f,1.11f,dark},{rump,2.49f,2.03f,dark},
      {mix(rump,breast,.62f),3.41f,3.02f,rust},{breast,3.71f,3.83f,rust},
      {neck,2.37f,2.16f,mantle},{neck+Y*.76f,1.96f,1.87f,crown}},-.53f,21);
    // Broad tail fan with a band of tawny coverts.
    for(int i=-6;i<=6;i++){
      float q=i/6.f;
      Vec a=rump+X*q,b=a+Vec{q*(4.17f+drive*2),.42f*q*q-2.12f+flight*2.7f,-8.44f+q*q};
      quill(a,b,X,.97f,dark*(.83f+.51f*rnd()));
      quill(a+Y*.41f,mix(a,b,.72f)+Y*.28f,X,.91f,rust);
    }
    size_t head=m.v.size();
    oval({0,0,0},{2.13f,1.91f,2.37f},crown);
    for(int i=0;i<31;i++){
      float a=pi*(i/15.f-1);
      Vec d=swivel(Z,a);
      if(d.z>.65f)continue;
      Vec p=d*1.72f+Y*(.9f+.55f*rnd());
      quill(p,p+d*(1.24f-.68f*d.z)-Y*(2.81f+1.07f*rnd())-Z*.59f,cross(Y,d),.72f,
            mix(crown,mantle,rnd()));
    }
    for(float s:{-1.f,1.f}){
      oval({1.41f*s,.12f,1.44f},{.62f,.68f,.53f},umber);
      bead({1.62f*s,.24f,1.78f},.38f,gold);
      bead({1.68f*s,.28f,1.96f},.24f,black);
      rod({s*.67f,.61f,2.24f},{2.16f*s,.84f,.45f},.32f,crown,.38f);
    }
    float open=drive+.46f*reel;
    sweep({{{0,-.44f,1.72f},1.02f,1,mantle},{{0,-.59f,2.53f},.94f,.53f,gold},
      {{0,-.77f-open,3.53f},.41f,.21f,black}},0,15);
    sweep({{{0,.11f,1.75f},1.06f,.64f,gold},{{0,.29f,2.5f},1.12f,.78f,gold},
      {{0,.17f,3.52f},.78f,.57f,iron},{{0,-.5f,4.04f},.51f,.35f,black},
      {{0,-1.22f,3.89f},.06f,.04f,black}},0,18);
    place(head,neck+Y*(1.47f-.39f*flight)+Z*(.94f+1.1f*flight),-.09f+.1f*walk-.24f*drive+.52f*reel,
          -.28f+.29f*flight+.53f*reel);
    for(float s:{-1.f,1.f}){wing(s);leg(s);}
    if(fall){
      // A crumpled wing absorbs the fall. Compress only feathers near ground.
      float angle=-.81f*fall,dip=-.58f*fall,low=100;
      for(auto& v:m.v){
        v.position=roll(pitch(v.position-breast,dip),angle)+breast;
        v.normal=roll(pitch(v.normal,dip),angle);low=std::min(low,v.position.y);
      }
      contacts.clear();
      for(auto& v:m.v){
        // A wingtip never props up the trunk. Fold the primaries
        // against the sand instead, with a shallow camber when flat.
        float ground=std::max(low,breast.y-4.08f*fall-6.1f*(1-fall));
        v.position.y-=ground+.58f*fall;
        if(v.position.y<.21f)v.position.y=.21f+.13f*sinf(v.position.x*.4f);
        if(v.position.y<.38f&&contacts.size()<12){
          Vec p=v.position;
          if(std::none_of(contacts.begin(),contacts.end(),[p](auto& q){return dot(q.foot-p,q.foot-p)<8.f;}))
            contacts.push_back({p,2.81f});
        }
      }
    }
    finish();
  }
  void wing(float s){
    Vec u=X*s;
    float flap=stroke+.33f*s*reel+.74f*s*fall-.41f*fall;
    Vec upper=u*cosf(flap)+Y*sinf(flap), lower=u*cosf(flap-.34f)+Y*sinf(flap-.34f);
    Vec a=shoulder+u*1.68f;
    Vec elbow=a+upper*4.11f-Z*1.48f;
    Vec wrist=elbow+upper*(4.04f-1.72f*fold)+Z*2.64f;
    Vec end=wrist+lower*4.51f-Z*(1.57f+3.77f*fold);
    Vec n=unit(cross(Z,upper))*s;
    // A continuous leading edge with layered secondaries up to the wrist.
    sweep({{a,2.82f,1.49f,rust},{elbow,2.29f,1.16f,rust},{wrist,1.43f,.71f,mantle},
      {end,.43f,.29f,dark}},0,17,false,Z);
    for(int i=0;i<14;i++){
      float t=i/13.f;
      Vec p=t<.5f?mix(a,elbow,2*t):mix(elbow,wrist,2*t-1);
      Vec b=p+upper*(.91f+3.86f*t)-Z*(7.82f+2.11f*t)-n*(1.88f-.88f*walk);
      quill(p,b,upper*s,1.12f,dark*(.66f+.68f*rnd()),.44f);
      quill(p+n*.31f,mix(p,b,.76f)+n*.48f,upper*s,1.06f,rust*(.59f+.65f*rnd()),.43f);
      quill(p+n*.66f,mix(p,b,.43f)+n*.94f,upper*s,.96f,mantle*(.42f+.73f*rnd()),.44f);
      quill(p+n*1.16f+Z*.17f,mix(p,b,.31f)+n*1.54f,upper*s,.79f,
            mix(rust,mantle,rnd())*.84f,.45f);
      quill(p-n*.37f,mix(p,b,.61f)-n*.39f,upper*s,.98f,rust);
    }
    // Separate fingers at the tip. The trailing feathers lag the upstroke.
    for(int i=0;i<10;i++){
      float t=i/9.f;
      Vec p=mix(wrist,end,t*.83f);
      float fan=sinf(t*pi);
      Vec b=wrist+lower*(4.3f+6.09f*t+fan*2.36f)-Z*(10.2f-10.94f*t+3*fold+.59f*fan)-n*(1.09f+.94f*passing);
      quill(p,b,unit(upper*(1-t)+Z*t)*s,1.39f,dark*(.52f+.82f*rnd()),.45f);
      quill(p+n*.18f,mix(p,b,.61f)+n*.21f,unit(upper*(1-t)+Z*t)*s,1.21f,rust*(.57f+.64f*rnd()));
      rod(p+n*.13f,mix(p,b,.86f)+n*.17f,.087f,mantle,.03f);
    }
  }
  void leg(float s){
    Vec p=breast+Vec{1.76f*s,-1.f,0};
    Vec foot={s*1.81f,.67f,.44f*s};
    foot=mix(foot,breast+Vec{s*(1.88f+drive*1.11f),-3.57f-2.5f*drive,-4.11f+10.17f*drive},flight);
    foot=mix(foot,breast+Vec{2.31f*s,-6.43f,-1.91f+s},fall);
    Vec hock=mix(p,foot,.73f)-Z*1.44f;
    sweep({{p,1.66f,1.82f,rust},{mix(p,hock,.44f),1.59f,1.53f,mantle},
           {hock,.85f,.94f,dark}},.34f);
    rod(hock,foot,.59f,gold,.51f);
    for(int i=-1;i<3;i++){
      Vec toe=foot+Vec{i<2?i*1.11f:0,.07f,i<2?1.87f:-1.12f};
      Vec tip=toe+Z*(i<2?.59f:-.64f)-Y*.72f;
      rod(foot,toe,.43f,gold,.32f);
      sweep({{toe,.34f,.29f,umber},{mix(toe,tip,.49f)+Y*.23f,.26f,.22f,black},
             {tip,.04f,.03f,black}});
    }
    if(!flight)contacts.push_back({foot,2.84f});
  }
};

void bake(const std::string& name,const std::string& pose,float px,const std::string& dir){
  Actor a=name=="zora"?Actor(Eagle(pose)):Actor(Champion(name=="commodus",pose));
  const int size=416;
  std::vector<uint8_t> out(8*size*size*4);
  int clip=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clip)
  for(int col=0;col<8;col++)
    if(!draw(a.m,col,size,px/mm,std::round(size*.64f),out.data()))clip|=1<<col;
  // Bake short, soft ambient occlusion under the planted feet.
  // A lifted foot cannot leave a print. No extra draw calls, masks or
  // in-game image processing. The arena still casts its own long shadow.
  for(int col=0;col<8;col++)for(auto contact:a.contacts){
    Vec q=swivel(contact.foot,col*pi*.25f);
    float x=size*.5f+q.x*px;
    float y=std::round(size*.64f)+(.5f*q.z-3.2f*.8660254f)*px;
    float rx=contact.radius*px,ry=rx*.46f;
    for(int j=int(y-ry);j<=int(y+ry);j++)for(int i=int(x-rx);i<=int(x+rx);i++){
      float u=(i+.5f-x)/rx,v=(j+.5f-y)/ry,weight=1-u*u-v*v;
      if(weight<=0)continue;
      if(i<1||i>=size-1||j<1||j>=size-1)throw std::runtime_error("Shadow clipped");
      uint8_t* pixel=out.data()+4*((8*j+col)*size+i);
      float alpha=pixel[3],shade=(255-alpha)*weight*weight*.84f;
      if(shade<1)continue;
      for(int c=0;c<3;c++)pixel[c]=uint8_t((pixel[c]*alpha+(c==0?38:c==1?21:14)*shade)/(alpha+shade));
      pixel[3]=uint8_t(alpha+shade);
    }
  }
  if(clip)throw std::runtime_error(name+" "+pose+" clipped "+std::to_string(clip));
  uint8_t* buf=nullptr;
  auto n=WebPEncodeRGBA(out.data(),8*size,size,8*size*4,98.f,&buf);
  if(!n)throw std::runtime_error("WebP encoding failed");
  std::ofstream f(dir+"/"+name+"-"+pose+".webp",std::ios::binary);
  f.write(reinterpret_cast<char*>(buf),n);
  WebPFree(buf);
  f.close();
  if(!f)throw std::runtime_error("Could not write "+name+" "+pose);
}
}
int main(int argc,char** argv)try{
  if(argc<2)throw std::runtime_error("usage: champions <output-directory> [single pose] [single actor]");
  std::string dir=argv[1];
  std::filesystem::create_directories(dir);
  for(std::string key:{"zora","tholo","commodus"}){
    if(argc>3&&key!=argv[3])continue;
    float px=5.f;
    for(auto clip:std::vector<std::pair<std::string,int>>{{"idle",1},{"walk",6},{"attack",5},{"hit",3},{"die",5}})
      for(int i=0;i<clip.second;i++){
        auto pose=clip.first+std::to_string(i);
        if(argc<=2||pose==argv[2])bake(key,pose,px,dir);
      }
    std::ofstream(dir+"/"+key+".json")<<"{\"px\":"<<px<<"}\n";
    std::cout<<key<<std::endl;
  }
  return 0;
}catch(const std::exception& e){std::cerr<<e.what()<<std::endl;return 1;}
