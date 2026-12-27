'use strict';
const $=id=>document.getElementById(id);
const roster=[
  ['aulus','Aulus','Axeman','#b53824',0],
  ['tullia','Tullia','Amazonia','#fa8327',0,'Tullia Maxima'],
  ['decimus','Decimus','Soldier','#b52b26',0,'Decimus Triarius'],
  ['don','Don','Slave','#d39c27',0,'Don Retiarius'],
  ['cassius','Cassius','Swordsman','#4376a2',0]
];
const actions={idle:'Idle',walk:'Walk',plant:'Turn',attack:'Strike',block:'Guard',hit:'Hit'};
const stage=$('stage'),cv=$('board'),g=cv.getContext('2d',{alpha:false});
const state={view:'close',kit:'game',focus:null,dir:0,move:'idle',speed:1};
const images=new Map(),labels=new Map(),positions=new Map();
let meta,book,request=0,scene,ready=false,playing=false,raf,which=0;
const cycle=n=>(n+8)%8;
const pressed=(b,k)=>b.setAttribute('aria-pressed',String(k));
const read=async f=>{
  const r=await fetch(f);
  if(!r.ok)throw Error(f);
  return r.json();
};
const load=path=>{
  if(!images.has(path)){
    const im=new Image();
    im.src=path;
    const promise=im.decode().then(()=>im).catch(e=>{images.delete(path);throw e});
    images.set(path,{im,promise});
  }
  return images.get(path).promise;
};
function schedule(move){
  const seq=[];
  const beat=(key,ms,travel=0,pivot=0)=>seq.push({key,ms,travel,pivot});
  if(move==='idle')beat('detail',0);
  else if(move==='walk'||move==='plant'){
    const end=move==='walk'?'stop':'plant';
    for(let i=0;i<6;i++)beat(i?'launch'+i:'idle',65*i,7*i);
    for(let i=0;i<8;i++)beat('walk'+i,390+i*80,35+46*i);
    for(let i=0;i<8;i++)beat(i===7?'idle':end+i,1030+72*i,403+37*Math.sin(i*Math.PI/14),+(i===7&&end==='plant'));
  }else{
    const stamps=move==='hit'?[0,65,106,183,257,343,445,539]:
      [0,80,159,223,281,328,372,468,513,559,618,682,756,849,947];
    stamps.forEach((ms,i)=>beat(!i||i+1===stamps.length?'idle':move+i,ms));
  }
  if(move!=='idle'){
    const {ms,travel,pivot}=seq.at(-1);
    for(let i=1;i<=10;i++)beat(i===10?'detail':'stance'+i,ms+62*i,travel,pivot);
  }
  return seq;
}

function paint(){
  if(!scene)return;
  const {width:w,height:h}=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2.5);
  const W=Math.round((w-2)*dpr),H=Math.round((h-2)*dpr);
  if(!W||!H)return;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const {info,snapshot,background,seq}=scene,beat=seq[which];
  const {view,focus}=snapshot;
  const home=view==='home',tight=!!focus;
  const scale=home?Math.min(W/3170,H/info.height):
    tight?Math.min(W/(focus==='don'?1100:1050),H/1010):Math.min(W/3070,H/1260);
  // Reserve the reach of the trident on the side toward which Don faces.
  const lead=focus==='don'?140*Math.sin(snapshot.dir*Math.PI/4)*scale:0;
  const ox=W/2-lead,oy=home?H/2+(info.center[1]-info.height/2)*scale:H*(tight?.66:.64);
  const x=ox-info.center[0]*scale,y=oy-info.center[1]*scale;
  g.imageSmoothingQuality='high';
  g.fillStyle='#261610';g.fillRect(0,0,W,H);
  const iw=info.width*scale,ih=info.height*scale;
  // Side mattes on ultrawide displays keep the board projection undistorted.
  if(iw<W||ih<H){
    const shade=g.createLinearGradient(0,0,W,0);
    shade.addColorStop(0,'#211211');shade.addColorStop(.5,'#5f3826');shade.addColorStop(1,'#211211');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
  }
  g.drawImage(background,x,y,iw,ih);
  const tile=info.tw*scale;
  positions.clear();
  for(const [id] of roster)labels.get(id).hidden=home||!!(focus&&focus!==id);
  stage.style.setProperty('--tile',100*tile/W+'%');
  const smallTags=(matchMedia('(max-width:660px)').matches&&!tight)||
    matchMedia('(max-height:540px) and (min-width:661px)').matches;
  const top=100*((oy+tile*.28)/H+Math.min(27/h,.048));
  const actors=beat.actors.map(a=>{
    const delta=beat.travel*.001*tile*26/(1.85*25.4),yaw=a.start*Math.PI/4;
    return {...a,x:ox+(tight?0:(info.lineup[a.slot][0]-info.center[0])*scale)+delta*Math.sin(yaw),
      y:oy+.5*delta*Math.cos(yaw)};
  });
  actors.sort((a,b)=>a.y-b.y);
  for(const actor of actors){
    const {x:px,y:py,parts,id,slot}=actor;
    g.save();g.translate(px,py);g.scale(tile,tile*.5);
    const shadow=g.createRadialGradient(0,.015,.22,0,.015,.492);
    shadow.addColorStop(0,'#321608dc');shadow.addColorStop(.58,'#421e0d72');shadow.addColorStop(1,'#48261000');
    g.fillStyle=shadow;g.fillRect(-.51,-.51,1.02,1.03);
    g.restore();
    for(const [path,sx,sy,sw,sh,dx,dy,ppm] of parts){
      const s=tile*26/(ppm*1.85*25.4);
      g.drawImage(images.get('art/'+path).im,sx,sy,sw,sh,px+dx*s,py+dy*s,sw*s,sh*s);
    }
    positions.set(id,[px/dpr,py/dpr,tile/dpr]);
    const tag=labels.get(id);
    if(home)continue;
    tag.style.left=(tight?50:50+100*(info.lineup[slot][0]-info.center[0])*scale/W)+'%';
    tag.style.top='min(calc(100% - '+(smallTags?51:79)+'px), '+top+'%)';
  }
  $('scrub').value=which;
  const num=k=>String(k).padStart(2,'0');
  $('frame').textContent=num(which+1)+' / '+num(seq.length);
  $('phase').textContent=beat.key.startsWith('stance')?'Recover':actions[snapshot.move];
  $('direction').textContent=cycle(snapshot.dir+beat.pivot)*45+'°';
}
function pause(){
  playing=false;cancelAnimationFrame(raf);
  $('play').setAttribute('aria-label','Play '+(state.move==='idle'?'strike':actions[state.move]).toLowerCase());
  $('play').firstElementChild.firstElementChild.setAttribute('href','#go');
}
function play(){
  if(!scene||!ready)return;
  if(state.move==='idle')return change({move:'attack'},true);
  const seq=scene.seq;
  if(which===seq.length-1)which=0;
  const start=performance.now()-seq[which].ms/state.speed;
  playing=true;
  $('play').setAttribute('aria-label','Pause');
  $('play').firstElementChild.firstElementChild.setAttribute('href','#stop');
  paint();
  function step(t){
    if(!playing)return;
    const prev=which,elapsed=(t-start)*state.speed;
    while(which+1<seq.length&&seq[which+1].ms<=elapsed)which++;
    if(prev!==which)paint();
    if(which===seq.length-1){pause();return}
    raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}
function sync(){
  pressed($('homeView'),state.view==='home');pressed($('closeView'),state.view==='close');
  pressed($('gameKit'),state.kit==='game');pressed($('printKit'),state.kit==='print');
  for(const b of $('actions').children)pressed(b,state.move===b.dataset.action);
  $('exit').hidden=!state.focus;
  $('inspect').hidden=!!state.focus;
  stage.classList.toggle('focus',!!state.focus);
  for(const [id,name,,,,full] of roster){
    labels.get(id).firstChild.textContent=state.focus===id?(full||name):name;
  }
  const printed=state.kit==='print';
  $('note').textContent=printed?'Printed · Tullia adds a falcata. Don wears upper-leg wraps.':
    'Digital · Tullia carries an axe. Don wears lower-leg wraps.';
  $('tullia-kit').textContent=printed?'Axe and falcata':'Axe and cestus';
  $('don-kit').textContent=printed?'Trident · Upper wraps':'Trident · Lower wraps';
}
async function change(opts={},auto=false,frame=0){
  const token=++request;
  pause();ready=false;
  if(scene&&scene.seq[which].pivot)state.dir=cycle(scene.snapshot.dir+1);
  Object.assign(state,opts);
  const snapshot={...state};
  sync();
  const timer=setTimeout(()=>{
    if(token!==request)return;
    $('notice').textContent='Preparing '+(snapshot.move==='idle'?'the arena':actions[snapshot.move].toLowerCase())+'…';
    $('notice').hidden=false;
  },190);
  try{
    const seq=schedule(state.move),bg=state.view+'.webp',needed=new Set([bg]);
    for(const beat of seq){
      beat.actors=[];
      for(let slot=0;slot<roster.length;slot++){
        const [id,,,,offset]=roster[slot];
        if(state.focus&&id!==state.focus)continue;
        const start=cycle(offset+state.dir),face=cycle(start+beat.pivot);
        const data=book[id][beat.key][face],parts=[...data.base,...data[state.kit]||[]];
        for(const [src] of parts)needed.add('art/'+src);
        beat.actors.push({id,slot,parts,start});
      }
    }
    await Promise.all([...needed].map(load));
    if(token!==request)return;
    for(const path of images.keys())if(!needed.has(path))images.delete(path);
    scene={snapshot,seq,info:meta[state.view],background:images.get(bg).im};
    which=Math.min(frame,seq.length-1);ready=true;
    $('scrub').max=Math.max(1,seq.length-1);$('scrub').disabled=seq.length<2;
    $('notice').hidden=true;
    pause();paint();if(auto&&seq.length>1)play();
  }catch(e){
    if(token===request){$('notice').textContent='Couldn’t load the pose. Choose a view to retry.';$('notice').hidden=false;console.error(e)}
  }finally{clearTimeout(timer)}
}
const focusOn=id=>change({focus:state.focus===id?null:id,view:'close',move:'idle'});
for(const [id,name,cls,color] of roster){
  const b=document.createElement('button');
  b.className='name';b.append(document.createTextNode(name),document.createElement('span'));
  b.lastChild.textContent=cls;b.style.setProperty('--pin',color);b.hidden=true;
  b.onclick=()=>focusOn(id);b.id='pick-'+id;
  labels.set(id,b);$('labels').append(b);
}
for(const id of ['tullia','don'])$('zoom-'+id).onclick=()=>focusOn(id);
const rotate=d=>change({dir:cycle((scene?.seq[which]?.pivot?scene.snapshot.dir+1:state.dir)+d),move:'idle'});
$('back').onclick=()=>rotate(-1);$('forward').onclick=()=>rotate(1);
$('exit').onclick=$('closeView').onclick=()=>change({view:'close',focus:null,move:'idle'});
$('homeView').onclick=()=>change({view:'home',focus:null,move:'idle'});
for(const kit of ['game','print'])$(kit+'Kit').onclick=()=>change({kit,move:'idle'});
for(const b of $('actions').children)b.onclick=()=>change({move:b.dataset.action},true);
$('speed').onclick=()=>{
  const was=playing;pause();
  state.speed=state.speed===1?.5:state.speed===.5?.25:1;
  $('speed').textContent=state.speed+'×';
  if(was)play();
};
$('play').onclick=()=>playing?pause():play();
$('scrub').oninput=()=>{if(!ready)return;pause();which=Number($('scrub').value);paint()};
let drag;
cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};
cv.onpointercancel=()=>{drag=null};
cv.onpointerup=e=>{
  if(drag==null)return;
  const dist=e.clientX-drag;drag=null;
  if(Math.abs(dist)>25)return rotate(Math.sign(dist));
  const r=cv.getBoundingClientRect();
  for(const [id,[x,y,t]] of positions)if(Math.abs(e.clientX-r.x-x)<t*.48&&e.clientY-r.y>y-1.17*t&&e.clientY-r.y<y+.24*t)return focusOn(id);
};
addEventListener('keydown',e=>{
  if(!ready||e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();rotate(e.key==='ArrowRight'?1:-1)}
  if(e.key==='Escape')$('exit').click();
  if(e.key===' '&&e.target===document.body){e.preventDefault();$('play').click()}
});
const portrait=matchMedia('(max-width:660px) and (min-height:730px)');
function busts(){
  if(!book||!portrait.matches)return;
  for(const id of ['tullia','don']){
    const ctx=$('zoom-'+id).querySelector('canvas').getContext('2d');
    if(ctx.canvas.dataset.drawn)continue;
    const [file,x,y,w,h,dx,dy]=book[id].detail[0].base[0];
    const im=new Image();
    im.onload=()=>{
      ctx.drawImage(im,x,y,w,h,120+dx,436+dy,w,h);
      ctx.canvas.dataset.drawn='true';
    };
    im.src='art/'+file;
  }
}
portrait.addEventListener('change',busts);
const watchStage=new ResizeObserver(paint);
watchStage.observe(stage);
// Some WebKit viewport changes update CSS before the observer fires.
addEventListener('resize',()=>{
  const dpr=Math.min(devicePixelRatio||1,2.5);
  if(cv.width!==Math.round(stage.clientWidth*dpr)||cv.height!==Math.round(stage.clientHeight*dpr))paint();
});
Promise.all([read('meta.json'),read('views.json')]).then(([plates,views])=>{
  meta=plates;book=views;busts();
  const param=new URLSearchParams(location.search);
  const focus=roster.find(([id])=>id===param.get('fighter'))?.[0]||null;
  const strike=param.has('strike');
  change({focus,view:!focus&&param.has('board')?'home':'close',kit:param.has('printed')?'print':'game',
    move:strike?'attack':'idle',dir:strike?(focus?6:7):0},false,strike?6:0);
}).catch(e=>{$('notice').textContent='Unable to load the arena.';console.error(e)});
