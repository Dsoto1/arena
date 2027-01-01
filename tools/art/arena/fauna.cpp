// A36. Offline articulated sculpts. Same orthographic camera, ground,
// key light, occlusion and sRGB transfer as the two exhibition fighters.
// See pack-fauna.py. No native code or runtime geometry is shipped.
#define ARENA_RASTER_LIBRARY
#include "match-raster.cpp"
#include <filesystem>
#include <random>

namespace {
constexpr Vec X{1,0,0},Y{0,1,0},Z{0,0,1};
constexpr float mm=1.85f/32.5f;
Vec dye(unsigned rgb){
  auto lin=[](int n){ return powf((n&255)/255.f,2.2f); };
  return {lin(rgb>>16),lin(rgb>>8),lin(rgb)};
}
Vec mix(Vec a,Vec b,float t){return a+(b-a)*t;}
Vec pitch(Vec v,float a){
  return {v.x,v.y*cosf(a)+v.z*sinf(a),v.z*cosf(a)-v.y*sinf(a)};
}
Vec swivel(Vec v,float a){
  return {v.x*cosf(a)+v.z*sinf(a),v.y,v.z*cosf(a)-v.x*sinf(a)};
}
Vec roll(Vec v,float a){
  return {v.x*cosf(a)-v.y*sinf(a),v.y*cosf(a)+v.x*sinf(a),v.z};
}

// A cross-section on a muscle, jaw, tail, etc. Sweep the section along
// a cubic spine. Radii are transverse and sagittal respectively.
struct Ring {
  Vec p;
  float w,h;
  Vec color;
  Ring operator+(Ring b)const{return {p+b.p,w+b.w,h+b.h,color+b.color};}
  Ring operator*(float k)const{return {p*k,w*k,h*k,color*k};}
};
struct Sculpt {
  Mesh m;
  std::mt19937 gen{33826};
  float rnd(){return (gen()>>8)/16777216.f;}
  uint32_t add(Vec p,Vec n,Vec c,float mat=.77f){
    m.v.push_back({p,n,c,0,mat});
    return m.v.size()-1;
  }
  void quad(uint32_t a,uint32_t b,uint32_t c,uint32_t d){
    m.faces.push_back({a,b,d});
    m.faces.push_back({d,b,c});
  }
  // Small tapered clumps, with a lighter centre ridge. Seeds are local
  // to each surface so brushing stays attached during articulation.
  void tuft(Vec p,Vec n,Vec dir,float len,float w,Vec color){
    Vec u=unit(cross(dir,n)),v=unit(cross(n,u));
    Vec r=p-n*.12f,t=p+v*len+n*(len*.29f);
    auto a=add(r-u*w,unit(n-u*.44f),color*.75f);
    add(r+u*w,unit(n+u*.44f),color*.81f);
    add(p+n*(w*.66f)+v*(len*.3f),n,color*1.17f);
    add(t,unit(n+v*.12f),color);
    m.faces.insert(m.faces.end(),{{a,a+1,a+2},{a,a+2,a+3},{a+2,a+1,a+3}});
  }
  // mode 0 = around spine, 1 = fixed normal to z (barrel/chest).
  void sweep(std::vector<Ring> s,float hair=0,int sides=16,bool fixed=false,Vec across=X){
    const int rows=(s.size()-1)*4;
    auto sample=[&](float a){
      int i=std::clamp(int(a),0,int(s.size())-2);
      float t=a-i,t2=t*t,t3=t*t2;
      return s[std::max(i-1,0)]*(-.5f*t3+t2-.5f*t)+s[i]*(1+1.5f*t3-2.5f*t2)
         +s[i+1]*(-1.5f*t3+2*t2+.5f*t)+s[std::min(i+2,int(s.size())-1)]*(.5f*t3-.5f*t2);
    };

    auto start=m.v.size();
    for(int i=0;i<=rows;i++){
      float a=i*.25f;
      Ring r=sample(a);
      Vec tang=fixed?Z:unit(sample(a+.015f).p-sample(a-.015f).p);
      Vec v=unit(cross(tang,across)),u=cross(v,tang);
      for(int j=0;j<sides;j++){
        float t=2*pi*j/sides;
        Vec radial=u*cosf(t)+v*sinf(t);
        Vec p=r.p+u*(std::max(.015f,r.w)*cosf(t))+v*(std::max(.015f,r.h)*sinf(t));
        if(hair)p=p+radial*((rnd()-.5f)*.23f*std::abs(hair));
        auto ix=add(p,radial,r.color*(hair?.84f+.3f*rnd():1.f));
        if(i){
          uint32_t k=ix+(j+1==sides?1-sides:1);
          quad(ix-sides,k-sides,k,ix);
        }
      }
    }
    for(int i=0;i<=rows;i++)for(int j=0;j<sides;j++){
      auto at=[&](int y,int x)->Vertex&{
        return m.v[start+std::clamp(y,0,rows)*sides+(x+sides)%sides];
      };
      auto& f=at(i,j);
      Vec d=at(i+1,j).position-at(i-1,j).position;
      Vec n=unit(cross(at(i,j+1).position-at(i,j-1).position,d));
      if(dot(n,f.normal)<0)n=n*(-1);
      f.normal=n;
      if(hair&&i>1&&i<rows-1){
        float l=std::abs(hair);
        Vec dir=unit(d)*(hair<0?-1.f:1.f)-Y*.54f+Vec{rnd()-.5f,rnd()-.5f,rnd()-.5f}*.94f;
        float length=l*(.65f+1.42f*rnd()),width=l*(.24f+.38f*rnd());
        Vec base=f.position+unit(d)*(.58f*(rnd()-.5f));
        tuft(base,n,dir,length,width,f.color*(.48f+1.06f*rnd()));
      }
    }
  }
  void oval(Vec o,Vec r,Vec color,float angle=0,float yaw=0,float mat=.78f){
    auto orient=[&](Vec p){return swivel(pitch(p,angle),yaw);};
    for(int i=0;i<=10;i++)for(int j=0;j<18;j++){
      float a=(i-5)*pi/10,b=j*pi/9;
      Vec v{cosf(b)*cosf(a),sinf(a),sinf(b)*cosf(a)};
      auto ix=add(o+orient(v*r),orient(unit({v.x/r.x,v.y/r.y,v.z/r.z})),color,mat);
      if(i){
        uint32_t k=j==17?ix-17:ix+1;
        quad(ix-18,k-18,k,ix);
      }
    }
  }
};

}

#ifndef ARENA_SCULPT_LIBRARY
namespace {
struct Animal : Sculpt {
  bool bear,wolf,mane;
  // Sole centres on the sand, with the lifted feet excluded.
  std::vector<Vec> contacts;
  Vec coat,saddle,ruff,bib,foot;
  const Vec black=dye(0x20171a),umber=dye(0x44201a),bone=dye(0xffedbd);
  float step=0,wind=0,drive=0,lift=0,open=0,flinch=0,lean=0,fall=0,down=0;
  bool walking=false;
  Vec hip,chest,head;
  float tilt=0,turn=0;

  Animal(std::string key,std::string pose){
    bear=key=="ursa"||key=="brutum";wolf=key=="valencia"||key=="moechus";mane=key=="leo";
    if(bear){
      bool grizzly=key=="ursa";
      coat=dye(grizzly?0x995332:0x563d34);saddle=dye(grizzly?0x60311d:0x261f25);
      ruff=dye(grizzly?0xb57042:0x6b4f3d);bib=dye(grizzly?0xde9957:0xb89a7a);foot=saddle*.55f;
    }else if(wolf){
      bool red=key=="valencia";
      coat=dye(red?0xc36335:0x898983);saddle=dye(red?0x55211d:0x34303a);
      ruff=dye(red?0xeb955c:0xc5c1b5);bib=dye(red?0xffdfab:0xfff6df);foot=bib*.82f;
    }else{
      coat=dye(mane?0xb76e32:0xce904c);saddle=dye(mane?0x984917:0xba6f33);
      ruff=dye(mane?0x69321e:0xefbe7b);bib=dye(0xffde9c);foot=coat*1.06f;
    }
    const int k=pose.back()-'0';
    std::string clip=pose.substr(0,pose.size()-1);
    if(clip=="walk"){
      walking=true;step=2*pi*k/6;open=.12f;
    }else if(clip=="attack"){
      // Gather, push off the hocks, contact, pass through, settle.
      wind=std::vector<float>{1,.35f,0,0,.18f}[k];
      drive=std::vector<float>{0,.18f,1,.72f,.13f}[k];
      lift=std::vector<float>{0,1,.75f,.23f,0}[k];
      open=std::vector<float>{.18f,.89f,1,.21f,.12f}[k];
    }else if(clip=="hit"){
      flinch=std::vector<float>{.47f,1,.25f}[k];open=flinch*.8f;
    }else if(clip=="die"){
      flinch=std::vector<float>{1,.58f,.27f,0,0}[k];
      fall=std::vector<float>{0,.14f,.44f,.84f,1}[k];
      down=std::vector<float>{0,.53f,1,.95f,1}[k];open=.3f*flinch+.12f;
    }
    float sway=walking?sinf(step):0;
    lean=(bear?1.f:.3f)*lift;
    hip={-sway*1.2f,23+1.1f*cosf(step*2)-wind*4+drive-down*11,-14+drive*5-flinch*4};
    chest={sway*1.3f,23-cosf(step*2)+lift*5+lean*16-wind*6-flinch*4-down*12,
            11+drive*9-lift*3-lean*6-flinch*5};
    tilt=.099f+.13f*lift-.26f*drive+.32f*flinch-.16f*wind-.09f*down;
    turn=(walking?-.09f*sway:-.064f)+.15f*lift-.28f*drive+.63f*flinch+.36f*down;
    head=chest+Vec{turn*6,(bear?5.5f:wolf?8.f:7.f)+lift*5+flinch*4-drive*4, (bear?13.f:16.f)+drive*4};
    if(mane)head=head+Z*1.74f;
    torso();
    for(float s:{-1.f,1.f}){
      leg(s,false);leg(s,true);
    }
    tail();
    if(mane)collar();
    auto faceStart=m.v.size();
    face();
    for(size_t i=faceStart;i<m.v.size();i++){
      auto& f=m.v[i];
      f.position=head+swivel(pitch(f.position*(wolf?1.07f:bear?1.f:mane?1.28f:1.19f),tilt),turn);
      f.normal=swivel(pitch(f.normal,tilt),turn);
    }
    float a=-1.67f*fall,low=100;
    for(auto& v:m.v){
      v.position=roll(v.position-Y*14,a)+Y*14;
      v.normal=roll(v.normal,a);low=std::min(low,v.position.y);
    }
    // In a fall the upper legs overlap the lower legs. Keep the outer
    // flank on the sand and let the paw pads flatten slightly.
    float scale=wolf?.412f:1.f;
    for(auto& p:contacts)p=p*scale;
    for(auto& v:m.v){
      v.position.y=std::max(0.f,v.position.y-low-.20f-1.7f*fall);
      v.position=v.position*(mm*scale);
    }
  }

  void torso(){
    Vec p=hip,c=chest,d=mix(p,c,.5f);
    float b=bear?1.36f:wolf?.86f:1;
    float h=bear?1.27f:1;
    sweep({{p-Z*9,.1f,.1f,saddle},{p-Z*6,6*b,6*h,coat},{p,8.4f*b,8.1f*h,coat},
           {d-Z*5,6.9f*b,7.6f*h,coat},{d,7*b,8*h,coat},{d+Z*6,8*b,9.8f*h,coat},
           {c,8*b,10*h,coat},{c+Z*5,6*b,8*h,coat},{c+Z*8,.1f,.1f,bib}},bear?-1.38f:wolf?-1:-.48f,28,true);
    for(auto& f:m.v){
      float t=f.normal.y; // Cool guard hairs above, warm light underfur.
      if(t>0)f.color=mix(f.color,saddle,.72f*t*t);
      if(t<-.3f&&!bear)f.color=mix(f.color,bib,.69f*(-t-.3f));
    }
    if(wolf||bear){
      auto patch=m.v.size();
      // Guard hairs darken along the dorsal saddle. Grizzlies keep the
      // hump at the shoulder blades, behind the nape.
      float y=bear?11:8;
      sweep({{p-Z*8,.2f,.2f,coat},{p+Y*4,6*b,5*h,saddle},
             {d+Y*4,6.6f*b,5.5f*h,saddle},{c-Z*4+Y*6,6.84f*b,y-3,bear?coat:mix(saddle,coat,.2f)},
             {c+Y*6,6.8f*b,y-3,bear?coat:mix(saddle,coat,.2f)},{c+Z*6+Y*4,.3f,.3f,coat}},-1.42f,25,true);
      for(size_t i=patch;i<m.v.size();i++){
        auto& f=m.v[i];
        float fade=sat(.85f-.98f*f.normal.y+.37f*(rnd()-.5f));
        f.color=mix(f.color,coat,fade*.75f);
      }
    }
    sweep({{c-Y*3,6*b,7*h,coat},{c+Z*3,8*b,10*h,coat},
           {mix(c,head,.48f)+Y*1,7*b,8*h,bear?saddle:coat},
           {head-Z*3,6.5f*b,6*h,coat},{head,4,3,coat}},bear||wolf?-1.6f:-.5f,24);
    if(!bear&&!mane){
      sweep({{c-Y*9,2,1,bib},{c+Z*6-Y*5,5,3,bib},
             {head-Z*6-Y*5,4,2,bib},{head-Y*3,1,1,bib}},wolf?-1.45f:-.45f,16);
    }
  }

  void leg(float s,bool fore){
    float wide=bear?1.38f:wolf?.81f:1;
    float phase=step+(fore?0:pi)+(s>0?0:pi);
    float stride=walking?9*cosf(phase):s*(fore?4.3f:-3.8f);
    float up=walking?5*std::max(0.f,-sinf(phase)):0;
    Vec root=(fore?chest:hip)+X*(s*(fore?5.55f:5.4f)*wide);
    // Distinct planted/support and striking paws, elbow folds posteriorly.
    Vec pad={s*6.5f*wide+fall*1.4f,1.7f+up,(fore?13.f:-17.f)+stride};
    if(fore){
      float reach=s>0?1:.67f;
      pad.z+=drive*24*reach+lift*9-wind*3;
      pad.y+=(lift*15+drive*4)*reach+lean*12+flinch*(s>0?6:0);
      if(!bear&&s<0)pad.y-=drive*3;
      pad.x+=s*(lift*6-drive*2+wind*2)+down*1.7f;
      pad.z+=down*6;
    }else{
      pad.z-=drive*3+down*7;pad.y+=down*3;
    }
    Vec joint=mix(root,pad,.42f)+Z*(fore?-3.4f:5.4f)+X*(s*1.3f);
    Vec ankle=mix(root,pad,.77f)-Z*(fore?1.2f:3.8f);
    if(fore)ankle=ankle-Y*(up*.38f);
    float mass=wide*(fore?1:1.15f);
    oval(root-Y*1.7f,{mass*4.5f,7.81f,mass*5.6f},coat*.91f,fore?.25f:-.46f);
    Vec glove=bear?foot:wolf?bib:coat;
    sweep({{root+Y*6,.05f,.05f,coat},{root+Y*3,3.7f*mass,5*mass,coat},
           {root,4.1f*mass,6*mass,coat},{mix(root,joint,.62f),3.55f*mass,4*mass,coat},
           {joint,2.59f*wide,3*mass,bear?saddle:coat},
           {mix(joint,ankle,.5f),2.25f*wide,2.45f*wide,bear?foot:coat},
           {ankle,1.89f*wide,2*wide,glove},{pad,1.95f*wide,1.6f*wide,glove},
           {pad-Y*1,.1f,.1f,glove}},bear?1.f:wolf?.6f:.29f,18);
    float w=wide*(fore?1.12f:1);
    Vec reach=fore?pitch(Z,-.48f*lift-.18f*drive):Z;
    if(!fall&&pad.y<3.1f)contacts.push_back({pad.x,0,pad.z+1.6f*w});
    oval(pad+reach*.85f,{2.8f*w,1.73f*w,3*w},foot,-lift*.48f);
    int digits=bear?5:4;
    for(int j=0;j<digits;j++){
      float x=j-(digits-1)*.5f;
      Vec toe=pad+X*(x*1.31f*w)+reach*((3.11f-.27f*x*x)*w)-Y*.51f;
      oval(toe,{.84f*w,1.05f*w,1.55f*w},foot*(std::abs(x)<1?1.18f:.87f));
      if(bear||drive>0)oval(toe+reach*(1.45f*w),{.31f*w,.49f*w,.88f*w},bear?dye(0xc7a670):bone,-.39f);
    }
  }

  void tail(){
    Vec seat=hip-Z*6+Y*2;
    if(bear){oval(seat-Z*2,{2.8f,2.8f,3.2f},coat);return;}
    float flick=walking?4*sinf(step):drive*6-flinch*6;
    if(wolf){
      sweep({{seat,1,1,coat},{seat-Z*4,2.7f,2.8f,saddle},
             {seat+Vec{2,drive*5-4,-10},3.52f,4.1f,saddle},
             {seat+Vec{4+flick*.6f,drive*10-8,-16},3.1f,3.15f,coat},
             {seat+Vec{6+flick,drive*14-10,-21},1.93f,2.1f,bib},
             {seat+Vec{7+flick,drive*15-10,-25},.01f,.01f,bib}},1.25f,16);
    }else{
      Vec t=seat+Vec{11+flick,drive*2-1,-25};
      sweep({{seat,2.25f,2.25f,coat},{seat+Vec{1,0,-5},1.54f,1.54f,coat},
             {seat+Vec{4,-5,-14},1.1f,1.1f,coat},{seat+Vec{8+flick*.56f,-5,-21},1,1,coat},
             {t,1.14f,1.14f,saddle},{t+Vec{0,3.5f,-2.5f},1.7f,2.1f,umber},
             {t+Vec{-1,6.6f,-3.5f},.05f,.05f,black}},.33f,12);
    }
  }

  void collar(){
    // Layered lion mane. Locks grow around the jaw and sweep back along
    // the neck, with a short crest and a long, dark throat.
    Vec root=head-Z*9.35f-Y*1.4f;
    oval(root,{10.4f,11.5f,9.3f},ruff);
    for(int row=0;row<5;row++)for(int i=0;i<29;i++){
      float a=(i+row*.47f+rnd()*.5f)*pi*2/29;
      Vec v{cosf(a),sinf(a),0},u{-sinf(a),cosf(a),0};
      Vec p=root+Z*(10-3.2f*row)+v*(6.35f+.33f*row);
      Vec c=mix(umber,ruff,sat(.58f+v.y*.6f))*(.45f+rnd()*1.14f);
      if(row<=1)c=mix(c,saddle,row?.13f:.48f);
      Vec tip=p+v*(3.1f+rnd()*3.54f)-Z*(4+rnd()*6)-Y*(4.2f-2.4f*v.y)+u*(rnd()*5-2.5f);
      sweep({{p-v*2,1,1,c},{p+v*1.4f,2.18f,2.14f,c*1.14f},
             {mix(p,tip,.54f)+v*1.65f,1.6f,1.49f,c},{tip,.05f,.05f,c*.5f}},.91f,7,false,u);
    }
  }

  void face(){
    float w=bear?8.25f:wolf?5.94f:7.2f;
    Vec cheek=wolf?bib:bear?coat:mix(coat,bib,.28f);
    sweep({{Z*(-6),2,2,coat},{Z*(-3),w*.95f,6,coat},{Y*.5f,w,6.6f,coat},
           {Z*3,w*.89f,5.85f,coat},{Z*5.38f,w*.58f,4,coat},
           {Z*6,.4f,.5f,coat}},bear?.86f:.44f,25,true);
    float snout=wolf?11.6f:bear?10.8f:9.2f;
    // Lips, tongue and a hinged mandible. Leave a dark mouth visible
    // between the teeth only when the jaw opens.
    float gape=.122f+open*.68f;
    Vec pivot{0,-2.3f,2.6f};
    float l=snout-3;
    auto lower=[&](Vec p){return pivot+pitch(p,-gape);};
    oval(lower({0,-.8f,l*.48f}),{3.16f,1.83f,l*.62f},bear?coat:bib,-gape);
    oval(lower({0,.09f,l*.5f}),{2.86f,1.25f,l*.6f},black,-gape);
    oval(lower({0,.76f,l*.53f}),{2.09f,.72f,l*.49f},dye(0xc04b51),-gape);
    oval({0,-2.3f,5.6f},{2.91f,1.21f,l*.55f},black);
    Vec muzzle=bear?bib:bone;
    for(float s:{-1.f,1.f}){
      // Ears are bicolour, with a near-black rim.
      Vec e={s*w*.68f,4.54f,-1.96f};
      if(wolf){
        Vec tip=e+Vec{s*1.61f,7.1f,-1.64f};
        sweep({{e-Y*2,1.5f,1.4f,coat},{e,2.55f,2.56f,saddle},
               {mix(e,tip,.48f),1.9f,1.47f,saddle},{tip,.08f,.08f,black}},.39f,12);
        sweep({{e+Z*2.17f,.94f,.56f,ruff},{mix(e,tip,.39f)+Z*1.6f,1.26f,.43f,umber},
               {mix(e,tip,.9f)+Z*.62f,.02f,.02f,black}},0,12);
      }else{
        oval(e,{2.55f,2.89f,1.94f},bear?foot:umber);
        oval(e+Z*.85f,{2.24f,2.36f,1.48f},coat);
        oval(e+Z*1.81f,{1.62f,1.64f,.75f},bear?black:umber);
      }
      Vec j={s*w*.69f,-.71f,2};
      sweep({{j+Y*3,1,1,coat},{j+Y*.7f,2.3f,2.8f,coat},
             {j-Y*1.44f,2.56f,2.65f,cheek},{j+Vec{s*.8f,-4,-1},.2f,.2f,cheek}},wolf||bear?1.44f:.81f);
      Vec eye={s*w*.52f,1.38f,5.1f};
      oval(eye,{2.39f,1.61f,1.02f},saddle*.55f,0,s*.41f);
      oval(eye+Z*.44f+X*(s*.13f),{1.76f,1.15f,1.01f},black,0,s*.41f);
      oval(eye+Z*1.15f+X*(s*.26f),{.91f,.88f,.51f},dye(bear?0xbc843e:0xf6982c),0,s*.42f,.38f);
      oval(eye+Z*1.46f+X*(s*.31f),{.42f,.66f,.37f},black,0,0,.31f);
      oval(eye+Vec{s*.32f-.15f,.36f,1.71f},{.19f,.18f,.15f},bone*1.61f);
      Vec brow=eye+Y*(.91f+.35f*flinch);
      sweep({{brow+Vec{-s*1.8f,-.25f,.81f},.24f,.12f,saddle},
             {brow+Vec{0,.61f,.54f},.94f,.93f,wolf?ruff:coat},
             {brow+Vec{s*2.5f,1,-1.5f},.45f,.45f,saddle}},.29f,12,false,Y);
      if(!bear){
        sweep({{eye+Vec{-.47f*s,-.51f,.49f},.38f,.32f,black},
               {eye+Vec{-.59f*s,-1.27f,.62f},.31f,.32f,umber},
               {eye+Vec{.11f*s,-2.6f,.63f},.05f,.05f,umber}},0,9);
      }
      float jaw=s*(wolf?1.61f:2.21f);
      Vec canine={jaw,-2,snout-1.16f};
      sweep({{canine,.67f,.73f,bone},{canine-Y*.75f,.55f,.55f,bone},
             {canine-Y*(1.24f+1.38f*open)-Z*.35f,.02f,.02f,bone}},0,9);
      oval({s*1.51f,-1.09f,snout-1.94f},{wolf?1.72f:2.64f,1.94f,2.57f},muzzle);
      if(!bear&&!wolf)for(int i=0;i<5;i++){
        oval({s*(2.09f+.61f*(i%3)),-1.22f-.56f*(i/3),snout+.51f-.24f*(i%3)},
             {.14f,.15f,.14f},umber);
      }
    }
    sweep({{{0,1.41f,3},2.51f,2.41f,coat},{{0,.88f,5},2.31f,2.31f,coat},
           {{0,.12f,snout-2},2.63f,1.88f,bear?bib:coat},{{0,.12f,snout},1.45f,.83f,saddle}},.28f);
    oval({0,.08f,snout},{bear?3.05f:2.22f,bear?1.95f:1.36f,1.51f},black,-.19f,0,.48f);
    for(float s:{-1.f,1.f})oval({1.21f*s,.04f,snout+1.11f},{.62f,.42f,.29f},black*.2f);
  }
};

void bake(const std::string& name,const std::string& pose,float px,const std::string& dir){
  Animal a(name,pose);
  const int size=352;
  std::vector<uint8_t> out(8*size*size*4);
  int clip=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clip)
  for(int col=0;col<8;col++)
    if(!draw(a.m,col,size,px/mm,std::round(size*.64f),out.data()))clip|=1<<col;
  // Bake short, soft ambient occlusion under weight-bearing paws.
  // A lifted paw cannot leave a print. No extra draw calls, masks or
  // in-game image processing. The arena still casts its own long shadow.
  for(int col=0;col<8;col++)for(auto p:a.contacts){
    Vec q=swivel(p,col*pi*.25f);
    float x=size*.5f+q.x*px;
    float y=std::round(size*.64f)+(.5f*q.z-3.2f*.8660254f)*px;
    float rx=(a.wolf?2.85f:a.bear?9.7f:7.9f)*px,ry=rx*.46f;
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
  if(argc<2)throw std::runtime_error("usage: fauna <output-directory> [single pose] [single animal]");
  std::string dir=argv[1];
  std::filesystem::create_directories(dir);
  for(std::string key:{"leo","leaena","ursa","brutum","valencia","moechus"}){
    if(argc>3&&key!=argv[3])continue;
    float px=key=="valencia"||key=="moechus"?5.f:2.45f;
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
#endif
