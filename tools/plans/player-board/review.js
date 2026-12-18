'use strict';
const $=id=>document.getElementById(id);
const frames=[$('old'),$('new')];
let roster,lead='Aulus',mask=0,sound=false,audio;
const labels=[['Equip helm','Remove helm'],['Hit chest','Repair chest'],['Break bracer','Fit bracer']];
const hint=$('feedback');
function measure(f){
  const box=f.contentDocument?.querySelector('#board');
  if(box?.offsetHeight)f.style.height=(Math.ceil(box.getBoundingClientRect().height)+6)+'px';
}
addEventListener('message',e=>{
  if(e.origin!==location.origin)return;
  const frame=frames.find(f=>f.contentWindow===e.source);
  if(frame)measure(frame);
});
function strike(kind){
  if(!sound||!window.AudioContext)return;
  audio??=new AudioContext();audio.resume().catch(()=>{});
  const t=audio.currentTime;
  const notes=kind==='break'?[540,216,354,114]:kind==='hit'?[158,292,870]:kind==='remove'?[1230,660]:[402,1250,1790];
  notes.forEach((freq,i)=>{
    const osc=audio.createOscillator(),amp=audio.createGain(),at=t+i*(kind==='break' ? .026 : .009);
    osc.type=i===0?'triangle':'sine';
    osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(freq*.91,at+.05);
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.12/(i+1),at+.002);
    amp.gain.exponentialRampToValueAtTime(.0001,at+.14);
    osc.connect(amp).connect(audio.destination);osc.start(at);osc.stop(at+.15);
  });
}
function paint(action=''){
  if(!roster)return;
  const state=roster[lead];
  const helm=state.hasHelm!==!!(mask&1);
  document.querySelectorAll('[data-equip]').forEach((b,i)=>{
    b.querySelector('span').textContent=labels[i][i===0?+helm:+!!(mask&+b.dataset.equip)];
  });
  document.querySelectorAll('[data-lead]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lead===lead));
  $('practice').href='practice.html?lead='+lead;
  frames.forEach(f=>{f.contentWindow.equipSample(state,mask,action);measure(f)});
  hint.className='ready';
  hint.textContent=lead+'. '+(helm?'Helmet equipped. ':'Helmet removed. ')+(mask&2?'Chest hit. ':'Chest intact. ')+(mask&4?'Right bracer broken.':'Right bracer equipped.');
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
  $('compare').dataset.active=b.dataset.view;
  for(const btn of document.querySelectorAll('[data-view]'))btn.setAttribute('aria-pressed',btn===b);
  measure($(b.dataset.view));
};
for(const b of document.querySelectorAll('[data-lead]'))b.onclick=()=>{
  lead=b.dataset.lead;mask=0;paint();
};
for(const b of document.querySelectorAll('[data-equip]'))b.onclick=()=>{
  if(!roster)return;
  const flag=+b.dataset.equip;mask^=flag;
  const action=flag===1?(roster[lead].hasHelm!==!!(mask&1)?'place':'remove'):
    (mask&flag)?flag===2?'hit':'break':'place';
  paint(action);strike(action);
};
$('reset').onclick=()=>{mask=0;paint()};
$('sound').onclick=()=>{
  sound=!sound;$('sound').setAttribute('aria-pressed',sound);
  $('sound').title=sound?'Sound on':'Sound off';strike('place');
};
Promise.all([fetch('seats.json').then(r=>r.json()),...frames.map(f=>new Promise(resolve=>{
  f.onload=resolve;f.src='frame.html?'+f.id;
}))]).then(([data])=>{roster=data;paint()}).catch(e=>{hint.textContent='Could not load the player boards. Reload to try again.';console.error(e)});
