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
    // On first use the new plate is still loading. The three synchronous
    // paints must all use 463's original cap and retractable shafts.
    const fallback=await pg.evaluate(()=>{
      const oldWidth=TW,oldMetal=THEME.spike,blit=ctx.drawImage,line=ctx.lineTo;
      const m={x:60,y:60},caps=[],tips=[];
      try{
        TW=80;
        ctx.drawImage=function(img,x,y){
          if(img.src?.endsWith('arena463-01.webp')&&y===364)caps.push(x);
          return blit.apply(this,arguments);
        };
        ctx.lineTo=function(x,y){tips.push(y);return line.apply(this,arguments)};
        THEME.spike='#6d6862';Arena463.spikes(m,1);const high=Math.min(...tips);
        THEME.spike='#9a6a32';tips.length=0;Arena463.spikes(m,.4);const mid=Math.min(...tips);
        tips.length=0;Arena463.spikes(m,0);
        return caps.join(',')==='200,460,460'&&high<mid&&mid<0&&tips.length===0;
      }finally{ctx.drawImage=blit;ctx.lineTo=line;TW=oldWidth;THEME.spike=oldMetal}
    });
    assert.ok(fallback,'463 fallback before the first props plate is ready');
    await pg.waitForFunction(()=>Props468.ready);
    await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
      const seats=['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:''}));
      startEvent({ev:'democritus',loc:6,seed:463,order:[0,1,2,3],seats,opts:{spect:0,mods:false}});
    });
    await pg.waitForFunction(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}return __W.isTurnReady(true)});
    const checks=await pg.evaluate(()=>{
      const cells=[],props=[],labels=[],ink=[],saved={},lines=[],strokes=[];
      const highlights=HL,rotation=ROT89.k,oldWidth=TW;
      const savedPots=SETTINGS.pots90,savedSpike=THEME.spike,savedMove=TB.hlMove;
      const check={},t={r:3,c:3},col={r:5,c:5,pots:['mw1','mw1']};
      const before=JSON.stringify([t,col,S.tunnels,S.spikes,S.pillars,Array.from(HL)]);
      const record=(k,fn)=>{saved[k]=ctx[k];ctx[k]=function(...a){fn(...a);return saved[k].apply(this,a)}};
      const source=(x,y)=>cells.some(c=>c[0]===x&&c[1]===y);
      ctx.save();
      try{
        record('drawImage',(img,...a)=>{
          if(img.src?.endsWith('arena463-01.webp'))cells.push(a);
          if(img.src?.endsWith('props468-01.webp'))props.push(a);
        });
        record('fillText',v=>labels.push(v));
        record('fill',()=>ink.push(ctx.fillStyle));
        record('lineTo',(x,y)=>lines.push([x,y]));
        record('stroke',()=>strokes.push(ctx.strokeStyle));
        SETTINGS.pots90='pots';
        drawPillar(col);check.pillar=source(4,4)&&cells.filter(c=>c[0]===200&&c[1]===4).length===2;
        check.stack=labels.includes('×2')&&PILLAR_SHADOW82.w<=1.1*PILLAR_SHADOW82.base;
        cells.length=0;SETTINGS.pots90='tokens';drawPillar(col);
        check.printed=source(4,4)&&!source(200,4);
        Arena463.tunnel(t,false,false);Arena463.tunnel(t,true,false);Arena463.tunnel(t,true,true);
        check.tunnels=source(460,4)&&source(200,200)&&source(460,200);
        const spot=center(t.r,t.c),scale=TW/248;
        for(const metal of ['#6d6862','#9a6a32']){
          THEME.spike=metal;
          for(let i=0;i<9;i++)drawSpikeTile(t,i/8);
        }
        check.traps=props.length===18&&props.every(([x,y,w,h,dx,dy,dw,dh],i)=>
          x===2+i%6*204&&y===2+Math.floor(i/6)*212&&w===200&&h===208&&
          Math.abs(dx+100*scale-spot.x)<.001&&Math.abs(dy+158*scale-spot.y)<.001&&
          Math.abs(dw-w*scale)<.001&&Math.abs(dh-h*scale)<.001);
        THEME.spike='#12894a';
        check.customTrap=!Arena463.spikes(spot,1)&&props.length===18;
        const start=ctx.getTransform().toString(),stone=marble91();
        props.length=0;
        stump91(ctx,spot.x,spot.y,stone);
        for(const th of [-.4,.4,0,Math.PI/2])half92(ctx,spot.x,spot.y,TW*.3,TW*.15,th,12,5,stone);
        chip91(ctx,spot.x,spot.y,TW*.055,12,5,stone);
        check.rubble=props.length===6&&props.every(c=>c[1]===638)&&
          props.slice(0,5).map(c=>c[0]).join(',')==='2,166,298,430,562'&&
          [694,746,798].includes(props[5][0])&&ctx.getTransform().toString()===start;
        check.default=savedMove==='#472a19'&&SETTINGS.bases101===false;
        TB.hlMove='#1278ab';ink.length=0;labels.length=0;strokes.length=0;
        const m=ctx.getTransform().toString();
        // Isolate the overlay from the randomly dealt board.
        HL=new Map([[6*N+6,{t:'move',cost:3}]]);
        Arena463.move(6,6,3);
        check.theme=strokes.includes('#1278ab')&&labels.includes(3)&&ctx.getTransform().toString()===m;
        check.sand=ink.length===1&&ink[0]==='#fff4d1';
        S.spikes.push({r:6,c:6});ink.length=0;Arena463.move(6,6,2);S.spikes.pop();
        check.legible=ink.length===0&&labels.includes(2);
        // Leave only the edge against an attack open. All three reachable
        // neighbours suppress their shared borders, including a commanded move.
        HL.set(5*N+6,{t:'catk'});HL.set(6*N+7,{t:'move'});
        HL.set(7*N+6,{t:'cmove'});HL.set(6*N+5,{t:'move'});
        const {x,y}=center(6,6),a=.448*TW,b=.448*TH;
        check.rotation=[[x+a,y],[x,y+b],[x-a,y],[x,y-b]].every(([ex,ey],i)=>{
          ROT89.k=i;lines.length=0;Arena463.move(6,6,3);
          return lines.length===4&&Math.abs(lines[3][0]-ex)<.001&&Math.abs(lines[3][1]-ey)<.001;
        });
        HL.set(5*N+6,{t:'cmove'});strokes.length=0;Arena463.move(6,6,3);
        check.interior=strokes.length===1&&!strokes.includes('#1278ab');
        // Column zero must not join the last column in the row above it.
        HL.clear();HL.set(6*N-1,{t:'move'});TB.hlMove='#ffb000';TW=26;
        strokes.length=0;labels.length=0;lines.length=0;Arena463.move(6,0,1);
        check.tiny=lines.length===7&&strokes.includes('#291d18')&&strokes.includes('#ffb000')&&labels.length===0;
      }finally{
        HL=highlights;ROT89.k=rotation;TW=oldWidth;
        for(const k in saved)ctx[k]=saved[k];SETTINGS.pots90=savedPots;THEME.spike=savedSpike;TB.hlMove=savedMove;ctx.restore();
      }
      check.displayOnly=before===JSON.stringify([t,col,S.tunnels,S.spikes,S.pillars,Array.from(HL)]);
      return check;
    });
    console.log(engine,checks);for(const [key,pass] of Object.entries(checks))assert.ok(pass,key);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
