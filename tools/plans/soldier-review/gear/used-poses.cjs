// Which poses and directions does a real match show? Eight CPU gladiators at normal speed; every (class, action, direction) that is drawn is noted
// once, then counted in the fitted fighters' own frames (436: a walk = launch, walk, stop; a strike = stance, attack; …). This is what a player
// would have to download for one match, as a share of the 69 poses × 8 directions of a body. Reads only, no timing.
//   node used-poses.cjs <page> [minutes=4]      SEED=4242
const L=require('../board/_lib.cjs');const {path,SCREENS}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),MIN=+(process.argv[3]||4),SEED=+(process.env.SEED||4242);
const START=async seed=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  const seen=window.__seen=new Map(),base=an100Cell;an100Cell=function(src,P,face){const p=AN100.cur;if(p)seen.set(p.cls+'|'+P.name+'|'+(face||0),(seen.get(p.cls+'|'+P.name+'|'+(face||0))||0)+1);return base.apply(this,arguments)};
  startEvent({ev:'democritus',loc:6,seed,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});
  for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';S.zoomIn=false};
// the fitted set's own pose groups an action needs (unique poses: idle 1 · launch, walk, stop 20 · stance 9 · attack 15 · block 15 · hit 6 = 66 of 69; the
// last three belong to launch and stop variants). A strike and a block share the stance.
const G={idle:1,walk:20,stance:9,attack:15,block:15,hit:6},KIND=n=>/^idle/.test(n)?'idle':/^walk|limp/.test(n)?'walk':/block|parry|guard|brace/.test(n)?'block':/knock|hit|topple|flinch|sever|push|stagger|fall|death|die/.test(n)?'hit':'attack';
const NEED={idle:['idle'],walk:['walk'],block:['stance','block'],hit:['hit'],attack:['stance','attack']},ALL=8*Object.values(G).reduce((a,x)=>a+x,0);
const views=keys=>{const u=new Map();for(const k of keys){const [,n,d]=k.split('|');for(const g of NEED[KIND(n)])u.set(g+d,G[g])}return [...u.values()].reduce((a,x)=>a+x,0)/ALL};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(page);try{const {cx,p}=await L.open(b,url,SCREENS.desktop,{init:[[L.GESTURES]]});await p.evaluate(START,SEED);
  console.log(`eight CPU gladiators, Democritus, seed ${SEED}, normal speed\nminute\tturns\talive\twalks\tstrikes\tblocks\thits (class × direction, of 64)\tone class uses\tmost / least\ttwo classes on one body`);
  const pc=v=>(100*v).toFixed(0)+' %',avg=a=>a.reduce((x,y)=>x+y,0)/a.length,count=(s,kind)=>new Set(s.filter(k=>KIND(k.split('|')[1])===kind).map(k=>k.split('|')[0]+k.split('|')[2])).size;let all=[];
  for(let m=1;m<=MIN;m++){await p.waitForTimeout(60000);const r=await p.evaluate(()=>({s:[...__seen.keys()],t:S?S.turnNo:0,a:S?S.players.filter(q=>q.alive).length:0,over:!S||!!S.over}));all=r.s;
    const by={};for(const k of r.s)(by[k.split('|')[0]]||(by[k.split('|')[0]]=[])).push(k);const C=Object.values(by),one=C.map(views),two=[];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)two.push(views([...C[i],...C[j]]));
    console.log([m,r.t,r.a,...['walk','attack','block','hit'].map(k=>count(r.s,k)),pc(avg(one)),`${pc(Math.max(...one))} / ${pc(Math.min(...one))}`,`${pc(avg(two))} (${pc(Math.min(...two))} to ${pc(Math.max(...two))})`].join('\t'));if(r.over){console.log('the match is over');break}}
  console.log('actions seen: '+[...new Set(all.map(k=>k.split('|')[1]))].map(n=>n+'='+KIND(n)).join(' '));
  if(p.errors.length)console.log('PAGE ERRORS',p.errors.slice(0,3));await cx.close()}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
