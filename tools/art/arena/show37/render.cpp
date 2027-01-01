// A37 offline only. Reuse the cast lights, material response, independent
// fabric label, 4x coverage and real contact shadows of the Soldier study.
#define main soldier_main
#include "raster.cpp"
#undef main

static void shoot(const Mesh& m, const std::string& prefix, int size, int ppm,
                  int ground, int mask, bool cloth=false){
  std::vector<Bytes> out(cloth?2:1,Bytes(8*size*size*4));
  int clipped=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
  for(int c=0;c<8;c++)if(mask&(1<<c)){
    Votes v{};
    if(!draw(m,c,size,ppm,ground-floorY*ppm*.8660254f,out,v))clipped|=1<<c;
  }
  if(clipped)throw std::runtime_error(prefix+" clipped in "+std::to_string(clipped));
  // Only export requested angles, in order. No plinth or runtime 3D scene.
  for(int i=0;i<int(out.size());i++){
    auto& data=out[i];
    int t=0;
    for(int y=0;y<size;y++)for(int c=0;c<8;c++)if(mask&(1<<c))
      for(int j=0;j<size*4;j++)data[t++]=data[(y*8+c)*size*4+j];
    data.resize(t);
    png(prefix+(i?"-cloth.png":".png"),t/size/4,size,data);
  }
}

int main(int argc,char** argv){
  try{
    if(argc!=5)throw std::runtime_error("render prefix [city mask] [menu yaw degrees or -] [cloth] < mesh");
    auto m=readMesh(std::cin);
    m.split(2);
    const std::string output=argv[1];
    const int mask=std::stoi(argv[2]);
    if(std::stoi(argv[4]))shoot(m,output+"-city",224,62,155,mask,true);
    else if(mask)shoot(m,output+"-city",224,43,155,mask);
    if(std::string(argv[3])!="-"){
      // Lower the camera for the procession. Boots stay at the same
      // ground-plane anchor in every walk, salute and attack frame.
      const auto yaw=-std::stof(argv[3])*pi/180, tilt=-19*pi/180;
      auto angle=[&](Vec a){
        auto p=local(a,yaw);
        return Vec{p.x,p.y*std::cos(tilt)-p.z*std::sin(tilt),
                   p.y*std::sin(tilt)+p.z*std::cos(tilt)};
      };
      for(auto& v:m.v){v.position=angle(v.position);v.normal=angle(v.normal);}
      shoot(m,output,452,82,327,1);
    }
  }catch(const std::exception& e){std::cerr<<e.what()<<"\n";return 1;}
}
