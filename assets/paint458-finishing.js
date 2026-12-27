// Transparent costume plates. Positions measure the attachment point in
// each source cell, relative to the eyes, crown, mouth or collar.
import {hairPigment} from './paint458-palette.js';
import {neckwear} from './paint458-details.js';

const crowns={
  hood:[0,212,107,1.42,1.02,-61],circlet:[1,208,187,.64,.62,-44],
  thraex:[2,204,210,1.09,.66,-37],provocator:[3,213,195,.84,.80,0],
  pileus:[4,205,318,.82,.49,-36],pelt:[5,203,150,1.24,.73,-48],
  veil:[6,210,87,1.43,1.09,-57],plumed:[7,208,220,1.06,.65,-34],
  hoplo:[8,201,243,1.02,.59,-34],secutor:[9,212,230,.86,.73,0],
  phrygian:[10,186,329,.82,.45,-47],turban:[11,205,252,.76,.62,-63],
  kerchief:[12,176,207,.71,.61,-49],flowers:[13,205,197,.59,.55,-49],
  goldwreath:[14,205,189,.59,.59,-48],knot:[15,295,142,.35,.29,-111]
};
const cloth=['toga','bare','chain','cape','leopard','robe','pteruges'];
const locks={wild:3,long:4,twinbraid:5,braid:5,crest:6,bun:7,topknot:7,ponytail:8};
const whiskers={forked:0,braided:1,longbeard:2};
export const openCrown=k=>['circlet','flowers','goldwreath','knot'].includes(k);
export const coversHair=k=>!!crowns[k]&&!openCrown(k);
const drape=['hood','pelt','veil'];
export function undercut(m,d){
  if(coversHair(d.helm))return 3;
  if(!d.hairpiece)return d.style;
  if(d.hairpiece==='bald'||d.hairpiece==='crop'||d.hairpiece==='crest')return 3;
  if(d.hairpiece==='braid')return 2;
  return m.female?2:0;
}
function hair(ctx,d){
  const raw=ctx.getImageData(0,0,418,418),p=raw.data;
  const dye=hairPigment(d.hair,d.kh?0:[0,0,.3,.83][d.ag]);
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    const l=.3*p[i]+.6*p[i+1]+.1*p[i+2];
    if(p[i+1]>p[i+2]*1.65&&l>119)continue;
    const k=3*Math.round(l);
    for(let j=0;j<3;j++)p[i+j]=dye[k+j];
  }
  ctx.putImageData(raw,0,0);return ctx.canvas;
}
function cutout(c,index,key){
  const ctx=c.getContext('2d');
  // The polished visors were painted with dark recesses. Let the edited
  // eyes show through the actual holes, including their marks and colours.
  if(key==='provocator'||key==='secutor'){
    ctx.save();ctx.globalCompositeOperation='destination-out';
    ctx.beginPath();
    if(key==='provocator')ctx.rect(133,181,162,28);
    else for(const x of [165,258]){ctx.moveTo(x+22,230);ctx.arc(x,230,22,0,Math.PI*2)}
    ctx.fill();ctx.restore();
  }
  if(index===3||index===4)ctx.clearRect(0,385,418,33);
  if(index===5)ctx.clearRect(0,398,418,20);
  if(index===6)ctx.clearRect(0,0,418,4);
  if(index===2||index===3||index===4)ctx.clearRect(0,0,418,2);
  if(index===8)ctx.clearRect(0,0,418,4);
  if(index===12)ctx.clearRect(0,399,418,19);
  if(index===13||index===14)ctx.clearRect(0,397,418,21);
  return c;
}
export async function finishing(tile,m,d){
  const crown=crowns[d.helm],g=cloth.indexOf(d.garb);
  const piece=d.hairpiece,beard=m.female?null:d.beard;
  const extension=whiskers[beard],lock=locks[piece];
  const tall=piece==='topknot'||piece==='bun'||piece==='crest'||d.helm==='knot';
  const tinted=(id,name='hair')=>tile(name,id,[id,d.hair,d.ag,d.kh].join(),ctx=>hair(ctx,d));
  const alpha=(id,name='caps')=>tile(name,id,id,ctx=>ctx.canvas);
  // The original Lucia plate contains short curls in slot 3. Borrow
  // only the other woman's shaved crown for the two exposed scalp options.
  let scalp;
  if(m.id==='lucia'&&(piece==='bald'||piece==='crest')){
    scalp=await tile('valeria',3,3,c=>c.getImageData(0,0,418,418).data);
  }
  const cap=crown?(d.helm==='knot'?await tinted(6,'caps'):await tile(crown[0]<9?'headgear':'caps',crown[0]%9,d.helm,
    ctx=>cutout(ctx.canvas,crown[0],d.helm))):null;
  const patch=d.mark==='patch'?await alpha(7):null;
  const fang=d.necklace==='fang'?await alpha(8):null;
  const hairpiece=lock!=null&&!coversHair(d.helm)&&!['galea','laurel'].includes(d.helm)?await tinted(lock):null;
  const growth=extension==null?null:await tinted(extension);
  const outfit=g<0?null:await alpha(g,'cloth');
  const under=g===1?await alpha(m.female?8:7,'cloth'):null;

  function wear(ctx,x,eye,chin,scale,clad){
    if(outfit){
      // The open harness uses a wrapped or linen undertunic beneath it.
      ctx.save();ctx.translate(x,chin+5);
      ctx.shadowColor='#1d0b0699';ctx.shadowBlur=5;
      const y=[61,59,64,54,51,62,43][g];
      const width=m.female?493:529;
      if(under)ctx.drawImage(under,-width/2,-30,width,295);
      ctx.drawImage(outfit,6,y,406,277,-width/2,8,width,210);
      ctx.restore();
    }
    neckwear(ctx,m,d,x,chin,scale,clad,fang);
    ctx.save();ctx.translate(x,eye);ctx.scale(scale,scale);
    ctx.shadowColor='#110702bd';ctx.shadowOffsetY=2;ctx.shadowBlur=4;
    if(hairpiece){
      const top=m.female?-168:-135;
      switch(piece){
        case 'wild':ctx.drawImage(hairpiece,-164,top-18,310,296);break;
        case 'long':ctx.drawImage(hairpiece,-183,top-7,363,366);break;
        case 'twinbraid':ctx.drawImage(hairpiece,-180,top-7,349,395);break;
        case 'braid':
          ctx.drawImage(hairpiece,280,147,132,270,68,-10,108,236);break;
        case 'crest':ctx.drawImage(hairpiece,-86,-196,163,153);break;
        case 'bun':ctx.drawImage(hairpiece,-107,-194,161,126);break;
        case 'topknot':ctx.drawImage(hairpiece,-66,-203,127,121);break;
        case 'ponytail':ctx.drawImage(hairpiece,47,-21,148,236);break;
      }
    }
    if(growth){
      const [mid,line,bw,bh]=[[226,94,297,200],[208,80,275,214],[195,70,260,198]][extension];
      ctx.drawImage(growth,-mid*bw/418,m.lipY-m.eyeY-line*bh/418,bw,bh);
    }
    if(patch){
      ctx.drawImage(patch,-95,-32,87,64);
    }
    if(cap){
      const [,u,v,sx,sy,dy]=crown;
      const factor=drape.includes(d.helm)?(m.female?1.26:1.14):1;
      ctx.drawImage(cap,-u*sx,dy-v*sy*factor,418*sx,418*sy*factor);
    }
    ctx.restore();
  }
  return {wear,scalp,tall,closed:coversHair(d.helm),clothed:g>=0,
    active:!!(outfit||d.necklace||cap||growth||patch||hairpiece)};
}
