// Optional on-device microbenchmark. The practice floor stays still underneath
// the test layer. All three passes use the same eight cropped source views.
async function measureSoldiers(){
  const panel=$('timing'),run=$('run'),status=$('results'),surface=$('sample');
  if(run.disabled||!enabled)return;
  run.disabled=true;status.textContent='Preparing eight views…';
  await play('idle');
  const ticket=sequence;
  const units=Array.from({length:8},(_,i)=>({who:i%3,dir:i,action:'idle',
    gear:{...defaults(),helmet:i%2===0,shield:i%3===1,greaves:i>2,weapon:i<4?'gladius':'pugio'}}));
  const results=[];
  const start=performance.now.bind(performance);
  try{
    await prepare(art,units,ticket);
    if(ticket!==sequence||!panel.open)return;
    const set=[],assembly=[],rebuild=[];
    poses.clear();
    for(const u of units){
      const t=start();set.push(compose(art,u,'0'));assembly.push(start()-t);
    }
    const bytes=poses.used;
    for(const u of units){
      const t=start();
      compose(art,{...u,gear:{...u.gear,helmet:!u.gear.helmet}},'0');rebuild.push(start()-t);
    }
    surface.width=board.width;surface.height=board.height;
    const g=surface.getContext('2d');
    surface.hidden=false;
    for(const n of [2,4,8]){
      const elapsed=[],interval=[];
      status.textContent='Zoom test · '+n+' Soldiers';
      const columns=Math.min(n,surface.width>surface.height?4:2);
      const rows=Math.ceil(n/columns);
      const h=Math.min(surface.height/rows,surface.width/columns*1.48);
      let last;
      for(let j=0;j<60;j++){
        const now=await new Promise(requestAnimationFrame);
        if(ticket!==sequence||!panel.open)return;
        if(j)interval.push(now-last);
        last=now;
        const z=.73+.25*Math.cos(j*Math.PI/15);
        const t=start();
        g.clearRect(0,0,surface.width,surface.height);
        for(let i=0;i<n;i++){
          const {c,x,y,ppm}=set[i];
          const scale=h/2.32/ppm*z;
          const left=(i%columns+.5)*surface.width/columns;
          const foot=(Math.floor(i/columns)+.8)*surface.height/rows;
          g.drawImage(c,left+x*scale,foot+y*scale,c.width*scale,c.height*scale);
        }
        elapsed.push(start()-t);
      }
      results.push({n,median:percentile(elapsed,.5),p95:percentile(elapsed,.95),
        gaps:interval.filter(t=>t>50).length});
    }
    const line=(k,v)=>'<div class="row"><span>'+k+'</span><strong>'+v+'</strong></div>';
    status.innerHTML=line('8 poses',(bytes/MB).toFixed(2)+' MiB')+
      line('New / changed · median',percentile(assembly,.5)+' / '+percentile(rebuild,.5)+' ms')+
      '<p>Zoom draw time · median / p95</p>'+
      results.map(r=>line(r.n+' Soldiers',r.median+' / '+r.p95+' ms')).join('')+
      '<p>'+results.reduce((n,r)=>n+r.gaps,0)+
      ' of 177 frame intervals exceeded 50 ms. Includes browser scheduling. A displayed 0 can be below the timer resolution.</p>';
    metrics();
    return {results,bytes,assembly,rebuild};
  }catch(e){status.textContent='Test interrupted. Reload to retry.';console.error(e)}
  finally{
    surface.width=surface.height=1;surface.hidden=true;run.disabled=false;
    if(sequence===ticket)await play('idle');
  }
}
