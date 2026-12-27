// Preview choreography only. Each beat uses the game's own clip and frame
// key. The last view of a planted turn is the NEXT facing's guard.
'use strict';
function rehearsal(move,clips){
  const beats=[];
  const add=(action,i,time,distance=0,turn=0)=>{
    beats.push({action,i,frame:clips[action][i],time,distance,turn});
  };
  if(move==='walk'||move==='plant'){
    const end=move==='plant'?'plant':'stop';
    // Two planted steps, ending on the boot required by the brake.
    for(let i=0;i<6;i++)add('launch',i,65*i,-220+7*i);
    for(let i=0;i<8;i++)add('walk',i,390+80*i,-185+46*i);
    for(let i=0;i<8;i++)add(end,i,1030+72*i,183+37*Math.sin(i*Math.PI/14),Number(end==='plant'&&i===7));
  }else if(move==='attack'||move==='block'){
    [0,80,159,223,281,328,372,468,513,559,618,682,756,849,947].forEach((ms,i)=>add(move,i,ms));
  }else if(move==='hit'){
    [0,65,106,183,257,343,445,539].forEach((ms,i)=>add('hit',i,ms));
  }else add('idle',0,0);
  if(move!=='idle'){
    const {time,distance,turn}=beats.at(-1);
    for(let i=1;i<clips.stance.length;i++)add('stance',i,time+i*62,distance,turn);
  }
  return beats;
}

// Load only the two reference sheets required for each sampled phase. These
// are unmodified Aulus/Cassius assets. Keep them out of the Soldier caches.
let referenceIndex;
async function loadLineup(beats,dir,ticket){
  if(!referenceIndex)referenceIndex=await index('references');
  const shots=new Map();
  const paths=new Set();
  for(const {frame,turn} of beats){
    const face=(dir+turn)%8;
    const slices=['aulus','cassius'].map(id=>referenceIndex.cells[id][frame][face]);
    shots.set(frame+'/'+face,slices);
    for(const [path] of slices)paths.add(path);
  }
  const images=new Map();
  for(const path of paths){
    if(ticket!==sequence)return;
    const img=new Image();
    img.src=path;await img.decode();images.set(path,img);
  }
  return {shots,images,ppm:referenceIndex.ppm};
}

function animate(take){
  const {beats,ticket}=take;
  const track=$('rail'),pause=$('pause');
  let playing=false,elapsed=0,begin=0,at=-1,pending=0;
  const duration=beats.at(-1).time+80;
  track.max=beats.length-1;
  $('scrub').hidden=beats.length===1;
  function toggle(flag){
    playing=animating=flag;
    pause.textContent=flag?'Ⅱ':'';
    pause.setAttribute('aria-label',flag?'Pause animation':'Play animation');
  }
  function pose(i){
    if(ticket!==sequence)return;
    const beat=beats[i];
    const impact=!reduced.matches&&['attack','block'].includes(beat.action)&&i===6?1:0;
    current={...take,index:i,travel:reduced.matches?0:beat.distance,impact};
    draw(current);
    if(i===at)return;
    at=i;track.value=i;
    $('frame').textContent=beat.action+' · '+(beat.i+1);
  }
  function step(t){
    if(ticket!==sequence||!playing)return;
    elapsed=Math.max(0,t-begin);
    if(elapsed>=duration){
      toggle(false);
      UI.dir=(UI.dir+beats.at(-1).turn)%8;
      play('idle');return;
    }
    let i=0;
    while(i+1<beats.length&&elapsed>=beats[i+1].time)i++;
    if(i!==at)pose(i);
    pending=requestAnimationFrame(step);
  }
  function resume(){
    begin=performance.now()-elapsed;
    toggle(true);pending=requestAnimationFrame(step);
  }
  track.oninput=()=>{
    if(ticket!==sequence)return;
    cancelAnimationFrame(pending);toggle(false);
    elapsed=beats[Number(track.value)].time;pose(Number(track.value));
  };
  pause.onclick=()=>{
    if(ticket!==sequence)return;
    if(playing){cancelAnimationFrame(pending);toggle(false)}
    else resume();
  };
  pose(0);
  if(beats.length>1)resume();
}
