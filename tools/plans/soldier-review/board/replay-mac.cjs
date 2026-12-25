// How far are this machine's WebKit times from the owner's real Mac? His Safari recordings of October (tools/plans/v107/perf, v110/perf) come from known
// versions, window sizes and canvas sizes. This replays the same versions here with the same recorder and compares what one painted board costs.
//   git worktree add --detach <old>/v1.10 origin/release/v1.10     (likewise v1.07, v1.08b)
//   PW_BROWSER=webkit node replay-mac.cjs <old> [runs=3] [out.json]
// ms a paint = (all frame time - frames without a draw x 16.7) / draws. The match goes on by itself in both, so the paints are alike, not the same.
const fs=require('fs'),path=require('path'),L=require('./_lib.cjs');const {engine}=L,OLD=path.resolve(process.argv[2]||'.'),RUNS=+(process.argv[3]||3),OUT=process.argv[4];
const REC=path.join(__dirname,'../../');
const CASES=[   // file · version · board density he had · speed · lighting · zoomed in · paused with the Guide's ring, which drew the board in every frame
  ['v107/perf/safari-paused-190439','v1.07',{ls:{flavius_v107safarioff:'1'},light:'light',speed:'pause'}],
  ['v107/perf/safari-slow-190538','v1.07',{ls:{flavius_v107safarioff:'1'},light:'light',speed:'slow'}],
  ['v107/perf/safari-v107-slow-102238','v1.07',{ls:{flavius_v107dpr:'1'},light:'full',speed:'slow'}],
  ['v107/perf/safari-v108b-20261021-075331','v1.08b',{ls:{flavius_v107dpr:'1.5'},light:'full',speed:'normal'}],
  ['v107/perf/safari-v108b-20261021-075400','v1.08b',{ls:{flavius_v107dpr:'1.5'},light:'light',speed:'normal',zoom:true}],
  ['v110/perf/safari-v110-full','v1.10',{ls:{flavius_v107dpr:'1.5'},light:'full',speed:'slow'}],
  ['v110/perf/safari-v110-off','v1.10',{ls:{flavius_v107dpr:'1.5'},light:'off',speed:'slow'}]];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:0};
const cost=r=>{const iv=r.frames.intervals,d=(r.areas.draw||{calls:0}).calls,painted=Math.min(d,iv.length),all=iv.reduce((a,b)=>a+b,0);return {fps:r.frames.fps,draws:d,frames:iv.length,paint:d?(all-(iv.length-painted)*16.7)/d:0,top:med([...iv].sort((a,b)=>b-a).slice(0,painted)),worst:Math.max(...iv),script:d?r.areas.draw.ms/d:0,size:r.canvas.w+'x'+r.canvas.h}};
const show=(who,c)=>console.log(`  ${who.padEnd(12)} ${c.size} · ${String(c.fps).padStart(5)} frames a second · ${String(c.draws).padStart(3)} paints in ${c.frames} frames · ${c.paint.toFixed(0)} ms a paint (median of the painting frames ${c.top.toFixed(0)}, worst ${c.worst.toFixed(0)}) · own script ${c.script.toFixed(1)} ms of it`);
(async()=>{const b=await L.chromium.launch(),all=[];console.log(`REPORT replay-mac · ${engine} ${b.version()} · ${new Date().toISOString()}`);
  try{for(const [file,ver,o] of CASES){const his=JSON.parse(fs.readFileSync(path.join(REC,file+'.json')));const page=path.join(OLD,ver,'flavius-arena.html');if(!fs.existsSync(page)){console.log('no page for '+ver);continue}
      const url=await L.serve(page);console.log(`\n== ${path.basename(file)} · game ${ver} · lighting ${o.light} · ${o.speed}${o.zoom?' · zoomed 1.4×':''}`);show('his Mac',cost(his));const row={file,ver,his:cost(his),here:[]};
      for(let k=0;k<RUNS;k++){const cx=await b.newContext({viewport:{width:1920,height:990},deviceScaleFactor:2});await cx.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
        await cx.addInitScript(o=>{try{Object.defineProperty(navigator,'webdriver',{get:()=>false})}catch(e){}const s=localStorage;s.setItem('flavius_firstrun','shown');s.setItem('flavius_first100off','1');s.setItem('flavius_light106',o.light);s.setItem('flavius_light106auto','0');for(const k in o.ls)s.setItem(k,o.ls[k])},o);
        const p=await cx.newPage();await p.goto(url,{timeout:180000});await p.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:180000});
        const r=await p.evaluate(async o=>{const W8=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await W8(120)}try{menuHide()}catch(e){}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch(e){}
          const pause=o.speed==='pause';startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore'].map((c,i)=>({cls:c,cpu:!(pause&&i===0)})),opts:{}});SPEED=pause?'fast':o.speed;
          for(let i=0;i<900;i++){await W8(100);close();if(S&&S.phase!=='setup'&&i>6&&(!pause||(!cur().cpu&&(S.phase==='choice'||S.phase==='action')&&S.turnNo>1)))break}
          if(o.zoom){S.zoomIn=true;draw()}setInterval(close,300);
          if(pause){SPEED='pause';render();const again=()=>{draw();requestAnimationFrame(again)};requestAnimationFrame(again)}   /* his recording: a draw in every frame (the Guide's ring, 82 paints in 51 frames) */
          SETTINGS.fps100=true;applySettings();await W8(4000);REC107.secs=10;rec107Start();await W8(10900);return REC107.res},o);
        if(!r){console.log('  no report');await cx.close();continue}const c=cost(r);row.here.push(c);show('here '+(k+1),c);await cx.close()}
      const m=med(row.here.map(x=>x.paint));console.log(`  => a paint here takes ${(m/row.his.paint).toFixed(1)} times as long as on his Mac (${m.toFixed(0)} against ${row.his.paint.toFixed(0)} ms)`);all.push(row)}
  }finally{await b.close()}if(OUT)fs.writeFileSync(OUT,JSON.stringify(all,null,1));console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
