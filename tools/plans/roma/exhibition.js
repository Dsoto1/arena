'use strict';
let view=$("view");
let ctx=makeSurface(view);
if(!ctx){
  // The original surface has already acquired a software WebGL context.
  // Start fresh so Canvas can take over before binding input handlers.
  const next=view.cloneNode(false);view.replaceWith(next);view=next;
  ctx=view.getContext('2d',{alpha:false});
}
const show=isGallery?new CastStudy():isCast?new CastDuel():isStudy?new InjuryStudy():isLast?new LastArm():isMatch?new Bout():new Exhibition();
const settings={night:false,paused:false,sound:false,speed:1};
const cam={x:WIDTH/2,y:HEIGHT/2,z:1,tx:WIDTH/2,ty:HEIGHT/2,tz:1,follow:false};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let chosen=house.people[6],hover=null,loaded=false,rendered=-1,changed=true,active=true;
const icons=()=>document.querySelectorAll('i[data-icon]').forEach(i=>{
  i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#'+i.dataset.icon+'"/></svg>';
});
function icon(id,key){$(id).querySelector('use').setAttribute('href','#'+key)}
const press=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const sound=(()=>{
  let context=null,vol=null,buffers={},sources=new Set();
  async function enable(){
    if(context){await context.resume();vol.gain.value=.72;return}
    const Audio=window.AudioContext||window.webkitAudioContext;
    context=new Audio();vol=context.createGain();vol.gain.value=.72;vol.connect(context.destination);
    await context.resume();
    await Promise.all(['axe','block','cheer','whoosh','hit','step','grunt'].map(async key=>{
      const bytes=await fetch('sfx108_'+key+'.mp3').then(r=>r.arrayBuffer());
      buffers[key]=await context.decodeAudioData(bytes);
    }));
  }
  function silence(){for(const s of sources)s.stop();sources.clear()}
  function play(key,gain){
    if(!settings.sound||!buffers[key]||settings.paused||document.hidden)return;
    const s=context.createBufferSource();s.buffer=buffers[key];
    const g=context.createGain();g.gain.value=gain;
    s.connect(g);g.connect(vol);s.onended=()=>{sources.delete(s);s.disconnect();g.disconnect()};
    sources.add(s);s.start();
  }
  return {enable,play,silence};
})();
function logLine(message,clear=false){
  if(isMatch){
    const rows=$('log').children;
    for(let i=rows.length-1;i>0;i--){
      const value=clear?'':rows[i-1].textContent;
      if(rows[i].textContent!==value)rows[i].textContent=value;
    }
    rows[0].textContent=message;return;
  }
  if(clear)$('log').replaceChildren();
  const li=document.createElement('li');li.textContent=message;
  $('log').prepend(li);
  while($('log').childElementCount>5)$('log').lastChild.remove();
}
function status(){
  if(isStudy)return;
  if(isCast)return show.status();
  if(isMatch){
    const {job:j,state,record}=show;
    for(const [i,k] of ['aulus','cassius'].entries()){
      $(k).classList.toggle('active',j.side===i);
      const p=state.players[i],cell=$(i?'blue':'red');
      const text=p.alive?p.hp+' HP · '+p.ap+' AP · '+p.cf+' CF':'Fallen';
      const key=text+p.shield+(isLast?String(p.R)+p.mask+p.hpByLoc.rarm:'');
      if(cell.dataset.value!==key){
        cell.dataset.value=key;
        const [,v,h]=cell.children;
        if(v.textContent!==text)v.textContent=text;
        const guard=isLast?(!p.alive?'Both arms lost':i?'Gladius · No legs':p.R?'Axe · One arm':'Empty hand'):p.L?'Shield · '+p.shield:'No shield';
        if(h.textContent!==guard)h.textContent=guard;
        if(isLast){
          const loc=p.hpByLoc;
          cell.lastElementChild.textContent=p.alive?'Right arm · '+loc.rarm+' HP':'Head '+loc.head+' · Chest '+loc.chest;
        }
      }
    }
    if(chosen.label!==chosen.name+chosen.stand+chosen.backing)select(chosen);
    const label=j.type==='end'?romans[j.side]+' wins · '+record.turns+' turns':
      'Turn '+state.turn+' · '+romans[j.side]+' · CPU duel '+record.seed;
    if($('pending').textContent!==label)$('pending').textContent=label;
    return;
  }
  const j=show.job,m=show.manual;
  for(const [i,k] of ['aulus','cassius'].entries())$(k).classList.toggle('active',j.type==='attack'&&j.side===i);
  $('pending').textContent=m?'Up next · '+(m.type==='attack'?romans[m.who]+' strikes':m.who.name+' · '+({offer:'Elixir',stone:'Stone',cheer:'Cheer'})[m.type]):
    j.fan?j.fan.name+' · '+(j.type==='cheer'?'Leading the crowd':j.type==='stone'?'Stone throw':'Health Elixir'):
    'Tap a fighter’s name to cue an attack.';
}
function select(f){
  chosen=f;f.label=f.name+f.stand+f.backing;
  $('patron').textContent=f.name;
  $('loyalty').innerHTML='<b style="background:'+f.color+'"></b>'+f.stand+' · '+(isMatch?f.backing:'Backs '+romans[f.side]);
  if(isMatch){changed=true;return}
  $('offer').title='Toss a Health Elixir to '+romans[f.side];
  $('stone').title='Hurl a stone at '+romans[1-f.side];
  changed=true;
}
function shift(n){
  select(house.people[(chosen.k+n+32)%32]);if(cam.tz>1){const z=cam.tz;ringside(false);focus(chosen.x,chosen.y,z)}
}
function toggleNight(on){
  settings.night=on;press('sunny',!on);press('dark',on);
  document.body.classList.toggle('night',on);changed=true;
}
function pause(on){
  settings.paused=on;icon('run',on?'play':'pause');$('run').setAttribute('aria-label',on?'Play':'Pause');
  if(on)sound.silence();changed=true;
}
function cue(type,who){
  if(!loaded)return;
  if(isGallery){show.stepActor(who?1:-1);return}
  if(isStudy){show.selectPose(who,show.mask);return}
  if(isMatch){ringside(true);return}
  pause(false);show.cue(type,who);
  if(cam.tz>1&&!cam.follow)ringside(true);
}
function focus(x,y,z,instant=false){
  if(hover&&(cam.z!==z||cam.x!==x||cam.y!==y)){hover=null;$('tip').hidden=true}
  const a=WIDTH/2,b=HEIGHT/2;
  cam.tz=clamp(z,1,4.5);
  cam.tx=clamp(x,a/cam.tz,2*a-a/cam.tz);
  cam.ty=clamp(y,b/cam.tz,2*b-b/cam.tz);
  if(instant||reduced){cam.x=cam.tx;cam.y=cam.ty;cam.z=cam.tz}
  if($('ringside').getAttribute('aria-pressed')!==String(cam.follow))press('ringside',cam.follow);changed=true;
}
function ringside(on){
  cam.follow=on;
  if(on&&isGallery&&show.studyView){
    const {x,y,z}=show.studyView;focus(x,y,z);
  }else if(on&&isCast&&show.job)show.center();
  else focus(CX,on?CY-61:HEIGHT/2,on?(isStudy?4.25:isLast?3.1:2.55):1);
  $('ringside').querySelector('span').textContent=on?'Arena':'Ringside';
  icon('ringside',on?'fit':'lens');
}
function camera(dt){
  if(cam.follow&&!isStudy&&(!settings.paused||show.now!==rendered)){
    const a=show.figure(0),b=show.figure(1),j=show.job;
    let x=(a.x+b.x)/2,y=(a.y+b.y)/2-65,z=2.55;
    if(j.fan&&show.beat<j.span-570){
      const target=j.target??j.fan.side,f=j.fan;
      x=(j.to[target].x+f.x)/2;y=(j.to[target].y+f.y)/2-87;
      z=Math.min(2.25,WIDTH/(Math.abs(f.x-j.to[target].x)+315),HEIGHT/(Math.abs(f.y-j.to[target].y)+352));
    }
    if(isCast){z=show.zoom;y+=show.offset}
    if(isLast){z=3.1;y+=10}
    focus(x,y,z);
  }
  const u=1-Math.exp(-dt*.012);
  const snap=(a,b)=>Math.abs(a-b)<.0008?b:mix(a,b,u);
  if(cam.tz!==cam.z||cam.tx!==cam.x||cam.ty!==cam.y){
    cam.z=snap(cam.z,cam.tz);cam.x=snap(cam.x,cam.tx);cam.y=snap(cam.y,cam.ty);
    cam.x=clamp(cam.x,WIDTH*.5/cam.z,WIDTH-WIDTH*.5/cam.z);
    cam.y=clamp(cam.y,HEIGHT*.5/cam.z,HEIGHT-HEIGHT*.5/cam.z);
    changed=true;
  }
}
let presentAgain=0;
function render(){
  const c=ctx,xs=view.width/WIDTH,ys=view.height/HEIGHT;
  c.setTransform(xs,0,0,ys,0,0);
  const [jx,jy]=reduced?[0,0]:show.shake();
  // A short impulse on the moving layer keeps the architecture still.
  c.translate(WIDTH*.5,HEIGHT*.5);
  c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  house.draw(c,show.now,settings.night,chosen,hover,cam);
  c.translate(jx*.55,jy*.55);show.draw(c,settings.night);
  if(c.gpu)c.end();
  // A paused WebKit compositor can present the previous backing store after
  // a resize or a single step. Resubmit briefly without advancing the animation.
  presentAgain=c.gpu&&settings.paused?(changed?2:Math.max(0,presentAgain-1)):0;
  rendered=show.now;changed=false;
}
function resize(){
  const rect=view.getBoundingClientRect();
  const width=Math.round(Math.min(1920,rect.width*clamp(devicePixelRatio||1,Math.min(1.72,1152/rect.width),2.5)));
  if(width>0&&width!==view.width){
    view.width=width;view.height=Math.round(width*HEIGHT/WIDTH);changed=true;
  }
}
function controls(){
  const click=(k,fn)=>$(k).addEventListener('click',fn);
  if(isStudy)show.controls();
  else if(isMatch){
    document.body.classList.add('matchmode');
    for(let i=0;i<5;i++)$('log').append(document.createElement('li'));
    for(const [i,id] of ['red','blue'].entries()){
      $(id).innerHTML='<b>'+romans[i]+'</b><span></span><small></small>';
    }
    document.querySelector('h1 span').textContent='Duel';
    document.querySelector('.actions').hidden=true;
    document.querySelector('.match').hidden=false;
    document.querySelector('.painting .eyebrow').textContent='Roma  ◆  32 spectators';
    $('replay').title='Replay this bout (R)';$('replay').setAttribute('aria-label','Replay this bout');
    $('aulus').title=$('cassius').title='Watch from ringside';
    $('new').disabled=true;
    const menu=document.querySelector('.manage');
    if(isCast)show.controls();
    else if(isLast){
      for(const id of ['red','blue'])$(id).append(document.createElement('small'));
      document.querySelector('h1 span').textContent='Last arm';
      document.querySelector('.painting h2').textContent='Last arm';
      document.querySelector('.hint').textContent='Both fighters start injured.';
      $('new').textContent='Last blow';
      menu.querySelector('a').outerHTML='<a href="?limbs">Fighter study</a><a class="wide" href="?">Return to full kits</a>';
      click('new',()=>show.lastBlow());
    }else{
      menu.insertAdjacentHTML('beforeend','<a href="?lastarm&view=ringside">Last arm duel</a><a href="?limbs">Fighter study</a><a class="wide" href="?cast=0&amp;view=ringside">Injured cast</a>');
    }
    if(!isCast&&!isLast)click('new',async()=>{
      const button=$('new'),list=[...games.keys()],id=list[(list.indexOf(show.record.seed)+1)%list.length];
      button.disabled=true;button.textContent='Preparing…';
      try{
        const record=await playRoma(id);
        show.verify(record);
        await sprites.choose(record.seed);
        show.setGame(record);sound.silence();show.reset();lastTime=null;pause(false);
      }catch(err){
        console.warn(err);logLine('New bout unavailable. Replay is still available.');
      }finally{button.textContent='New bout';button.disabled=false}
    });
  }else{
    $('pending').insertAdjacentHTML('afterend','<a class="return" href="?">Return to the CPU duel</a>');
  }
  timing.setup();
  click('sunny',()=>toggleNight(false));click('dark',()=>toggleNight(true));
  click('sound',async()=>{
    settings.sound=!settings.sound;
    try{
      if(settings.sound)await sound.enable();else sound.silence();
    }catch(e){settings.sound=false;logLine('This browser could not play the effects.')}
    press('sound',settings.sound);icon('sound',settings.sound?'audio':'mute');
    if(settings.sound)sound.play('cheer',.24);
  });
  if(!isStudy){click('prev',()=>shift(-1));click('forward',()=>shift(1))}
  for(const key of ['offer','stone','cheer'])click(key,()=>cue(key,chosen));
  click('aulus',()=>cue('attack',0));click('cassius',()=>cue('attack',1));
  click('run',()=>pause(!settings.paused));
  click('replay',()=>{if(!loaded)return;sound.silence();show.reset();pause(false)});
  click('step',()=>{if(!loaded)return;pause(true);show.advance(1000/30);changed=true});
  click('speed',()=>{
    const v=[1,.5,.25];settings.speed=v[(v.indexOf(settings.speed)+1)%v.length];
    $('speed').textContent=settings.speed+'×';
  });
  click('ringside',()=>ringside(!cam.follow));click('fitview',()=>ringside(false));
  function detach(){if(!cam.follow)return;cam.follow=false;$('ringside').querySelector('span').textContent='Ringside';icon('ringside','lens')}
  click('more',()=>{detach();focus(cam.tx,cam.ty,cam.tz*1.4)});
  click('less',()=>{detach();focus(cam.tx,cam.ty,cam.tz/1.4)});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
    const k=({Space:'run',KeyS:'speed',KeyA:'aulus',KeyC:'cassius',KeyZ:'ringside',Period:'step',KeyR:'replay',Escape:'fitview',KeyN:settings.night?'sunny':'dark',ArrowRight:'forward',ArrowLeft:'prev'})[e.code];
    if(k){e.preventDefault();if(!e.repeat||k==='step')$(k).click()}
  });
  const pointers=new Map();
  const pt=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.left)/r.width*WIDTH,(e.clientY-r.top)/r.height*HEIGHT]};
  const world=([x,y])=>[cam.x+(x-WIDTH*.5)/cam.z,cam.y+(y-HEIGHT*.5)/cam.z];
  let hoverAfter=0,tipLimit=0;
  function zoom(point,z){
    hoverAfter=performance.now()+110;
    const [x,y]=world(point);z=clamp(z,1,4.5);
    detach();focus(x-(point[0]-WIDTH/2)/z,y-(point[1]-HEIGHT/2)/z,z,true);
  }
  view.addEventListener('wheel',e=>{e.preventDefault();zoom(pt(e),cam.z*Math.exp(-clamp(e.deltaY,-120,120)*.0022))},{passive:false});
  let origin=null,pinch=null,dragging=false;
  const sep=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  view.onpointerdown=e=>{
    if(!loaded)return;
    pointers.set(e.pointerId,pt(e));view.setPointerCapture(e.pointerId);
    if(pointers.size===1){origin=[...pt(e),cam.x,cam.y];dragging=false}
    if(pointers.size===2){
      const [a,b]=[...pointers.values()];dragging=true;
      pinch=[cam.z,Math.max(1,sep()),world([(a[0]+b[0])/2,(a[1]+b[1])/2])];
    }
    hideTip();
  };
  function hideTip(){if(hover){changed=true;hover=null}$('tip').hidden=true}
  view.onpointerleave=hideTip;
  view.onpointermove=e=>{
    const a=pt(e);
    if(pointers.has(e.pointerId)){
      pointers.set(e.pointerId,a);
      if(pointers.size===2){
        const [u,v]=[...pointers.values()],z=clamp(pinch[0]*sep()/pinch[1],1,4.5);
        detach();focus(pinch[2][0]-(u[0]+v[0]-WIDTH)/(2*z),pinch[2][1]-(u[1]+v[1]-HEIGHT)/(2*z),z,true);
      }else if(pointers.size===1&&origin){
        const [x,y,cx,cy]=origin;
        if(Math.hypot(a[0]-x,a[1]-y)>7)dragging=true;
        if(dragging){detach();focus(cx+(x-a[0])/cam.z,cy+(y-a[1])/cam.z,cam.z,true)}
      }
    }else {
      if(performance.now()<hoverAfter)return;
      const f=house.pick(...world(a));if(hover!==f)changed=true;hover=f;
      view.style.cursor=f?'pointer':cam.z>1?'grab':'default';
      const tip=$('tip');tip.hidden=!f;
      if(f){
        const label=f.name+'  ·  '+(romans[f.side]||'Neutral');
        if(tip.textContent!==label){
          tip.textContent=label;
          tipLimit=view.clientWidth-tip.offsetWidth-3;
        }
        tip.style.transform='translate3d('+clamp(e.offsetX+10,3,tipLimit)+'px,'+Math.max(0,e.offsetY-43)+'px,0)';
      }
    }
  };
  view.onpointerup=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);origin=null;
    if(pointers.size===1){
      origin=[...pointers.values().next().value,cam.x,cam.y];
      dragging=true;
    }
    if(!dragging){
      if(isStudy){ringside(true);return}
      const [x,y]=world(pt(e)),f=house.pick(x,y);
      if(f)select(f);
      else if(Math.abs(x-755)<76&&y<142)house.react('hail',show.now);
      else for(const i of [0,1]){
        const p=show.figure(i);
        if(Math.abs(x-p.x)<55&&y>p.y-HUMAN&&y<p.y+10)cue('attack',i);
      }
      changed=true;
    }
  };
  view.onpointercancel=e=>{pointers.delete(e.pointerId);origin=null;dragging=true};
}
let lastTime=null;
function tick(t){
  const dt=lastTime===null?0:Math.min(80,t-lastTime);lastTime=t;
  if(loaded&&active&&!lost){
    if(!settings.paused)show.advance(dt*settings.speed);
    timing.tick(t);camera(dt);

    if(changed||presentAgain||show.now-rendered>=14)render();
  }
  requestAnimationFrame(tick);
}
function warm(){if(ctx.gpu)house.prewarm(ctx)}
let lost=false;
view.addEventListener('webglcontextlost',event=>{
  event.preventDefault();lost=true;sprites.invalidate();sound.silence();
  $('loader').querySelector('span').textContent='Restoring the arena…';$('loader').hidden=false;
});
view.addEventListener('webglcontextrestored',async()=>{
  if(!loaded){location.reload();return}
  try{
    ctx=makeSurface(view);
    warm();await sprites.restore();
    lost=false;lastTime=null;changed=true;render();$('loader').hidden=true;
  }catch(e){
    console.error(e);$('loader').querySelector('span').textContent='Unable to restore the arena. Reload to try again.';
  }
});
async function boot(){
  icons();controls();select(chosen);resize();
  new ResizeObserver(resize).observe(view);
  document.addEventListener('visibilitychange',()=>{
    active=!document.hidden;lastTime=null;changed=true;if(!active)sound.silence();
  });
  try{
    if(isMatch)await show.load();
    await Promise.all([house.setup(),show.init(logLine,status,sound.play),RomaFans.ready,RomaBox.ready]);
    if(isMatch)$('new').disabled=false;
    const query=new URLSearchParams(location.search);
    if(query.get('view')==='stands'){
      select(isMatch?house.people.find(f=>f.s===6||f.s===7):house.people[30]);
      focus(353,768,2.36,true);
    }
    if(query.get('light')==='night')toggleNight(true);
    loaded=true;if(!lost){warm();render();$('loader').hidden=true}
    if(reduced)pause(true);
    if(isStudy||query.get('view')==='ringside')ringside(true);
    if(isCast&&query.has('finish')){show.jump();if(reduced)pause(true)}
    if(isLast&&query.has('finish')){show.lastBlow();if(reduced)pause(true)}
    requestAnimationFrame(tick);
  }catch(e){console.error(e);$('loader').innerHTML='<strong>Roma</strong><span>Unable to load the arena. Reload to try again.</span>'}
}
boot();
