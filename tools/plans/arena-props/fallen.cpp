// Use the same projection and warm rim light as the active cast.
#define main soldier_main
#include "raster.cpp"
#undef main
int main(int argc,char**argv){
  if(argc!=2)return 1;
  Mesh m=readMesh(std::cin);
  m.split(1);
  const int n=384;
  std::vector<Bytes> out(1,Bytes(8*n*n*4));
  int clipped=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
  for(int c=0;c<8;c++){
    Votes votes{};
    if(!draw(m,c,n,144,212,out,votes))clipped|=1<<c;
  }
  if(clipped)throw std::runtime_error("Clipped facing mask "+std::to_string(clipped));
  png(argv[1],8*n,n,out[0]);
}
