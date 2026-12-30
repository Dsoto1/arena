import {SIZE as N} from './paint458-catalog.js';

// Shape in portrait space, so the iris, eyelids and painted detail travel together.
// Sample the inverse field on a 3-pixel lattice. Compact support keeps e.g. a lip
// adjustment completely outside the nose. Pixel centres between nodes use bilinear
// interpolation, with one resampling of the source no matter how many edits.
const step=3, count=Math.ceil(N/step)+1;
const bell=u=>Math.abs(u)>=1?0:(1-u*u)**2;
const bound=(v,a,b)=>v<a?a:v>b?b:v;
const ease=v=>v<0?0:v>1?1:v*v*(3-2*v);
const shape=[
  // upper width, cheek, jaw, chin width, vertical
  [0,0,0,0,0],[4,4,11,9,0],[6,10,6,4,-10],[-4,-6,-4,-2,12],
  [7,3,-6,-9,1],[-3,9,-5,-6,4]
];
const jaw=[[0,0,0],[-8,-7,1],[10,6,1],[7,8,7]];
const lids=[[0,0,0],[.08,-.07,2],[-.04,.135,-.3],[.01,-.13,-1],[.04,-.18,0],[-.06,-.07,1]];
const lips=[[0,0,0],[0,-.25,0],[.05,.23,0],[.16,0,0],[-.16,-.04,0],[0,-.05,4],[.06,0,-5]];
const ears=[[0,0,0],[-.15,-.13,0],[.15,.15,0],[.12,.03,5],[.17,.06,0]];
// Measured at the join between the painted jaw and the neck. Width
// adjustments follow the outline of the sitter, independently of the jaw.
const anatomy={
  lucia:  {radius:65,join:276,base:-6, jaw:.57,neck:[[0,0],[5,-7],[-6,8],[9,-5]]},
  valeria:{radius:66,join:282,base:-8, jaw:.53,neck:[[0,0],[6,-7],[-6,9],[10,-5]]},
  vibius: {radius:82,join:250,base:0,  jaw:.85,neck:[[0,0],[8,-10],[-9,12],[14,-6]]},
  felix:  {radius:84,join:249,base:0,  jaw:.82,neck:[[0,0],[9,-10],[-9,12],[14,-6]]}
};
export function portraitGrid(m,d) {
  const [top,middle,angle,tip,len]=shape[d.fs], [jawW,chinW,chinH]=jaw[d.jw];
  const [ew,eh,slant]=lids[d.ey], [lw,lh,curl]=lips[d.lp], [earW,earH,earOut]=ears[d.ea];
  const body=anatomy[m.id];
  const [thick,long]=body.neck[d.nk];
  const metal=d.helm==='galea', eye=m.eyeY, lip=m.lipY, cx=m.cx, chin=m.chin;
  const out=new Float32Array(count*count*2);
  // Adjacent controls share tissue. Keep the silhouette and the jaw
  // distinct without adding both full displacements at the same point.
  const sep=[0,3.3,-3.3][d.es], tall=.72*len+.64*chinH+(d.ag===1?-3:0);
  const angleWidth=.68*angle+.62*jawW,chinWidth=.74*tip+.66*chinW;
  const pain=d.aftermath===3 ? 1 : d.aftermath===2 ? .52 : 0;
  const smile=d.grin?1-pain:0;
  // A small mouth should still span the centre of a broad lower face.
  const lipWidth=lw*(lw<0 ? .70 : .96)+(d.lp===4&&d.jw>=2 ? .023 : 0);
  // Add bulk lower on the neck, clear of the jaw and the cheek guards.
  const neckWidth=thick*(thick>0 ? .54 : .8);
  const corner=curl*(d.grin ? .34 : .74)*(1-.6*pain);
  for(let j=0,k=0;j<count;j++){
    const y=j*step, dy=y-eye, below=ease((y-lip)/(chin-lip)), shoulder=bell((y-chin-64)/97);
    const widths=.88*top*bell((dy+44)/82)+.80*middle*bell((dy-23)/61);
    const lower=body.jaw*(angleWidth*bell((y-chin+50)/66)+chinWidth*bell((y-chin+9)/51));
    const nape=ease((y-body.join+21)/47)*bell((y-chin-6)/86);
    const collar=ease((y-body.join-5)/47)*bell((y-chin-30)/88);
    const stretch=tall*(.38*ease((dy+18)/115)+.62*below),lowerFade=bell((y-chin)/160);
    const width=body.base*nape+neckWidth*collar,cheek=bell((dy-33)/47);
    const orbitY=bell(Math.max(0,Math.abs(dy+3)-10)/28),lidY=bell(dy/22);
    const brow=dy+(m.female?17:16),browMask=ease((-dy-5)/11);
    const ly=y-lip,zone=bell(ly/29);
    // A smile lifts cheek pads and the outer lower lids with the corners.
    const cheekLift=smile*bell((dy-35)/39),lidLift=smile*bell((dy-9)/11);
    for(let i=0;i<count;i++){
      const x=i*step,u=x-cx,a=Math.abs(u),sign=u<0?-1:1;
      const ex=sign<0?m.leftEye:m.rightEye,w=x-ex;
      // The jaw moves the lower head and the guards, but does not bend the lips.
      // Stop the jaw at the mandibular angle. The old chin-width
      // field extended past it and inflated the upper neck on square faces.
      const jawEnd=chin+6-36*ease((a-23)/(body.radius-14));
      const jawMask=ease((jawEnd+15-y)/40);
      let ax=sign*(widths+lower*jawMask)*ease((a-30)/53)*bell((a-92)/112);
      let ay=stretch*bell(a/172)*lowerFade;
      ax+=sign*width*bell((a-body.radius)/body.radius);
      ay+=long*shoulder*bell(a/200);
      if(d.ck&&cheek) {
        const q=bell((a-60)/44)*cheek;
        ax+=sign*(d.ck===1?3.9:-2.6)*q;
        ay+=(d.ck===1?-4.3:2.5)*q;
      }
      if(cheekLift)ay-=3.3*cheekLift*bell((a-47)/33);
      if(lidLift)ay-=1.25*lidLift*bell((w-6*sign)/23);
      if(!metal&&d.ea){
        const ea=m.lobes[sign<0?0:1],rx=x-ea[0],ry=y-ea[1]+24;
        const q=bell(rx/40)*bell(ry/66);
        ax+=(rx*earW+sign*earOut)*q;
        ay+=(ry*earH+(d.ea===4?2*Math.sin(ry*.22):0))*q;
      }
      if((d.es||d.ey||d.br)&&Math.abs(dy)<61&&Math.abs(w)<51){
        // Move the whole eye before adjusting the lids. Keep the pupil
        // round even when round eyes and wide spacing are chosen together.
        const horizontal=w-sep*sign;
        const e=bell(horizontal/39)*lidY;
        const orbit=bell(Math.max(0,Math.abs(w)-12)/37)*orbitY;
        const rim=ease((horizontal*horizontal+dy*dy-12)/60);
        ax+=sep*sign*orbit+ew*horizontal*e*rim;
        ay+=(eh*dy*1.11-slant*sign*horizontal/16)*e*rim;
        if(d.ey===3)ay+=1.05*bell(horizontal/32)*bell((dy+7)/9)*rim;
        const b=bell(w/39)*bell(brow/15)*browMask;
        if(d.br===1||d.br===2)ay+=brow*(d.br===1 ? .27 : -.25)*b;
        if(d.br===3)ay-=2.7*bell((w-7*sign)/24)*bell(brow/16)*browMask;
        if(d.br===4)ay+=(-2.2+4.1*bell((w-9*sign)/21))*b;
      }
      const ny=y-lip+32;
      if(d.ns&&a<41&&Math.abs(ny)<62){
        const bridge=bell(u/27)*bell((ny+18)/42),tip=bell(u/37)*bell(ny/32);
        if(d.ns===1){ax+=u*.26*bridge;ay+=4*tip}
        if(d.ns===2){ax+=u*.37*tip;ay-=1.2*tip}
        if(d.ns===3){ax-=u*.22*tip;ay-=6*tip}
        if(d.ns===4){ax+=u*.07*bridge;ay+=7*tip}
        if(d.ns===5){ax+=5.8*bridge-3*tip;ay+=sign*1.7*tip}
      }
      if((d.lp||d.grin||pain)&&a<73&&zone){
        // Move the corners together with the lip seam. Stacking a smirk
        // on the old grin could fold the skin just below one corner.
        const lift=ease((a-2)/39)*bell(Math.max(0,a-43)/30);
        ax+=u*zone*(lipWidth*bell(u/67)+smile*.093*bell(Math.max(0,a-34)/35));
        ay+=zone*(lh*ly*bell(u/48)*1.12+
          (corner*(d.lp===6?sign:1)-7.4*smile+2.9*pain)*lift);
      }
      if(d.aftermath>=2){
        // Guard the swollen eye, knit the inside brows and tense the lips.
        const hit=d.hitLeft?sign<0:sign>0;
        ay-=pain*(hit?.94:.19)*dy*bell(w/34)*lidY;
        ay-=pain*4*bell((w+14*sign)/24)*bell(brow/16);
      }
      out[k++]=x-ax;out[k++]=y-ay;
    }
  }
  return out;
}
export function sculpt(input,model,draft){
  const points=portraitGrid(model,draft), image=new ImageData(N,N),src=input.data,dst=image.data;
  for(let y=0,k=0;y<N;y++){
    const row=Math.floor(y/step)*count*2,vy=(y%step)/step;
    for(let j=0;j<count-1;j++){
      const p=row+j*2,q=p+count*2;
      let x0=points[p]*(1-vy)+points[q]*vy, y0=points[p+1]*(1-vy)+points[q+1]*vy;
      const dx=(points[p+2]*(1-vy)+points[q+2]*vy-x0)/step;
      const dy=(points[p+3]*(1-vy)+points[q+3]*vy-y0)/step;
      // Exact identity spans are common at the shoulders and backdrop.
      // Preserve the edge clamp and the original opaque output.
      if(x0===j*step&&y0===y&&dx===1&&dy===0&&x0+step<N&&y<N-1){
        for(let t=0;t<step;t++,k+=4){
          dst[k]=src[k];dst[k+1]=src[k+1];dst[k+2]=src[k+2];dst[k+3]=255;
        }
        continue;
      }
      for(let t=0;t<step&&j*step+t<N;t++,x0+=dx,y0+=dy){
        const a=bound(x0,0,N-1.001),b=bound(y0,0,N-1.001);
        const ix=a|0,iy=b|0,fx=a-ix,fy=b-iy;
        let w=(iy*N+ix)*4,s=w+N*4;
        for(let c=0;c<3;c++,w++,s++)
          dst[k++]=((1-fx)*src[w]+fx*src[w+4])*(1-fy)+((1-fx)*src[s]+fx*src[s+4])*fy;
        dst[k++]=255;
      }
    }
  }
  return image;
}
