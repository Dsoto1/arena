// Isolated Soldier study. No game globals, storage, network writes or rules.
'use strict';
const $=id=>document.getElementById(id);
const board=$('board'), ctx=board.getContext('2d'), stamp=document.createElement('canvas'),detailStamp=document.createElement('canvas');
const MB=1024*1024, reduced=matchMedia('(prefers-reduced-motion: reduce)');
const debug={starts:[],sourcePeak:0,liveMisses:0,compositions:[],draws:[],requested:new Set(),bytes:0};
const defaults=()=>({weapon:'gladius',helmet:true,belt:true,wraps:true,tassets:true,greaves:false,shield:false});
const kit=[defaults(),defaults(),defaults()];
const UI={who:0,dir:1,close:false,move:'idle',pair:false};
let art,detail,current,sequence=0,enabled=false,animating=false;
const store=(limit,dispose)=>({
  entries:new Map(),used:0,peak:0,
  get(key){
    const entry=this.entries.get(key);
    if(!entry)return;
    this.entries.delete(key);this.entries.set(key,entry);
    return entry.value;
  },
  put(key,value,bytes,pins){
    while(this.used+bytes>limit){
      let drop;
      for(const k of this.entries.keys())if(!pins?.has(k)){drop=k;break}
      if(!drop)throw Error('Working set exceeds cache budget');
      const old=this.entries.get(drop);
      dispose(old.value);this.used-=old.bytes;this.entries.delete(drop);
    }
    this.used+=bytes;this.peak=Math.max(this.peak,this.used);
    this.entries.set(key,{value,bytes});
  },
  clear(){
    for(const {value} of this.entries.values())dispose(value);
    this.entries.clear();this.used=0;
  }
});
const pages=store(7*MB,c=>{c.width=c.height=1});
const poses=store(6.875*MB,item=>{item.c.width=item.c.height=1});
function sample(list,v){if(list.length>=1000)list.shift();list.push(v)}
function percentile(list,f){
  const a=list.slice().sort((x,y)=>x-y);
  return a.length?a[Math.min(a.length-1,Math.floor(a.length*f))].toFixed(2):'—';
}
async function index(folder){
  if(folder==='art'&&typeof DecompressionStream==='function'){
    const packed=await fetch(folder+'/index.gz');
    if(packed.ok){
      const compressed=packed.body.pipeThrough(new DecompressionStream('gzip'));
      return {...await new Response(compressed).json(),folder};
    }
  }
  const res=await fetch(folder+'/index.json');
  if(!res.ok)throw Error('Missing page table');
  return {...await res.json(),folder};
}
function layer(part,unit){
  const {who,gear}=unit;
  switch(part){
    case 'plinth':case 'base':case 'skin':case 'tunic':return true;
    case 'straps':return gear.belt;
    case 'gladius':case 'pugio':return gear.weapon===part;
    default:return part.startsWith('face')?part==='face'+who:gear[part];
  }
}
const keyOf=(set,id)=>set.folder+'/'+id;
// Frames with the same complete export share both source and finished poses.
// Canonical gear order avoids a cache miss when the user restores a kit.
function poseKey(set,{who,dir,gear:g},f){
  const bits=(+g.helmet)|g.belt<<1|g.wraps<<2|g.tassets<<3|g.greaves<<4|g.shield<<5;
  return [set.folder,set.aliases?.[f]||f,dir,who,bits,g.weapon].join('/');
}
function collect(set,units){
  const needed=new Map();
  for(const unit of units)for(const f of set.clips[unit.action]){
    for(const [part,[id]] of Object.entries(set.cells[f][unit.dir])){
      if(layer(part,unit))needed.set(keyOf(set,id),set.pages[id]);
    }
  }
  return needed;
}
// Reserve one decode in addition to the retained canvases. Drawing the whole
// sheet once avoids asking the browser to decode it again at every tiny crop.
let pending=Promise.resolve(),loadingIndex;
async function ensureIndex(set){
  if(set.clips)return;
  if(!loadingIndex)loadingIndex=index('art').then(data=>Object.assign(art,data))
    .finally(()=>{loadingIndex=null});
  await loadingIndex;
}
function prepare(set,units,ticket){
  const task=async()=>{
    if(sequence!==ticket)return;
    await ensureIndex(set);
    const need=collect(set,units);
    for(const [key,page] of need){
      if(ticket!==sequence)return;
      if(pages.get(key))continue;
      const bytes=4*page.w*page.h;
      const img=new Image();
      const surface=document.createElement('canvas');
      pages.put(key,surface,bytes,need);
      debug.sourcePeak=Math.max(debug.sourcePeak,pages.used+bytes);
      img.src=set.folder+'/'+page.file;
      if(!debug.requested.has(key)){
        debug.requested.add(key);debug.bytes+=page.bytes;
      }
      try{
        await img.decode();
        if(img.naturalWidth!==page.w||img.naturalHeight!==page.h)throw Error('Wrong page size');
        surface.width=page.w;surface.height=page.h;
        const g=surface.getContext('2d',{willReadFrequently:set===art});
        g.drawImage(img,0,0);
      }catch(error){
        pages.entries.delete(key);pages.used-=bytes;
        throw error;
      }finally{img.removeAttribute('src')}
    }
  };
  const result=pending.then(task);
  pending=result.catch(()=>{});
  return result;
}

// The source and mask share alpha. Multiplying offscreen never tints the
// equipment, the base or a neighbouring packed cell.
function paint(target,img,x,y,w,h,dx,dy,color,mask){
  if(!color){target.drawImage(img,x,y,w,h,dx,dy,w,h);return}
  if(mask.width<w||mask.height<h){mask.width=Math.max(mask.width,w);mask.height=Math.max(mask.height,h)}
  const g=mask.getContext('2d',{willReadFrequently:mask===stamp});
  g.clearRect(0,0,w,h);
  g.drawImage(img,x,y,w,h,0,0,w,h);
  g.globalCompositeOperation='multiply';g.fillStyle=color;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='destination-in';g.drawImage(img,x,y,w,h,0,0,w,h);
  g.globalCompositeOperation='source-over';
  target.drawImage(mask,0,0,w,h,dx,dy,w,h);
}
function compose(set,unit,frame,crop){
  const {dir,who,gear}=unit;
  const key=poseKey(set,unit,frame)+(crop?'/portrait':'');
  const cached=poses.get(key);
  if(cached)return cached;
  if(animating)debug.liveMisses++;
  const t=performance.now();
  const items=Object.entries(set.cells[frame][dir]).filter(([k])=>layer(k,unit));
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [,[,,,w,h,x,y]] of items){
    x0=Math.min(x0,x);x1=Math.max(x1,x+w);y0=Math.min(y0,y);y1=Math.max(y1,y+h);
  }
  if(crop)[x0,y0,x1,y1]=crop;
  const c=document.createElement('canvas');
  const pose={c,x:x0,y:y0,ppm:set.ppm*set.scale};
  poses.put(key,pose,4*(x1-x0)*(y1-y0));
  c.width=x1-x0;c.height=y1-y0;
  const out=c.getContext('2d',{willReadFrequently:set===art});
  for(const [k,[id,x,y,w,h,dx,dy]] of items){
    if(dx>=x1||dy>=y1||dx+w<=x0||dy+h<=y0)continue;
    const img=pages.get(keyOf(set,id));
    if(!img)throw Error('Missing source '+id);
    const tint=k==='skin'?[null,'#925f46','#fff3e6'][who]:k==='tunic'?[null,'#467f87','#98322b'][who]:null;
    paint(out,img,x,y,w,h,Math.round(dx-x0),Math.round(dy-y0),tint,set===detail?detailStamp:stamp);
  }
  sample(debug.compositions,performance.now()-t);
  return pose;
}
function party(){
  const {who,dir,move,pair}=UI;
  const main={who,dir:pair?2:dir,action:move,gear:{...kit[who]}};
  if(!pair)return [main];
  const defense=move==='block';
  const other={who:(who+1)%3,dir:6,action:move==='idle'?'idle':defense?'attack':'block',
    gear:{...defaults(),shield:true,helmet:false,greaves:true}};
  return [main,other];
}
function controls(){
  const {who,dir,move,pair,close}=UI,g=kit[who];
  $('name').textContent=art.faces[who].name;
  const press=(b,val)=>b.setAttribute('aria-pressed',String(!!val));
  document.querySelectorAll('[data-part]').forEach(b=>press(b,g.weapon===b.dataset.part||g[b.dataset.part]));
  document.querySelectorAll('[data-face]').forEach(b=>press(b,+b.dataset.face===who));
  document.querySelectorAll('[data-move]').forEach(b=>press(b,b.dataset.move===move));
  press($('spar'),pair);press($('closer'),close);
  $('closer').querySelector('span').textContent=close?'1.4×':'1×';
  for(const id of ['prev','next'])$(id).disabled=pair;
  $('direction').innerHTML=Array.from({length:8},(_,i)=>i===(pair?2:dir)?'<i class="on"></i>':'<i></i>').join('');
  $('note').textContent=(who?'Generated Soldier':JSON.stringify(g)===JSON.stringify(defaults())?'Class loadout':'Custom loadout')
    +' · '+(g.shield?'Scutum equipped':'Left hand empty');
}
function renderMenu(){
  for(const [id,name] of Object.entries({gladius:'Gladius',pugio:'Pugio',helmet:'Helmet',belt:'Belt II',wraps:'Arm wraps',tassets:'Tassets',greaves:'Greaves',shield:'Scutum'})){
    const b=document.createElement('button');
    b.dataset.part=id;b.innerHTML='<img alt="" src="thumbs/'+id+'.webp">'+name;
    b.onclick=()=>{
      const g=kit[UI.who];
      if(id==='gladius'||id==='pugio')g.weapon=id;
      else g[id]=!g[id];
      play('idle');
    };
    $(id==='gladius'||id==='pugio'?'weapons':'kit').append(b);
  }
  art.faces.forEach(({name},i)=>{
    const b=document.createElement('button');
    b.dataset.face=i;b.innerHTML='<canvas width="156" height="156"></canvas>'+name.split(' ')[0];
    b.onclick=()=>{UI.who=i;play('idle')};
    $('faces').append(b);
  });
}
function heads(set){
  const view=set.cells['0'][0];
  document.querySelectorAll('[data-face]').forEach(b=>{
    const who=Number(b.dataset.face);
    const [,,,w,h,x,y]=view['face'+who];
    const g=b.firstChild.getContext('2d'),k=106/h;
    g.clearRect(0,0,156,156);
    const half=Math.ceil(78/k)+3,cx=Math.floor(x+w/2);
    const crop=[cx-half,y-10,cx+half,y+2*half];
    const {c,x:left,y:top}=compose(set,{who,dir:0,gear:{...defaults(),helmet:false}},'0',crop);
    g.drawImage(c,78-(x-left+w/2)*k,6-(y-top)*k,c.width*k,c.height*k);
  });
}

// The reference plate is 2040 × 1400. Units are the existing arena's
// isometric 438 × 219 grid and 25.4 mm miniature base.
const tile=438,unitScale=tile*.8*32.5/1.85/25.4;
const snap=(a,min,max)=>Math.max(min,Math.min(max,a));
let lastCamera='',lastDraw='',visible=[];
function layout(){
  const r=board.getBoundingClientRect();
  const d=Math.min(devicePixelRatio||1,2,Math.sqrt(3000000/(r.width*r.height)));
  board.width=Math.round(r.width*d);board.height=Math.round(r.height*d);
  ctx.imageSmoothingQuality='medium';lastCamera=lastDraw='';
  if(current&&current.ticket===sequence)draw(current);
}
function draw(state){
  const {set,units,index,travel,impact}=state,pair=units.length>1;
  const w=board.width,h=board.height;
  const z=Math.max(w/2040,h/1400,Math.min(h/(pair?1040:965),w/(pair?925:580))*(UI.close?1.4:1));
  const baseY=pair?784:893.5;
  const a=units[0].dir*Math.PI/4;
  const vx=travel*Math.sin(a),vy=.5*travel*Math.cos(a);
  const ax=snap(1020+vx*.82,w/(2*z),2040-w/(2*z));
  const ay=snap(baseY-195+vy*.82,h/(2*z),1400-h/(2*z));
  const dx=w/2-z*ax,dy=h/2-z*ay;
  const camera=[dx,dy,z].join();
  const tick=[camera,index,impact,travel].join();
  if(tick===lastDraw)return;
  lastDraw=tick;
  if(camera!==lastCamera){
    const px=board.clientWidth/w,py=board.clientHeight/h;
    Object.assign($('sand').style,{left:dx*px+'px',top:dy*py+'px',width:2040*z*px+'px',height:1400*z*py+'px'});
    lastCamera=camera;
  }
  const start=performance.now(),next=[];
  const knife=units.some(u=>u.gear.weapon==='pugio'&&u.action!=='block');
  // Place the plinths at a fixed sparring distance for each blade. The
  // contact silhouettes meet in views 2/6 without sliding the feet.
  const reach=knife?192:201;
  for(const [i,unit] of units.entries()){
    const frames=set.clips[unit.action];
    const frame=frames[index%frames.length];
    const pic=compose(set,unit,frame);
    const s=z*unitScale/pic.ppm;
    const sign=i===0?-1:1;
    const x=dx+z*(1020+sign*(pair?reach:0)+vx),y=dy+z*(baseY+vy);
    next.push({x,y,s,pic});
  }
  ctx.clearRect(0,0,w,h);
  for(const {x,y} of next){
    ctx.save();ctx.translate(x+12*z,y+9*z);ctx.scale(1,.5);
    const r=z*214,shadow=ctx.createRadialGradient(0,0,0,0,0,r);
    shadow.addColorStop(0,'#321303dc');shadow.addColorStop(.75,'#3d1d0ba0');shadow.addColorStop(1,'#33190a00');
    ctx.fillStyle=shadow;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  for(const {x,y,s,pic} of next){
    const {c}=pic;
    ctx.drawImage(c,x+s*pic.x,y+s*pic.y,c.width*s,c.height*s);
  }
  if(impact>0&&pair){
    const dir=units[0].action==='attack'?1:-1;
    ctx.save();ctx.translate(dx+z*(1020+dir*(knife?57:81)),dy+z*(baseY-(knife?346:374)));
    ctx.lineWidth=z*2;ctx.strokeStyle='#ffe898';ctx.globalAlpha=impact;
    for(let i=0;i<9;i++){
      const r=z*(1-impact)*(35+(i%3)*24);
      ctx.rotate(2.4);ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+z*impact*29,0);ctx.stroke();
    }
    ctx.restore();
  }
  visible=next;sample(debug.draws,performance.now()-start);
}
function animate(set,units,ticket){
  const move=units[0].action,walk=move==='walk';
  const frameAt=[0,80,159,223,281,328,372,468,513,559,618,682,756,849,947];
  const duration=walk?1500:970;
  const begin=performance.now();
  animating=true;
  function tick(t){
    if(ticket!==sequence)return;
    const elapsed=Math.max(0,t-begin),p=snap(elapsed/duration,0,1);
    const index=walk?Math.floor(16*Math.min(p,1-p))%8:frameAt.reduce((v,n,i)=>elapsed>=n?i:v,0);
    // A little dolly movement while walking, followed by a settled guard.
    const travel=walk&&!reduced.matches?(1-Math.cos(p*2*Math.PI))*116:0;
    const impact=!walk&&!reduced.matches?snap(1-(elapsed-372)/128,0,1)*Number(elapsed>=372):0;
    current={ticket,set,units,index,travel,impact};
    draw(current);
    if(p<1)requestAnimationFrame(tick);
    else play('idle');
  }
  requestAnimationFrame(tick);
}
function fail(e){
  enabled=animating=false;
  $('message').innerText='Could not load art. Reload to retry.';
  console.error(e);
}
async function play(move){
  if(!enabled)return;
  const ticket=++sequence;
  animating=false;
  if(move==='block')kit[UI.who].shield=true;
  if(move==='walk')UI.pair=false;
  UI.move=move;controls();
  const set=move==='idle'?detail:art;
  const units=party();
  const start=performance.now();
  $('message').textContent='';
  const wait=setTimeout(()=>{if(ticket===sequence)$('message').textContent='Preparing poses…'},300);
  try{
    if(!set.clips)await ensureIndex(set);
    if(ticket!==sequence)return;
    // Touch every hit first. The complete two-person exchange fits in the
    // cache, so only unrelated older entries can be evicted during warmup.
    const work=units.map(u=>{
      const frames=new Set(set.clips[u.action]);
      return [...frames].filter(f=>!poses.get(poseKey(set,u,f)));
    });
    for(const [i,u] of units.entries()){
      if(!work[i].length)continue;
      // One fighter's sources at a time, even in a two-person exchange.
      await prepare(set,[u],ticket);
      if(ticket!==sequence)return;
      let slice=performance.now();
      for(const f of work[i]){
        compose(set,u,f);
        if(move!=='idle'&&performance.now()-slice>=4){
          await new Promise(requestAnimationFrame);
          if(ticket!==sequence)return;
          slice=performance.now();
        }
      }
    }
    $('message').textContent='';
    lastDraw='';
    if(move==='idle'){
      current={ticket,set,units,index:0,travel:0,impact:0};
      draw(current);
    }else{
      sample(debug.starts,performance.now()-start);
      animate(set,units,ticket);
    }
  }catch(e){if(ticket===sequence)fail(e)}
  finally{clearTimeout(wait)}
}

function turn(dir){
  if(UI.pair||!enabled)return;
  UI.dir=(UI.dir+dir+8)%8;
  play('idle');
}
function metrics(){
  const row=(a,b)=>'<div class="row"><span>'+a+'</span><strong>'+b+'</strong></div>';
  const mb=n=>(n/MB).toFixed(2)+' MiB';
  const quant=a=>percentile(a,.5)+' / '+percentile(a,.95)+' ms';
  $('numbers').innerHTML=row('Distinct page files',(debug.bytes/1e6).toFixed(2)+' MB')+
    row('Decoded pages · peak',mb(pages.peak))+row('Composites · peak',mb(poses.peak))+
    row('Pages incl. decode · peak',mb(debug.sourcePeak))+
    row('Poses built during motion',debug.liveMisses)+
    row('New poses',debug.compositions.length)+
    row('Compose · median / p95',quant(debug.compositions))+
    row('Draw · median / p95',quant(debug.draws))+
    (debug.starts.length?row('Last action ready in',debug.starts.at(-1).toFixed(1)+' ms'):'');
}
function bind(){
  $('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
  $('reset').onclick=()=>{kit[UI.who]=defaults();play('idle')};
  $('spar').onclick=()=>{UI.pair=!UI.pair;play(UI.pair?'attack':'idle')};
  $('closer').onclick=()=>{UI.close=!UI.close;controls();if(current?.ticket===sequence)draw(current)};
  $('reference').onclick=()=>{$('print').src='card.webp';$('paper').showModal()};
  $('run').onclick=measureSoldiers;
  $('bench').onclick=()=>{metrics();$('timing').showModal()};
  for(const b of document.querySelectorAll('.close'))b.onclick=()=>b.parentNode.close();
  for(const b of document.querySelectorAll('dialog'))b.onclick=e=>{if(e.target===b)b.close()};
  for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>play(b.dataset.move);
  let start;
  board.onpointerdown=e=>{if(!e.isPrimary)return;board.setPointerCapture(e.pointerId);start=e.clientX};
  board.onpointermove=e=>{
    if(start==null||!e.isPrimary)return;
    if(Math.abs(e.clientX-start)>40){turn(Math.sign(e.clientX-start));start=e.clientX}
  };
  board.onlostpointercapture=()=>{start=null};
  window.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){turn(e.key==='ArrowLeft'?-1:1);e.preventDefault()}
  };
  new ResizeObserver(layout).observe(board);
}
async function boot(){
  if(new URLSearchParams(location.search).get('off')==='1'){
    $('message').textContent='Soldier preview disabled';return;
  }
  [detail]=await Promise.all([index('detail'),$('sand').decode()]);
  art={folder:'art',faces:detail.faces};
  renderMenu();bind();layout();
  await prepare(detail,[0,1,2].map(who=>({action:'idle',dir:0,who,gear:defaults()})),sequence);
  heads(detail);
  enabled=true;
  await play('idle');
}
boot().catch(fail);
