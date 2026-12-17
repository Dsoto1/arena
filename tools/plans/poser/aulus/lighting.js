// Use the Studio's posed scene directly for inspection. No changes to the
// camera, lighting budget or renderer in the shipping game.
function aulusInspection(T,api,quick) {
  const {scene,turn}=api;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const key=scene.children.find(l=>l.name==='Key');
  if(key){
    key.castShadow=true;
    key.shadow.mapSize.set(2048,2048);
    key.shadow.normalBias=.002;
    key.shadow.bias=-.00012;
    Object.assign(key.shadow.camera,{top:1.45,bottom:-1.45,left:-1.4,right:1.4,near:.4,far:14});
    key.shadow.camera.updateProjectionMatrix();
    key.target.position.y=.8; scene.add(key.target);
  }
  const w=quick?376:640,h=Math.round(w*1.22);
  renderer.setSize(w*2,h*2);
  turn.traverseVisible(m=>{
    if(!m.isMesh)return;
    m.receiveShadow=true;
    m.castShadow=!m.geometry.attributes.mask;
  });
  api.B.setOutline(0);
  return {
    view(yaw,mode){
      const portrait=mode==='face', half=mode?.radius || (portrait ? .392 : 1.29), side=w/h*half;
      const camera=new T.OrthographicCamera(-side,side,half,-half,.01,40);
      if(portrait) camera.position.set(0,1.79,9.9);
      else camera.position.set(0,2.98,9.78);
      camera.lookAt(0,portrait ? 1.507 : .87,0);
      turn.rotation.y=yaw*Math.PI/180;
      turn.updateMatrixWorld(true);
      if(mode?.target){
        const focus=mode.target.localToWorld(new T.Vector3(...mode.offset));
        camera.position.set(0,1.5,9.89).add(focus);
        camera.lookAt(focus);
      }
      renderer.render(scene,camera);
      turn.rotation.y=0;
      turn.updateMatrixWorld(true);
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      c.getContext('2d').drawImage(renderer.domElement,0,0,w,h);
      return c.toDataURL();
    },
    dispose(){renderer.dispose();renderer.forceContextLoss();}
  };
}

// A deterministic, object-space patina. Fine grain in a local frame keeps
// highlights continuous across camera changes. Inspection and sheet share it.
function aulusPatina(api,weathered=false) {
  const seen=new Set();
  api.turn.traverseVisible(m=>{
    const mat=m.material;
    if(!m.isMesh || !mat.isMeshStandardMaterial || seen.has(mat)) return;
    seen.add(mat);
    const steel=mat.metalness>.19;
    const skin=m===api.B.body||m.name==='Aulus portrait';
    const aged=weathered&&!skin;
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 pLocal;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\npLocal=position;');
      s.fragmentShader=`varying vec3 pLocal;
        float fleck(vec3 p){
          vec3 q=fract(p*vec3(.1031,.1030,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float grain(vec3 p){
          vec3 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
          vec3 a=vec3(1.,0.,0.),b=a.yxz,c=a.yzx;
          return mix(mix(mix(fleck(i),fleck(i+a),f.x),mix(fleck(i+b),fleck(i+b+a),f.x),f.y),
                     mix(mix(fleck(i+c),fleck(i+c+a),f.x),mix(fleck(i+c+b),fleck(i+c+b+a),f.x),f.y),f.z);
        }
      `+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float variation=grain(pLocal*26.)*.52+grain(pLocal*99.)*.29+grain(pLocal*301.)*.19;
        ${aged?`variation+=.31*(grain(pLocal*216.)-.5)+.34*(grain(pLocal*55.)-.5);
        diffuseColor.rgb*=.79+.18*smoothstep(.33,.62,variation);
        `:''}
        diffuseColor.rgb*=1.+(variation-.5)*${steel?'1.18':'.62'};
        ${steel?'diffuseColor.rgb+=vec3(.19,.15,.1)*smoothstep(.85,.97,grain(pLocal*vec3(32.,461.,97.)));':''}
      `);
    };
    mat.customProgramCacheKey=()=>(steel?'cast':'matte')+(aged?'-aged':'');
  });
}
