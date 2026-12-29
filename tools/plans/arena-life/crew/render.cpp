// Run the established cast renderer with the same projection and material response.
#define main soldier_main
#include "raster.cpp"
#undef main

void sheet(const Mesh& m,const std::string& prefix,int n,int ppm,int ay){
  std::vector<Bytes> out(1,Bytes(8*n*n*4));
  int clipped=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
  for(int c=0;c<8;c++){
    Votes votes{};
    if(!draw(m,c,n,ppm,ay-floorY*ppm*.8660254f,out,votes))clipped|=1<<c;
  }
  if(clipped)throw std::runtime_error("Clipped facing mask "+std::to_string(clipped));
  png(prefix+".png",8*n,n,out[0]);
}

int main(int argc,char** argv){
  try{
    if(argc!=2)throw std::runtime_error("render prefix < mesh");
    Mesh m=readMesh(std::cin);
    m.split(2);
    std::fill(m.layer.begin(),m.layer.end(),0);
    sheet(m,argv[1],552,108,360);
  }catch(const std::exception& e){std::cerr<<e.what()<<"\n";return 1;}
}
