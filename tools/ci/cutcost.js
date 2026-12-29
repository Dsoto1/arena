/* What the silhouette cut (437 Foot437.clip) costs a whole frame while the zoomed camera travels. Same page, same trip, kept cut-outs, a clip every time, and no cut,
   in turn. The canvas is read back once a frame so painting that the browser puts off is counted too. A measuring tool, not a test. */
const {chromium}=require('../tests/_browser');const path=require('path');const page=path.resolve(process.argv[2]||'flavius-arena.html');
(async()=>{const b=await chromium.launch();const errs=[],miss=[];const ok=(c,m)=>{if(!c)miss.push(m);else console.log('ok',m.slice(0,160))};
const open=async(ls)=>{const cx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:+(process.env.DPR||(process.env.PW_BROWSER==='webkit'?2:1))});const q=await cx.newPage();q.on('pageerror',e=>errs.push(e.message));await q.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await q.addInitScript(ls=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('flavius_firstrun','shown');for(const k in ls)localStorage.setItem(k,ls[k])},ls||{});
  await q.goto(await require('../perf95/serve.js')(page),{timeout:180000});await q.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:120000});return q};
const start=(q,seed)=>q.evaluate(async seed=>{const W8=ms=>new Promise(r=>setTimeout(r,ms));while(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);await W8(120)}try{menuHide()}catch(e){}
  SETTINGS.briefing=false;SPEED='pause';startEvent({ev:'democritus',loc:6,seed,seats:['hero','soldier','royalty','venatore','slave','amazonia','veteranus','damnatio'].map(c=>({cls:c,cpu:true})),opts:{spect:0}});
  for(let i=0;i<200;i++){await W8(100);if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S&&S.phase!=='setup'&&i>6)break}
  SPEED='pause';await W8(400);return !!S},seed);
const pg=await open(JSON.parse('{}'));const mark=await pg.evaluate(()=>typeof ERR92!=='undefined'?ERR92.n:0).catch(()=>0);
ok(await start(pg,11),'0 started');
/* in-page helpers: the follow camera driven by hand, clock + cosmetic randomness frozen when asked */
await pg.evaluate(()=>{window.__T={};const T=window.__T;
  T.cf=camFocus;T.drive=on=>{camFocus=on?function(Wd,Hd){if(!S)return null;return {r:CAM.fr,c:CAM.fc,x:Wd/2,y:Hd*0.5}}:T.cf};
  T.trip=n=>{const G=[[1,1],[11,11],[1,11],[11,1],[6,6],[0,12]];let r=6,c=6;const p=[];for(let i=0;i<n;i++){const g=G[Math.floor(i*G.length/n)];r+=(g[0]-r)*0.18;c+=(g[1]-c)*0.18;p.push([r,c])}return p};
  T.freeze=()=>{let s=12345;const t=performance.now(),d=Date.now();T._pn=performance.now;T._dn=Date.now;T._mr=Math.random;Object.defineProperty(performance,'now',{value:()=>t,configurable:true,writable:true});
    Date.now=()=>d;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}};
  T.thaw=()=>{Object.defineProperty(performance,'now',{value:T._pn,configurable:true,writable:true});Date.now=T._dn;Math.random=T._mr};
  T.q=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(p*(s.length-1))]}});

const trip=(mode,n)=>pg.evaluate(async([mode,n])=>{const T=window.__T;const raf=()=>new Promise(r=>requestAnimationFrame(r));
  Z100.on=mode!=='off';CAM.z=null;S.zoomIn=mode!=='flat';T.drive(true);const P=T.trip(n);
  for(let i=0;i<14;i++){CAM.fr=P[0][0];CAM.fc=P[0][1];draw();await new Promise(r=>setTimeout(r,100))} /* the zoom eases in (1.1 s) */
  for(let i=0;i<4;i++){draw();await raf()}
  const a0=AR92.n,z0=Z99.stats.builds,D=[];let rebuild=0;
  for(const [r,c] of P){CAM.fr=r;CAM.fc=c;const a=AR92.n,t=performance.now();draw();D.push(performance.now()-t);if(AR92.n!==a)rebuild++;await raf()}
  T.drive(false);Z100.on=true;const med=T.q(D,.5);
  return {p50:+med.toFixed(2),p95:+T.q(D,.95).toFixed(2),max:+Math.max(...D).toFixed(2),refs:AR92.n-a0,rebuild,z99:Z99.stats.builds-z0,zoomed:z99Zoomed()}},[mode,n]);



await pg.evaluate(()=>{__T.cut=Foot437.clip;__T.sort=a=>a.sort((x,y)=>x-y)});
const full=(cut,read)=>pg.evaluate(async([cut,read])=>{Foot437.kept.on=cut==='kept';Foot437.clip=cut?__T.cut:()=>{};const T=__T,raf=()=>new Promise(r=>requestAnimationFrame(r));CAM.z=null;S.zoomIn=true;T.drive(true);const P=T.trip(72);
 for(let i=0;i<14;i++){CAM.fr=P[0][0];CAM.fc=P[0][1];draw();await new Promise(r=>setTimeout(r,100))}
 const D=[],F=[];let last=await raf();for(const [r,c] of P){CAM.fr=r;CAM.fc=c;const t=performance.now();draw();if(read)ctx.getImageData(0,0,1,1);D.push(performance.now()-t);const n=await raf();F.push(n-last);last=n}
 T.drive(false);Foot437.clip=T.cut;Foot437.kept.on=true;const q=(a,p)=>+T.q(a,p).toFixed(1);return {draw50:q(D,.5),draw95:q(D,.95),mean:+(D.reduce((a,b)=>a+b)/D.length).toFixed(1),frame50:q(F,.5),frame95:q(F,.95)}},[cut,read]);
await full(true,false);await full(false,false);
for(const read of [false,true])for(let k=0;k<3;k++)for(const cut of ['kept',true,false])console.log('PAN',read?'read':'plain',cut==='kept'?'kept ':cut?'clip ':'whole',JSON.stringify(await full(cut,read)));
console.log('KEPT',JSON.stringify(await pg.evaluate(()=>Foot437.kept)));console.log('REPORT done');console.log('ERRS',JSON.stringify(errs));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
