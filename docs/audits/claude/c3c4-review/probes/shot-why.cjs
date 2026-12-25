// The lead's diagnostic for tv111c's two picture checks ("camera holding" needs a still hit on the third draw, "camera moving" a moving hit on the second):
// the test takes its pictures in a match of four computer players that keeps running at Normal speed. At the moment of each picture, what is the match doing,
// and when no hit comes, why not (423's own reasons) and does one more draw bring it?
//   node shot-why.cjs <page> [shots=40]
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');(async()=>{const root=path.dirname(path.resolve(process.argv[2])),page=path.basename(process.argv[2]),N=+(process.argv[3]||40);
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'}[ext]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL0='http://127.0.0.1:'+srv.address().port+'/'+page;
const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});await c.route(/fonts\./,r=>r.abort());const pg=await c.newPage();pg.on('pageerror',e=>errs.push(e.message));
await c.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('flavius_firstrun','shown');localStorage.setItem('flavius_first100off','1');localStorage.setItem('flavius_light106auto','0');localStorage.setItem('flavius_v107safariforce','1')});
await pg.goto(URL0,{timeout:180000});await pg.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:180000});
/* the test's own start */
await pg.evaluate(async()=>{const W8=ms=>new Promise(r=>setTimeout(r,ms));const close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};
  while(CUR_MODAL){close();await W8(120)}try{menuHide()}catch(e){}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch(e){}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore'].map(c=>({cls:c,cpu:true})),opts:{spect:'auto'}});SPEED='normal';
  for(let i=0;i<400;i++){await W8(100);close();if(S&&S.phase!=='setup'&&i>6&&S.turnNo>=2)break}
  window.__iv=setInterval(close,300);S.zoomIn=true;draw()});
await pg.waitForTimeout(5500);
const SHOT=async moving=>{const T0=performance.now;let tt=T0.call(performance);performance.now=()=>tt;const pd=window.p95Defer,zf=Z100.force;window.p95Defer=()=>false;Z100.force=true;
  for(const k in S1Z_111C)S1Z_111C[k].until=0;const X=V111C.st,st=()=>[X.movHit,X.exactHit],sum=o=>JSON.stringify(o||{});
  const act={busy:!!S.busy,fx:FX.length,fxl:FXL.length,hit:HITFX.length,duel:!!DUEL.raf,push:!!PUSH100.raf,cam:!!CAM.raf,turn:S.turnNo,phase:S.phase,mode:S.mode,walk:(()=>{try{const w=WALKS91.get(S);return !!w&&!w.done}catch{return null}})()};
  let h0,h1,h2,v0,v1,f0,f1;
  try{const p=cur();if(moving){CAM.fr=p.r+1;CAM.fc=p.c-0.7;draw()}else{CAM.fr=p.r;CAM.fc=p.c;draw();draw()}
    v0=sum(X.vol);f0=sum(V111.st.flush);h0=st();draw();h1=st();v1=sum(X.vol);f1=sum(V111.st.flush);draw();h2=st()}
  finally{performance.now=T0;window.p95Defer=pd;Z100.force=zf}
  const hit=moving?h1[0]-h0[0]:h1[1]-h0[1],next=moving?h2[0]-h1[0]:h2[1]-h1[1];
  return {moving,hit,next,other:moving?h1[1]-h0[1]:h1[0]-h0[0],act,vol:v0===v1?'':v1,flush:f0===f1?'':f1}};
let miss=0,missBusy=0,busy=0;const rows=[];
for(let i=0;i<N;i++){await pg.waitForTimeout(600);const s=await pg.evaluate(SHOT,i%2===1);rows.push(s);const a=s.act,active=a.busy||a.fx||a.fxl||a.hit||a.duel||a.push||a.cam||a.walk;if(active)busy++;if(!s.hit){miss++;if(active)missBusy++}}
const fmt=s=>`${s.moving?'moving ':'holding'} hit ${s.hit} · one more draw ${s.next} · the other kind ${s.other} · turn ${s.act.turn} ${s.act.phase}/${s.act.mode} · busy ${+s.act.busy} fx ${s.act.fx}/${s.act.fxl}/${s.act.hit} duel ${+s.act.duel} push ${+s.act.push} camera gliding ${+s.act.cam} spectators walking ${+!!s.act.walk}${s.vol?' · drawn live because '+s.vol:''}${s.flush?' · flushed '+s.flush:''}`;
console.log(`== ${path.basename(root)} · ${N} pictures, 600 ms apart, in a running match of four computer players`);
console.log(`  no hit: ${miss} of ${N} · the match was busy (an action, an effect, the camera gliding, spectators walking) at ${busy} of ${N} pictures · of the ${miss} without a hit, ${missBusy} were taken while it was busy`);
for(const s of rows.filter(s=>!s.hit).slice(0,12))console.log('   '+fmt(s));
console.log('  three with a hit, for comparison:');for(const s of rows.filter(s=>s.hit).slice(0,3))console.log('   '+fmt(s));
console.log('ERRS '+JSON.stringify(errs.slice(0,3)));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
