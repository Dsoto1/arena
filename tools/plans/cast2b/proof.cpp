// Use the same renderer as the Soldier. Retain the depth-tested differences
// between the two loadouts without storing another copy of the entire actor.
#define main layered_main
#include "../soldier/raster.cpp"
#undef main
int main(int argc,char** argv){
  try {
    if(argc!=7) throw std::runtime_error("proof outPrefix size ppm anchorY printIndex gameIndex < mesh");
    const int n=std::stoi(argv[2]),ppm=std::stoi(argv[3]),ay=std::stoi(argv[4]);
    const int printed=std::stoi(argv[5]),game=std::stoi(argv[6]);
    if(n>1280||n<128||ppm<1||ay<0||ay>=n)throw std::runtime_error("camera bounds");
    Mesh m=readMesh(std::cin);
    for(auto& v:m.v){
      const int id=int(v.metal)/2;
      v.metal=std::fmod(v.metal,2.f)+(id==printed?6.f:id==game?20.f:0.f);
    }
    m.split(11);
    std::vector<Bytes> out(11);
    for(int i:{0,3,10}) if(!m.batches[i].empty())out[i].resize(8*n*n*4);
    int clipped=0;
    #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
    for(int c=0;c<8;c++){
      Votes v{};
      if(!draw(m,c,n,ppm,ay,out,v))clipped|=1<<c;
    }
    if(clipped)throw std::runtime_error("Clipped view mask "+std::to_string(clipped));
    for(int i:{0,3,10})if(!out[i].empty())
      png(std::string(argv[1])+(i==0?".png":i==3?"-print.png":"-game.png"),8*n,n,out[i]);
  }catch(const std::exception& e){std::cerr<<e.what()<<"\n";return 1;}
  return 0;
}
