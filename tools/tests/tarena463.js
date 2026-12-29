// Visual contract at the live board entry points. Tests use a disposable local match.
const {chromium,engine}=require('./_browser'), T=require('./_wait'), serve=require('../perf95/serve');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch(),errors=[];
  try{
    const pg=await browser.newPage({viewport:{width:1400,height:950},serviceWorkers:'block'});
    pg.setDefaultTimeout(90000);pg.on('pageerror',e=>errors.push(e.message));
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:463,ls:{flavius_tok93auto:'0'}});
    await pg.goto(url);await T.ready(pg,90000);
    await pg.waitForFunction(()=>Arena463.ready);
    await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
      const seats=['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:''}));
      startEvent({ev:'democritus',loc:6,seed:463,order:[0,1,2,3],seats,opts:{spect:0,mods:false}});
    });
    await pg.waitForFunction(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}return __W.isTurnReady(true)});
    const checks=await pg.evaluate(()=>{
      const cells=[],labels=[],ink=[],tips=[],saved={};
      const savedPots=SETTINGS.pots90,savedSpike=THEME.spike,savedMove=TB.hlMove;
      const check={},t={r:3,c:3},col={r:5,c:5,pots:['mw1','mw1']};
      const before=JSON.stringify([t,col,S.tunnels,S.spikes,S.pillars,Array.from(HL)]);
      const record=(k,fn)=>{saved[k]=ctx[k];ctx[k]=function(...a){fn(...a);return saved[k].apply(this,a)}};
      const source=(x,y)=>cells.some(c=>c[0]===x&&c[1]===y);
      ctx.save();
      try{
        record('drawImage',(img,...a)=>{if(img.src?.endsWith('arena463-01.webp'))cells.push(a)});
        record('fillText',v=>labels.push(v));
        record('fill',()=>ink.push(ctx.fillStyle));
        record('lineTo',(x,y)=>tips.push(y));
        SETTINGS.pots90='pots';
        drawPillar(col);check.pillar=source(4,4)&&cells.filter(c=>c[0]===200&&c[1]===4).length===2;
        check.stack=labels.includes('×2')&&PILLAR_SHADOW82.w<=1.1*PILLAR_SHADOW82.base;
        cells.length=0;SETTINGS.pots90='tokens';drawPillar(col);
        check.printed=source(4,4)&&!source(200,4);
        Arena463.tunnel(t,false,false);Arena463.tunnel(t,true,false);Arena463.tunnel(t,true,true);
        check.tunnels=source(460,4)&&source(200,200)&&source(460,200);
        THEME.spike='#6d6862';tips.length=0;drawSpikeTile(t,1);const high=Math.min(...tips);
        THEME.spike='#9a6a32';tips.length=0;drawSpikeTile(t,.4);const mid=Math.min(...tips);
        tips.length=0;drawSpikeTile(t,0);
        check.traps=source(200,364)&&source(460,364)&&high<mid&&mid<0&&tips.length===0;
        check.default=savedMove==='#006c69'&&SETTINGS.bases101===false;
        TB.hlMove='#1278ab';ink.length=0;labels.length=0;
        const m=ctx.getTransform().toString();Arena463.move(6,6,3);
        check.theme=ink.includes('#1278ab')&&labels.includes(3)&&ctx.getTransform().toString()===m;
        S.spikes.push({r:6,c:6});ink.length=0;Arena463.move(6,6,2);S.spikes.pop();
        check.legible=!ink.includes('#1278ab')&&labels.includes(2);
      }finally{
        for(const k in saved)ctx[k]=saved[k];SETTINGS.pots90=savedPots;THEME.spike=savedSpike;TB.hlMove=savedMove;ctx.restore();
      }
      check.displayOnly=before===JSON.stringify([t,col,S.tunnels,S.spikes,S.pillars,Array.from(HL)]);
      return check;
    });
    console.log(engine,checks);for(const [key,pass] of Object.entries(checks))assert.ok(pass,key);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
