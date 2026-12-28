/* Which build's page dies on Linux WebKit? Alternates two builds on one machine: eight printed fighters on Enhanced, zoom, walks and lost hands,
   the same script, a fresh page each. A report, never a pass or fail. Run by the webkit workflow: tests=../ci/seatdeath (repeat the name for more).
   OLD = 599ce923, the prepared beta before the five new fighters (three of eight Enhanced); its files are fetched with git into /tmp/seatold. */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process');
const OLD=process.env.OLD||'599ce923b526d85ddceec5cf110d378946f3a406',dir='/tmp/seatold',git=(...a)=>execFileSync('git',a,{stdio:['ignore','pipe','inherit'],maxBuffer:1<<30});
const PAIRS=+process.env.PAIRS||4,LIMIT=+process.env.LIMIT||360,t00=Date.now();
function old(){
  if(fs.existsSync(dir+'/flavius-arena.html'))return dir+'/flavius-arena.html';
  try{git('cat-file','-e',OLD+'^{commit}')}catch{git('fetch','-q','--depth','1','origin',OLD)}
  fs.mkdirSync(dir,{recursive:true});
  execFileSync('sh',['-c',`git archive ${OLD} flavius-arena.html assets | tar -x -C ${dir}`],{stdio:'inherit'});
  return dir+'/flavius-arena.html';
}
async function match(url){
  const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1024,height:768}});let dead=null,stage='boot';const t0=Date.now(),errs=[];
  page.on('crash',()=>{dead=dead||stage});page.on('pageerror',e=>errs.push(e.message));
  try{
    await T.boot(page,{seed:437});await page.goto(url,{timeout:90000});await T.ready(page,90000);
    stage='opening';
    await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3,4,5,6,7],opts:{spect:0,mods:false},
        seats:['royalty','hero','soldier','amazonia','slave','veteranus','venatore','damnatio'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      await __W.until(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}return __W.isTurnReady(true)&&!Fitted437.stats().loading},'turn',60000);
      S.players[0].cpu=true;act(()=>S.phase==='choice'?takeChoice(cur(),'coin').then(()=>endTurn()):endTurn());
    });
    for(let i=0;i<6;i++){
      stage='round '+(i+1);
      await page.evaluate(async i=>{
        for(const z of [1.1,1.4,1.8,2.1,1.6,1.2,1]){Zoom444.manual(z,true);await __W.frames(2)}
        const p=S.players[i],was=[p.wR,p.wL];p.wR=p.wL=null;draw();await __W.frames(4);
        const t=performance.now();while(performance.now()-t<2500){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?.value??null);await __W.frames(2)}
        [p.wR,p.wL]=was;draw();
      },i);
    }
    stage='end';
  }catch(e){if(!dead)dead=stage+' ('+String(e.message).split('\n')[0].slice(0,90)+')'}
  finally{await browser.close().catch(()=>{})}
  return {dead,s:Math.round((Date.now()-t0)/1000),errs:errs.slice(0,2)};
}
(async()=>{
  console.log('REPORT seatdeath on '+engine);
  const at={old:await serve(old()),now:await serve(path.resolve(process.argv[2]||'flavius-arena.html'))},n={old:[0,0],now:[0,0]};
  for(let i=0;i<PAIRS*2;i++){
    if((Date.now()-t00)/1000>LIMIT-60)break;
    const k=(i+(i>>1))%2?'now':'old',r=await match(at[k]);
    n[k][1]++;if(r.dead)n[k][0]++;
    console.log(k,r.dead?'DIED at '+r.dead:'lived',r.s+' s',r.errs.length?JSON.stringify(r.errs):'');
  }
  console.log(`TOTAL before the five: ${n.old[0]} of ${n.old[1]} died · this build: ${n.now[0]} of ${n.now[1]} died`);
  process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
