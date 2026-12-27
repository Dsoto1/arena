import {modelOf,normalize,SIZE as N} from './catalog.js';
import {prepare,paint} from './pigments.js';
import {sculpt} from './form.js';
import {details} from './details.js';

const worker=typeof document==='undefined';
const canvas=()=>worker?new OffscreenCanvas(N,N):Object.assign(document.createElement('canvas'),{width:N,height:N});
const scratch=canvas().getContext('2d',{willReadFrequently:true});

const active=new Map();
const pending=new Map();
const stats={plates:0};
async function readSheet(name){
  const url=new URL('../../art/portraits/'+name+'.webp',import.meta.url);
  let file;
  if(worker){
    const response=await fetch(url);
    if(!response.ok)throw Error('Portrait sheet unavailable');
    file=await createImageBitmap(await response.blob());
  } else {
    file=new Image();file.src=url.href;
    await file.decode();
  }
  if(file.width!==N*3||file.height!==N*3)throw Error('Portrait sheet does not fit');
  return file;
}
// The short beards were painted at 627 px. Fit the nose base, lips and
// tip of each chin to this sitter. Only keep the two registered faces.
async function shortBeard(m,beard,plate){
  if(m.female || (beard!=='goatee'&&beard!=='stubble'))return;
  if(!plate.short){
    plate.load??=readSheet('whiskers').finally(()=>delete plate.load);
    const file=await plate.load;
    if(plate.short)return plate.short[beard];
    const v=m.id==='vibius',size=file.width/2;
    plate.short={};
    for(const [index,key] of ['goatee','stubble'].entries()){
      scratch.clearRect(0,0,N,N);
      scratch.drawImage(file,index*size,v?0:size,size,size,v?-1:-2,4,v?430:428,v?432:429);
      plate.short[key]=scratch.getImageData(0,0,N,N).data;
    }
    stats.plates++;
    file.close?.();
  }
  return plate.short[beard];
}
async function getPlate(m){
  const file=await readSheet(m.id);
  const tiles=Array.from({length:9},(_,i)=>{
    scratch.drawImage(file,i%3*N,Math.floor(i/3)*N,N,N,0,0,N,N);
    return scratch.getImageData(0,0,N,N).data;
  });
  file.close?.();
  stats.plates++;
  return {tiles,mask:prepare(m)};
}
async function plate(m){
  if(active.has(m.id))return active.get(m.id);
  if(!pending.has(m.id))pending.set(m.id,getPlate(m).then(x=>{
    active.clear();active.set(m.id,x);
    return x;
  }).finally(()=>pending.delete(m.id)));
  return pending.get(m.id);
}

export async function compose(input){
  const d=normalize(input),m=modelOf(d.id);
  const source=await plate(m);
  const extra=await shortBeard(m,d.beard,source);
  const start=performance.now();
  scratch.putImageData(paint(source.tiles,m,d,source.mask,extra),0,0);
  details(scratch,m,d);
  const data=sculpt(scratch.getImageData(0,0,N,N),m,d);
  return {data,ms:performance.now()-start,plates:stats.plates};
}
if(worker)self.onmessage=async({data:{id,draft}})=>{
  try{
    const result=await compose(draft);
    self.postMessage({id,result},[result.data.data.buffer]);
  }catch(e){self.postMessage({id,error:e.message})}
};
