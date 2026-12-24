/* shadecost449x — the three paints 449 has had, and 409's own pass, in ONE page on the same machine: which is cheapest on this engine? A REPORT.
   Why: shadecost449 compares "449 on" with "off" for the paint that is built. Between two CI machines the whole pass differs by a factor
   of three, and on Linux WebKit a pass falls into one of two speeds, so two runs of two builds cannot rank the paints. Here the page's
   own paint (the third, as built) and the first and second (tools/ci/shade449old/paint1.txt, paint2.txt: the function shade449Paint
   as it was in e39aad44 and a09f8122, same signature, globals only) are swapped in by name; 449's wrapper calls the paint by name.
   The pass is timed as in shadecost449: the layer is read back (1 px) just before and just after v108Static, so the painting is in it.
   A round = the four modes once each, the starting mode rotating; N rounds a screen. Prints, a mode: median, quarters, fastest, slowest;
   against "off" in the same round; third against second in the same round; how often each paint really ran; every pass in order
   (o = off, 1 2 3 = paint), so the two speeds and any streak are visible. No assertion; exit 0.
   WebKit: workflow webkit.yml, tests="../ci/shadecost449x". Env: COST = rounds (default 12), BUDGET s (350). */
const fs=require('fs'),path=require('path');
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=path.resolve(process.argv[2]||'flavius-arena.html');
const N=+(process.env.COST||12),t00=Date.now(),BUDGET=+(process.env.BUDGET||350)*1000;
const OLD=['paint1','paint2'].map(n=>fs.readFileSync(path.join(__dirname,'shade449old',n+'.txt'),'utf8'));
const SCREENS=[
  {name:'phone 390x844 @3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine!=='firefox'},
  {name:'ipad 820x1180 @2',viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true},
  {name:'retina 1440x900 @2',viewport:{width:1440,height:900},deviceScaleFactor:2},
];
const q=(a,f)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.min(s.length-1,Math.floor(s.length*f))]:NaN};
const f=x=>isFinite(x)?x.toFixed(1):'-',sg=x=>isFinite(x)?(x>=0?'+':'')+x.toFixed(1):'-';
(async()=>{
  console.log('REPORT shadecost449x · '+engine+' · the light pass, painted: 409 alone and the three paints of 449, '+N+' rounds a screen, one page');
  const browser=await chromium.launch();const url=await require('../perf95/serve')(page);let longest=0;
  try{
    for(const sc of SCREENS){const tb=Date.now();
      if(Date.now()-t00+longest>BUDGET){console.log(`== ${sc.name} · SKIPPED (time budget)`);continue}
      const cx=await browser.newContext({viewport:sc.viewport,deviceScaleFactor:sc.deviceScaleFactor,hasTouch:!!sc.hasTouch,isMobile:!!sc.isMobile});
      const p=await cx.newPage();await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
      await p.addInitScript(()=>{localStorage.setItem('flavius_v107safariforce','1')});
      await T.boot(p,{seed:444});
      try{
        await p.goto(url,{timeout:180000});await T.ready(p);
        await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
          SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='enhanced';applySettings(false);menuShow();playNowMenu()});
        await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
        await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
        if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000))throw new Error('no practice');
        const r=await p.evaluate(async([n,budgetLeft,old])=>{SPEED='pause';const frame=()=>new Promise(requestAnimationFrame);const t0=performance.now();
          const M=['off','p1','p2','p3'],C={off:[],p1:[],p2:[],p3:[],ran:{p1:0,p2:0,p3:0},rounds:[],seq:[],size:'',err:0};let mode='off';
          /* the page's own paint is the third; the two older ones come as text and see the same globals */
          const own=shade449Paint,raw={p1:(0,eval)('('+old[0]+')'),p2:(0,eval)('('+old[1]+')'),p3:own},P={};
          for(const k in raw)P[k]=function(){C.ran[k]++;return raw[k].apply(this,arguments)};
          const base=v108Static;
          v108Static=function(g,night){let ok=true;try{g.getImageData(0,0,1,1)}catch(e){ok=false;C.err++}
            const t=performance.now();const out=base.apply(this,arguments);if(ok)try{g.getImageData(0,0,1,1)}catch(e){}
            const dt=performance.now()-t;if(!night){C[mode].push(dt);C.seq.push(mode==='off'?'o'+Math.round(dt):mode[1]+Math.round(dt));if(g.canvas)C.size=g.canvas.width+'x'+g.canvas.height}return out};
          const set=m=>{mode=m;if(m==='off')SHADE449.set(false);else{shade449Paint=P[m];SHADE449.set(true)}};
          try{for(const m of M){set(m);await frame()}                                   /* warm every path once */
            for(const m of M)C[m].length=0;C.seq.length=0;C.ran={p1:0,p2:0,p3:0};
            for(let c=0;c<n;c++){if(performance.now()-t0>budgetLeft)break;const row={};
              for(let k=0;k<4;k++){const m=M[(k+c)%4],a=C[m].length;set(m);await frame();if(C[m].length>a)row[m]=C[m][C[m].length-1]}
              C.rounds.push(row)}
          }finally{v108Static=base;shade449Paint=own;mode='p3';SHADE449.set(true)}
          return C},[N,Math.max(20000,BUDGET-(Date.now()-t00)-15000),OLD]);
        const line=(k,label)=>{const a=r[k];let s=`   ${label}: ${a.length} passes · median ${f(q(a,0.5))} ms · quarters ${f(q(a,0.25))} / ${f(q(a,0.75))} · fastest ${f(Math.min(...a))} · slowest ${f(Math.max(...a))}`;
          if(k!=='off'){const d=r.rounds.filter(x=>x[k]!=null&&x.off!=null).map(x=>x[k]-x.off);s+=` · against off, same round: median ${sg(q(d,0.5))} ms, slower in ${d.filter(x=>x>0).length} of ${d.length} · ran ${r.ran[k]}×`}return s};
        const d32=r.rounds.filter(x=>x.p3!=null&&x.p2!=null).map(x=>x.p3-x.p2),d31=r.rounds.filter(x=>x.p3!=null&&x.p1!=null).map(x=>x.p3-x.p1);
        console.log(`== ${sc.name} · layer ${r.size} · ${r.rounds.length} rounds${r.err?' · read-back refused '+r.err+'×':''}`);
        console.log(line('off',"409's own pass (449 off)"));console.log(line('p1','first paint (e39aad44) '));console.log(line('p2','second paint (a09f8122)'));console.log(line('p3','third paint (as built)  '));
        console.log(`   third − second, same round: median ${sg(q(d32,0.5))} ms, third slower in ${d32.filter(x=>x>0).length} of ${d32.length} · third − first: median ${sg(q(d31,0.5))} ms, third slower in ${d31.filter(x=>x>0).length} of ${d31.length}`);
        console.log('   in order (o = off, 1 2 3 = paint; ms): '+r.seq.join(' '));
      }catch(e){console.log(`== ${sc.name} · FAILED · ${String(e.message||e).split('\n')[0].slice(0,160)}`)}
      longest=Math.max(longest,Date.now()-tb);await cx.close().catch(()=>{});
    }
  }finally{await browser.close().catch(()=>{})}
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
