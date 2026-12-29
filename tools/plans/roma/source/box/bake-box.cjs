'use strict';
// node bake-box.cjs /path/to/roma/     (requires @napi-rs/canvas and sharp)
// Retains the original art, 400×224 coordinate system and balcony-lip pivot.
// Only the paint function is needed. Do not evaluate untrusted artwork.
const fs=require('node:fs'), path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const sharp=require('sharp');
const output=path.resolve(process.argv[2]||'.');
const source=fs.readFileSync(path.join(__dirname,'box-vector.js'),'utf8');
const stop=source.indexOf('function draw(ctx,');
if(stop<0)throw Error('Expected the original box-vector.js');
const art=new Function('window','Path2D',
  source.slice(0,stop)+'return art;})();return window.RomaBox;')({},Path2D);
const actions=['idle','hail','favor','surprise'];
const frames=17, w=225, h=126, scale=4, pad=3, columns=8;
const raw={width:w,height:h,channels:4};

async function pose(action,i){
  const canvas=createCanvas(w*scale,h*scale),g=canvas.getContext('2d');
  g.scale(w*scale/400,h*scale/224);
  g.translate(200,24);
  // Sample through the blink, which otherwise straddles two idle frames.
  const t=action==='idle'&&i===10?.64:i/(frames-1);
  if(!i||i===frames-1)action='idle';
  art(g,action,t);
  const hi=g.getImageData(0,0,canvas.width,canvas.height);
  return sharp(Buffer.from(hi.data.buffer),{raw:{...raw,width:canvas.width,height:canvas.height}})
    .resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
}

(async()=>{
  const poses=[],indices=[];
  for(const action of actions) {
    const row=[];
    for(let i=0;i<frames;i++) {
      const pixels=await pose(action,i);
      let j=poses.findIndex(p=>pixels.equals(p));
      if(j===-1)j=poses.push(pixels)-1;
      row.push(j);
    }
    indices.push(row);
  }
  const pitchX=w+2*pad, pitchY=h+2*pad;
  const width=columns*pitchX, height=Math.ceil(poses.length/columns)*pitchY;
  const image=sharp({create:{width,height,channels:4,background:'#00000000'}});
  const info=await image.composite(poses.map((input,i)=>({input,raw,
    left:i%columns*pitchX+pad,top:Math.floor(i/columns)*pitchY+pad})))
    .webp({quality:92,alphaQuality:100,smartSubsample:true,effort:5})
    .toFile(path.join(output,'box.webp'));
  const file=path.join(output,'box.js'),loader=fs.readFileSync(file,'utf8');
  const meta={w,h,pad,columns,count:poses.length,actions,indices};
  const line=/^  const atlas=.*;$/m;
  if(!line.test(loader))throw Error('Expected box.js runtime metadata placeholder');
  fs.writeFileSync(file,loader.replace(line,()=>'  const atlas='+JSON.stringify(meta)+';'));
  console.log({width,height,poses:frames*actions.length,unique:poses.length,bytes:info.size,
    decoded:width*height*4,cropped:poses.length*w*h*4});
})().catch(e=>{console.error(e);process.exitCode=1;});
