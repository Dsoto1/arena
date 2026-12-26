// Standalone offline exporter based on the Aulus match-raster at 35522d4.
// Keep its projection and lighting. The solid labels (0,1,2) share depth.
// Swappable pieces are visible only in front of that surface and never
// occlude or shadow the other choices. No native code ships in the game.
// Build with g++ -std=c++17 -O3 -fopenmp raster.cpp -lz -o raster.
#include <array>
#include <zlib.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <type_traits>
#include <vector>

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
  std::vector<uint8_t> layer;
  // One depth test for the body, one per optional part.
  std::array<std::vector<uint32_t>,32> batches;
  void split(size_t count){
    layer.reserve(v.size());
    for(auto& p:v){
      if(!(p.metal>=0&&p.metal<2*count))throw std::runtime_error("Unknown layer");
      const int id=int(p.metal)/2;
      layer.push_back(id);
      p.metal-=2*id;
      if(p.metal>1)throw std::runtime_error("Invalid packed metalness");
    }
    for(uint32_t i=0;i<faces.size();i++){
      const auto& t=faces[i];
      const int id=layer[t.a];
      if(id!=layer[t.b]||id!=layer[t.c])throw std::runtime_error("Mixed layers on a face");
      batches[id<3?0:id].push_back(i);
    }
  }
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
struct Bounds {int x0,y0,x1,y1;};
std::vector<Vec> project(const Mesh& mesh,const View& view){
  std::vector<Vec> positions(mesh.v.size());
  for(size_t i=0;i<mesh.v.size();i++)positions[i]=view.project(mesh.v[i].position);
  return positions;
}
template<class Pixel>
Bounds raster(const Mesh& mesh,const std::vector<Vec>& positions,int width,
              std::vector<Pixel>& image,int batch=0){
  Bounds box{width,width,-1,-1};
  for(uint32_t j:mesh.batches[batch]){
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
    if constexpr(!std::is_same_v<Pixel,float>){
      box.x0=std::min(box.x0,x0); box.y0=std::min(box.y0,y0);
      box.x1=std::max(box.x1,x1); box.y1=std::max(box.y1,y1);
    }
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
  return box;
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
    raster(mesh,project(mesh,camera),shadowSize,map);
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

using Bytes=std::vector<uint8_t>;
struct Accumulator {
  int r=0,g=0,b=0,n=0;
  void add(Vec rgb){r+=srgb(rgb.x);g+=srgb(rgb.y);b+=srgb(rgb.z);n++;}
  void write(uint8_t* p,int available) const {
    p[0]=(r+n/2)/n;p[1]=(g+n/2)/n;p[2]=(b+n/2)/n;
    p[3]=(n*255+available/2)/available;
  }
};
using Votes=std::array<std::array<int,32>,32>;
bool draw(const Mesh& mesh,int column,int size,float ppm,float anchorY,std::vector<Bytes>& out,Votes& front){
  const float yaw=column*pi*.25f;
  const int width=size*samples;
  const float scale=ppm*samples;
  const Vec eye=local({0,.5f,.8660254f},yaw);
  const Vec right=local({1,0,0},yaw),down=local({0,-.8660254f,.5f},yaw);
  const View view={right*scale,down*scale,eye,width*.5f-.5f,
                   samples*anchorY-.5f-floorY*scale*down.y};
  const auto positions=project(mesh,view);
  // Check even an entire detached piece outside a tile, which would
  // otherwise never leave a covered boundary pixel.
  for(const auto& f:mesh.faces)for(auto k:{f.a,f.b,f.c}){
    const auto p=positions[k];
    if(p.x<-.5f||p.x>width-.5f||p.y<-.5f||p.y>width-.5f)return false;
  }
  const Lighting light(mesh,yaw,eye);
  std::vector<Sample> body(width*width),gear(width*width);
  // Keep the complete optional pieces, including pixels hidden by another
  // option. Collect pairwise overlap votes for a compact per-view draw order.
  struct Link {int id;float depth;int next;};
  std::vector<Link> stack;
  // The generated scalp and its independent features share a depth field.
  // Discard the far cheek, rear hair and ears behind the generated skull.
  // The printed head is an alternative. It must never occlude a recruit.
  std::vector<float> skull(width*width,-100.f);
  std::vector<int> heads(width*width,-1);
  for(int id=0;id<int(out.size());id++){
    if(mesh.batches[id].empty())continue;
    // Project once per facing. Reuse the scratch depth buffer and clear
    // just the optional piece's touched area after resolving each pass.
    auto& image=id==0?body:gear;
    const auto box=raster(mesh,positions,width,image,id);
    if(box.x0>box.x1||box.y0>box.y1)continue;
    for(int y=box.y0/samples;y<=box.y1/samples;y++){
      for(int x=box.x0/samples;x<=box.x1/samples;x++){
        Accumulator sums[3]{};
        for(int j=0;j<samples;j++)for(int i=0;i<samples;i++){
          const int index=(y*samples+j)*width+x*samples+i;
          const Sample& hit=image[index];
          if(hit.depth==-100||(id&&hit.depth<=body[index].depth))continue;
          if(id==4)skull[index]=hit.depth;
          if(id>=5&&id<=9&&hit.depth<=skull[index])continue;
          if(id){
            for(int k=heads[index];k>=0;k=stack[k].next){
              const auto& last=stack[k];
              if(last.depth>hit.depth)front[last.id][id]++;
              else front[id][last.id]++;
            }
            stack.push_back({id,hit.depth,heads[index]});
            heads[index]=int(stack.size())-1;
          }
          const int part=id?0:mesh.layer[mesh.faces[hit.face].a];
          sums[part].add(light.shade(mesh,hit));
        }
        // Convert disjoint coverage into source-over alpha in 0,1,2
        // painting order. Two half-covered labels should fill a pixel.
        int remaining=samples*samples;
        for(int part=id?0:2;part>=0;part--){
          const auto& sum=sums[part];
          if(!sum.n)continue;
          if(x==0||y==0||x==size-1||y==size-1)return false;
          sum.write(out[id+part].data()+4*((8*y+column)*size+x),remaining);
          remaining-=sum.n;
        }
      }
    }
    if(id)for(int y=box.y0;y<=box.y1;y++)
      std::fill(gear.begin()+y*width+box.x0,gear.begin()+y*width+box.x1+1,Sample{});
  }
  return true;
}

// The intermediate strips are RGBA8 PNGs. Use unfiltered rows and fast
// zlib compression here, leaving final texture compression to the packer.
void png(const std::string& path,int w,int h,const Bytes& pixels){
  const size_t row=4*w;
  Bytes rows(h*(row+1));
  for(int y=0;y<h;y++)
    std::copy_n(pixels.data()+row*y,row,rows.data()+(row+1)*y+1);
  uLongf length=compressBound(rows.size());
  Bytes payload(length);
  if(compress2(payload.data(),&length,rows.data(),rows.size(),Z_BEST_SPEED)!=Z_OK)
    throw std::runtime_error("PNG compression failed");
  payload.resize(length);
  std::ofstream stream(path,std::ios::binary);
  stream.exceptions(std::ios::badbit|std::ios::failbit);
  auto big=[](uint32_t n)->Bytes{
    return {uint8_t(n>>24),uint8_t(n>>16),uint8_t(n>>8),uint8_t(n)};
  };
  auto emit=[&](const Bytes& data){
    if(!data.empty())stream.write(reinterpret_cast<const char*>(data.data()),data.size());
  };
  auto chunk=[&](const char* name,const Bytes& data){
    emit(big(data.size()));
    stream.write(name,4);
    uLong crc=crc32(0,reinterpret_cast<const Bytef*>(name),4);
    if(!data.empty())crc=crc32(crc,data.data(),data.size());
    emit(data);
    emit(big(crc));
  };
  emit({137,80,78,71,13,10,26,10});
  Bytes header=big(w),height=big(h);
  header.insert(header.end(),height.begin(),height.end());
  header.insert(header.end(),{8,6,0,0,0});
  chunk("IHDR",header);
  chunk("IDAT",payload);
  chunk("IEND",{});
  stream.close();
}
}

int main(int argc,char** argv){
  try{
    if(argc<9||argc>38)throw std::runtime_error(
      "Usage: raster input.bin|- outPrefix size pixelsPerMeter anchorY base skin tunic [gear ...]");
    const int size=std::stoi(argv[3]);
    const float ppm=std::stof(argv[4]),anchor=std::stof(argv[5]);
    if(!(size>=32&&size<=1024&&ppm>0&&ppm<=1024&&anchor>0&&anchor<size))
      throw std::runtime_error("Invalid camera dimensions");
    std::vector<std::string> layers;
    for(int i=6;i<argc;i++){
      const std::string name(argv[i]);
      if(name.empty()||name.find_first_of("/\\")!=std::string::npos||
         std::find(layers.begin(),layers.end(),name)!=layers.end())
        throw std::runtime_error("Invalid layer name");
      layers.push_back(name);
    }
    if(layers.size()<10 || !std::equal(layers.begin(),layers.begin()+10,
        std::array<std::string,10>{"base","skin","tunic","face0","head","hair","beard","longhair","scar","paint"}.begin()))
      throw std::runtime_error("Soldier layer order mismatch");
    std::ifstream file;
    if(std::string(argv[1])!="-"){
      file.open(argv[1],std::ios::binary);
      if(!file)throw std::runtime_error("Could not open input");
    }
    Mesh mesh=readMesh(file.is_open()?static_cast<std::istream&>(file):std::cin);
    mesh.split(layers.size());
    std::vector<Bytes> output(layers.size());
    for(auto& image:output)image.resize(size*size*8*4);
    int clipped=0;
    std::array<Votes,8> votes{};
    #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
    for(int c=0;c<8;c++)if(!draw(mesh,c,size,ppm,anchor,output,votes[c]))clipped|=1<<c;
    if(clipped)throw std::runtime_error("Sprite clipped in facing mask "+std::to_string(clipped));
    std::ofstream order(std::string(argv[2])+"-depth.txt");
    order.exceptions(std::ios::badbit|std::ios::failbit);
    for(const auto& view:votes){
      for(size_t i=0;i<layers.size();i++)for(size_t j=0;j<layers.size();j++)
        order<<view[i][j]<<" ";
      order<<"\n";
    }
    for(size_t i=0;i<layers.size();i++)
      png(std::string(argv[2])+"-"+layers[i]+".png",size*8,size,output[i]);
  }catch(const std::exception& error){
    std::cerr<<"raster: "<<error.what()<<'\n';
    return 1;
  }
}
