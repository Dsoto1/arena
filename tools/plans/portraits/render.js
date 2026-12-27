import {normalize,SIZE as N,token} from './catalog.js';

const finished=new Map(),waiting=new Map();
export const stats={renders:0,hits:0,plates:0,drawMs:0,worker:false};
let worker,nextId=0;

function fallback(){
  worker?.terminate();worker=null;stats.worker=false;
  for(const {reject} of waiting.values())reject(new Error('No worker canvas'));
  waiting.clear();
}

async function render(draft){
  if(worker===undefined){
    try{
      if(typeof OffscreenCanvas==='undefined'||typeof createImageBitmap==='undefined')throw Error();
      worker=new Worker(new URL('./compose.js',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{
        if(data.error){fallback();return}
        waiting.get(data.id)?.resolve(data.result);
        waiting.delete(data.id);
      };
      worker.onerror=fallback;
      stats.worker=true;
    }catch{fallback()}
  }
  if(worker)try{
    return await new Promise((resolve,reject)=>{
      const id=++nextId;
      waiting.set(id,{resolve,reject});worker.postMessage({id,draft});
    });
  }catch{fallback()}
  const {compose}=await import('./compose.js');
  return compose(draft);
}

// Only edits call this function. Every size reads the same finished canvas.
export async function portrait(input){
  const d=normalize(input),key=token(d);
  if(finished.has(key)){
    const hit=finished.get(key);
    finished.delete(key);finished.set(key,hit);stats.hits++;
    return hit;
  }
  const {data,ms,plates}=await render(d);
  const result=Object.assign(document.createElement('canvas'),{width:N,height:N});
  result.getContext('2d').putImageData(data,0,0);
  finished.set(key,result);
  if(finished.size>8)finished.delete(finished.keys().next().value);
  stats.drawMs=ms;stats.renders++;stats.plates=plates;
  return result;
}
