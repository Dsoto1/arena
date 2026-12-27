import {undercut} from './paint458-finishing.js';
import {outline} from './paint458-outlines.js';
import {SIZE as N,mantles} from './paint458-catalog.js';
import {eyeColors} from './paint458-traits.js';
import {complexion,hairPigment} from './paint458-palette.js';

// Hand-traced boundaries of the painted surfaces. All sets have their own
// hairlines and helmet opening. These are not interchangeable between sitters.
const maps={
  lucia:{
    band:'M102 101 C150 10 283 12 313 96 C265 32 164 31 102 101Z',
    neck:'M129 210 L145 259 L145 311 Q140 343 100 353 L106 369 Q183 408 301 411 L323 383 L281 348 L272 266 L290 208Z',
    scalp:'M124 197 Q124 79 213 84 Q300 77 300 193 L320 180 Q311 253 296 238 L269 281 Q217 330 160 285 L129 239 Q105 237 103 183Z',
    hairline:[96,100,94,110,96,88],
    guard:'M134 140 Q210 80 290 141 L289 179 Q284 198 260 203 L262 277 Q218 324 151 279 L150 207 Q123 195 129 183Z',
    cloth:'M0 352 Q47 324 114 343 L87 354 L111 381 L164 418 H0Z M281 354 Q332 379 317 418 H418 V378 Q357 343 281 354Z',
    pin:[94,382], ear:213
  },
  valeria:{
    band:'M105 136 C111 30 286 8 309 135 C267 23 132 61 105 136Z',
    neck:'M135 215 L150 271 L150 318 Q146 349 96 364 Q156 402 282 408 L318 366 L279 340 L274 255 L289 214Z',
    scalp:'M129 210 Q124 78 215 90 Q308 72 300 201 L317 183 Q324 229 303 250 L292 243 L270 287 Q209 341 152 276 L136 245 Q116 253 109 187Z',
    hairline:[99,108,96,74,98,98],
    guard:'M133 142 Q219 89 298 135 L295 189 Q289 211 271 208 L266 291 Q220 332 157 284 L151 207 Q128 190 133 142Z',
    cloth:'M0 359 Q68 323 155 340 L105 356 L98 391 L182 418 H0Z M273 338 Q301 387 241 418 H418 V380 Q360 338 273 338Z',
    pin:[69,387],ear:220
  },
  vibius:{
    neck:'M135 192 L135 269 L119 301 L108 320 Q176 394 335 379 L340 367 L303 302 L299 191Z',
    scalp:'M132 169 L135 105 Q139 29 221 42 Q309 32 301 157 L325 152 Q326 221 302 221 L284 250 Q227 308 158 255 L136 214 Q114 228 104 161Z',
    hairline:[54,66,87,22],guard:'M137 115 Q212 60 298 112 L300 144 Q300 170 271 178 L269 264 Q216 293 155 253 L152 170 L130 157Z',
    cloth:'M0 318 Q48 280 133 306 L99 317 Q114 361 155 379 L240 418 H0Z M302 305 Q356 354 300 418 H418 V353 Q348 306 302 305Z',
    pin:[81,379],ear:183
  },
  felix:{
    neck:'M126 186 L127 277 L114 321 Q169 407 340 378 L330 359 L299 311 L296 186Z',
    scalp:'M123 171 Q108 29 211 38 Q309 36 300 157 L317 150 Q323 215 299 213 L285 243 Q215 319 144 249 L124 209 Q109 225 102 151Z',
    hairline:[67,81,66,14],guard:'M127 110 Q220 65 300 125 L300 161 L273 178 L267 264 Q214 296 155 261 L150 170 L130 157Z',
    cloth:'M0 318 Q37 292 117 309 L96 330 Q177 407 220 418 H0Z M300 309 Q356 388 330 418 H418 V345 Q346 301 300 309Z',
    pin:[79,380],ear:183
  }
};
function pathMask(path,feather=4){
  // Small separable tent blur in a one-channel buffer, including on WebKit.
  const c=typeof document==='undefined'?new OffscreenCanvas(N,N):document.createElement('canvas');c.width=c.height=N;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.fill(new Path2D(path));
  const src=ctx.getImageData(0,0,N,N).data,mask=new Uint8Array(N*N),buf=new Uint16Array(mask.length);
  const r=feather;
  for(let i=0;i<N;i++){
    let sum=0;
    const j=i*N;
    for(let a=-r;a<=r;a++)sum+=src[4*(j+Math.max(0,a))+3];
    for(let x=0;x<N;x++){
      buf[j+x]=sum;
      sum+=src[4*(j+Math.min(N-1,x+r+1))+3]-src[4*(j+Math.max(0,x-r))+3];
    }
  }
  for(let x=0;x<N;x++){
    let sum=0;
    for(let a=-r;a<=r;a++)sum+=buf[Math.max(0,a)*N+x];
    for(let y=0;y<N;y++){
      mask[y*N+x]=Math.round(sum/((r*2+1)**2));
      sum+=buf[Math.min(N-1,y+r+1)*N+x]-buf[Math.max(0,y-r)*N+x];
    }
  }
  c.width=c.height=1;return mask;
}
const sat=x=>x<0?0:x>1?1:x;
const peak=x=>x<=-1||x>=1?0:1-x*x;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const light=(r,g,b)=>.3*r+.6*g+.1*b;
export function prepare(m){
  const p=maps[m.id];
  const face=pathMask(p.scalp,6),neck=pathMask(p.neck,5),guard=pathMask(p.guard,2),cloth=pathMask(p.cloth,4);
  // A closer fit to the bald crown. The other haircuts occlude this region.
  const styles=m.styles.map((_,i)=>{
    const {hair,dome}=outline(m,i);
    return {hair:hair?pathMask(hair,7):null,dome:dome?pathMask(dome,8):null};
  });
  return {face,neck,guard,cloth,styles,p,bandMask:p.band?pathMask(p.band,2):null};
}
const ageTint=[0,0,.34,1];
export function paint(tiles,m,d,mask,extra,likeness,scalp){
  const {face,neck,guard,cloth,styles,p}=mask;
  const baseStyle=undercut(m,d);
  const {hair:hairMask,dome}=styles[d.helm==='galea'||d.helm==='laurel'?0:baseStyle];
  const {cx,lipY:lip,eyeY:eye,chin,leftEye,rightEye}=m;
  const metal=d.helm==='galea',laurel=d.helm==='laurel';
  const source=metal?8:laurel?7:[0,1,2,3,5,6][baseStyle];
  const base=tiles[0],top=tiles[source],old=tiles[4];
  const beard=m.female||['braided','forked','longbeard'].includes(d.beard)?'none':d.beard;
  const whiskers=extra||tiles[beard==='stache'?6:5];
  const skin=complexion(m.skin,d.skin);
  const clothTint=rgb(mantles[d.cloak]),clothBase=light(...rgb(mantles[m.cloak]));
  const eyeTint=rgb(eyeColors[d.eye]);
  const colorHair=d.hair!==m.hair, age=ageTint[d.ag], silver=d.kh?0:age;
  const dye=colorHair||silver?hairPigment(d.hair,silver*.88):null;
  const blend=scalp&&complexion(7,d.skin);
  const out=new ImageData(N,N),dst=out.data;
  const cut=dome?(m.female?118:93):p.hairline[laurel?0:baseStyle], mature=d.ag===3;
  for(let y=0,j=0;y<N;y++)for(let x=0;x<N;x++,j++){
    const i=j*4,u=x-cx,a=Math.abs(u),v=y-eye,ex=x-(u<0?leftEye:rightEye);
    const zone=metal?Math.max(guard[j]/255,sat((y-chin+18)/20)*sat((58-a)/11)):1;
    const neckAmt=neck[j]/255;
    const cheek=face[j]/255;
    const upper=metal?1:sat((y-cut-.006*a*a+36)/24);
    const faceAmt=Math.max(neckAmt,cheek*(v>0?1:upper),dome?dome[j]/255:0);
    // The central likeness always comes from tile zero. Allow different styles
    // to occupy the temples, fringe and silhouette without changing the eyes.
    let cover=zone*sat((84-a)/20)*sat((y-(metal?eye-30:cut)-.003*a*a)/21)*sat((chin+6-y)/19);
    if(!m.female && !metal && y>chin-60)cover=Math.max(cover,sat((80-a)/28)*sat((y-chin+60)/25)*sat((chin+30-y)/20));
    let r=top[i]+(base[i]-top[i])*cover,g=top[i+1]+(base[i+1]-top[i+1])*cover,b=top[i+2]+(base[i+2]-top[i+2])*cover;
    // The additional study contributes the centre of this face. All
    // hair, skin, age, marks and sculpting remain the player's choices.
    if(likeness){
      const mix=likeness[i+3]/255*zone;
      r+=(likeness[i]-r)*mix;g+=(likeness[i+1]-g)*mix;b+=(likeness[i+2]-b)*mix;
    }
    const forehead=peak((y-eye+57)/32)*peak(u/90);
    const laugh=peak((a-46)/32)*peak((v-44)/39);
    const lines=Math.max((d.ln&1)?forehead:0,(d.ln&2)?laugh:0);
    if(age||lines){
      const mix=zone*Math.max(age*sat((96-a)/22)*sat((y-(metal?eye-40:cut)+7)/30)*sat((chin+26-y)/26),lines*.85);
      // Only transfer the age difference. Keeping the original silhouette
      // lets the player pair aging with a different hairstyle and beard.
      const extra=lines*(mature?.32:.17)*zone;
      r+=(old[i]-base[i])*(mix+extra);g+=(old[i+1]-base[i+1])*(mix+extra);b+=(old[i+2]-base[i+2])*(mix+extra);
    }
    let fuzz=0;
    if(beard!=='none'&&y>eye+8&&y<chin+38){
      const band=sat((y-lip+31)/12)*sat((lip+9-y)/11)*sat((54-a)/17);
      const side=sat((y-eye-16)/29)*sat((a-40)/24)*sat((112-a)/21);
      const lower=sat((y-lip+11)/24)*sat((108-a)/31);
      let amount=Math.max(side,band,lower)*sat((chin+39-y)/19);
      if(beard==='chin')amount*=sat((v-33)/19)*sat((y-chin+16+.0078*u*u)/11)*sat((chin+30-y-.007*u*u)/14);
      if(beard==='mutton')amount*=sat((a-27)/18)*sat((lip+46-y)/21);
      if(beard==='stache')amount=band*sat((lip+2-y)/4);
      if(beard==='stubble')amount*=sat((chin+26-y)/20);
      if(beard==='goatee'){
        // This painting includes the side hairs and the entire tip. Blend
        // outside the whiskers, where the two studies are both bare skin.
        const edge=(u-2)*(u-2)/4624+(y-lip-20)*(y-lip-20)/5625;
        amount=sat((1-edge)*3.6)*sat((y-lip+36)/10);
      }
      if(metal)amount*=sat((chin+33-y-.004*a*a)/16);
      amount*=zone;
      const dark=sat((base[i]-whiskers[i]-12)/48);
      const ash=sat((whiskers[i+1]-.65*whiskers[i]+1)/9);
      const whisker=beard==='stubble'?dark*.62:Math.max(dark,ash*sat((125-whiskers[i])/50));
      // Leave warmth in the skin showing through short hair, especially
      // under the lower lip and around the sides of the mustache.
      const warmth=sat((whiskers[i]-whiskers[i+1]-18)/28);
      fuzz=amount*whisker*(1-.89*warmth);
      r+=(whiskers[i]-r)*amount;g+=(whiskers[i+1]-g)*amount;b+=(whiskers[i+2]-b)*amount;
    }
    const eyeArea=peak(ex/22)*peak(v/8);
    let hair=0;
    if(!metal&&hairMask&&(dye||skin)){
      hair=hairMask[j]/255;
      if(hair>0&&i>=4&&i+8*N<top.length){
        const texture=Math.abs(r-top[i+8])+Math.abs(r-top[i-4])+Math.abs(r-top[i+N*8]);
        hair*=.52+.48*sat((texture-5)/35);
      }
      // Keep loose locks from tinting the ears, forehead and mantle.
      if(hair>0){
        const ear=peak((a-91)/24)*peak((y-p.ear)/38);
        const warmth=sat((r-g-19)/26);
        const jaw=m.female?sat((v-42)/16)*sat((90-a-18*sat((v-74)/36))/7):0;
        hair*=1-Math.max(sat(ear*2.9),jaw,warmth*sat(faceAmt*1.6),cloth[j]/255);
      }
      // Protect cloth, leaves, and the original edge light.
      if(source===0&&mask.bandMask)hair*=(1-mask.bandMask[j]/255)*sat((189-r)/51);
      if(laurel&&g>b*1.18&&r<1.31*g)hair*=.05;
    }
    const brow=peak(ex/34)*peak((v+17)/10);
    hair=Math.max(hair,fuzz*(beard==='stubble'?.42:.77),brow*sat((92-r)/34)*.38);
    const index=3*Math.max(0,Math.min(255,light(r,g,b)|0));
    if(skin&&faceAmt>0){
      const tint=faceAmt*Math.max(zone,sat((y-chin-2)/18))*(1-Math.max(fuzz,hair))*(1-eyeArea)*(1-brow*sat((112-r)/60));
      const lips=peak(u/43)*peak((y-lip-1)/17);
      const warm=sat((d.skin-m.skin)/8)*sat((r-g-53)/21);
      // Avoid blowing out the lips on a light complexion and turning
      // painted blush into red patches on a darker one.
      const stain=tint*lips*sat((m.skin-d.skin)/7);
      r+=(skin[index]-warm*8)*tint-stain*6;
      g+=skin[index+1]*tint-stain*18;
      b+=skin[index+2]*tint-stain*5;
    }
    if(hair>0&&dye){
      const k=hair*(colorHair?.91:.83*silver);
      r+=(dye[index]-r)*k;g+=(dye[index+1]-g)*k;b+=(dye[index+2]-b)*k;
    }
    if(d.cloak!==m.cloak&&cloth[j]){
      // Keep the mantle dye off the ivory tunic, bronze pin and neck.
      const pigment=m.cloak===1?sat((r-1.48*g)/16)*sat((.22*r-g+b)/8)
        :m.cloak===2?sat((g-r+3)/12):sat((r-g-6)/15);
      const pin=m.id==='vibius'?35:25;
      const weight=pigment*cloth[j]/255*(1-(hairMask?hairMask[j]/255:0))*sat((Math.hypot(x-p.pin[0],y-p.pin[1])-pin)/5);
      const l=light(r,g,b)/clothBase;
      r+=(l*clothTint[0]-r)*weight;g+=(l*clothTint[1]-g)*weight;b+=(l*clothTint[2]-b)*weight;
    }
    if(eyeArea&&(likeness||d.eye!==m.eye)){
      const radius=Math.hypot(ex,v);
      const k=sat((8.3-radius)*1.4)*sat((radius-2.6)*.8)*sat((5-Math.abs(v))*.7)*sat((140-r)/80);
      const glare=(.25+.37*sat(v/6));
      r+=(eyeTint[0]*glare-r*.74)*k;g+=(eyeTint[1]*glare-g*.77)*k;b+=(eyeTint[2]*glare-b*.77)*k;
    }
    // Very restrained local relief in addition to the landmark shifts.
    const cheeks=peak((a-55)/35)*peak((v-42)/24)*zone;
    let lightness=1+(d.ck===1?-.135:d.ck===2?.09:0)*cheeks;
    if(d.ey===5||d.ey===3)lightness-=peak(ex/32)*peak((v+3)/16)*(d.ey===5?.24:.11);
    if(d.ag===1)lightness+=.06*peak(u/92)*peak(v/115)*zone;
    if(d.ag===2)lightness-=.08*peak(u/91)*peak(v/98)*zone;
    if(d.br===5&&u>0)lightness+=.95*peak((u-51+v*.24)/3)*peak((v+17)/12);
    if(d.br===6)lightness-=.46*peak((v+13)/5)*peak(u/19);
    if(scalp&&v<-18){
      const k=4*((y+7)*N+Math.min(417,x+4)),mix=sat((-18-v)/33);
      const cl=3*(light(scalp[k],scalp[k+1],scalp[k+2])|0);
      const inside=sat((103-a)/13)*sat((y-32-.004*a*a)/14);
      r+=mix*(scalp[k]+(blend?.[cl]||0)*inside-r);
      g+=mix*(scalp[k+1]+(blend?.[cl+1]||0)*inside-g);
      b+=mix*(scalp[k+2]+(blend?.[cl+2]||0)*inside-b);
    }
    if(d.hairpiece==='crop'&&dome&&v<-20){
      const stubble=dome[j]/255*sat((-v-57+.003*u*u)/12);
      const q=((j*73^(j>>>4)*17)&255)/255;
      lightness*=1-stubble*(.18+.32*q);
    }
    dst[i]=r*lightness;dst[i+1]=g*lightness;dst[i+2]=b*lightness;dst[i+3]=255;
  }
  return out;
}
