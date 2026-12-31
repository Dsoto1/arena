// Offline orthographic sprite baker for the match study. No native code
// runs in the game. Build with g++ -std=c++17 -O3 -fopenmp and libwebp.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <type_traits>
#include <vector>

extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
extern "C" void WebPFree(void*);

namespace {
constexpr float pi=3.141592654f, floorY=-3.2f*1.85f/32.5f;
constexpr int samples=2, shadowSize=768;
struct Vec {
  float x,y,z;
  Vec operator+(Vec b) const {return {x+b.x,y+b.y,z+b.z};}
  Vec operator-(Vec b) const {return {x-b.x,y-b.y,z-b.z};}
  Vec operator*(float k) const {return {x*k,y*k,z*k};}
  Vec operator*(Vec b) const {return {x*b.x,y*b.y,z*b.z};}
};
float dot(Vec a,Vec b){return a.x*b.x+a.y*b.y+a.z*b.z;}
Vec unit(Vec a){return a*(1/std::sqrt(std::max(dot(a,a),1e-18f)));}
Vec cross(Vec a,Vec b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float sat(float x){return std::clamp(x,0.f,1.f);}
struct Vertex {
  Vec position,normal,color;
  float metal,roughness;
};
struct Triangle {uint32_t a,b,c;};
constexpr int texels=256;
struct Mesh {
  std::vector<Vertex> v;
  std::vector<Triangle> faces;
  std::vector<Vec> stone;
  // The top of stoneBase in figure.js is a circle rotated -90° about
  // X. Project its canvas directly so the joints turn with the plinth.
  Vec limestone(Vec p) const {
    constexpr float radius=12.7f*1.85f/32.5f-.049f;
    auto pixel=[](float x){
      return std::clamp((x/radius+1)*(.5f*texels)-.5f,0.f,texels-1.001f);
    };
    const float u=pixel(p.x),v=pixel(p.z);
    const int x=int(u),y=int(v);
    const float fx=u-x,fy=v-y;
    const Vec* s=&stone[y*texels+x];
    return (s[0]*(1-fx)+s[1]*fx)*(1-fy)+(s[texels]*(1-fx)+s[texels+1]*fx)*fy;
  }
};
static_assert(sizeof(Vertex)==44 && sizeof(Triangle)==12);

// Little endian: vertex and triangle counts, world-space vertices with
// linear sRGB albedo, then triangle indices and an optional RGBA8 top map.
Mesh readMesh(std::istream& input){
  const uint32_t one=1;
  if(*reinterpret_cast<const uint8_t*>(&one)!=1)throw std::runtime_error("Little endian host required");
  uint32_t nv=0,nt=0;
  input.read(reinterpret_cast<char*>(&nv),4);
  input.read(reinterpret_cast<char*>(&nt),4);
  if(!nv||!nt||nv>4000000||nt>5000000)throw std::runtime_error("Invalid mesh size");
  Mesh mesh;
  mesh.v.resize(nv);
  mesh.faces.resize(nt);
  input.read(reinterpret_cast<char*>(mesh.v.data()),nv*sizeof(Vertex));
  input.read(reinterpret_cast<char*>(mesh.faces.data()),nt*sizeof(Triangle));
  if(!input)throw std::runtime_error("Truncated mesh");
  for(const auto& t:mesh.faces)
    if(std::max({t.a,t.b,t.c})>=nv)throw std::runtime_error("Bad triangle index");
  for(const auto& v:mesh.v){
    if(!(dot(v.position,v.position)<100.f && dot(v.normal,v.normal)<100.f &&
         dot(v.color,v.color)<1000.f && std::isfinite(v.metal) && std::isfinite(v.roughness)))
      throw std::runtime_error("Invalid vertex");
  }
  if(input.peek()!=std::char_traits<char>::eof()){
    std::vector<uint8_t> rgba(texels*texels*4);
    input.read(reinterpret_cast<char*>(rgba.data()),rgba.size());
    if(!input)throw std::runtime_error("Truncated plinth texture");
    float linear[256];
    for(int k=0;k<256;k++){
      const float c=k/255.f;
      linear[k]=c<.04045f?c/12.92f:std::pow((c+.055f)/1.055f,2.4f);
    }
    mesh.stone.reserve(texels*texels);
    for(size_t k=0;k<rgba.size();k+=4)
      mesh.stone.push_back({linear[rgba[k]],linear[rgba[k+1]],linear[rgba[k+2]]});
  }
  return mesh;
}

// Three's yaw rotates +Z toward +X. Rotate the cameras and lamps back
// into model space once per column, leaving the posed mesh shared.
Vec local(Vec p,float yaw){
  const float c=std::cos(yaw),s=std::sin(yaw);
  return {c*p.x-s*p.z,p.y,s*p.x+c*p.z};
}
struct View {
  Vec x,y,z;
  float ox,oy;
  Vec project(Vec p) const {return {dot(x,p)+ox,dot(y,p)+oy,dot(z,p)};}
};
struct Sample {float depth=-100,u=0,v=0; uint32_t face=0;};

// Rasterize the light and eye views with identical pixel centers. The
// light pass stores depth only. Shade just the visible samples afterwards.
template<class Pixel>
void raster(const Mesh& mesh,const View& view,int width,std::vector<Pixel>& image){
  std::vector<Vec> positions(mesh.v.size());
  for(size_t i=0;i<mesh.v.size();i++)positions[i]=view.project(mesh.v[i].position);
  for(uint32_t j=0;j<mesh.faces.size();j++){
    const auto& f=mesh.faces[j];
    const Vec a=positions[f.a],b=positions[f.b],c=positions[f.c];
    const int x0=std::max(0,int(std::ceil(std::min({a.x,b.x,c.x}))));
    const int x1=std::min(width-1,int(std::floor(std::max({a.x,b.x,c.x}))));
    if(x0>x1)continue;
    const int y0=std::max(0,int(std::ceil(std::min({a.y,b.y,c.y}))));
    const int y1=std::min(width-1,int(std::floor(std::max({a.y,b.y,c.y}))));
    if(y0>y1)continue;
    const Vec d=b-a,e=c-a;
    const float det=d.x*e.y-d.y*e.x;
    if(std::abs(det)<1e-9f)continue;
    const float inv=1/det,ux=e.y*inv,uy=-e.x*inv,vx=-d.y*inv,vy=d.x*inv;
    for(int y=y0;y<=y1;y++){
      float u=(x0-a.x)*ux+(y-a.y)*uy,v=(x0-a.x)*vx+(y-a.y)*vy;
      auto *pixel=&image[y*width+x0];
      for(int x=x0;x<=x1;x++,u+=ux,v+=vx,pixel++){
        if(u<0||v<0||u+v>1)continue;
        const float z=a.z+u*d.z+v*e.z;
        if constexpr(std::is_same_v<Pixel,float>){
          if(z>*pixel)*pixel=z;
        }else if(z>pixel->depth)*pixel={z,u,v,j};
      }
    }
  }
}

struct Light {
  Vec direction,radiance,halfway;
  float fresnel;
  Light(Vec d,Vec color,float strength,float yaw,Vec eye){
    direction=local(unit(d),yaw);
    radiance=color*strength;
    halfway=unit(direction+eye);
    fresnel=std::pow(1-sat(dot(halfway,eye)),5.f);
  }
};
struct Shadow {
  View camera;
  std::vector<float> map;
  Shadow(const Mesh& mesh,Vec light):map(shadowSize*shadowSize,-100.f){
    const Vec right=unit(cross({0,1,0},light));
    const Vec up=cross(light,right);
    const float scale=shadowSize/3.8f,mid=(shadowSize-1)*.5f;
    camera={right*scale,up*scale,light,mid,mid-up.y*scale*.95f};
    raster(mesh,camera,shadowSize,map);
  }
  float visibility(Vec p,Vec n) const {
    const Vec q=camera.project(p+n*.003f);
    const int x=int(q.x+.5f),y=int(q.y+.5f);
    if(x<1||x>=shadowSize-1||y<1||y>=shadowSize-1)return 1;
    // Three-by-three tent filter with a small world-space depth bias.
    const float z=q.z+.002f,fx=q.x-x,fy=q.y-y;
    const float wx[]={.5f-fx,1,.5f+fx},wy[]={.5f-fy,1,.5f+fy};
    float lit=0;
    const float* start=&map[(y-1)*shadowSize+x-1];
    for(int row=0;row<3;row++){
      const float* b=start+row*shadowSize;
      lit+=wy[row]*(wx[0]*(z>=b[0])+(z>=b[1])+wx[2]*(z>=b[2]));
    }
    return lit*.25f;
  }
};

// Match humanLights in attire.js: the warm key casts shadows, with a
// bronze rim light, a cool fill and a sky/ground hemisphere. GGX metal
// highlights keep the sword edge readable when nearly edge-on.
struct Lighting {
  Vec eye;
  Light lamps[3];
  Shadow shadow;
  Lighting(const Mesh& mesh,float yaw,Vec eye):eye(eye),lamps{
    Light({3.6f,4.4f,4.1f},{1,.847f,.672f},2.89f,yaw,eye),
    Light({-3,4,-3},{1,.611f,.258f},4.9f,yaw,eye),
    Light({-4,1,3},{.451f,.68f,1},.6f,yaw,eye)
  },shadow(mesh,lamps[0].direction){}
  Vec shade(const Mesh& mesh,const Sample& hit) const {
    const auto& f=mesh.faces[hit.face];
    const auto &a=mesh.v[f.a],&b=mesh.v[f.b],&c=mesh.v[f.c];
    const float u=hit.u,v=hit.v,w=1-u-v;
    Vec n=unit(a.normal*w+b.normal*u+c.normal*v);
    if(dot(n,eye)<0)n=n*(-1);
    Vec base=a.color*w+b.color*u+c.color*v;
    const Vec position=a.position*w+b.position*u+c.position*v;
    if(!mesh.stone.empty()&&std::abs(position.y-.001f)<1e-6f&&n.y>.999f)
      base=base*mesh.limestone(position);
    const float m=sat(a.metal),r=std::clamp(a.roughness,.14f,1.f);
    const Vec diffuse=base*((1-m)/pi);
    const Vec f0=base*m+Vec{.04f,.04f,.04f}*(1-m);
    const Vec sky={.982f,.807f,.665f},ground={.863f,.407f,.238f};
    Vec rgb=diffuse*(ground+(sky-ground)*(.5f+.5f*n.y))*.58f;
    const float nv=sat(dot(n,eye)),a2=r*r*r*r;
    const float ggxV=std::sqrt(nv*nv*(1-a2)+a2);
    for(const Light& lamp:lamps){
      const float nl=sat(dot(n,lamp.direction));
      if(nl<=0)continue;
      const float nh=sat(dot(n,lamp.halfway));
      const float h=1+(a2-1)*nh*nh;
      const float distribution=a2/(pi*h*h);
      const float visibility=.5f/(nl*ggxV+nv*std::sqrt(nl*nl*(1-a2)+a2)+1e-6f);
      const Vec fresnel=f0*(1-lamp.fresnel)+Vec{1,1,1}*lamp.fresnel;
      float energy=nl;
      if(&lamp==lamps)energy*=shadow.visibility(position,n);
      rgb=rgb+(diffuse+fresnel*(distribution*visibility))*lamp.radiance*energy;
    }
    return rgb;
  }
};
struct Gamma {
  uint8_t values[4097];
  Gamma(){
    for(int i=0;i<=4096;i++){
      const float x=i/4096.f;
      values[i]=uint8_t((x<.0031308f?12.92f*x:1.055f*std::pow(x,1/2.4f)-.055f)*255+.5f);
    }
  }
  int operator()(float linear) const {return values[int(4096*sat(linear)+.5f)];}
};
const Gamma srgb;

bool draw(const Mesh& mesh,int column,int size,float ppm,float anchorY,uint8_t* out){
  const float yaw=column*pi*.25f;
  const int width=size*samples;
  const float scale=ppm*samples;
  const Vec eye=local({0,.5f,.8660254f},yaw);
  const Vec right=local({1,0,0},yaw),down=local({0,-.8660254f,.5f},yaw);
  const View view={right*scale,down*scale,eye,width*.5f-.5f,
                   samples*anchorY-.5f-floorY*scale*down.y};
  const Lighting light(mesh,yaw,eye);
  std::vector<Sample> image(width*width);
  raster(mesh,view,width,image);
  bool clipped=false;
  for(int y=0;y<size;y++)for(int x=0;x<size;x++){
    int r=0,g=0,b=0,count=0;
    for(int j=0;j<samples;j++)for(int i=0;i<samples;i++){
      const Sample& hit=image[(y*samples+j)*width+x*samples+i];
      if(hit.depth==-100)continue;
      const Vec rgb=light.shade(mesh,hit);
      r+=srgb(rgb.x);g+=srgb(rgb.y);b+=srgb(rgb.z);count++;
    }
    if(!count)continue;
    clipped|=x==0||y==0||x==size-1||y==size-1;
    auto *pixel=out+4*((8*y+column)*size+x);
    pixel[0]=(r+count/2)/count;
    pixel[1]=(g+count/2)/count;
    pixel[2]=(b+count/2)/count;
    pixel[3]=(count*255+samples*samples/2)/(samples*samples);
  }
  return !clipped;
}
}

#ifndef ARENA_RASTER_LIBRARY
int main(int argc,char** argv){
  try{
    if(argc!=6)throw std::runtime_error("Usage: match-raster input.bin out.webp cellSize pixelsPerMeter anchorY");
    const int size=std::stoi(argv[3]);
    const float ppm=std::stof(argv[4]),anchor=std::stof(argv[5]);
    if(!(size>=32&&size<=1024&&ppm>0&&ppm<=1024&&anchor>0&&anchor<size))
      throw std::runtime_error("Invalid camera dimensions");
    std::ifstream file;
    if(std::string(argv[1])!="-"){
      file.open(argv[1],std::ios::binary);
      if(!file)throw std::runtime_error("Could not open input");
    }
    Mesh mesh=readMesh(file.is_open()?static_cast<std::istream&>(file):std::cin);
    std::vector<uint8_t> image(size*size*8*4);
    int clipped=0;
    #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
    for(int c=0;c<8;c++)if(!draw(mesh,c,size,ppm,anchor,image.data()))clipped|=1<<c;
    if(clipped)throw std::runtime_error("Sprite clipped in facing mask "+std::to_string(clipped));
    uint8_t* bytes=nullptr;
    size_t length=WebPEncodeRGBA(image.data(),size*8,size,size*8*4,95.f,&bytes);
    if(!length)throw std::runtime_error("WebP encoding failed");
    std::ofstream stream(argv[2],std::ios::binary);
    stream.write(reinterpret_cast<char*>(bytes),length);
    WebPFree(bytes);
    stream.close();
    if(!stream)throw std::runtime_error("Could not write output");
  }catch(const std::exception& error){
    std::cerr<<"match-raster: "<<error.what()<<'\n';
    return 1;
  }
}
#endif
