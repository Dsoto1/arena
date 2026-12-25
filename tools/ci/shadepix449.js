/* shadepix449 — where 449's bake and 409's own bake hold different values on this engine, in numbers. A REPORT.
   Why: test tshade449 asserts that the game's far benches keep EXACTLY their shade (same four bytes a pixel with 449 as with 409 alone).
   That holds on Chromium and on Linux WebKit. On WebKit as Apple builds it (the macOS runner, run 51693540928) one bench sample differed.
   This prints what the two bakes hold there, so "a rounding difference of that engine" and "a real difference in the picture" can be told
   apart: the bench samples the test uses, with both values; and over the whole picture, for every pixel both bakes shade, how far apart
   the strengths (alpha, 0-255) are, split by where the pixel lies (the far benches inside the opening, beside it, everything else).
   The same set-up as the test's first run (desktop 1366x880, a fresh canvas, v108Static baked three ways). No assertion; exit 0.
   WebKit: workflow webkit.yml, tests="../ci/shadepix449" (add mac=yes for Apple's build). */
const {chromium,engine}=require('../tests/_browser');
const T=require('../tests/_wait');
const page=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
(async()=>{
  console.log('REPORT shadepix449 · '+engine+' · 449 against 409 alone, pixel values (desktop 1366x880, day)');
  const browser=await chromium.launch();const url=await require('../perf95/serve')(page);
  try{const cx=await browser.newContext({viewport:{width:1366,height:880},deviceScaleFactor:1});const p=await cx.newPage();
    await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await T.boot(p,{seed:444});
    await p.goto(url,{timeout:180000});await T.ready(p);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;applySettings(false);menuShow();playNowMenu()});
    await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
    if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,90000))throw new Error('no practice');
    const r=await p.evaluate(()=>{SPEED='pause';
      const W=Math.round(cv.width/(window.devicePixelRatio||1)),H=Math.round(cv.height/(window.devicePixelRatio||1));
      const bake=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});v108Static(g,false);return g.getImageData(0,0,W,H).data};
      const was=SHADE449.on,far=V108K.farDark;
      SHADE449.on=false;V108K.farDark=0;const BASE=bake();V108K.farDark=far;const OLD=bake(),OLD2=bake();SHADE449.on=true;const NEW=bake(),NEW2=bake();SHADE449.on=was;
      const G=SHADE449G,K=SHADE449K,mid=ar91Mid(),ax=isoFix(0,0).x,xL=shade449L(-(G.LH+G.vWall-G.cut),G.yFloor,G.vWall).x,xR=2*ax-xL,w=K.feather*TW;
      const px=(A,x,y)=>{const i=(Math.round(y)*W+Math.round(x))*4;return [A[i],A[i+1],A[i+2],A[i+3]]};
      const bench=[];const quads=[];
      for(let si=0;si<8;si++){const q=secQuad(si,1.35,1.82).map(([r,c])=>pt(r,c));if((q[0].y+q[1].y+q[2].y+q[3].y)/4>=mid.y)continue;quads.push(q);
        for(const f of [0.2,0.5,0.8]){const x=(q[0].x+(q[1].x-q[0].x)*f+q[3].x+(q[2].x-q[3].x)*f)/2,y=(q[0].y+(q[1].y-q[0].y)*f+q[3].y+(q[2].y-q[3].y)*f)/2;
          bench.push({x:Math.round(x),y:Math.round(y),in:x>xL+w+2&&x<xR-w-2,base:px(BASE,x,y),old:px(OLD,x,y),neu:px(NEW,x,y)})}}
      /* a pixel inside one of the far benches' lowest treads? (convex quads) */
      const inQ=(q,x,y)=>{let s=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);if(c!==0){if(s&&Math.sign(c)!==s)return false;s=Math.sign(c)}}return true};
      const H0={},bump=(k,d)=>{const o=H0[k]||(H0[k]={n:0,same:0,by:{}});o.n++;if(d===0)o.same++;const b=d>8?'>8':d<-8?'<-8':String(d);o.by[b]=(o.by[b]||0)+1};
      let twice=0,twiceN=0;
      for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
        if(OLD[i]!==OLD2[i]||OLD[i+3]!==OLD2[i+3])twice++;if(NEW[i]!==NEW2[i]||NEW[i+3]!==NEW2[i+3])twiceN++;
        const o=OLD[i+3]-BASE[i+3],n=NEW[i+3]-BASE[i+3];
        const dOld=OLD[i]!==BASE[i]||OLD[i+1]!==BASE[i+1]||OLD[i+2]!==BASE[i+2]||o!==0,dNew=NEW[i]!==BASE[i]||NEW[i+1]!==BASE[i+1]||NEW[i+2]!==BASE[i+2]||n!==0;
        if(!dOld||!dNew)continue;
        const onBench=quads.some(q=>inQ(q,x,y));
        bump(onBench?(x>xL+w+2&&x<xR-w-2?'far benches, inside the opening':x<xL-2||x>xR+2?'far benches, beside the opening':'far benches, at the opening\'s edge'):(y>=mid.y?'below the board\'s middle':'everything else both shade'),NEW[i+3]-OLD[i+3])}
      return {W,H,xL:Math.round(xL),xR:Math.round(xR),w:+w.toFixed(1),bench,H0,twice,twiceN}});
    console.log(`picture ${r.W}x${r.H} · the opening from x ${r.xL} to ${r.xR}, feather ${r.w} px · baking twice gives a different pixel: 409 alone ${r.twice}, 449 ${r.twiceN} (0 = the engine paints the same thing the same way)`);
    console.log('bench samples (x,y · where · without any shade · 409 alone · 449; each red green blue alpha):');
    for(const b of r.bench)console.log(`   ${String(b.x).padStart(4)},${String(b.y).padStart(3)} · ${b.in?'in the opening':'beside it    '} · ${b.base.join(' ')} · ${b.old.join(' ')} · ${b.neu.join(' ')}${b.old.join()===b.neu.join()?'':'   <-- differs'}`);
    console.log('every pixel both bakes shade: strength with 449 minus strength with 409 alone (alpha, 0-255), how many pixels:');
    for(const k in r.H0){const o=r.H0[k];console.log(`   ${k}: ${o.n} px, identical ${o.same} · `+Object.keys(o.by).sort((a,b)=>(parseInt(a.replace(/[<>]/g,''))||0)-(parseInt(b.replace(/[<>]/g,''))||0)).map(d=>d+': '+o.by[d]).join(' · '))}
  }catch(e){console.log('FAILED · '+String(e.message||e).split('\n')[0].slice(0,200))}
  finally{await browser.close().catch(()=>{})}
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
