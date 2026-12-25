// Is E15's stored scenery ever out of date (REPORT 3.6)? Its key says when a picture may still be used. Here a match of eight computer players runs at normal speed, and every 0.6 s the
// four scenery layers are painted again at the home scale and compared, pixel by pixel, with the FIRST picture that had the same key. Any difference is something the key has missed.
// The crowd moves all the time (that is why E15 paints its picture when a zoom begins), so here every spectator holds one pose; how many had changed theirs is counted.
// KILL=1: after 15 s a spear hits a spectator, who is then carried off. E15 must stand aside for that time; what changes on the stands meanwhile is printed.
//   EXP=e1-amph.js,…,e15-back.js,e3-wide.js,… node back-fresh.cjs <page> [screens]     SECS=90 · EV=familia, SPECT=auto (default) · OUT=<folder>: a picture of each difference (first | now) · PW_BROWSER=webkit
process.env.EV=process.env.EV||'familia';process.env.SPECT=process.env.SPECT||'auto'; /* with the crowd a match from the menu has */
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),SECS=+(E.SECS||90);
const RUN=async([m,ms,kill])=>{const G=__G,close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};if(!window.E15)throw new Error('E15 is not loaded');
  while(CUR_MODAL){close();await G.idle(120)}try{menuHide()}catch{}SETTINGS.briefing=false;SETTINGS.rulePops=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  const seats=m.seats.map((s,i)=>i?s:{...s,cpu:false});startEvent({...m,seats});SPEED='normal';const closer=setInterval(close,300);
  for(let i=0;i<900&&!(S&&S.phase==='choice'&&humanTurn());i++)await G.idle(100);await G.home();for(let i=0;i<60&&!E3.state().border;i++)await G.idle(150);
  S.players[0].cpu=true;await takeChoice(cur(),'coin');endTurn();
  const pose=()=>{const now=performance.now();return S.spect.map(p=>(p._cu92>now?p._cp92:0)+(stand100Is(p,now)?'s':''))},base=look91;look91=function(){const o=base.apply(this,arguments);o.up=0;o.st=0;o.mood=2;POSE101.set(arguments[0].id,{up:0,st:0}) /* his flag follows that table (321) */;return o};
  const copy=c=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0);return k.getContext('2d').getImageData(0,0,c.width,c.height)};
  const diff=(R,N)=>{const A=R.data,B=N.data,W=N.width;let n=0,most=0,x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));if(d>most)most=d;if(d>8){n++;const p=i/4,x=p%W,y=(p-x)/W;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
    let png=null;if(n){const c=document.createElement('canvas'),x=Math.max(0,x0-30),y=Math.max(0,y0-30),w=x1-x0+60,h=y1-y0+60;c.width=2*w+10;c.height=h;const g=c.getContext('2d');g.putImageData(R,-x,-y,x,y,w,h);g.putImageData(N,w+10-x,-y,x,y,w,h);png=c.toDataURL()}return {big:n,most,box:n?[x0,y0,x1,y1]:null,png}};
  const o={dying:[],checks:0,keys:0,none:0,dead:0,podium:0,tiny:0,aside:[],bad:[],oldest:0,poses:[],seats:S.spect.length,turns:S.turnNo,border:E3.state().border},t0=G.time();let ref=null,lone=null;
  while(G.time()-t0<ms&&S&&!S.over){await G.idle(600);if(kill&&G.time()-t0>15000){kill=false;const s=S.spect.find(x=>!x.gone&&!x.human),q=S.players.find(p=>p.alive&&!p.exited);doSpear(q,s)}const b=E15.fresh();if(b&&!b.key){const img=copy(b.image);if(!lone)lone=img;else{const d=diff(lone,img);if(d.most)o.dying.push({turn:S.turnNo,at:Math.round(G.time()-t0),...d})}}else lone=null;
    if(!b||!b.key){o.none++;if(CORPSES.length)o.dead++;if(o.aside.length<8)o.aside.push([S.turnNo,CORPSES.length]);continue} /* no key: E15 stands aside and lays nothing */const img=copy(b.image),P=pose(),K=b.key+(b.podium?'|podium':'') /* E3's scenery was not ready to take Flavius's podium out: not laid past 1.05x then */;if(b.podium)o.podium++;
    if(!ref||ref.key!==K){ref={key:K,img,P,at:G.time()};o.keys++;continue}
    o.checks++;o.oldest=Math.max(o.oldest,G.time()-ref.at);o.poses.push(P.filter((x,i)=>x!==ref.P[i]).length);
    const d=diff(ref.img,img);o.tiny=Math.max(o.tiny,d.most<3?d.most:0);if(d.most>2)o.bad.push({turn:S.turnNo,at:Math.round(G.time()-t0),...d})}
  clearInterval(closer);o.turns=S.turnNo-o.turns;o.over=!!S.over;return o};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit',init:[[L.GESTURES]]});const r=await p.evaluate(RUN,[L.MATCH,SECS*1000,!!E.KILL]);
    const s=[...r.poses].sort((a,b)=>a-b);console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${L.MATCHNAME} · ${r.turns} turns${r.over?' (match over)':''}`);
    console.log(`  ${r.checks} comparisons under ${r.keys} keys (the longest ${(r.oldest/1000).toFixed(0)} s after its first picture), ${r.none} moments at which E15 stands aside (${r.dead} with a dead spectator carried off${r.none?', turn '+[...new Set(r.aside.map(a=>a[0]))].join(' and '):''}), ${r.podium} pictures with the podium still in it · different by more than 2 of 255 (the others by ${r.tiny} at most): ${r.bad.length}${r.bad.length?' '+JSON.stringify(r.bad.slice(0,6),(k,v)=>k==='png'?undefined:v):''}`);
    if(E.KILL||r.dying.length)console.log(`  a dead spectator on the stands: ${r.dying.length} pictures differ from the first one of that time, boxes ${JSON.stringify(r.dying.map(d=>d.box))}`);
    if(E.OUT)[...r.bad.map(d=>['bad',d]),...r.dying.map(d=>['dying',d])].forEach(([k,d])=>d.png&&L.fs.writeFileSync(path.join(E.OUT,`${engine}-${sk}-${k}-${d.at}.png`),Buffer.from(d.png.split(',')[1],'base64')));
    console.log(`  the crowd, held still for this: of ${r.seats} spectators ${s[s.length>>1]??0} (median) to ${s[s.length-1]??0} had another pose than in the first picture`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
