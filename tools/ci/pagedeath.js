/* pagedeath.js — does a page die while a match opens, and of what? Alternates two builds in one browser, a fresh context each: open the game,
   start eight fighters on Classic, reach the turn, then Enhanced with a zoom in and out. After a death on a Mac it prints the system's own
   crash report (exception and the faulting thread). A report, never a pass or fail. Mac or Linux job: tests=../ci/pagedeath (repeat for more).
   OLD = the page on the beta before C13. SECONDS = the budget of one call. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');
const path=require('path'),fs=require('fs'),os=require('os'),{execFileSync}=require('child_process');
const OLD=process.env.OLD||'d3b91cc8f519d2a35c9810987843343c53913dcb',dir=path.join(os.tmpdir(),'pagedeath-old'),git=(...a)=>execFileSync('git',a,{stdio:['ignore','pipe','inherit'],maxBuffer:1<<30});
const LIMIT=+process.env.SECONDS||330,t00=Date.now(),left=()=>LIMIT-(Date.now()-t00)/1000;
function old(){
  if(!fs.existsSync(dir+'/flavius-arena.html')){
    try{git('cat-file','-e',OLD+'^{commit}')}catch{git('fetch','-q','--depth','1','origin',OLD)}
    fs.mkdirSync(dir,{recursive:true});execFileSync('sh',['-c','git archive "$1" flavius-arena.html assets | tar -x -C "$2"','sh',OLD,dir],{stdio:'inherit'})}
  return dir+'/flavius-arena.html'}
const REP=path.join(os.homedir(),'Library/Logs/DiagnosticReports'),told=new Set(),reports=()=>{try{return fs.readdirSync(REP).filter(f=>/\.(ips|crash)$/.test(f))}catch{return []}};
reports().forEach(f=>told.add(f));
function tell(){let n=0;for(const f of reports())if(!told.has(f)){told.add(f);n++;console.log('REPORT FILE',f);
  try{const s=fs.readFileSync(path.join(REP,f),'utf8'),b=JSON.parse(s.slice(s.indexOf('\n')+1)),im=b.usedImages||[],t=(b.threads||[])[b.faultingThread]||{};
    console.log(' exception',JSON.stringify(b.exception),'termination',JSON.stringify(b.termination),'asi',JSON.stringify(b.asi||''));
    console.log(' thread',t.name||t.queue||'?');for(const x of (t.frames||[]).slice(0,28))console.log('  ',(im[x.imageIndex]||{}).name,x.symbol||('+0x'+(x.imageOffset||0).toString(16)))}
  catch(e){console.log(' unreadable: '+e.message)}}return n}
(async()=>{
  console.log('REPORT pagedeath on '+engine+' '+os.platform());
  const at={old:await serve(old()),now:await serve(path.resolve(process.argv[2]||'flavius-arena.html'))},n={old:[0,0],now:[0,0]};let b=await chromium.launch();
  for(let i=0;left()>45;i++){
    const k=(i+(i>>1))%2?'old':'now',t0=Date.now(),errs=[];let dead='',stage='boot';
    const c=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(60000);
    p.on('crash',()=>{dead=dead||stage});p.on('pageerror',e=>errs.push(e.message));
    try{await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0'}});await p.goto(at[k]);await T.ready(p,60000);stage='opening, Classic';
      await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='classic';applySettings(false);menuHide();
        startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3,4,5,6,7],opts:{spect:0,mods:false},seats:['royalty','hero','soldier','amazonia','slave','veteranus','venatore','damnatio'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
        await __W.until(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}return __W.isTurnReady(true)},'turn',50000);await new Promise(r=>setTimeout(r,2000))});
      stage='Enhanced';await p.evaluate(async()=>{SETTINGS.fighterDetail='enhanced';applySettings(false);await __W.until(()=>!Fitted437.stats().loading,'art',50000);for(let i=0;i<30;i++){draw();await __W.frames(1)}for(const z of [1.4,1.8,1.4,1]){Zoom444.manual(z,true);await __W.frames(6)}});
      stage='closing';await c.close()}catch(e){if(!dead)dead=stage+' ('+String(e.message).split('\n')[0].slice(0,90)+')'}
    n[k][1]++;if(dead){n[k][0]++;await new Promise(r=>setTimeout(r,6000));tell();await b.close().catch(()=>{});b=await chromium.launch()}
    console.log(k,dead?'DIED at '+dead:'lived',Math.round((Date.now()-t0)/1000)+' s',errs.length?JSON.stringify(errs.slice(0,2)):'')}
  await b.close().catch(()=>{});tell();
  console.log(`SUM old ${n.old[0]} of ${n.old[1]} died · now ${n.now[0]} of ${n.now[1]} died`);console.log('ERRS []');process.exit(0)})();
