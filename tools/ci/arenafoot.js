// C13-arena-life: what the board shows when foot437-01.json (the silhouettes) is late, refused or hangs. node tools/ci/arenafoot.js [page] [folder for pictures]
'use strict';
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),path=require('path'),serve=require('../perf95/serve');
const ORDER=['royalty','hero','soldier','amazonia','slave','veteranus','venatore','damnatio'];
(async()=>{const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html')),b=await chromium.launch();console.log('REPORT arenafoot · '+engine+' '+b.version());let bad=0;
  for(const [name,what,seconds] of (process.env.CASES?JSON.parse(process.env.CASES):[['file arrives normally','ok',16],['refused three times (404)','404',16],['never answers','hang',16],['first try cut off, second fine','once',16]])){const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];let asks=0;p.on('pageerror',e=>errors.push(e.message));
    await p.route(/foot437-01/,async r=>{asks++;if(what==='hang')return;if(what==='404')return r.fulfill({status:404,body:'no'});if(what==='once'&&asks===1)return r.abort();r.continue()});
    await T.boot(p,{seed:437});await p.goto(url,{timeout:120000});await T.ready(p,90000);
    const r=await p.evaluate(async([ORDER,seconds])=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();SPEED='normal';
      startEvent({ev:'familia',loc:6,seed:437,order:ORDER.map((_,i)=>i),seats:ORDER.map((cls,i)=>({cls,cpu:true,diff:'normal',team:i%2?'B':'A'})),opts:{spect:0,mods:false}});
      const o={move:0,frozen:0,last:0,wildMove:0,first:null},t0=performance.now(),cell=an100Cell;an100Cell=function(src,P){const p=AN100.cur,r=cell.apply(this,arguments);if(src?.frames&&p&&P?.name!=='idle'){o.move++;if(Fitted437.sample(p)?.name==='idle')o.frozen++;else if(o.first===null&&p.cls)o.first=Math.round(performance.now()-t0);if(Fitted437.sample(p)?.name==='idle')o.last=Math.round(performance.now()-t0)}return r};
      while(performance.now()-t0<seconds*1000){if(CUR_MODAL&&!S.over)CUR_MODAL.done(CUR_MODAL.closeB?.value??null);await __W.frames(3)}an100Cell=cell;return o},[ORDER,seconds]);
    console.log(`${name}: drawings of a moving pose ${r.move}, of them frozen in the resting pose ${r.frozen} (${Math.round(100*r.frozen/Math.max(1,r.move))} %) · first moving pose after ${r.first??'never'} ms · last frozen one after ${r.last} ms · asked ${asks} times · ERRS ${JSON.stringify(errors)}`);if(errors.length)bad++;await p.close()}
  await b.close();console.log('ERRS '+(bad?'['+bad+']':'[]'));process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
