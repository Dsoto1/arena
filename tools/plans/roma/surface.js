/* A compact sprite batch for Roma. All geometry stays in board units. The two
 * paintings, clothing and crowd sheets are immutable for the life of a match.
 * The camera changes vertex positions, never the viewport's backing size.
 * The original Canvas path remains available for older or blocked contexts. */
'use strict';
function makeSurface(canvas) {
  const fallback=()=>canvas.getContext('2d',{alpha:false});
  const mode=new URLSearchParams(location.search).get('renderer');
  if(mode==='canvas')return fallback();
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl)return fallback();
  // Chromium's CPU WebGL rasterizer was substantially slower than Canvas
  // in this scene. Prefer the measured route on that backend only.
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  if(mode!=='gpu'&&info&&/SwiftShader/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const program=gl.createProgram();
  function shader(type,src){
    const id=gl.createShader(type);
    gl.shaderSource(id,src);gl.compileShader(id);
    if(!gl.getShaderParameter(id,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(id));
    gl.attachShader(program,id);gl.deleteShader(id);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec2 pos,uv;
    attribute vec4 tint;
    varying vec2 vUV;
    varying vec4 vTint;
    void main(){vUV=uv;vTint=tint;gl_Position=vec4(pos,0.,1.);}`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    uniform sampler2D pic;
    varying vec2 vUV;
    varying vec4 vTint;
    void main(){gl_FragColor=texture2D(pic,vUV)*vTint;}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer(),vertices=new Float32Array(8192*8);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
  for(const [name,size,offset] of [['pos',2,0],['uv',2,8],['tint',4,16]]){
    const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset);
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const memo=new WeakMap(),small=new Map(),inks=new Map();
  const white=document.createElement('canvas');white.width=white.height=128;
  const dot=white.getContext('2d');dot.fillStyle='#fff';dot.fillRect(0,0,3,3);
  const halo=dot.createRadialGradient(64,64,0,64,64,61);
  halo.addColorStop(0,'#fff');halo.addColorStop(1,'#fff0');
  dot.fillStyle=halo;dot.fillRect(3,3,122,122);
  let cursor=0,count=0,tex=null,add=false,uploads=0,draws=0;
  function submit(){
    if(!count)return;
    // Cycle through the existing buffer. Rewriting its beginning on
    // every batch can serialize WebKit with an outstanding GPU draw.
    if(cursor+count>vertices.length)cursor=0;
    gl.bufferSubData(gl.ARRAY_BUFFER,cursor*4,vertices.subarray(0,count));
    gl.drawArrays(gl.TRIANGLES,cursor/8,count/8);
    cursor+=count;
    count=0;draws++;
  }
  function texture(src,image=src){
    let obj=memo.get(src);
    if(obj===tex&&count<vertices.length-2048)return;
    submit();
    if(!obj){
      if(src.blob&&src===image)throw Error('Missing texture '+src.path);
      obj=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,obj);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      if(src.blob&&gl.getError()!==gl.NO_ERROR){
        gl.deleteTexture(obj);tex=null;
        throw Error('Failed texture upload '+src.path);
      }
      memo.set(src,obj);uploads++;
      // Bound the number of short-lived spectator throw poses.
      if(!src.blob&&src.width*src.height<55000&&src!==white){
        small.set(src,obj);
        if(small.size>80){
          const [key,old]=small.entries().next().value;
          small.delete(key);memo.delete(key);gl.deleteTexture(old);
        }
      }
    }else gl.bindTexture(gl.TEXTURE_2D,obj);
    tex=obj;
  }
  let a=1,b=0,c=0,d=1,e=0,f=0;
  const stack=[],path=[];
  const plain=[1,1,1,1];
  function ink(s){
    if(inks.has(s))return inks.get(s);
    const t=s.startsWith('rgba')?s.slice(5,-1).split(',').map(Number):
      s==='white'?[255,255,255]:s.slice(1).match(/../g).map(v=>parseInt(v,16));
    const v=[t[0]/255,t[1]/255,t[2]/255,t.length===3?1:s[0]==='#'?t[3]/255:t[3]];
    inks.set(s,v);return v;
  }
  function vertex(x,y,u,v,color){
    const alpha=p.globalAlpha*color[3];
    vertices[count++]=x*a+y*c+e;vertices[count++]=x*b+y*d+f;
    vertices[count++]=u;vertices[count++]=v;
    vertices[count++]=color[0]*alpha;vertices[count++]=color[1]*alpha;
    vertices[count++]=color[2]*alpha;vertices[count++]=alpha;
  }
  function quad(x,y,w,h,l,t,r,j,color){
    vertex(x,y,l,t,color);vertex(x+w,y,r,t,color);vertex(x+w,y+h,r,j,color);
    vertex(x,y,l,t,color);vertex(x+w,y+h,r,j,color);vertex(x,y+h,l,j,color);
  }
  function line(x,y,r,s,color){
    const k=.5*p.lineWidth/(Math.hypot(x-r,y-s)||1),ox=(s-y)*k,oy=(x-r)*k;
    vertex(x-ox,y-oy,0,0,color);vertex(x+ox,y+oy,0,0,color);vertex(r+ox,s+oy,0,0,color);
    vertex(x-ox,y-oy,0,0,color);vertex(r+ox,s+oy,0,0,color);vertex(r-ox,s-oy,0,0,color);
  }
  const p={
    gpu:true,haze(x,y,w,h,color,angle){
      texture(white);
      if(angle){p.save();p.translate(x,y);p.rotate(angle);x=y=0}
      quad(x-w,y-h,w*2,h*2,3/128,3/128,125/128,125/128,ink(color));
      if(angle)p.restore();
    },globalAlpha:1,fillStyle:'#ffffff',strokeStyle:'#ffffff',lineWidth:1,
    stats:()=>({uploads,draws}),end:submit,
    upload: texture,
    drop(page){
      const obj=memo.get(page);if(!obj)return;
      submit();if(obj===tex)tex=null;
      memo.delete(page);gl.deleteTexture(obj);
    },
    // All rail masks are convex. Sample the matching area of the existing
    // painting at each vertex, without duplicating masks as textures.
    rail(src,points){
      texture(src);
      const emit=([x,y])=>vertex(x,y,x/src.width,y/src.height,plain);
      for(let i=2;i<points.length;i++){emit(points[0]);emit(points[i-1]);emit(points[i])}
    },
    warm(pages){for(const page of pages)texture(page)},
    setTransform(s,_,__,t,x,y){
      gl.viewport(0,0,canvas.width,canvas.height);draws=0;
      a=s*2/canvas.width;d=-t*2/canvas.height;b=c=0;e=x-1;f=y+1;
    },
    save(){stack.push([a,b,c,d,e,f,p.globalAlpha,p.globalCompositeOperation])},
    restore(){const v=stack.pop();[a,b,c,d,e,f,p.globalAlpha,p.globalCompositeOperation]=v},
    get globalCompositeOperation(){return add?'lighter':'source-over'},
    set globalCompositeOperation(op){
      if((op==='lighter')===add)return;
      submit();add=!add;gl.blendFunc(gl.ONE,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
    },
    translate(x,y){e+=a*x+c*y;f+=b*x+d*y},
    scale(x,y){a*=x;b*=x;c*=y;d*=y},
    rotate(t){
      const cs=Math.cos(t),sn=Math.sin(t);
      [a,b,c,d]=[a*cs+c*sn,b*cs+d*sn,c*cs-a*sn,d*cs-b*sn];
    },
    drawImage(src,x,y,w,h,dx,dy,dw,dh){
      const im=src.page||src;
      texture(im);
      if(dw!=null)quad(dx,dy,dw,dh,x/im.width,y/im.height,(x+w)/im.width,(y+h)/im.height,plain);
      else if(src.page)quad(x,y,w,h,src.x/im.width,src.y/im.height,(src.x+src.w)/im.width,(src.y+src.h)/im.height,plain);
      else quad(x,y,w??im.width,h??im.height,0,0,1,1,plain);
    },
    fillRect(x,y,w,h){texture(white);quad(x,y,w,h,0,0,0,0,ink(p.fillStyle))},
    beginPath(){path.length=0},closePath(){path.push(path[0],path[1])},
    moveTo(x,y){path.push(x,y)},lineTo(x,y){path.push(x,y)},
    bezierCurveTo(x1,y1,x2,y2,x3,y3){
      const x=path.at(-2),y=path.at(-1);
      for(let i=1;i<=6;i++){
        const v=i/6,u=1-v;
        path.push(u**3*x+3*u*u*v*x1+3*u*v*v*x2+v**3*x3,u**3*y+3*u*u*v*y1+3*u*v*v*y2+v**3*y3);
      }
    },
    quadraticCurveTo(x1,y1,x2,y2){
      p.bezierCurveTo((path.at(-2)+2*x1)/3,(path.at(-1)+2*y1)/3,(x2+2*x1)/3,(y2+2*y1)/3,x2,y2);
    },
    ellipse(x,y,w,h,t){
      const cs=Math.cos(t),sn=Math.sin(t),n=w<4?8:28;
      for(let i=0;i<=n;i++){
        const xx=w*Math.cos(tau*i/n),yy=h*Math.sin(tau*i/n);
        path.push(x+xx*cs-yy*sn,y+xx*sn+yy*cs);
      }
    },
    arc(x,y,r){p.ellipse(x,y,r,r,0)},
    fill(){
      texture(white);const color=ink(p.fillStyle);
      let x=0,y=0,n=path.length;
      if(path[0]===path[n-2]&&path[1]===path[n-1])n-=2;
      for(let i=0;i<n;i+=2){x+=path[i];y+=path[i+1]}
      x*=2/n;y*=2/n;
      for(let i=0;i<n;i+=2){
        vertex(x,y,0,0,color);vertex(path[i],path[i+1],0,0,color);
        vertex(path[(i+2)%n],path[(i+3)%n],0,0,color);
      }
    },
    stroke(){
      texture(white);const color=ink(p.strokeStyle);
      for(let i=2;i<path.length;i+=2)line(path[i-2],path[i-1],path[i],path[i+1],color);
    }
  };
  return p;
}
