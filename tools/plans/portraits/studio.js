import {groups,skinNames,skinTones,hairColors,hairNames,eyeNames,eyeColors} from './traits.js';
import {models,modelOf,beards,earrings,marks,helmets,mantles,mantleNames,initial,variation,normalize,token,fromToken} from './catalog.js';
import {portrait} from './render.js';

const $=s=>document.querySelector(s);
const tabs=['Face','Hair','Colors','Details'];
const shared=fromToken(location.hash.slice(1));
const historyById=Object.fromEntries(models.map(m=>[m.id,{undo:[],redo:[],d:initial(m.id)}]));
let d=shared||initial('lucia'),tab='Face',active='fs',reference=false,revision=0,timer;
const last={women:'lucia',men:'vibius'};
historyById[d.id].d=d;
const person=()=>modelOf(d.id);
const record=()=>historyById[d.id];
const track=()=>{last[person().female?'women':'men']=d.id};
track();

const pressed=flag=>' aria-pressed="'+flag+'"';
const button=(key,value,txt,on,extra='')=>'<button data-key="'+key+'" data-value="'+value+'"'+pressed(on)+' '+extra+'>'+txt+'</button>';
function label(text,right=''){
  return '<div class="labels"><small>'+text+'</small><span>'+right+'</span></div>';
}
const section=(name,body,value='')=>'<div class="slot">'+label(name,value)+body+'</div>';
function choices(key,name,names,list,indexes){
  const body=names.map((text,i)=>{
    const val=list?list[i]:i;
    const art=indexes?tile(person().id,indexes[i]):'';
    return button(key,val,art+text,val===d[key]);
  }).join('');
  return section(name,'<div class="'+(indexes?'choices':'chips')+'">'+body+'</div>');
}
function tile(id,cell,cls='tile'){
  const css='background-image:url(../../art/portraits/'+id+'.webp);background-position:'+(cell%3)*50+'% '+Math.floor(cell/3)*50+'%';
  return '<i aria-hidden="true" class="'+cls+'" style="'+css+'"></i>';
}
function swatches(key,title,palette,names,start=0,end=palette.length){
  const dots=palette.slice(start,end).map((tone,offset)=>{
    const i=start+offset;
    return button(key,i,'<i style="--fill:'+tone+'"></i>',i===d[key],
      'title="'+names[i]+'" aria-label="'+names[i]+'"');
  }).join('');
  const selected=d[key]>=start&&d[key]<end?names[d[key]]:'';
  return section(title,'<div class="swatches" role="group" aria-label="'+title+'">'+dots+'</div>',selected);
}
function hairSwatches(){
  return swatches('hair','Natural hair',hairColors,hairNames,0,10)+
    swatches('hair','Optional dyes',hairColors,hairNames,10);
}
function check(key,txt){
  return '<label><input type="checkbox" data-check="'+key+'" '+(d[key]?'checked':'')+'>'+txt+'</label>';
}
function tip(text){return '<p class="tip">'+text+'</p>'}
function controls(){
  const m=person();
  if(tab==='Face'){
    const part=groups.find(g=>g.key===active);
    const cards=groups.map(g=>button('group',g.key,'<strong>'+g.label+'</strong><span>'+g.values[d[g.key]]+'</span>',g.key===active,d[g.key]?'class="changed"':'')).join('');
    return choices(active,part.label,part.values)+section('Facial features','<div class="cards">'+cards+'</div>','Choose a feature to edit');
  }
  if(tab==='Hair'){
    return choices('style','Hairstyle',m.styles,null,[0,1,2,3,5,6])+
      (m.female?'':choices('beard','Facial hair',['Shaved','Stubble','Mustache','Goatee','Full beard'],beards))+
      choices('helm','Headwear',['None','Laurel','Galea'],helmets,[[0,1,2,3,5,6][d.style],7,8])+
      (d.helm!=='none'?tip('The '+(d.helm==='galea'?'helmet covers the hair and ears.':'wreath gathers the hair back.')+' Choosing a hairstyle removes it.'):'')+
      hairSwatches()+check('kh','Keep hair color with age');
  }
  if(tab==='Colors'){
    return swatches('skin','Complexion',skinTones,skinNames)+swatches('eye','Eyes',eyeColors,eyeNames)+
      hairSwatches()+swatches('cloak','Mantle',mantles,mantleNames);
  }
  return choices('mark','Markings',['None','Scar','Cross scar','Freckles','Woad','Kohl','Mole','Cheek stripes'],marks)+
    choices('ear','Earrings',['None','Gold rings','Large hoops','Pearls','Studs'],earrings)+
    (d.helm==='galea'?tip('The cheek guards cover the earrings. Remove the helmet to see them.'):'')+
    check('noseRing','Gold nose ring')+
    choices('ag','Age',groups.find(g=>g.key==='ag').values)+
    choices('ln','Lines',groups.find(g=>g.key==='ln').values);
}
function panel(){
  const focus=document.activeElement;
  const key=focus.dataset.key,val=focus.dataset.value,box=focus.dataset.check;
  const m=person();
  $('#sex').innerHTML=button('sex','women','Women',m.female)+button('sex','men','Men',!m.female);
  $('#sitters').innerHTML=models.filter(x=>x.female===m.female).map(x=>
    button('model',x.id,tile(x.id,x.id==='vibius'?5:0,'icon')+x.name,m.id===x.id)).join('');
  $('#tabs').innerHTML=tabs.map(t=>button('tab',t,t,t===tab)).join('');
  $('#options').innerHTML=controls();
  $('#undo').disabled=!record().undo.length;
  $('#redo').disabled=!record().redo.length;
  $('#name').textContent=$('#resetName').textContent=m.name;
  $('#reset').disabled=token(initial(d.id))===token(d);
  $('#compare').disabled=$('#reset').disabled;
  $('#compare').setAttribute('aria-pressed',String(reference));
  $('#comparing').hidden=!reference;
  if(key||box){
    const same=key?$('[data-key="'+key+'"][data-value="'+val+'"]'):$('[data-check="'+box+'"]');
    same?.focus({preventScroll:true});
  }
}
function message(txt){
  clearTimeout(timer);
  $('#note').hidden=false;$('#note').textContent=txt;
  timer=setTimeout(()=>$('#note').hidden=true,2700);
}
function draw(c,source){
  const t=c.getContext('2d');
  t.imageSmoothingQuality='high';
  t.drawImage(source,0,0,c.width,c.height);
}
for(const n of [32,58,64,76]){
  const f=document.createElement('figure');
  f.innerHTML='<canvas aria-hidden="true" style="width:'+n+'px" width="'+2*n+'" height="'+2*n+'"></canvas><figcaption>'+n+' px</figcaption>';
  $('#examples').append(f);
}
let displayed,shownId;
async function update(){
  const current=++revision,want=reference?initial(d.id):d;
  panel();
  // Never leave the previous sitter under the new name, even for one decode.
  if(shownId!==d.id){
    shownId=d.id;
    displayed=null;
    $('#face').removeAttribute('data-look');
    $('#face').style.background='center / 300% no-repeat url(../../art/portraits/'+d.id+'.webp)';
    $('#face').style.backgroundPosition=d.id==='vibius'?'100% 50%':'0% 0%';
    for(const c of document.querySelectorAll('#face,#examples canvas')){
      c.getContext('2d').clearRect(0,0,c.width,c.height);
    }
  }
  $('#face').setAttribute('aria-busy','true');
  $('#download').disabled=$('#inspect').disabled=true;
  try{
    const source=await portrait(want);
    if(current!==revision)return;
    displayed=source;
    draw($('#face'),source);
    document.querySelectorAll('#examples canvas').forEach(c=>draw(c,source));
    $('#face').setAttribute('aria-label',person().name+(reference?' original painting':' painted portrait'));
    $('#face').dataset.look=token(want);
    $('#download').disabled=$('#inspect').disabled=false;
  }catch(error){
    console.error(error);message('Could not load portrait. Please reload.');
  }finally{if(current===revision)$('#face').setAttribute('aria-busy','false')}
}
function change(next,save=true){
  const n=normalize(next);
  if(save&&token(n)!==token(d)){
    record().undo.push(d);
    if(record().undo.length>60)record().undo.shift();
    record().redo=[];
  }
  reference=false;
  d=n;record().d=d;track();
  history.replaceState(null,'','#'+token(d));
  update();
}
document.addEventListener('click',e=>{
  const item=e.target.closest('button[data-key]');if(!item)return;
  const {key,value}=item.dataset;
  if(key==='tab'){tab=value;panel();return}
  if(key==='group'){active=value;panel();return}
  if(key==='model'||key==='sex'){
    const id=key==='model'?value:last[value];
    change(historyById[id].d,false);return;
  }
  const next={...d,[key]:typeof d[key]==='number'?Number(value):value};
  if(key==='style')next.helm='none';
  change(next);
});
$('#options').addEventListener('change',e=>{
  const key=e.target.dataset.check;
  if(key==='kh'||key==='noseRing')change({...d,[key]:e.target.checked});
});
$('#compare').onclick=()=>{reference=!reference;update()};
$('#reset').onclick=()=>change(initial(d.id));
$('#roll').onclick=()=>change(variation(d));
$('#undo').onclick=()=>{const s=record();if(s.undo.length){s.redo.push(d);change(s.undo.pop(),false)}};
$('#redo').onclick=()=>{const s=record();if(s.redo.length){s.undo.push(d);change(s.redo.pop(),false)}};
$('#copy').onclick=async()=>{
  const url=new URL(location.href);
  url.hash=token(reference?initial(d.id):d);
  try{await navigator.clipboard.writeText(url.href);message('Portrait link copied')}
  catch{$('#shareURL').value=url.href;$('#linkBox').showModal();$('#shareURL').select()}
};
$('#inspect').onclick=()=>{
  if(!displayed)return;
  $('#zoom h2').textContent=person().name;
  draw($('#zoom>canvas'),displayed);
  $('#scale').innerHTML=$('#examples').innerHTML;
  document.querySelectorAll('#scale canvas').forEach(c=>draw(c,displayed));
  $('#zoom').showModal();
};
$('#download').onclick=()=>{
  if(!displayed)return;
  const a=document.createElement('a');
  a.download='Flavius-Rule-'+person().name+'.png';a.href=displayed.toDataURL('image/png');a.click();
};
window.addEventListener('hashchange',()=>{
  const next=fromToken(location.hash.slice(1));if(next)change(next,false);
});
update();
