// Run the established cast renderer with the same projection and material response.
// Remove hand items before rebuilding the shadows
// for changed equipment. The old weapon must not leave a shadow on the actor.
#define main soldier_main
#include "raster.cpp"
#undef main

void sheet(const Mesh& m,const std::string& prefix,int n,int ppm,int ay){
  std::vector<Bytes> out(1,Bytes(8*n*n*4));
  int clipped=0;
  #pragma omp parallel for schedule(dynamic) reduction(|:clipped)
  for(int c=0;c<8;c++){
    Votes votes{};
    if(!draw(m,c,n,ppm,ay,out,votes))clipped|=1<<c;
  }
  if(clipped)throw std::runtime_error("Clipped facing mask "+std::to_string(clipped));
  png(prefix+".png",8*n,n,out[0]);
}

int main(int argc,char** argv){
  try{
    if(argc<2||argc>3)throw std::runtime_error("render prefix [detail|stock|hands] < mesh");
    Mesh m=readMesh(std::cin);
    m.split(2);
    auto& tris=m.batches[0];
    std::vector<uint32_t> body;
    for(auto j:tris)if(m.layer[m.faces[j].a]==0)body.push_back(j);
    if(body.empty()||body.size()==tris.size())throw std::runtime_error("Missing body or weapon");
    std::fill(m.layer.begin(),m.layer.end(),0);
    const std::string mode=argc==3?argv[2]:"both";
    if(mode=="detail")sheet(m,argv[1],1024,238,762);
    else{
      if(mode!="hands"&&mode!="stock"&&mode!="both")throw std::runtime_error("Unknown render pass");
      if(mode!="hands")sheet(m,argv[1],480,104,344);
      if(mode=="stock")return 0;
      tris.swap(body);
      sheet(m,std::string(argv[1])+"-empty",360,78,258);
    }
  }catch(const std::exception& e){std::cerr<<e.what()<<"\n";return 1;}
}
