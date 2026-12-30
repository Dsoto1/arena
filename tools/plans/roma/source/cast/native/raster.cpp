// In-process bridge to the unchanged Roma renderer. Trusted offline rig data.
// Use the stable N-API v1 C ABI with or without a Node SDK installed.
#include "raster-build.inc"
#pragma GCC optimize("fp-contract=off")
#if __has_include(<node_api.h>)
#include <node_api.h>
#else
using napi_env=void*;using napi_value=void*;using napi_callback_info=void*;
enum napi_typedarray_type {napi_int8_array,napi_uint8_array,napi_uint8_clamped_array,
  napi_int16_array,napi_uint16_array,napi_int32_array,napi_uint32_array,napi_float32_array,napi_float64_array};
extern "C" {
int napi_get_cb_info(napi_env,napi_callback_info,size_t*,napi_value*,napi_value*,void**);
int napi_get_element(napi_env,napi_value,uint32_t,napi_value*);
int napi_get_array_length(napi_env,napi_value,uint32_t*);
int napi_get_value_double(napi_env,napi_value,double*);
int napi_is_typedarray(napi_env,napi_value,bool*);
int napi_get_typedarray_info(napi_env,napi_value,napi_typedarray_type*,size_t*,void**,napi_value*,size_t*);
int napi_create_function(napi_env,const char*,size_t,napi_value(*)(napi_env,napi_callback_info),void*,napi_value*);
int napi_throw_error(napi_env,const char*,const char*);
}
#endif
namespace {
void check(bool ok){if(!ok)throw std::runtime_error("Invalid rig array");}
struct Array{
  napi_typedarray_type type{};size_t n=0;void* p=nullptr;
  Array(napi_env e,napi_value a){
    bool valid=false;check(!napi_is_typedarray(e,a,&valid));
    if(valid) check(!napi_get_typedarray_info(e,a,&type,&n,&p,nullptr,nullptr));
  }
  float* f(size_t count){check(type==napi_float32_array&&n==count);return (float*)p;}
  double* d(size_t count){check(type==napi_float64_array&&n==count);return (double*)p;}
  unsigned index(int i) const{
    switch(type){
      case napi_uint8_array: return ((uint8_t*)p)[i];
      case napi_uint16_array:return ((uint16_t*)p)[i];
      case napi_uint32_array:return ((uint32_t*)p)[i];
      default:throw std::runtime_error("Unexpected index type");
    }
  }
};
struct D{
  double x,y,z;
  D normal() const{double l=std::sqrt(x*x+y*y+z*z);return l?times(1/l):*this;}
  D times(double f) const{return {x*f,y*f,z*f};}
  void add(D q){x+=q.x;y+=q.y;z+=q.z;}
  Vec output() const{return {float(x),float(y),float(z)};}
};
template<int stride> D mul(const double*m,const float*v){
  return {m[0]*v[0]+m[stride]*v[1]+m[2*stride]*v[2],
          m[1]*v[0]+m[stride+1]*v[1]+m[2*stride+1]*v[2],
          m[2]*v[0]+m[stride+2]*v[1]+m[2*stride+2]*v[2]};
}
D pos(const double*m,const float*v){
  D q=mul<4>(m,v);q.add({m[12],m[13],m[14]});return q;
}
napi_value elem(napi_env e,napi_value a,int i){
  napi_value r;check(!napi_get_element(e,a,i,&r));return r;
}
void append(napi_env e,napi_value part,Mesh& mesh){
  auto arr=[&](int i){return Array(e,elem(e,part,i));};
  auto xyz=arr(0),colors=arr(2),idx=arr(3),skin=arr(4),matrices=arr(6);
  const unsigned nv=xyz.n/3,ni=idx.p?idx.n:nv,base=mesh.v.size();
  check(ni%3==0&&nv<=4000000&&ni<=15000000&&matrices.n>=16);
  auto p=xyz.f(3*nv),n=arr(1).f(3*nv),color=colors.p?colors.f(3*nv):nullptr;
  const double* m=matrices.d(matrices.n),*nm=arr(7).d(9),*mat=arr(8).d(5);
  const float* weight=skin.p?arr(5).f(nv*4):nullptr;
  if(weight)check(skin.n==nv*4);
  for(unsigned i=0;i<nv;i++,p+=3,n+=3){
    D v{},delta{},rgb{mat[0],mat[1],mat[2]};
    if(weight){
      for(unsigned k=4*i;k<4*i+4;k++){
        const double w=weight[k];if(!w)continue;
        const auto bone=skin.index(k);check(bone<matrices.n/16);
        const auto M=m+16*bone;
        v.add(pos(M,p).times(w));delta.add(mul<4>(M,n).normal().times(w));
      }
    }else{v=pos(m,p);delta=mul<3>(nm,n);}
    if(color){rgb.x*=color[0];rgb.y*=color[1];rgb.z*=color[2];color+=3;}
    Vec position=v.output();
    if(position.y<.017)position.y=.017*std::exp((position.y-.017)*53);
    mesh.v.push_back({position,delta.normal().output(),rgb.output(),float(mat[3]),float(mat[4])});
  }
  for(unsigned i=0;i<ni;i+=3){
    if(idx.p){
      const unsigned a=idx.index(i),b=idx.index(i+1),c=idx.index(i+2);
      check(a<nv&&b<nv&&c<nv);
      mesh.faces.push_back({base+a,base+b,base+c});
    }else mesh.faces.push_back({base+i,base+i+1,base+i+2});
  }
}
napi_value run(napi_env e,napi_callback_info info){
  try{
    napi_value a[5];size_t count=5;check(!napi_get_cb_info(e,info,&count,a,nullptr,nullptr)&&count==5);
    auto num=[&](int k){double v;check(!napi_get_value_double(e,a[k],&v));return v;};
    int size=num(1);const float ppm=num(2),anchor=num(3);
    Array out(e,a[4]);check(size>0&&size<=2048&&out.n==size*size*4&&out.p);
    static thread_local Mesh mesh;mesh.v.clear();mesh.faces.clear();
    uint32_t length;check(!napi_get_array_length(e,a[0],&length)&&length);
    for(unsigned i=0;i<length;i++)append(e,elem(e,a[0],i),mesh);
    if(!draw(mesh,0,size,ppm,anchor,(uint8_t*)out.p))throw std::runtime_error("Sprite clipped");
    return a[4];
  }catch(const std::exception& ex){napi_throw_error(e,nullptr,ex.what());return nullptr;}
}
}
extern "C" napi_value napi_register_module_v1(napi_env e,napi_value exports){
  napi_value fn;return napi_create_function(e,"render",6,run,nullptr,&fn)?nullptr:fn;
}
