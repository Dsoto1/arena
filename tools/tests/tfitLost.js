/* tfitLost: the file with the moving silhouettes (foot437-01.json) is refused. Fighters must not stay in the resting pose for the match:
   refused every time = they move uncut after the third try, and the game keeps asking; refused three times, then served = the cut comes back; never answered = uncut after 12 s.
   Always over http (the fitted figures need it). */
const path=require('path'),T=require('./_wait'),serve=require('../perf95/serve'),{chromium}=require('./_browser');
(async()=>{const b=await chromium.launch(),url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),miss=[],errs=[];const ok=(c,m)=>{if(!c)miss.push(m)};
for(const mode of ['refused','late','hanging']){const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push(e.message));let asked=0;
  await p.route('**/foot437-01.json',r=>{asked++;if(mode==='hanging')return;return mode==='late'&&asked>3?r.continue():r.abort()});await T.boot(p,{seed:437});await p.goto(url);await T.ready(p,60000);
  await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=false;SETTINGS.fighterDetail='standard';applySettings(false);menuHide();
    const N=window.__N={moving:0,none:0,cut:0},base=Foot437.outline;Foot437.whole0=new Set();
    Foot437.outline=function(id,key){const r=base.apply(this,arguments);if(key!=='idle0'&&key!==0&&key!=='0'){N.moving++;if(!r)N.none++;else Foot437.whole0.add(r)}return r};
    startEvent({ev:'democritus',loc:6,seed:777,seats:['soldier','hero','royalty','venatore','slave','amazonia','veteranus','damnatio'].map(c=>({cls:c,cpu:true})),opts:{spect:0}});SPEED='normal'});
  const need={refused:3,late:4,hanging:1}[mode];for(let i=0;i<400&&asked<need;i++)await p.waitForTimeout(100);
  const r=await p.evaluate(async hang=>{await new Promise(r=>setTimeout(r,hang?12500:2000)); /* the last answer lands; a silent request is given 12 s */const N=__N;N.moving=N.none=0;Foot437.whole0.clear();const t=performance.now();
    while(N.moving<40&&performance.now()-t<30000){if(CUR_MODAL)CUR_MODAL.done(null);await new Promise(r=>setTimeout(r,50))}return {moving:N.moving,none:N.none,shapes:Foot437.whole0.size}},mode==='hanging');
  console.log(mode,'asked',asked,JSON.stringify(r));ok(asked>=need,mode+': the game keeps asking '+asked);ok(r.moving>=40&&r.none===0,mode+': every moving pose is drawn '+JSON.stringify(r));
  ok(mode==='late'?r.shapes>1:r.shapes===1,mode+(mode==='late'?': cut again once the file is there ':': uncut meanwhile ')+r.shapes);await p.close()}
console.log('MISS',JSON.stringify(miss));console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(miss.length||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
