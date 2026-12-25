// Does a stored picture ever show something else than the live drawing while the camera glides? The same glide is drawn three times with the same clock,
// frame by frame: every range live (the reference), as shipped, and with the experiments of EXP. Every pixel of every frame is compared with the reference.
//   node glide-parity.cjs <page> [screens] [zooms]      PW_BROWSER=webkit · EXP=e10-glide.js · DETAIL=classic
//   a line: the largest difference of one colour channel (0 to 255), pixels over 8 in the worst frame, frames with any difference
const L=require('./_lib.cjs');const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'ipad').split(','),ZOOMS=(process.argv[4]||'1.4,1.6,2.4').split(',').map(Number);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await L.duel(p,{detail:E.DETAIL||'enhanced'});await L.crowd(p,2,true);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · 2 fighters + 11 NPCs · ${E.DETAIL||'enhanced'}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const z of ZOOMS){const r=await p.evaluate(async z=>{const G=__G,e10=window.E10;G.glide(0);G.apart();await G.home();await G.idle(900);let n=0;while((CAM.z||1)<z-.01&&n++<12){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
        const now=performance.now,t0=now.call(performance);let tt=t0;const A=S.players[0],sum={},W=cv.width,H=cv.height;
        const step=()=>{cancelAnimationFrame(CAM.raf);CAM.raf=0;tt+=17;draw()};
        const used=()=>Object.entries(S1Z_111C).map(([k,v])=>[k,v.st.hit]),wake=()=>{for(const k in S1Z_111C){const e=S1Z_111C[k];e.until=0;e.h=0;if(e.rest0!=null)e.rest=e.rest0}};
        /* sharp layers are painted at once instead of in the background, so that every run shows the same board */
        const run=mode=>{const live=mode==='live';if(e10)e10.on=mode==='exp';const gate=v111cOKz,pd=window.p95Defer,zf=Z100.force;performance.now=()=>tt;window.p95Defer=()=>false;Z100.force=true;const out=[];tt=t0+1e4;
          try{for(const [from,to] of [[0,1],[1,0]]){const q=S.players[from];S.cur=from;CAM.fr=q.r;CAM.fc=q.c;
              if(live)v111cOKz=()=>false; /* 423 asks this at every draw */for(let i=0;i<4;i++)step();wake();S.cur=to;for(let i=0;i<30;i++){step();out.push(ctx.getImageData(0,0,W,H).data)}}}
          finally{v111cOKz=gate;performance.now=now;window.p95Defer=pd;Z100.force=zf}return out};
        run('live');const h0=used(),ref=run('live'),again=run('live');if(used().some(([k,v],i)=>v!==h0[i][1]))throw new Error('the reference used stored pictures');const rows=[];const cmp=(name,b,u)=>{let max=0,worst=0,frames=0,at='';for(let f=0;f<ref.length;f++){const x=ref[f],y=b[f];let over=0,any=0;for(let i=0;i<x.length;i++){const d=x[i]>y[i]?x[i]-y[i]:y[i]-x[i];if(d){any=1;if(d>max)max=d;if(d>8)over++}}frames+=any;if(over>worst){worst=over;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let i=0;i<x.length;i++)if(Math.abs(x[i]-y[i])>8){const q=i>>2,X=q%W,Y=(q/W)|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}at=`frame ${f}, ${x0},${y0} to ${x1},${y1}`}}rows.push([name,max,worst,frames,ref.length,u,at])};
        cmp('live again',again,'');for(const m of e10?['ship','exp']:['ship']){const u0=used(),b=run(m),u1=used();cmp(m==='exp'?'experiment':'shipped',b,u1.map(([k,v],i)=>[k,v-u0[i][1]]).filter(x=>x[1]).map(x=>x.join(' ')).join(' · '))}
        if(e10)e10.on=true;S.cur=0;draw();await G.quiet(4000);return {rows,z:+(CAM.z||1).toFixed(2),cv:W+'x'+H}},z);
      console.log(`  at ${r.z}× (${r.cv})`);for(const [n,max,worst,fr,of,u,at] of r.rows)console.log(`    ${n.padEnd(11)} max ${max} · over 8: ${worst} values in the worst frame${at?' ('+at+')':''} · any difference in ${fr} of ${of} frames${u?' · pictures used: '+u:''}`)}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
