/* first-play.js — the lead's check of module 450 (review of wip/claude-zoom18a, section 10.5). Not a test of the game.
   Plays real turns of the practice duel with two bears against the computer and zooms at random all the time: wheel and two fingers, in, out and both in
   one gesture, while the view still glides after a move, before the coin, while aiming, with the panels rebuilt, a line in the log, the pointer moving or
   the page hidden in the middle, during the computer's turn, and in both orientations of the screen. The module's own test has fixed sequences.
   It asks two things about every step that 450 lays from its copy, without using the module's own key or notes:
     1  IS THE COPY STALE? A digest of the match (every plain field of every gladiator and beast, what lies on the sand, the marked tiles, phase, action,
        log, dice) is taken whenever the board is painted, and it goes with the picture through every copy. A laid step whose copy was painted from another
        state is counted, with the names of the fields.
     2  IS IT IN ITS PLACE? Some of the laid steps are kept (120 x 120). Once the view rests, the same view is painted anew and compared: the share of the
        picture that differs strongly. Softness gives up to about 0.03; a picture out of place 0.2 and more.
   And after every gesture: the picture at rest against a paint of everything, every pixel (share that differs by more than 24 of 255).
     node first-play.js             C9=<commit> (default: the commit named in c9.txt beside this file) or C9DIR=<checkout> · SEED=1 · TURNS=5 · SCREEN=ipad|mac
     The first page has 450 on, the second its kill switch (the control: what the shipped page shows in questions 2 and 3). */
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const E=process.env,SHA=E.C9||fs.readFileSync(__dirname+'/c9.txt','utf8').trim(),SEED=+(E.SEED||1),TURNS=+(E.TURNS||5),WK=E.PW_BROWSER==='webkit';
let WT=E.C9DIR;
if(!WT){WT=path.join(os.tmpdir(),'c9-'+SHA.slice(0,8));
  if(!fs.existsSync(WT+'/flavius-arena.html')){execSync(`git fetch -q --depth 1 origin ${SHA}`,{stdio:'inherit'});execSync(`git worktree add -q --detach "${WT}" FETCH_HEAD`,{stdio:'inherit'})}}
const {chromium}=require(WT+'/tools/tests/_browser'),T=require(WT+'/tools/tests/_wait');
const SCREENS={ipad:[{width:820,height:1180},{width:1180,height:820},2,true],mac:[{width:1440,height:900},{width:1100,height:860},2,false]},sc=SCREENS[E.SCREEN||'ipad'];

/* ---- in the page, once ---- */
const SETUP=()=>{
  const G=window.__P={};
  const st=First450.stats,w=Wide447.stats,q=WK445.stats;
  const plain=(o,deep,pre,out)=>{for(const k in o){const v=o[k];if(v===null||v===undefined||typeof v==='string'||typeof v==='number'||typeof v==='boolean')out[pre+k]=v;
    else if(deep>0&&typeof v==='object'&&!(v instanceof Node))plain(v,deep-1,pre+k+'.',out)}};
  G.digest=()=>{const o={turn:S.turnNo,seat:S.cur,phase:S.phase,mode:S.mode,rot:ROT89.k,stands:STANDS,w:cv.width,h:cv.height,log:S.logLines.length,dice:RNG?.s,
      marked:[...HL].map(([k,h])=>k+h.t).sort().join(),hover:hoverTile?hoverTile.r+','+hoverTile.c:''};
    S.players.forEach((p,i)=>plain(p,2,'gladiator.',o['g'+i]={}));S.npcs.forEach((n,i)=>plain(n,2,'beast.',o['n'+i]={}));
    (S.floor||[]).forEach((f,i)=>plain(f,1,'floor.',o['f'+i]={}));(S.pillars||[]).forEach((f,i)=>plain(f,1,'pillar.',o['p'+i]={}));return o};
  G.diff=(a,b)=>{const out=new Set();for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];
    if(x&&typeof x==='object'||y&&typeof y==='object'){for(const j of new Set([...Object.keys(x||{}),...Object.keys(y||{})]))if((x||{})[j]!==(y||{})[j])out.add(j)}else if(x!==y)out.add(k)}return [...out]};
  const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=g.canvas.height=120;
  G.small=()=>{g.drawImage(cv,0,0,120,120);return g.getImageData(0,0,120,120).data};
  G.far=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>120)n++;return n/(a.length/4)};
  G.how={live:0,'450':0,'445':0,'447':0};G.stale={};G.staleSteps=0;G.kept=[];G.copies=0;G.order=0;
  /* what the canvas shows: the digest of the match when that was painted, carried along with every copy of it */
  let shown=null,c450=null,c445=null,c447=null,v450=st.views,v445=q.views||0,n447=w.near,glide=[0,0],keep=0,how='live';
  const layers=drawLayers93;
  drawLayers93=function(){
    if(st.views>v450){v450=st.views;c450=shown;G.copies++}
    if((q.views||0)>v445){v445=q.views;c445=shown}
    if(w.near>n447){n447=w.near;c447=shown}
    const a=st.steps,b=w.blits,c=q.blits;const r=layers.apply(this,arguments);
    how=st.steps>a?'450':w.blits>b?'447':q.blits>c?'445':'live';G.how[how]++;
    const now=G.digest();
    if(how==='450'){
      if(!c450)G.stale['(no painted source seen)']=(G.stale['(no painted source seen)']||0)+1;
      else{const d=G.diff(c450,now);if(d.length){G.staleSteps++;for(const k of d)G.stale[k]=(G.stale[k]||0)+1}}
      shown=c450||now;
    }else shown=how==='live'?now:how==='445'?(c445||now):(c447||now);
    return r;
  };
  const paint=draw;
  draw=function(){const from=[CAM.fr,CAM.fc],n=G.how['450'];const r=paint.apply(this,arguments);
    if(G.how['450']>n&&G.keeping&&G.kept.length<G.keeping&&G.rnd()<.5)G.kept.push({z:CAM.z,from,tw:TW,ox:OX,oy:OY,px:G.small(),dig:G.digest()});
    if(G.trail)G.trail.push([how,Z100.force?'R':'-',+(CAM.z||1).toFixed(2),CAM.raf?'glide':'-',Z100.st?'due':'-',Z101.raf?'step':'-',Z101.stale]);return r};
  draw();
};

/* ---- one stretch of play ---- */
const PLAY=async([seed,turns])=>{
  const G=__P,frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now(),idle=ms=>new Promise(r=>setTimeout(r,ms));
  let s=seed>>>0;const rnd=G.rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},int=n=>Math.floor(rnd()*n),pick=a=>a[int(a.length)];
  const out={gestures:0,steps:0,rest:[],far:[],skipped:0,turns:0,moves:0,attacks:0,ops:{}},op=k=>{out.ops[k]=(out.ops[k]||0)+1;if(G.trail)G.trail.push('* '+k)};out.odd=[];
  const shut=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  const moving=()=>!!(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active());
  const quiet=async()=>{const t=time();let calm=0;while(time()-t<9000&&calm<8){await frame();calm=moving()?0:calm+1}};
  const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
  const touch=(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)};
  const hover=()=>{const b=cv.getBoundingClientRect(),x=b.left+rnd()*b.width,y=b.top+rnd()*b.height;for(const t of ['pointermove','mousemove'])cv.dispatchEvent(new (t==='pointermove'?PointerEvent:MouseEvent)(t,{bubbles:true,clientX:x,clientY:y,pointerType:'mouse'}))};
  const mine=()=>S&&!S.over&&humanTurn()&&!S.busy;
  /* things that may happen in the middle of a zoom */
  const middle=()=>{const k=rnd();
    if(k<.10){op('panels rebuilt');render()}
    else if(k<.14&&mine()){op('a line in the log');log('·')}
    else if(k<.26){op('pointer moved');hover()}
    else if(k<.28){op('page hidden and back');Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}
    else if(k<.32&&mine()&&S.phase==='action'){op('another action chosen');const a=attackSources(cur())[0];S.mode=S.mode==='move'&&a?'atk'+a.arm+(a.thr?'T':''):'move';render();if(rnd()<.5)draw()}
  };
  const gesture=async()=>{
    out.gestures++;const kind=int(5),fingers=rnd()<.35;let d=140;
    if(fingers){op('two fingers');cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));touch('touchstart',d)}else op('wheel');
    const n=2+int(10);let dir=kind<3?1:-1;
    for(let i=0;i<n;i++){
      if(kind===2||kind===4){if(rnd()<.25)dir=-dir}
      if(fingers){d=Math.max(20,d*(dir>0?1.02+rnd()*.12:.98-rnd()*.12));touch('touchmove',d)}else wheel(dir>0?-(40+int(90)):40+int(90));
      out.steps++;for(let k=int(3);k>=0;k--)await frame();
      if(rnd()<.35)middle();
      if(rnd()<.06){for(let k=int(14);k>0;k--)await frame()}   /* a hand that rests for a moment: the sharp picture may begin */
    }
    if(fingers)touch('touchend',0);
  };
  /* the kept steps against the same view painted anew, and the picture at rest against a paint of everything */
  const check=async()=>{
    if(S.busy||!S||S.over)return G.kept.length=0;
    const sp=SPEED;SPEED='pause';await quiet();if(S.busy){SPEED=sp;return G.kept.length=0}
    const W=cv.width,H=cv.height,read=()=>ctx.getImageData(0,0,W,H).data,trail=G.trail||[];G.trail=null;
    const cmp=(a,b)=>{let n=0,x0=W,y0=H,x1=-1,y1=-1;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>24){n++;const q=i/4,x=q%W,y=(q-x)/W;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {n:+(n/(a.length/4)).toFixed(5),box:n?[x0,y0,x1,y1]:null}};
    const a=read();draw();const p=read();Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}const b=read();Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}const c=read();
    const e=cmp(a,b);out.rest.push(e.n);
    if(e.n>.0005)out.odd.push({share:e.n,box:e.box,of:[W,H],plainPaint:cmp(a,p).n,fullTwice:cmp(b,c).n,z:+(CAM.z||1).toFixed(2),phase:S.phase,mode:S.mode,trail:trail.slice(-14).map(v=>Array.isArray(v)?v.join(' '):v)});
    if(G.kept.length){const now=[CAM.z,CAM.fr,CAM.fc,S.zoomIn];
      for(const f of G.kept){
        if(G.diff(f.dig,G.digest()).some(k=>k!=='hover')){out.skipped++;continue}
        CAM.z=f.z;[CAM.fr,CAM.fc]=f.from;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}
        if(Math.abs(f.ox-OX)+Math.abs(f.oy-OY)>1||Math.abs(f.tw-TW)>.01){out.skipped++;continue}
        out.far.push(+G.far(f.px,G.small()).toFixed(4));
      }
      [CAM.z,CAM.fr,CAM.fc,S.zoomIn]=now;draw();await quiet()}
    G.kept.length=0;SPEED=sp;
  };
  const zoomAbout=async(n,compare)=>{for(let i=0;i<n;i++){G.keeping=compare?4:0;G.kept.length=0;G.trail=compare?[]:null;await gesture();if(compare){G.keeping=0;await check()}else if(rnd()<.3)await quiet()}G.keeping=0};
  const settle=async ms=>{const t=time();while(S.busy&&time()-t<ms){shut();if(rnd()<.12)await gesture();else await frame()}};
  const t0=time();
  for(let k=0;k<turns&&!S.over&&time()-t0<600000;k++){
    SPEED='fast';for(let i=0;i<4000&&!S.over&&!(humanTurn()&&!S.busy&&['choice','action'].includes(S.phase));i++){shut();if(rnd()<.015){op('while the computer plays');await gesture()}else await frame()}
    if(S.over)break;out.turns++;SPEED='normal';
    await zoomAbout(1+int(2),true);                                       /* before the coin */
    if(S.phase==='choice'){takeChoice(cur(),'coin');for(let i=0;i<400&&(S.busy||CUR_MODAL||S.phase!=='action');i++){shut();if(rnd()<.04)await gesture();else await frame()}}
    for(let j=0;j<2+int(3)&&!S.over&&mine()&&S.phase==='action';j++){
      const me=cur();S.mode='move';render();
      const go=[...HL].filter(([,h])=>h.t==='move').map(([q])=>[Math.floor(q/N),q%N]);
      if(go.length&&rnd()<.75){const t=pick(go);out.moves++;onTile(t[0],t[1]);for(let i=int(20);i>0;i--)await frame();await gesture();await settle(9000);await zoomAbout(1+int(2),true)}
      if(S.over||!mine()||S.phase!=='action')break;
      const a=attackSources(me)[0];
      if(a){S.mode='atk'+a.arm+(a.thr?'T':'');render();draw();await zoomAbout(1,true);
        const hit=[...HL].filter(([,h])=>h.t==='atk').map(([q])=>[Math.floor(q/N),q%N]);
        if(hit.length&&mine()&&me.attacks<1&&S.mode!=='move'){const t=pick(hit);out.attacks++;onTile(t[0],t[1]);await settle(9000);shut()}
        if(mine()&&S.phase==='action'){S.mode='move';render()}}
      await zoomAbout(1,true);
    }
    for(let i=0;i<300&&(S.busy||CUR_MODAL);i++){shut();await frame()}
    if(!S.over&&mine()&&S.phase==='action'){op('turn ended');const n=S.turnNo+'|'+S.cur,b=document.querySelector('[data-act="end"]');if(b)b.click();for(let i=0;i<40&&S.turnNo+'|'+S.cur===n&&!S.busy;i++)await frame();if(!S.over&&mine()&&S.phase==='action'&&S.turnNo+'|'+S.cur===n){shut();endTurn()}await idle(30)}
  }
  out.how={...G.how};out.copies=G.copies;out.staleSteps=G.staleSteps;out.stale={...G.stale};out.over=!!S.over;out.waits=First450.stats.waits;out.errors=LAYERS93.orderErr;out.ms=Math.round(time()-t0);
  return out;
};

(async()=>{
  console.log(`REPORT first-play · page of ${SHA.slice(0,8)} · engine ${E.PW_BROWSER||'chromium'}${WK?'':', Safari path forced'} · ${E.SCREEN||'ipad'} · seed ${SEED} · ${TURNS} turns a page`);
  const browser=await chromium.launch(),errs=[];
  try{
    const url=await require(WT+'/tools/perf95/serve')(WT+'/flavius-arena.html');
    for(const [name,off] of [['450 on     ',0],['kill switch',1]]){
      const cx=await browser.newContext({viewport:sc[0],deviceScaleFactor:sc[2],hasTouch:sc[3],isMobile:sc[3]&&!WK});const p=await cx.newPage();p.setDefaultTimeout(900000);
      p.on('pageerror',e=>errs.push(name+': '+e.message));
      await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},{...(WK?{}:{flavius_v107safariforce:'1'}),...(off?{flavius_first450off:'1'}:{})});
      await T.boot(p,{seed:444+SEED});await p.goto(url,{timeout:180000});await T.ready(p,120000);
      await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);menuShow();playNowMenu()});
      await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();await p.check('#duel439beasts');await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
      if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase)&&performance.now()-CURTAIN.t0>CURTAIN.dur+200,null,90000))throw new Error('no practice match');
      await p.evaluate(SETUP);
      const all=[];const half=Math.max(1,Math.ceil(TURNS/2));
      all.push(await p.evaluate(PLAY,[SEED*1000+1,half]));
      if(!all[0].over&&TURNS-half>0){await p.setViewportSize(sc[1]);await p.waitForTimeout(700);all.push(await p.evaluate(PLAY,[SEED*1000+2,TURNS-half]))}
      const r=all[all.length-1],sum=k=>all.reduce((n,x)=>n+x[k],0),far=all.flatMap(x=>x.far).sort((a,b)=>b-a),rest=all.flatMap(x=>x.rest).sort((a,b)=>b-a);
      console.log(`${name} · ${sum('turns')} own turns, ${sum('moves')} moves, ${sum('attacks')} attacks${r.over?', the match ended':''} · ${sum('gestures')} zooms, ${sum('steps')} steps · ${Math.round(sum('ms')/1000)} s`);
      console.log(`   passes: painted live ${r.how.live} · laid by 450 ${r.how['450']}, by 445 ${r.how['445']}, by 447 ${r.how['447']} · copies 450 took ${r.copies} · resting frames that waited for the glide ${r.waits}`);
      console.log(`   1 stale: ${r.staleSteps} of ${r.how['450']} laid steps show another state of the match${Object.keys(r.stale).length?' · fields '+JSON.stringify(r.stale):''}`);
      console.log(`   2 in place: ${far.length} laid steps compared (${sum('skipped')} skipped, the match had moved on) · strongest differences ${far.slice(0,6).join(' ')||'-'} · over 0.05: ${far.filter(v=>v>.05).length}`);
      console.log(`   3 at rest against a paint of everything: ${rest.length} zooms · largest shares of pixels that differ by more than 24: ${rest.slice(0,6).join(' ')} · without such a pixel ${rest.filter(v=>v===0).length}`);
      for(const o of all.flatMap(x=>x.odd).slice(0,5))console.log('   odd at rest: '+JSON.stringify(o));
      console.log(`   what happened: ${JSON.stringify(all.reduce((o,x)=>{for(const k in x.ops)o[k]=(o[k]||0)+x.ops[k];return o},{}))} · layer order errors ${r.errors||0}`);
      await cx.close();
    }
    console.log('ERRS '+JSON.stringify(errs));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
