/* The light on the cut follows the drawn blade tip of Varinius, Thraex and Cato (Astra's check-tips, 28 Dec 2026). */
const {chromium,engine}=require('./_browser');
const assert=require('node:assert/strict'),path=require('node:path');
const T=require('./_wait'),serve=require('../perf95/serve');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
// First the pugio thrust, then the longer rudis cut.
let cato=false;
async function run(){
  const url=await serve(file);
  assert(url.startsWith('http://127.0.0.1:'));
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:1000,height:750},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin&&
      r.request().method()==='GET'?r.continue():r.abort());
    page.setDefaultTimeout(120000);
    await T.boot(page,{seed:439});
    await page.goto(url);await T.ready(page,120000);
    await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      menuShow();playNowMenu();
    });
    await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await page.selectOption('#duel439cpu',cato?'veteranus':'royalty');
    await page.selectOption('#mBody #fighterDetail','enhanced');
    await page.locator('#mBtns button').filter({hasText:'Thraex'}).click();
    await page.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
      !Fitted437.stats().loading&&!Fitted437.stats().pending);
    await page.evaluate(async()=>{await __W.frames(4);draw()});
    await page.waitForFunction(()=>S.players.every(p=>an100SrcFor(p,tokenForP(p))?.role));
    const checks=await page.evaluate(async cato=>{
      const players=S.players,now=performance.now.bind(performance);
      let time=now()+1000;
      const kits=players.map(p=>p.wL);
      const result={stock:0,changed:0,checked:0,masked:0,off:0,cold:0,maxChangedPx:0,maxStockPx:0};
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const sources=p=>an100SrcFor(p,tokenForP(p));
      const wait=async fn=>{
        for(let j=0;j<900;j++){if(fn())return;await new Promise(r=>setTimeout(r,40))}
        throw Error('Timed out loading test pages');
      };
      SETTINGS.fx=true;S.busy=true;SPEED='normal';
      const arc=ctx.arc,cur=AN100.cur,trace=AN100.trace;
      const a=players[0],b=players[1];
      AN100.vfx=[];
      a.r=b.r=6;a.c=6;b.c=7;an100Snap();
      performance.now=()=>time;
      try{
        for(const changed of [false,true]){
          if(changed){
            a.wL=null;b.wL=mkW('scutum');draw();
            await wait(()=>players.every(p=>sources(p)?.body));
          }
          await wait(()=>players.every(p=>sources(p)?.role));
          for(const [index,p] of players.entries()){
            const q=players[1-index],src=sources(p);
            const right=p.wR,blade=index?[0,cato?733:417]:[192,572];
            check(src.role===(index?(cato?'cato':'varinius'):'thraex'),'Unexpected fighter');
            check(right?.key===(index?(cato?'rudis':'pugio'):'sica'),'Unexpected blade');
            const lastFrame=index&&!cato?6:7;
            let im;
            const capture=(face,i,mode='normal')=>{
              let flash,weapon,base;
              const checked=mode==='block',visible=checked?8:i;
              // Inspect the actual source crop, including the clipped
              // no-base route that never builds a pre-scaled canvas.
              const blit=ctx.drawImage;
              let found=false;
              const x=430,y=560;
              AN100.cur=p;AN100.trace=[];
              ctx.save();
              try{
                ctx.setTransform(1,0,0,1,0,0);
                ctx.arc=function(u,v,r){
                  if(u===0&&v===0&&r<.02&&this.globalCompositeOperation==='lighter'){
                    const t=this.getTransform();flash=[t.e,t.f];
                  }
                  return arc.apply(this,arguments);
                };
                if(mode==='off')SETTINGS.fx=false;
                if(mode==='empty')p.wR=null;
                if(checked){
                  const [,sx,sy,w,h]=src.frames.attack[visible][face];
                  ctx.drawImage=function(image,x,y,width,height){
                    const [u,v]=image.from||[x,y]; // a kept cut-out names its crop
                    if(Math.abs(u-sx)<.01&&v===sy&&width===w&&height===h)found=true;
                    return blit.apply(this,arguments);
                  };
                }
                an100Cell(src,{set:'move',name:'attack',i,face,outcome:checked?'block':'hit'},face,x,y);
                base=Fitted437.sample(p);
              }finally{
                ctx.restore();ctx.arc=arc;ctx.drawImage=blit;
                p.wR=right;SETTINGS.fx=true;
              }
              if(base.name==='idle'){
                check(!flash,'Cold guard with trail');result.cold++;return false;
              }
              check(base.face===face&&base.i===i&&base.changed===changed,'Wrong pose');
              if(mode==='warm')return true;
              if((!checked&&mode!=='normal')||i<4||i>lastFrame){
                check(!flash,'Unexpected glow '+mode+' at '+i);
                if(mode==='normal')result.masked++;else result.off++;
                return true;
              }
              check(flash,'Missing glint '+[src.role,changed,face,i]);
              if(changed){
                // Re-paint only the held weapon to disambiguate a shield pass.
                weapon=null;
                const key=src.profile.clips.attack[i];
                const t=ctx.transform;
                ctx.save();
                try{
                  ctx.transform=function(h,k,l,m,c,d){
                    if(!weapon)weapon=[c+blade[0]*h+blade[1]*l,d+blade[0]*k+blade[1]*m];
                    return t.apply(this,arguments);
                  };
                  for(const front of [false,true])
                    Hand446.paint(ctx,src.sockets[key],face,right.key,'R',src.role,x,y,TW,front);
                }finally{ctx.restore();ctx.transform=t}
                const err=Math.hypot(flash[0]-weapon[0],flash[1]-weapon[1]);
                check(err<.01,'Held tip error '+err);
                result.maxChangedPx=Math.max(result.maxChangedPx,err);result.changed++;
              }else{
                const [,sx,sy,w,h,ax,ay,unit]=src.frames.attack[visible][face];
                const u=ax+(flash[0]-x)*unit/TW,v=ay+(flash[1]-y)*unit/TW;
                const canvas=document.createElement('canvas');canvas.width=canvas.height=9;
                const g=canvas.getContext('2d');
                const ox=Math.floor(u)-4,oy=Math.floor(v)-4;
                g.drawImage(im,sx,sy,w,h,-ox,-oy,w,h);
                const data=g.getImageData(0,0,9,9).data;
                let distance=Infinity;
                for(let n=0;n<81;n++)if(data[4*n+3]>20)
                  distance=Math.min(distance,Math.hypot(ox+n%9+.5-u,oy+Math.floor(n/9)+.5-v));
                check(distance<3,'Off sprite '+[src.role,face,i,distance]);
                result.maxStockPx=Math.max(result.maxStockPx,distance);
                if(checked){
                  check(found,'Missing short cut at '+[face,i]);result.checked++;
                }else result.stock++;
              }
              return true;
            };
            for(let face=0;face<8;face++){
              // Use the decoded source atlas for coverage instead of
              // relying on the board painter's internal blit strategy.
              if(!changed){
                const [key]=src.frames.attack[6][face];
                im=new Image();im.src=assetURL('fighters/'+FighterPages.cast.find(f=>key.startsWith(f.id+'-')).pack+'/cast1/enhanced-'+key+'.webp');
                await im.decode();
              }
              time+=1200;
              const row=['slash','sweep','thrust'][face%3];
              const attack=()=>an100Slash(p,row,{arm:'R',w:right},{r:q.r,c:q.c,ref:q});
              attack();
              check(!AN100.vfx.some(v=>v.p===p),'Queued arc '+[index,face,src?.role,right?.key,changed,sources(p)?.role,row]);
              time+=350;
              await wait(()=>capture(face,0)&&capture(face,6,'warm'));
              for(let i=0;i<15;i++)check(capture(face,i),'Unexpected fallback');
              if(cato&&index&&!changed)for(const i of [6,7])check(capture(face,i,'block'),'Blocked fallback');
              capture(face,6,'off');
              if(changed)capture(face,6,'empty');
              time+=1200; // Disable before a fresh attack, after the previous shot expires.
              SETTINGS.fx=false;attack();SETTINGS.fx=true;
              capture(face,6,'disabled');
            }
          }
        }
        return result;
      }finally{
        delete performance.now;AN100.cur=cur;AN100.trace=trace;
        players.forEach((p,i)=>p.wL=kits[i]);
      }
    },cato);
    const expected=8*(4+(cato?4:3));
    assert.equal(checks.stock,expected);assert.equal(checks.changed,expected);assert.equal(checks.checked,cato?16:0);assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,version:browser.version(),...checks}));
  }finally{await browser.close()}
}
(async()=>{await run();cato=true;await run()})().catch(e=>{console.error(e);process.exitCode=1});
