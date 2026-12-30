// One reversible test loop, alternating a fighter and two stands. The numbers
// count completed calls to render(), not refresh callbacks or GPU scan-out.
// Each interval includes work and browser scheduling up to the next tick.
const timing=(()=>{
  let active=false,prev=0,n=0,lastPaint,restore,intervals=[];
  function setup(){
    $('meter').onclick=()=>{
      if(active){finish(false);return}
      if(!loaded||lost)return;
      restore={...cam,paused:settings.paused,speed:settings.speed};
      $('timing').hidden=true;
      press('meter',true);$('meter').textContent='Stop';
      intervals=[];n=0;prev=0;active=true;
      pause(false);settings.speed=1;$('speed').textContent='1×';
      ringside(false);focus(WIDTH/2,HEIGHT/2,1,true);
    };
    $('close').onclick=()=>{$('timing').hidden=true};
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)finish(false)});
    for(const ev of ['wheel','pointerdown','keydown'])document.addEventListener(ev,e=>{
      if(active&&!$('meter').contains(e.target))finish(false);
    },true);
  }
  function finish(done){
    active=false;press('meter',false);$('meter').textContent='Test zoom';
    pause(restore.paused);settings.speed=restore.speed;$('speed').textContent=settings.speed+'×';
    ringside(restore.follow);focus(restore.tx,restore.ty,restore.tz,true);
    if(!done||!intervals.length)return;
    const ms=intervals.reduce((a,b)=>a+b,0),s=intervals.sort((a,b)=>a-b);
    const fps=(1000*s.length/ms).toFixed(1);
    $('timing').querySelector('strong').textContent=fps+' draws/s  ·  '+(ctx.gpu?'WebGL':'Canvas')+' '+view.width+'×'+view.height;
    $('timing').querySelector('span').textContent=s[Math.ceil(s.length*.95)-1].toFixed(1)+' ms p95  ·  '+s.filter(t=>t>50).length+' / '+s.length+' over 50 ms';
    $('timing').hidden=false;
  }
  function tick(){
    if(!active)return;
    const now=performance.now();
    if(n===0)prev=now;
    else if(paintCount!==lastPaint){intervals.push(now-prev);prev=now}
    lastPaint=paintCount;
    if(n===180){finish(true);return}
    const [x,y]=[[.5,.54],[.24,.73],[.76,.29]][Math.floor(n/60)];
    const z=1+2.43*Math.sin((n%60)*Math.PI/60)**2;
    focus(WIDTH*(x+(.5-x)/z),HEIGHT*(y+(.5-y)/z),z,true);
    n++;
  }
  return {setup,tick,cancel(){if(active)finish(false)}};
})();
