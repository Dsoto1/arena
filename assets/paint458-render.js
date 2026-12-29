import {normalize,SIZE as N,token} from './paint458-catalog.js';
export {unpack} from './paint458-traits.js';

const empty=()=>({renders:0,hits:0,plates:0,drawMs:0,worker:false,cached:0});
export const stats=empty();
let session;
const closed=()=>new DOMException('Portrait session closed','AbortError');

function open(){
  const s={controller:new AbortController(),finished:new Map(),pending:new Map(),tail:Promise.resolve()};
  try{
    if(typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'){
      s.worker=new Worker(new URL('./paint458-compose.js',import.meta.url),{type:'module'});
      stats.worker=true;
    }
  }catch{/* Worker modules may be unavailable. Use the same painter on the page. */}
  return s;
}

export function reset(){
  const s=session;
  if(!s)return;
  session=null;
  s.controller.abort();
  s.worker?.terminate();
  s.reject?.(closed());
  s.pending.clear();
  s.finished.clear();
  s.compose=null;
  Object.assign(stats,empty());
}

async function render(s,draft){
  const signal=s.controller.signal;
  if(signal.aborted)throw closed();
  if(s.worker){
    try{
      return await new Promise((resolve,reject)=>{
        s.reject=reject;
        s.worker.onerror=e=>{e.preventDefault();reject(Error('Portrait worker unavailable'))};
        s.worker.onmessageerror=()=>reject(Error('Portrait transfer failed'));
        s.worker.onmessage=({data})=>{
          if(data.network)reject(new DOMException(data.error,'NetworkError'));
          else if(data.error)reject(Error(data.error));
          else resolve(data.result);
        };
        s.worker.postMessage(draft);
      });
    }catch(error){
      if(signal.aborted)throw closed();
      if(error.name==='NetworkError')throw error;
      s.worker.terminate();
      s.worker=null;
      stats.worker=false;
    }finally{
      s.reject=null;
      if(s.worker)s.worker.onmessage=s.worker.onerror=s.worker.onmessageerror=null;
    }
  }
  if(!s.compose){
    const {createComposer}=await import('./paint458-compose.js');
    if(signal.aborted)throw closed();
    s.compose=createComposer(signal);
  }
  return s.compose(draft);
}

// Queue at most one active composition so the worker or page can reuse
// its scratch canvas. Multiple views of the same look share one promise.
export async function portrait(input){
  const s=session??=open(),d=normalize(input);
  const back=typeof input?.back==='string'?input.back:'';
  const flag=back.startsWith('flag:')?window.PAINT458?.banner(back.slice(5)):null;
  const key=token(d)+'|'+(d.aftermath||0)+'|'+(flag||back);
  if(s.finished.has(key)){
    const hit=s.finished.get(key);
    s.finished.delete(key);s.finished.set(key,hit);stats.hits++;
    return hit;
  }
  if(s.pending.has(key))return s.pending.get(key);
  const start=async()=>{
    // A city banner is local SVG. Decode it while the worker paints.
    const banner=flag?.startsWith('data:image/svg+xml')?decodeFlag(flag):null;
    let result;
    try{result=await render(s,d)}
    finally{if(s.controller.signal.aborted)throw closed()}
    const canvas=Object.assign(document.createElement('canvas'),{width:N,height:N});
    canvas.getContext('2d').putImageData(result.data,0,0);
    if(back)backdrop(canvas.getContext('2d'),back,banner&&await banner);
    if(s.controller.signal.aborted)throw closed();
    s.finished.set(key,canvas);
    if(s.finished.size>5)s.finished.delete(s.finished.keys().next().value);
    stats.drawMs=result.ms;stats.renders++;stats.plates=result.plates;stats.cached=s.finished.size;
    return canvas;
  };
  // On a room change, give an idle worker the requested face immediately.
  // It can paint while Manager finishes constructing the rest of the room.
  const job=s.worker&&!s.pending.size?start():s.tail.then(start);
  s.pending.set(key,job);
  const done=()=>{s.pending.delete(key)};
  s.tail=job.then(done,done);
  return job;
}

// Use only trusted local banner artwork from the game's own flag press.
// Apply it at the sides of the painted studio backdrop, below the edge
// light. Leave the silhouette, centre, hair and shoulder line intact.
async function decodeFlag(src){
  const flag=new Image();
  flag.src=src;
  try{await flag.decode();return flag}catch{return null}
}
function backdrop(ctx,back,flag){
  if(!back)return;
  const colors=/^#[0-9a-f]{6}$/i.test(back);
  if(!colors&&!flag)return;
  const plate=document.createElement('canvas');
  plate.width=plate.height=N;
  const c=plate.getContext('2d');
  if(colors){c.fillStyle=back;c.fillRect(0,0,N,N)}
  else c.drawImage(flag,-56,0,530,300);
  c.globalCompositeOperation='destination-in';
  const g=c.createLinearGradient(0,0,N,0);
  for(const [i,a] of [[0,.85],[.1,.67],[.23,0],[.77,0],[.90,.67],[1,.85]])g.addColorStop(i,'rgba(0,0,0,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,N,N);
  const h=c.createLinearGradient(0,0,0,N);
  h.addColorStop(.45,'#000');h.addColorStop(.70,'#0000');
  c.fillStyle=h;c.fillRect(0,0,N,N);
  ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.68;
  ctx.drawImage(plate,0,0);ctx.restore();
}
