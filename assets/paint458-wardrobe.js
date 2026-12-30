// Registration data for the painted likeness and costume sheets. No class IDs, token art
// or game state enter the painter. Every garment fits every foundation.
import {SIZE as N,mantles,faces,helmets,garments} from './paint458-catalog.js';
import {finishing} from './paint458-finishing.js';
import {complexion} from './paint458-palette.js';

const clamp=t=>Math.min(1,Math.max(0,t));
const fade=t=>{t=clamp(t);return t*t*(3-2*t)};
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const surface=()=>{
  const c=typeof document==='undefined'?new OffscreenCanvas(N,N):
    Object.assign(document.createElement('canvas'),{width:N,height:N});
  return c.getContext('2d',{willReadFrequently:true});
};
// Left pupil, right pupil, eye line, lip seam, chin and neutral skin index.
// Match each study to the line where the lips meet, one pixel above
// lipY on the foundation. The lower lip highlight varies by likeness.
const anchors=[
  [174,270,145,245,314,4],[164,261,138,239,312,4],[162,261,137,236,320,6],
  [167,270,134,230,308,10],[166,269,134,231,306,5],[165,261,144,247,314,3],
  [171,266,150,249,316,4],[162,265,142,229,308,10],[172,265,146,243,311,4],
  // Additional frontal likenesses. The 4 x 4 sheet uses the same overall
  // resolution as the first 3 x 3 sheet. Cell origins are rounded down.
  [117,201,122,210,281,5],[116,206,127,213,284,10],[123,207,128,211,279,5],[121,209,126,214,282,3],
  [119,204,125,224,286,4],[122,208,119,203,274,7],[118,206,121,213,279,3],[123,209,118,210,277,6],
  [125,210,123,212,280,2],[122,208,125,214,279,8],[120,204,133,226,283,4],[119,204,122,209,279,6],
  [120,207,130,225,284,2],[116,204,129,222,285,5],[115,203,130,225,280,2],[119,205,132,223,279,8]
];
// Align eyes and mouth independently. Colour match to the underlying skin
// before the ordinary pigment stage so changing complexion is reversible.
// Keep only one bank of facial crops (at most 4.67 MiB). Both boxes include
// all four foundations and the neighbouring pixels for bilinear sampling.
const cropWidth=248,classic={name:'likeness',cols:3,x:84,h:342,first:0},
  range={name:'range',cols:4,x:32,h:308,first:9};
const bank=i=>i<range.first?classic:range;
function register(data,index,m){
  const [left,right,eyes,mouth,tip,skin]=anchors[index],cropX=bank(index).x;
  const out=new Uint8ClampedArray(N*N*4);
  const transfer=complexion(skin,m.skin);
  for(let y=m.eyeY-84;y<m.chin+3;y++){
    const v=y-m.eyeY;
    const sy=y<m.lipY?eyes+v*(mouth-eyes)/(m.lipY-m.eyeY):mouth+(y-m.lipY)*(tip-mouth)/(m.chin-m.lipY);
    const fy=sy-(sy|0),w=1.0-.17*fade((v-40)/106);
    for(let x=m.cx-87;x<m.cx+88;x++){
      const u=x-m.cx,a=Math.abs(u);
      const alpha=fade((v+85-.004*a*a)/44)*fade((m.chin-y-.0061*a*a+3)/27)*fade((86*w-a)/23);
      if(!alpha)continue;
      const sx=left+(x-m.leftEye)*(right-left)/(m.rightEye-m.leftEye);
      const fx=sx-(sx|0),j=4*((sy|0)*cropWidth+(sx|0)-cropX),o=4*(y*N+x);
      const k=3*((.3*data[j]+.6*data[j+1]+.1*data[j+2])|0);
      for(let b=0;b<3;b++){
        const i=j+b;
        const value=(1-fy)*((1-fx)*data[i]+fx*data[i+4])+fy*((1-fx)*data[i+4*cropWidth]+fx*data[i+4*cropWidth+4]);
        out[o+b]=value+(transfer?transfer[k+b]:0);
      }
      out[o+3]=255*alpha;
    }
  }
  return out;
}

// The open edge of the actual neckline on each costume, in plate pixels.
const skinPaths=[
  'M112 0H304L337 83Q334 149 225 148Q115 151 112 66Z',
  'M123 0H294L313 79L301 128Q211 166 122 123L113 76Z',
  'M111 0H307L305 89L280 143Q151 162 104 82Z',
  'M143 0H285L295 65L263 132L184 122L130 66Z',
  'M120 0H304L309 84L298 112Q226 148 127 111L107 80Z',
  'M118 0H305L320 79Q308 149 211 133Q100 135 107 74Z',
  'M113 0H306L332 98L327 131Q234 184 152 145L106 80Z',
  'M127 0H290L292 73Q235 105 134 76Z M60 112L115 89Q163 133 205 128L203 162L240 167L238 129L321 95L345 112L105 269Z M0 126L25 122L54 290L0 324Z',
  'M138 0H294L319 95L276 152L165 139L123 85Z'
];
const nativeDye=[1,3,2,0,5,0,4,5,1];
const shadeMasks=[
  'M0 0H106L128 136L235 246L338 132L348 0H418V184L364 169L215 347L0 418Z',
  'M0 0H125L100 140L57 270L0 375Z M333 0H418V320L354 243Z',
  'M0 0H274L257 153L217 327L0 418Z',
  'M0 35H305V216L244 368L0 266Z',
  'M119 104H288L281 189L215 244L137 187Z',
  'M0 0H418V153Q220 221 0 131Z',
  'M109 142H418V418L150 260Z',
  'M0 390L345 93H418V418H0Z',
  'M157 134L284 149L258 418L171 418Z'
];
function cloth(ctx,i,m,d){
  const sheet=ctx.getImageData(0,0,N,N),src=sheet.data;
  const target=ctx.createImageData(N,N),dst=target.data;
  const mask=surface();
  mask.fillStyle='#f00';mask.fill(new Path2D(shadeMasks[i]));
  mask.fillStyle='#0f0';mask.fill(new Path2D(skinPaths[i]));
  const zones=mask.getImageData(0,0,N,N).data;
  const tint=complexion(5,d.skin),dye=d.cloak===nativeDye[i]?null:rgb(mantles[d.cloak]);
  // Fit the shoulder line around the current neck without stretching the
  // brooch or pauldrons. Widen again progressively below the neckline.
  const radius=(m.female?48:65)+[0,4,-4,6][d.nk];
  for(let y=0;y<286;y++){
    const sy=Math.floor(y*1.36),neck=1-fade((sy-38)/123),half=74+(radius-74)*neck;
    for(let x=0;x<N;x++){
      const a=Math.abs(x-209);
      const sx=a<half?213+(x-209)*74/half:x+(x<209?-1:1)*(74-half)*(209-a)/(209-half)+4*(209-a)/(209-half);
      const j=4*(sy*N+Math.min(417,Math.max(0,Math.round(sx)))),k=(y*N+x)*4;
      const r=src[j],g=src[j+1],b=src[j+2],v=(.3*r+.6*g+.1*b)|0;
      const skin=zones[j+1]/255;
      const strength=tint?skin*fade((r-b-6)/32):0;
      const accent=dye&&zones[j]?zones[j]/255*(i===7?.72:i===4?.55:.87):0;
      const shade=(1-.34*skin*(1-fade((sy-10)/62)));
      for(let c=0;c<3;c++){
        let value=src[j+c];
        if(strength)value+=tint[3*v+c]*strength;
        if(accent)value+=(dye[c]*v/97-value)*accent;
        dst[k+c]=value*shade;
      }
      // No painted chin from the garment reference can reach the player.
      const edge=Math.max(fade((v-30)/30),fade((sy-67)/90),fade((half+5-a)/12));
      dst[k+3]=255*fade((sy-20)/16)*edge;
    }
  }
  ctx.putImageData(target,0,0);
}

// Helmet openings, measured from the painted edges. The eyes remain part
// of the edited face, including behind the narrow Murmillo visor.
const crowns=[
  'M0 0H418V228H312L297 279L268 299L272 203L283 199L285 170Q218 115 137 169L137 198L149 206L156 299L117 279L107 222H0Z',
  'M0 0H418V208H309L301 258L264 297L271 199Q298 178 272 157Q223 124 211 170Q183 113 137 167Q124 193 146 201L159 296L121 272L106 223H0Z',
  'M0 0H418V218H367Q332 305 209 326Q92 303 49 229H0Z M132 166Q158 152 196 151L197 194Q146 196 132 166Z M224 151Q262 152 287 166Q275 196 224 194Z',
  'M0 0H418V142H301Q209 94 115 142H0Z',
  'M0 0H418V199H307L300 247L261 290L273 210Q305 178 270 152Q225 124 212 156Q164 112 138 163Q113 199 145 211L159 291L119 277L101 199H0Z',
  'M0 0H418V212H310L299 261L262 294L269 209Q299 199 279 155Q235 125 210 151Q185 126 141 153Q122 193 150 211L161 294L126 280L106 211H0Z',
  'M124 108Q146 83 197 75Q211 60 229 74Q274 79 297 107L297 121Q269 102 227 101Q212 115 197 102Q150 102 123 123Z',
  'M120 118Q150 62 218 66Q282 63 299 117L299 141Q252 82 139 124L119 145Z',
  'M0 0H418V313L348 306L319 276L307 148L273 105L252 95L247 128L241 98L181 98L178 129L171 97L134 121L107 156L91 276L45 304L0 303Z'
];
function cutHelmet(sheet,i){
  const out=surface(),edge=new Path2D(crowns[i]);
  out.clip(edge,'evenodd');out.drawImage(sheet,0,0);
  // Feather only the background outside the metal. The rim and the
  // irregular openings retain a crisp, hand-traced edge.
  if(i!==6&&i!==7){
    const img=out.getImageData(0,0,N,N),p=img.data;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const j=(y*N+x)*4,a=Math.abs(x-209);
      const width=i===2?158:i===8?207:i===1?147:i===0?162:113;
      const edge=i===2?214:i===8?275:i===3?134:i===4?191:i===1?180:190;
      const side=fade((width+36-a)/36)*fade(x/18)*fade((417-x)/18);
      const low=fade((edge-y)/46);
      const corner=fade((a-(i===2?138:i===8?143:98))/21);
      const metal=fade((p[j]-58)/54);
      p[j+3]*=side*(1-corner*(1-low)*(1-metal))*(i===8?fade((309-y)/48):1);
    }
    out.putImageData(img,0,0);
  }
  return out.canvas;
}
function fitHelmet(ctx,i,sheet,cx,eye,scale){
  const band=i===6||i===7,lion=i===8;
  const center=band?211:210;
  const width=scale*(band?1.15:lion?1.12:1.19);
  const height=band||lion?scale*1.1:Math.max(scale*1.15,eye/178);
  const top=eye-(band||lion?153:179)*height;
  ctx.save();
  ctx.translate(cx-center*width,top);ctx.scale(width,height);
  ctx.shadowColor='#0f0805cd';ctx.shadowOffsetY=4;ctx.shadowBlur=8;
  ctx.drawImage(sheet,0,0);
  ctx.restore();
}

function dress(ctx,src,m,d,garb,helm,h,extra){
  const closed=(h>=0&&h<9&&h!==6&&h!==7)||extra.closed;
  const dress=!!garb||extra.clothed;
  const raised=extra.tall&&!closed;
  const scale=dress?(closed?.75:m.female?.76:.81):closed?.92:raised?.83:1;
  const eye=raised?166:closed?(dress?141:170):m.eyeY*scale;
  const framed=closed||dress||raised;
  const top=eye-m.eyeY*scale,left=209-m.cx*scale;
  const chin=eye+(m.chin-m.eyeY)*scale;
  if(!framed)ctx.putImageData(src,0,0);
  else{
    const face=surface();
    face.putImageData(src,0,0);
    // Extend the background to the edges of the wider bust framing.
    const backdrop=ctx.createRadialGradient(184,145,49,192,157,316);
    backdrop.addColorStop(0,'#352117');backdrop.addColorStop(1,'#1e140f');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,N,N);
    ctx.globalAlpha=.1;ctx.drawImage(face.canvas,2,0,52,252,0,0,N,N);ctx.globalAlpha=1;
    const head=surface();
    head.drawImage(face.canvas,0,0);
    const cut=sheetFade(head,0,0,N,0);
    head.globalCompositeOperation='destination-in';
    head.fillStyle=cut;head.fillRect(0,0,N,N);
    if(top>0){
      const edge=head.createLinearGradient(0,0,0,22);
      edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000');
      head.fillStyle=edge;head.fillRect(0,0,N,N);
    }
    if(garb){
      const cut=head.getImageData(0,0,N,N);
      for(let y=m.chin-63;y<N;y++)for(let x=0;x<N;x++){
        const a=Math.abs(x-m.cx);
        const middle=fade(((m.female?86:104)-a)/24);
        const low=m.chin+7+middle*40;
        cut.data[(y*N+x)*4+3]*=fade((low-y)/(67-middle*34));
      }
      head.putImageData(cut,0,0);
      ctx.drawImage(garb,0,Math.round(chin-14));
    }
    ctx.drawImage(head.canvas,left,top,scale*N,scale*N);
    if(!garb&&!extra.clothed){
      // Keep both shoulders out to the square edges when a crown
      // pulls the framing back from an otherwise close-up portrait.
      const lower=surface();
      lower.drawImage(face.canvas,0,0,N,N);
      lower.globalCompositeOperation='destination-in';
      const f=lower.createLinearGradient(0,m.chin+9,0,m.chin+48);
      f.addColorStop(0,'#0000');f.addColorStop(1,'#000');
      lower.fillStyle=f;lower.fillRect(0,0,N,N);
      ctx.drawImage(lower.canvas,0,top,N,N*scale);
    }
  }
  if(extra.active)extra.wear(ctx,framed?209:m.cx,eye,chin,scale,dress);
  if(helm)fitHelmet(ctx,h,helm,framed?209:m.cx,eye,scale);
  return ctx.getImageData(0,0,N,N);
}
function sheetFade(ctx,x,y,w,h){
  const fade=ctx.createLinearGradient(x,y,w,h);
  for(const [k,a] of [[0,0],[.11,1],[.89,1],[1,0]])fade.addColorStop(k,'rgba(0,0,0,'+a+')');
  return fade;
}

// Keep only the selected garment tiles and the central face crops.
export function wardrobe(read,signal){
  const cache=new Map();
  let patches;
  signal.addEventListener('abort',()=>{cache.clear();patches=null},{once:true});
  async function likenessFor(i,m){
    if(i<0)return null;
    const last=cache.get('likeness');
    if(last?.i===i&&last.model===m.id)return last.value;
    const group=bank(i),{name,cols,x,h,first}=group;
    if(patches?.group!==group){
      const sheet=await read(name,signal);
      try{
        if(signal.aborted)throw new DOMException('Studio closed','AbortError');
        const ctx=surface();
        const step=sheet.width/cols;
        const data=Array.from({length:cols*cols},(_,index)=>{
          ctx.clearRect(0,0,cropWidth,h);
          const sx=Math.floor((index%cols)*step)+x,sy=Math.floor(index/cols)*step;
          ctx.drawImage(sheet,sx,Math.floor(sy),cropWidth,h,0,0,cropWidth,h);
          return ctx.getImageData(0,0,cropWidth,h).data;
        });
        patches={group,data};
      }finally{sheet.close?.()}
    }
    const value=register(patches.data[i-first],i,m);
    cache.set('likeness',{i,model:m.id,value});
    return value;
  }
  async function tile(name,index,key,convert){
    if(index<0)return null;
    if(cache.get(name)?.key===key)return cache.get(name).value;
    const image=await read(name,signal);
    try{
      if(signal.aborted)throw new DOMException('Studio closed','AbortError');
      const ctx=surface();
      ctx.drawImage(image,index%3*N,Math.floor(index/3)*N,N,N,0,0,N,N);
      const value=convert(ctx);
      cache.set(name,{key,value});
      return value;
    }finally{image.close?.()}
  }
  return async(m,d)=>{
    const i=faces.indexOf(d.likeness)-1,g=garments.indexOf(d.garb)-1,h=helmets.indexOf(d.helm)-3;
    const likeness=await likenessFor(i,m);
    const helm=h>=9?null:await tile('helmets',h,h,ctx=>cutHelmet(ctx.canvas,h));
    const garb=g>=9?null:await tile('garments',g,[g,m.female,d.skin,d.cloak,d.nk].join(),ctx=>{cloth(ctx,g,m,d);return ctx.canvas});
    const extra=await finishing(tile,m,d);
    return {likeness,scalp:extra.scalp,finish:(ctx,src)=>garb||helm||extra.active?dress(ctx,src,m,d,garb,helm,h,extra):src};
  };
}
