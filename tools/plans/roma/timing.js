// One reversible test loop, alternating a fighter and two stands. The numbers
// are observed frame intervals, including browser scheduling, during animation.
const timing=(()=>{
  let active=false,prev=0,n=0,restore,intervals=[];
  function setup(){
    $('meter').onclick=()=>{
      if(active){finish(false);return}
      if(!loaded)return;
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
    if(!done)return;
    const ms=intervals.reduce((a,b)=>a+b,0),s=intervals.sort((a,b)=>a-b);
    const fps=(1000*s.length/ms).toFixed(1);
    $('timing').querySelector('strong').textContent='Zoom  ·  '+fps+' fps';
    $('timing').querySelector('span').textContent=s[Math.ceil(s.length*.95)-1].toFixed(1)+' ms p95  ·  '+s.filter(t=>t>50).length+' of '+s.length+' frames over 50 ms';
    $('timing').hidden=false;
  }
  function tick(){
    if(!active)return;
    const now=performance.now();
    if(n>0)intervals.push(now-prev);
    prev=now;
    if(n===180){finish(true);return}
    const [x,y]=[[.5,.54],[.24,.73],[.76,.29]][Math.floor(n/60)];
    const z=1+2.43*Math.sin((n%60)*Math.PI/60)**2;
    focus(WIDTH*(x+(.5-x)/z),HEIGHT*(y+(.5-y)/z),z,true);
    n++;
  }
  return {setup,tick};
})();
