// Run from the directory containing fans.js. Requires @napi-rs/canvas and sharp.
const fs=require('fs'),{createCanvas,Path2D}=require('@napi-rs/canvas'),sharp=require('sharp');
const source=fs.readFileSync('fans.js','utf8');
const lib=new Function('window','Path2D',source.split(/  const (?:pages|sheet)=/)[0]+'return {rig,paint};})();return window.RomaFans;')({},Path2D);
const colors=['#d89b32','#8649a3','#317a50','#cb572a','#365a9c','#a4a4ae','#b83831','#4b495a'];
const dirs=['SE','SE','SW','SW','NW','NW','NE','NE'];
const steps=[2,4,5,6,8,10,11,13,14,16,17,19];
const cells=[],meta=Array.from({length:32},()=>[]);
const z=1, size=+(process.env.SIZE||120),v=206,u=96;
let area=0;
function collect(seed,a,i){
 const c=createCanvas(220*z,272*z),cx=c.getContext('2d'); cx.scale(z,z);cx.translate(u,v);
 const g=seed>>2,q=lib.rig(seed,dirs[g],a,i);lib.paint(cx,q,colors[g]);
 const bytes=cx.getImageData(0,0,c.width,c.height).data;
 let left=c.width,right=0,top=c.height,bottom=0;
 for(let y=0;y<c.height;++y)for(let x=0;x<c.width;++x){
  if(bytes[4*(y*c.width+x)+3]<2)continue;
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
 }
 if(!left||!top||right>=c.width-1||bottom>=c.height-1)throw Error('clip '+JSON.stringify({seed,a,i,left,right,top,bottom}));
 const w=Math.ceil((right-left+3)*size/(200*z)),h=Math.ceil((bottom-top+3)*size/(200*z));
 const m=[0,0,w,h,Math.round(left/z-1-u),Math.round(top/z-1-v)];
 meta[seed].push(m);
 const pic=createCanvas(w,h);pic.getContext('2d').drawImage(c,left-z,top-z,w/(size/200)*z,h/(size/200)*z,0,0,w,h);
 area+=(w+3)*(h+3);
 cells.push({m,pic});
}
for(let n=0;n<32;++n){
 for(const i of [0,2,6])collect(n,'idle',i);
 for(const i of steps)collect(n,'cheer',i)
}
cells.sort((a,b)=>b.m[3]-a.m[3]);
let x=2,y=2,hh=0,ww=1920;
for(const {m} of cells){
 if(x+m[2]+3>ww){x=2;y+=hh+3;hh=0}
 m[0]=x;m[1]=y;x+=m[2]+3;hh=Math.max(hh,m[3]);
}
const atlas=createCanvas(ww,y+hh+2),ctx=atlas.getContext('2d');console.log('Area',area,ww,atlas.height,atlas.width*atlas.height*4/2**20+'MiB');
for(const {m,pic} of cells)ctx.drawImage(pic,m[0],m[1]);
const p=ctx.getImageData(0,0,atlas.width,atlas.height);
sharp(Buffer.from(p.data.buffer),{raw:{width:atlas.width,height:atlas.height,channels:4}})
.webp({quality:89,alphaQuality:95,effort:5,smartSubsample:true}).toFile('fans.webp').then(info=>console.log(info));
const metadata='  const sheet='+JSON.stringify({size,steps,colors,dirs,meta})+';';
fs.writeFileSync('fans.js',source.replace(/^  const sheet=.*;$/m,metadata));
