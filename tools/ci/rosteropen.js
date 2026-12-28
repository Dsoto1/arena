// C12-qa: cold review of 437 load() as a test: a hung file, changes of quality and leaving while the fighters of an opening are still arriving.
//   node tools/ci/rosteropen.js [path to flavius-arena.html]
'use strict';
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),path=require('path'),serve=require('../perf95/serve');
const ORDER=['royalty','hero','soldier','amazonia','slave','veteranus','venatore','damnatio'];
(async()=>{const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),b=await chromium.launch();let bad=0;
  const one=async(name,hold,lat,steps)=>{const p=await b.newPage({viewport:{width:1024,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));let n={};
    await p.route(/\/fighters\//,async r=>{const u=r.request().url();n[u]=(n[u]||0)+1;if(hold&&hold.test(u))return;await new Promise(k=>setTimeout(k,lat));r.continue().catch(()=>{})});
    await p.addInitScript(()=>{const L=window.__live={n:0,list:new Set()};const f=window.createImageBitmap;window.createImageBitmap=async function(x){const m=await f.apply(this,arguments);if(x instanceof Blob){L.list.add(m);const c=m.close.bind(m);m.close=()=>{L.list.delete(m);c()}}return m}});
    await T.boot(p,{seed:437});await p.goto(url,{timeout:120000});await T.ready(p,90000);
    const r=await p.evaluate(async([ORDER,steps])=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
      const go=()=>startEvent({ev:'familia',loc:6,seed:437,order:ORDER.map((_,i)=>i),seats:ORDER.map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'})),opts:{spect:0,mods:false}}),shown=()=>S.players.filter(p=>an100SrcFor(p,tokenForP(p))?.role).length;
      go();const t0=performance.now(),log=[];let was=-1,drops=0,k=0,closed=0;const cell=an100Cell;an100Cell=function(s){try{return cell.apply(this,arguments)}catch(e){closed++;throw e}};
      while(performance.now()-t0<9000){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?.value??null);const now=performance.now()-t0;if(k<steps.length&&(steps[k][0]==='shown'?shown()>=steps[k][1]:now>=steps[k][0])){const a=steps[k++][2];log.push(Math.round(now)+' ms '+a);if(a==='again'){S.over=true;go()}else{SETTINGS.fighterDetail=a;applySettings(false)}}
        draw();const s=shown();if(s!==was){if(s<was)drops++;log.push(Math.round(now)+' ms '+s+' shown');was=s}await __W.frames(1)}
      const st=Fitted437.stats();return {log,end:was,drops,closed,quality:st.quality,loading:st.loading,errors:st.errors,failures:st.failures,bytes:((st.bytes||0)/2**20).toFixed(1),held:(['pages']&&st.pages)||0,alive:[...__live.list].length}},[ORDER,steps]);
    const twice=Object.entries(n).filter(([u,c])=>c>1&&!u.includes('wild1')).length;console.log(`${name}\n   ${r.log.join(' · ')}\n   end ${r.end} of 8 · ${r.quality} · still loading ${r.loading} · fell back ${r.drops} times · draw errors ${r.closed} · failures ${r.failures}/${r.errors} · pages held ${r.held}, pictures from files alive ${r.alive} · files asked for twice ${twice} · ERRS ${JSON.stringify(errors)}`);if(errors.length||r.closed)bad++;await p.close()};
  console.log('REPORT rosteropen · '+engine+' '+b.version());
  await one('nothing special',null,80,[]);
  await one('one resting picture never arrives',/enhanced-thraex-idle\.webp/,80,[]);
  await one('one manifest never arrives',/thraex-enhanced\.json/,80,[]);
  await one('quality changed when three are shown',null,80,[['shown',3,'standard']]);
  await one('quality changed there and back',null,80,[['shown',3,'ultra'],[0,0,'enhanced']]);
  await one('Classic and back',null,80,[['shown',2,'classic'],[0,0,'enhanced']]);
  await one('changed while only manifests are on the way',null,300,[[100,0,'ultra'],[200,0,'enhanced']]);
  await one('a new match begins when three are shown',null,80,[['shown',3,'again']]);
  await b.close();console.log('ERRS '+(bad?'['+bad+']':'[]'));process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
