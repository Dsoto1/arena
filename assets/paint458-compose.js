import {wardrobe} from './paint458-wardrobe.js';
import {modelOf,normalize,SIZE as N} from './paint458-catalog.js';
import {prepare,paint} from './paint458-pigments.js';
import {sculpt} from './paint458-form.js';
import {details} from './paint458-details.js';

const worker=typeof self!=='undefined'&&typeof document==='undefined';
async function decodeSheet(name,signal,files){
  const url=new URL('./paint458-'+name+'.webp',import.meta.url);
  let file,blob;
  if(worker){
    blob=files.get(name);
    if(!blob){
      try{
        const response=await fetch(url,{signal});
        if(!response.ok)throw Error('Portrait sheet unavailable');
        blob=await response.blob();
      }catch(error){
        // A missing file affects one look. Keep the worker for other rows.
        throw new DOMException(error.message,'NetworkError');
      }
    }
    file=await createImageBitmap(blob);
  } else {
    file=new Image();
    // Removing src can leave decode() pending in Chromium. Settle the
    // session's promise explicitly, even when the browser never calls back.
    let stop;
    try{
      await new Promise((resolve,reject)=>{
        stop=()=>{
          reject(new DOMException('Portrait session closed','AbortError'));
          file.removeAttribute('src');
        };
        signal.addEventListener('abort',stop,{once:true});
        file.src=url.href;
        file.decode().then(resolve,reject);
      });
    }finally{signal.removeEventListener('abort',stop)}
  }
  if(signal.aborted||file.width!==N*3||file.height!==N*3){
    file.close?.();
    throw Error('Portrait sheet unavailable or wrong size');
  }
  if(blob)files.set(name,blob);
  return file;
}

// The renderer serializes requests. One session retains only one set of
// tiles, masks and optional beard tiles. No decoded sheets live at module scope.
export function createComposer(signal){
  const canvas=worker?new OffscreenCanvas(N,N):Object.assign(document.createElement('canvas'),{width:N,height:N});
  const scratch=canvas.getContext('2d',{willReadFrequently:true});
  let source,plates=0;
  // Retain compressed files only within this session (5.35 MB maximum).
  // A change of costume tile can reuse its sheet without a network trip.
  const files=new Map();
  const readSheet=name=>decodeSheet(name,signal,files);
  const layers=wardrobe(readSheet,signal);
  signal.addEventListener('abort',()=>{
    files.clear();
    source=null;
    canvas.width=canvas.height=0;
  },{once:true});

  async function load(model){
    source=null;
    const file=await readSheet(model.id);
    try{
      if(signal.aborted)throw new DOMException('Portrait session closed','AbortError');
      const tiles=Array.from({length:9},(_,i)=>{
        scratch.drawImage(file,i%3*N,Math.floor(i/3)*N,N,N,0,0,N,N);
        return scratch.getImageData(0,0,N,N).data;
      });
      source={id:model.id,tiles,mask:prepare(model)};
      plates++;
    }finally{file.close?.()}
  }

  // Fit the 627 px short beards to this sitter's lips and chin.
  async function loadBeards(model){
    const file=await readSheet('whiskers');
    try{
      if(signal.aborted)throw new DOMException('Portrait session closed','AbortError');
      const v=model.id==='vibius',size=file.width/2,short={};
      for(const [index,key] of ['goatee','stubble'].entries()){
        scratch.clearRect(0,0,N,N);
        scratch.drawImage(file,index*size,v?0:size,size,size,v?-1:-2,4,v?430:428,v?432:429);
        short[key]=scratch.getImageData(0,0,N,N).data;
      }
      source.short=short;
      plates++;
    }finally{file.close?.()}
  }

  return async function compose(input){
    const d=normalize(input),m=modelOf(d.id);
    if(source?.id!==m.id)await load(m);
    if(!m.female&&(d.beard==='goatee'||d.beard==='stubble')&&!source.short)await loadBeards(m);
    const extra=source.short?.[d.beard];
    const look=await layers(m,d);
    const start=performance.now();
    scratch.putImageData(paint(source.tiles,m,d,source.mask,extra,look.likeness,look.scalp),0,0);
    details(scratch,m,d);
    const data=sculpt(scratch.getImageData(0,0,N,N),m,d);
    return {data:look.finish(scratch,data),ms:performance.now()-start,plates};
  };
}

if(worker){
  const compose=createComposer(new AbortController().signal);
  self.onmessage=async({data:draft})=>{
    try{
      const result=await compose(draft);
      self.postMessage({result},[result.data.data.buffer]);
    }catch(e){self.postMessage({error:e.message||'Portrait worker failed',network:e.name==='NetworkError'})}
  };
}
