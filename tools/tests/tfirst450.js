/* tfirst450 — 450-first: the first zoom of your own turn is laid from one copy of the board. Counted (which steps paint the scenery) and compared, never timed.
   An iPad on Safari's path, Enhanced, practice against the computer with two bears, after a real move. Four pages:
   pictures     zooming in right after the move, after the panels were rebuilt, at the rim, and with First450.all=true before coin or card and while aiming:
                hardly a step paints, and every step shows what a resting frame of the same camera shows: nothing missing, nothing out of place. The same when the panels are rebuilt in the
                middle of a zoom that began close up and then goes out: 447 takes a new picture there and has to know where 450 laid the last one
   rules        a line in the log, a wound, a beast's wound, a net or a render() ends the copy: the next step is painted, the one after it laid again · nothing
                is laid while the match is busy, when you zoom out, before coin or card and while aiming (the default, owner's 11 B); there the outline of
                the tile under the pointer follows a pointer that moves in mid-zoom, read from the pixels · the canvas is let go when the page is hidden and when the event ends
   kill switch  nearly every step after the move paints (proves that the count sees it)
   own path     Chromium's own zoom never uses it
   The match is the same in all of them.
   First of all the build order: 450 stands between 445 and 447. tools/ci/merge.sh puts a new module at the END of the list when build.sh conflicts. */
const assert=require('node:assert/strict');
const {chromium}=require('./_browser');
const T=require('./_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html'),WK=process.env.PW_BROWSER==='webkit';
{
 const list=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../build.sh'),'utf8'),at=n=>{const i=list.indexOf('src/board/'+n);assert(i>0,n+' is in build.sh');return i};
 assert(at('445-webkit.js')<at('450-first.js')&&at('450-first.js')<at('447-wide.js'),'build.sh: 450-first has to stand after 445-webkit and before 447-wide');
}
(async()=>{
 const browser=await chromium.launch(),errs=[];
 try{
  const url=await require('../perf95/serve')(page);
  const one=async(name,part,ls)=>{
   const cx=await browser.newContext({viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await cx.newPage();
   p.on('pageerror',e=>errs.push(name+': '+e.message));
   await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
   await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},ls);
   await T.boot(p,{seed:444});
   await p.goto(url,{timeout:120000});await T.ready(p);
   await p.evaluate(async()=>{
     while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
     SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);
     menuShow();playNowMenu();
   });
   await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
   await p.check('#duel439beasts');
   await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
   assert(await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000));
   assert(await T.until(p,'curtain open',()=>performance.now()-CURTAIN.t0>CURTAIN.dur+200));
   const r=await p.evaluate(async part=>{
     SPEED='pause';
     const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now(),idle=ms=>new Promise(r=>setTimeout(r,ms));
     const quiet=async()=>{const t=time();do{await frame()}while(time()-t<8000&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||zoom444Active()||time()-t<400))};
     const wheel=d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d}));
     const sig=()=>JSON.stringify([S.phase,S.turnNo,S.cur,S.players.map(q=>[q.r,q.c,q.hp,q.ap,q.mv]),S.npcs.map(n=>[n.r,n.c,n.hp,n.netted]),RNG?.s]);
     const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});g.canvas.width=g.canvas.height=120;
     const shot=()=>{g.drawImage(cv,0,0,120,120);return g.getImageData(0,0,120,120).data};
     /* share of the picture that differs strongly. Softness, and the bars and marks the game draws at a fixed size, give up to 0.03 at the closest zoom;
        a picture out of place 0.2 and more (experiment E14 with the panels rebuilt in the middle) */
     const far=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>120)n++;return +(n/(a.length/4)).toFixed(4)};
     let live=0,passes=0,glide=[CAM.fr,CAM.fc];const rec=layers93Rec,lay=drawLayers93,paint=draw;
     layers93Rec=function(n){if(n==='stands')live=1;return rec.apply(this,arguments)};
     drawLayers93=function(){passes++;return lay.apply(this,arguments)};
     draw=function(){glide=[CAM.fr,CAM.fc];return paint.apply(this,arguments)}; /* where the glide stood before this paint moved it on */
     /* one step of the wheel, until its paint has come: beside a beast's own paint it can be one frame later (294 folds two into one) */
     const step=async d=>{const n=passes;live=0;wheel(d);for(let i=0;i<6;i++){await frame();if(passes>n)break}return live};
     const home=async()=>{for(let i=0;i<14&&CAM.z;i++){wheel(100);await frame()}await quiet()};
     const o={on:First450.on,all:First450.all,cases:{},ring:{}},laid=()=>First450.stats.steps,IN=Array(9).fill(-100),OUT=Array(7).fill(100);
     /* the steps of one zoom: how many painted the scenery; compare: how far each is from a resting frame of its own camera */
     const zoom=async(name,steps,compare)=>{
       const got=[],n0=laid();let n=0;
       for(const s of steps){if(typeof s==='function'){s();continue}n+=await step(s);got.push(compare?{z:CAM.z,at:glide,ox:OX,oy:OY,px:shot()}:0)}
       const q=o.cases[name]={painted:n,laid:laid()-n0,of:got.length};
       await quiet();if(!compare)return q;
       const now=[CAM.z,CAM.fr,CAM.fc],off=[];q.moved=0;
       for(const f of got){
         CAM.z=f.z;[CAM.fr,CAM.fc]=f.at;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}
         if(Math.abs(f.ox-OX)+Math.abs(f.oy-OY)>1)q.moved++;else off.push(far(f.px,shot()));
       }
       [CAM.z,CAM.fr,CAM.fc]=now;draw();await quiet();
       q.max=Math.max(...off);return q;
     };
     /* The pointer goes to another tile after the second of five steps of a zoom. On which tile is the outline in each step (n new, o old)? The same view is painted with
        either, and the step is compared where the two differ. */
     const full=document.createElement('canvas').getContext('2d',{willReadFrequently:true});full.canvas.width=cv.width;full.canvas.height=cv.height;
     const big=()=>{full.drawImage(cv,0,0);return full.getImageData(0,0,cv.width,cv.height).data};
     const point=async(r,c)=>{const q=center(r,c),b=cv.getBoundingClientRect(),d=window.devicePixelRatio||1,n=passes;cv.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:b.left+q.x*b.width*d/cv.width,clientY:b.top+q.y*b.height*d/cv.height}));for(let i=0;i<6&&passes===n;i++)await frame();return {...hoverTile}};
     const ring=async(name,A,B)=>{
       const a=await point(...A);await quiet();const got=[];let b=null;
       for(let i=0;i<5;i++){if(i===2)b=await point(...B);await step(-100);got.push({z:CAM.z,at:glide,px:big()})}
       await quiet();const now=[CAM.z,CAM.fr,CAM.fc,hoverTile],see=(f,t)=>{CAM.z=f.z;[CAM.fr,CAM.fc]=f.at;hoverTile=t;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}return big()};
       let s='';for(const f of got){const X=see(f,a),Y=see(f,b),P=f.px;let x=0,y=0,m=0;
         for(let i=0;i<P.length;i+=4)if(Math.abs(X[i]-Y[i])+Math.abs(X[i+1]-Y[i+1])+Math.abs(X[i+2]-Y[i+2])>90){m++;for(let k=0;k<3;k++){x+=Math.abs(P[i+k]-X[i+k]);y+=Math.abs(P[i+k]-Y[i+k])}}
         s+=m<200?'?':y<x?'n':'o'}
       [CAM.z,CAM.fr,CAM.fc,hoverTile]=now;draw();await quiet();o.ring[name]=[a,b].map(t=>t.r+','+t.c).join(' to ')+' '+s};
     await home();for(let i=0;i<3;i++){wheel(-100);await frame()}await quiet();await home();
     /* a real move, with the game's own tile handler, at its normal speed, towards the middle */
     const shut=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
     if(S.phase==='choice')await takeChoice(cur(),'coin');
     for(let i=0;i<200&&(S.busy||CUR_MODAL||S.phase!=='action');i++){shut();await frame()}
     const me=cur(),from=[me.r,me.c];SPEED='normal';S.mode='move';render();
     const t=[...HL].filter(([k,h])=>h.t==='move').map(([k])=>[Math.floor(k/N),k%N]).sort((x,y)=>Math.hypot(x[0]-6,x[1]-6)-Math.hypot(y[0]-6,y[1]-6)||x[0]-y[0]||x[1]-y[1])[0];
     onTile(t[0],t[1]);await idle(300);for(let i=0;i<200&&S.busy;i++){shut();await idle(50)}
     SPEED='pause';o.walked=[from,[me.r,me.c]];
     await zoom('move',IN,part==='pictures');await home();o.sig=sig();
     const a=attackSources(me)[0],AIM='atk'+a.arm+(a.thr?'T':'');
     const at=async(phase,mode)=>{S.phase=phase;S.mode=mode;render();draw();await quiet()};
     if(part==='pictures'){
       await at('action','move');await zoom('panels',IN,true);await home();
       First450.all=true;
       await at('choice','move');await zoom('choice',IN,true);await home();
       await at('action',AIM);await zoom('aim',IN,true);await home();First450.all=false;await at('action','move');
       /* from a close-up in, the panels rebuilt, one step in, then out */
       for(let i=0;i<4;i++){wheel(-100);await frame()}await quiet();await idle(300);
       const w=Wide447.stats.blits;await zoom('middle',[-100,-100,-100,()=>render(),-100,...OUT],true);o.wide=Wide447.stats.blits-w;await home();
       /* at the rim the view moves aside faster than the picture grows: some steps need a strip that the copy does not have */
       const r=me.r,c=me.c;me.r=3;me.c=2;await at('action','move');await zoom('rim',IN,true);me.r=r;me.c=c;await at('action','move');
     }
     if(part==='rules'){
       const b=S.players[1],l=Object.keys(b.hp)[0],n=S.npcs[0],net=n.netted;o.ends={};
       for(const [k,change,undo] of [['line',()=>log('·'),()=>{}],['wound',()=>{b.hp[l]--},()=>{b.hp[l]++}],['beast',()=>{n.hp--},()=>{n.hp++}],['net',()=>{n.netted=1},()=>{n.netted=net}],['render',()=>render(),()=>{}]]){
         await at('action','move');const s=[];
         for(let i=0;i<6;i++){if(i===3)change();const m=laid(),painted=await step(-100);s.push(laid()>m&&!painted?'=':painted?'P':'?')}
         o.ends[k]=s.join('');undo();await quiet();await home();
       }
       await at('action','move');S.busy=true;await zoom('busy',[-100,-100,-100]);S.busy=false;await home();
       await at('action','move');await zoom('out, home view',[100,100,100]);
       for(let i=0;i<5;i++){wheel(-100);await frame()}await quiet();await idle(300);await zoom('out, close up',[100,100,100]);await home();
       await at('action','move');await zoom('walking only: move',IN);await home();
       await at('choice','move');await zoom('walking only: choice',IN);await home();
       await at('action',AIM);await zoom('walking only: aim',IN);await home();
       await at('action','move');for(let i=0;i<3;i++)await step(-100);await quiet();
       o.px=[First450.stats.px];
       Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));o.px.push(First450.stats.px);
       delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));await home();
       await at('action','move');for(let i=0;i<3;i++)await step(-100);o.px.push(First450.stats.px);const end=sig();
       gameOver([me],'test');o.px.push(First450.stats.px);o.end=end===o.sig;
     }
     if(part==='pointer'){
       const A=[me.r+1,me.c-1],B=[me.r-1,me.c+1];
       for(const [k,ph,m] of [['walk','action','move'],['choice','choice','move'],['aim','action',AIM]]){await at(ph,m);await ring(k,A,B);await home()}
       await at('action','move');
     }
     o.stats={...First450.stats};o.errors=LAYERS93.orderErr;return o;
   },part);
   await cx.close();console.log(name,JSON.stringify({...r,sig:r.sig.length}));return r;
  };
  const SAFARI={flavius_v107safariforce:'1'};
  const [pic,rules]=await Promise.all([one('pictures','pictures',SAFARI),one('rules','rules',SAFARI)]),hover=await one('pointer','pointer',SAFARI);
  const [off,own]=await Promise.all([one('kill switch','move',{...SAFARI,flavius_first450off:'1'}),WK?null:one('own path','move',{})]);
  for(const r of [pic,rules,hover,off,own])if(r){
   assert(!r.errors);assert.equal(r.sig,off.sig,'the match is the same');assert.deepEqual(r.walked,off.walked);assert.notDeepEqual(r.walked[0],r.walked[1],'the fighter walked');
  }
  assert(pic.on&&rules.on&&!off.on);assert(!pic.all,"walking only is the default");
  for(const k of ['choice','aim'])assert(/ o{2}n{3}$/.test(hover.ring[k]),k+': the outline follows the pointer in the middle of a zoom: '+hover.ring[k]);
  assert(off.cases.move.painted>=7,'without 450 nearly every step after a move paints the scenery: '+off.cases.move.painted);assert.equal(off.stats.views,0);
  if(own)assert.equal(own.stats.views,0);
  const P=pic.cases;
  for(const k of ['move','panels','choice','aim','rim'])assert(P[k].painted<=3&&P[k].laid>=6,`${k}: ${P[k].painted} of ${P[k].of} steps painted, ${P[k].laid} laid`);
  for(const k in P){
   assert.equal(P[k].moved,0,k+': the comparison looks at the same view');
   assert(P[k].max<.05,k+': a step differs strongly from its resting frame in '+P[k].max+' of the picture');
  }
  assert(pic.wide>0,'447 took part');
  for(const [k,s] of Object.entries(rules.ends))assert(/^===P=/.test(s),k+' in the middle ends the copy, the step after takes a new one: '+s);
  const R=rules.cases;
  assert(R.busy.laid===0&&R.busy.painted===3,'nothing is laid while the match is busy');
  assert.equal(R['out, home view'].laid,0);assert.equal(R['out, close up'].laid,0,'zooming out is 447\'s');
  assert(R['walking only: move'].laid>=6);
  for(const k of ['choice','aim'])assert(R['walking only: '+k].laid===0&&R['walking only: '+k].painted>=7,'by default: '+k+' is painted as before');
  assert(rules.px[0]>0&&rules.px[1]===0&&rules.px[2]>0&&rules.px[3]===0,'the canvas is let go when the page is hidden and when the event ends: '+rules.px);
  assert(rules.end,'every change was taken back: the end of the test has the same match');
  assert.deepEqual(errs,[]);
  console.log('PASS the first zoom of the own turn is laid from one copy; the kill switch shows the old painting');
  console.log('ERRS []');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
