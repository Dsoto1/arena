const fs=require('fs');
let cpp=fs.readFileSync(process.env.T+'/match-raster.cpp','utf8');
cpp=cpp.replace('floorY=-3.2f*1.85f/32.5f','floorY=0.f')
.replace('const float yaw=column*pi*.25f;', 'const float yaw=0;')
.replace('auto *pixel=out+4*((8*y+column)*size+x);','auto *pixel=out+4*(y*size+x);')
.replace('Light({3.6f,4.4f,4.1f},{1,.847f,.672f},2.89f','Light({-3.1f,5.2f,3.5f},{1,.864f,.726f},3.12f')
.replace('Light({-3,4,-3},{1,.611f,.258f},4.9f','Light({3,3.4f,-3},{1,.70f,.33f},5.6f')
.replace('Light({-4,1,3},{.451f,.68f,1},.6f','Light({4,1,3},{.508f,.732f,1},1.f')
.replace('const Vec rgb=light.shade(mesh,hit);',`
      Vec rgb=light.shade(mesh,hit);
      // A single-sample ink contour within the silhouette, drafted
      // from the distance to the next triangular surface in camera depth.
      int around=0,adjacent=0;
      const auto *sample=&hit;
      if(x>0&&x<size-1&&y>0&&y<size-1) {
        for(int d:{-width*2,2,-2,width*2}){
          if(sample[d].depth<=-95)++around;
          else if(sample[d].depth>hit.depth+.064f)++adjacent;
        }
      }
      float lum=rgb.x*.21f+rgb.y*.72f+rgb.z*.07f;
      const float chroma=1.15f;
      rgb=rgb*chroma+Vec{lum,lum,lum}*(1-chroma);
      const float contrast=std::min(1.1f,.81f+lum*.72f);
      rgb=rgb*contrast;
      if(around)rgb=rgb*(around==1?.23f:.12f)+Vec{.019f,.008f,.005f};
      else if(adjacent)rgb=rgb*(adjacent==1?.55f:.32f);
    `);
cpp=cpp.slice(0,cpp.indexOf('int main('))+`
int main(int argc,char** argv){
  try{
    const int size=std::stoi(argv[1]);
    const float ppm=std::stof(argv[2]),anchor=std::stof(argv[3]);
    Mesh mesh=readMesh(std::cin);
    std::vector<uint8_t> image(size*size*4);
    if(!draw(mesh,0,size,ppm,anchor,image.data()))throw std::runtime_error("Sprite clipped");
    std::cout.write(reinterpret_cast<const char*>(image.data()),image.size());
  }catch(const std::exception& error){
    std::cerr<<error.what()<<"\\n";
    return 1;
  }
}`;
fs.writeFileSync('render.cpp',cpp);
