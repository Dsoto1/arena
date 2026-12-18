// Presentation only. Observe completed renders. Keep all hit testing, armor
// transforms and tooltip handlers on the existing elements.
(()=>{
  'use strict';
  const names=['head','chest','rarm','larm','rleg','lleg'];
  const preview=document.body.hasAttribute('data-sample');
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||
    document.body.classList.contains('calm')||
    (!preview&&((typeof reduceMotion==='function'&&reduceMotion())||
      (typeof animOn==='function'&&!animOn())));
  const board=()=>document.querySelector('#board');
  const rows=()=>[...board().querySelectorAll('.boardgrid .loc')];
  const figure=()=>board().querySelector('.boardgrid .avatar svg');
  function pair(target){
    const root=board();
    if(!root||!root.contains(target))return;
    const loc=target.closest('.loc');
    const l=loc?names[rows().indexOf(loc)]:target.closest('[data-avloc]')?.dataset.avloc;
    root.querySelectorAll('.linked').forEach(el=>el.classList.remove('linked'));
    if(!l||!names.includes(l))return;
    rows()[names.indexOf(l)]?.classList.add('linked');
    const zones=root.querySelectorAll('.avatar [data-avloc="'+l+'"]');
    zones[zones.length-1]?.classList.add('linked');
  }
  const clear=()=>board()?.querySelectorAll('.linked').forEach(el=>el.classList.remove('linked'));
  let counter=0,previous=null;
  function read(){
    const svg=figure();
    if(!svg)return null;
    const id=svg.getAttribute('data-h100');
    const pieces=new Map();
    for(const g of svg.querySelectorAll('g.armpc')){
      if(g.closest('.armfall'))continue;
      const key=g.querySelector('clipPath')?.id;
      const location=names.find(l=>key?.startsWith('acp'+id+l));
      if(location){
        const old=previous?.pieces.get(key);
        const opacity=g.getAttribute('opacity');
        pieces.set(key,{g,location,opacity,copy:old&&opacity===old.opacity?old.copy:g.cloneNode(true)});
      }
    }
    const body=rows();
    for(const row of body)if(!row.hasAttribute('tabindex'))row.tabIndex=0;
    return {pieces,svg,id,body,ap:body.map(r=>r.querySelectorAll('.seg7.ap i.a').length),
      game:preview?null:S,who:board().querySelector('.pname')?.textContent};
  }
  function motion(node,frames,ms){
    if(!node||!node.animate||reduced())return;
    return node.animate(frames,{duration:ms,easing:'cubic-bezier(.21,.68,.27,1)'});
  }
  // One isolated, short-lived copy for a token that just left the SVG.
  // Avoid a second fall when the normal game's break animation is present.
  function lift(now,piece,broken){
    if(reduced()||now.svg.querySelector('.armfall'))return;
    const rect=now.svg.getBoundingClientRect();
    if(!rect.width||!rect.height||rect.bottom<0||rect.top>innerHeight)return;
    const ghost=now.svg.cloneNode(false),g=piece.copy.cloneNode(true);
    ghost.removeAttribute('id');ghost.removeAttribute('data-h100');
    ghost.setAttribute('aria-hidden','true');
    const clip=g.querySelector('clipPath'),uid='panelOut'+(++counter);
    if(clip){
      clip.id=uid;
      for(const node of g.querySelectorAll('[clip-path]'))node.setAttribute('clip-path','url(#'+uid+')');
    }
    Object.assign(ghost.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',
      width:rect.width+'px',height:rect.height+'px',overflow:'visible',pointerEvents:'none',zIndex:120});
    ghost.append(g);document.body.append(ghost);
    const anim=motion(ghost,[{opacity:1,transform:'translateY(0)'},{offset:.38,opacity:.95,
      transform:'translateY(-5px) scale(1.03)'},{opacity:0,transform:broken?
      'translate(-9px,28px) rotate(6deg)':'translateY(-18px) scale(1.055)'}],broken?245:205);
    if(anim)anim.finished.then(()=>ghost.remove(),()=>ghost.remove());else ghost.remove();
  }
  function refresh(event){
    const now=read(),was=previous;previous=now;
    if(!now||!was||was.id!==now.id||was.game!==now.game||was.who!==now.who||document.hidden||reduced())return;
    const changed=new Set();
    for(const [key,piece] of now.pieces)if(!was.pieces.has(key)){
      changed.add(piece.location);
      // CSS translate leaves the modeler's original SVG rotation/mirror in place.
      motion(piece.g,[{translate:'0 -15px',opacity:.24},{offset:.68,translate:'0 2px',opacity:1},
        {offset:.85,translate:'0 -1px'},{translate:'0 0'}],230);
    }
    for(const [key,piece] of was.pieces)if(!now.pieces.has(key)){
      changed.add(piece.location);lift(now,piece,event==='break');
    }
    now.body.forEach((row,i)=>{
      if(changed.has(names[i]))motion(row,[{backgroundColor:'#ad813975'},{backgroundColor:'transparent'}],250);
      else if(now.ap[i]<was.ap[i]){
        motion(row,[{backgroundColor:'#ae42347a',translate:'-2px'},{translate:'2px'},
          {backgroundColor:'transparent',translate:'0'}],215);
        if(preview)for(const {g,location} of now.pieces.values())if(location===names[i])
          motion(g,[{translate:'0 0'},{translate:'-2px 1px',offset:.35},{translate:'0 0'}],155);
      }
    });
    if(!preview&&changed.size&&typeof sfx==='function')sfx('click');
  }
  function reset(){previous=null;refresh()}
  function mount(){
    const root=board();
    if(!root)return;
    for(const type of ['pointerover','focusin'])root.addEventListener(type,e=>pair(e.target));
    root.addEventListener('pointerleave',clear);
    root.addEventListener('focusout',clear);
    root.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
    reset();
    if(preview)return;
    const watcher=new MutationObserver(()=>{
      try{refresh()}catch(error){previous=null;console.warn('Equipment review',error)}
    });
    watcher.observe(root,{subtree:true,childList:true,attributes:true,
      attributeFilter:['id','data-h100','opacity','clip-path']});
  }
  if(preview)window.PanelReview={mount,reset,refresh};
  else mount();
})();
