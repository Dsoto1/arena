// From a staged --practice build with Trajan + Cato:
// node /path/to/proof/check-hasta.cjs chromium   (or webkit)
// Same-origin GETs only, with a temporary browser context per Practice game.
const assert=require('node:assert/strict'),path=require('node:path'),pw=require('playwright');
const T=require(process.cwd()+'/tools/tests/_wait'),serve=require(process.cwd()+'/tools/perf95/serve');
const engine=process.argv[2]||'chromium';
assert(['chromium','webkit'].includes(engine));
async function main(){
  const url=await serve(path.resolve('flavius-arena.html'));
  assert(url.startsWith('http://127.0.0.1:'));
  const browser=await pw[engine].launch(),errors=[];
  async function practice(){
    const page=await browser.newPage({viewport:{width:1060,height:760},serviceWorkers:'block'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.text().startsWith('No direct glint'))console.error(msg.text())});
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
    await page.selectOption('#duel439cpu','veteranus');
    await page.selectOption('#mBody #fighterDetail','enhanced');
    await page.locator('#mBtns button').filter({hasText:'Trajan'}).click();
    await page.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
      ['choice','action'].includes(S.phase)&&!Fitted437.stats().loading&&!Fitted437.stats().pending);
    const roles=await page.evaluate(async()=>{
      if(S.phase==='choice')await takeChoice(S.players[0],'coin');
      await __W.frames(4);
      S.busy=true;SPEED='slow';SETTINGS.fx=true;SETTINGS.calm=false;SETTINGS.cam88=false;
      draw();
      return S.players.map(v=>[v.wR.key,Fitted437.sample(v)?.role]);
    });
    assert.deepEqual(roles,[['hasta','trajan'],['rudis','cato']]);
    return page;
  }
  try{
    const page=await practice();
    const coverage=await page.evaluate(async()=>{
      const [a,b]=S.players;
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const ready=async predicate=>{
        const deadline=Date.now()+15000;
        while(!predicate()){
          if(Date.now()>deadline)throw Error('Fitted art not ready '+JSON.stringify(Fitted437.stats()));
          await new Promise(r=>setTimeout(r,30));
        }
      };
      const result={stock:0,shield:0,blocked:0,outOfReach:0,tipFrames:0,unlitFrames:0,fxOff:0,
        reduced:0,maxContactPx:0,maxGlintPx:0,maxGripPx:0};
      let time=performance.now()+2000;
      const previous=AN100.trace,clock=performance.now;
      performance.now=()=>time;
      // Record the blade outline vertex and the centre of the ivory glint
      // independently, in device pixels after the board and local transforms.
      const proto=CanvasRenderingContext2D.prototype;
      const line=proto.lineTo,arc=proto.arc;
      function capture(){
        const points=[],glints=[];
        proto.lineTo=function(x,y){
          if(y===0&&x>0&&this.fillStyle==='#231923'){
            const t=this.getTransform();points.push([t.e+x*t.a,t.f+x*t.b]);
          }
          return line.apply(this,arguments);
        };
        proto.arc=function(x,y,r){
          if(!x&&!y&&r<.01&&this.globalCompositeOperation==='lighter'&&this.fillStyle==='#fffbdf'){
            const t=this.getTransform();glints.push([t.e,t.f]);
          }
          return arc.apply(this,arguments);
        };
        AN100.trace=[];
        try{
          draw();
          const effects=AN100.trace.filter(e=>e.vfx);
          return {effects,points,glints,pose:Fitted437.sample(a)};
        }finally{proto.lineTo=line;proto.arc=arc;AN100.trace=previous}
      }
      const source=()=>attackSources(a).find(s=>s.arm==='R'&&!s.thr&&s.w.key==='hasta');
      const target=src=>targetsFor(a,src).find(v=>v.ref===b);
      const position=(dr,dc)=>{
        a.r=6;a.c=6;b.r=a.r+dr;b.c=a.c+dc;
        AN100.st.delete(a);AN100.st.delete(b);
        computeHL();HL.clear();draw();
      };
      const fire=(src,t)=>{
        const row=an100AtkRow(a,src,t);
        check(row==='thrust'&&!missileOf(src,cheb(a,b)),'Expected a held thrust');
        an100Act(a,row);an100Slash(a,row,src,t);
        check(!AN100.vfx.some(v=>v.p===a),'Generic thrust queued');
      };
      try{
        for(const changed of [false,true]){
          const kit=changed?'shield':'stock';
          if(changed){
            a.wL=mkW('scutum');draw();
            await ready(()=>an100SrcFor(a,tokenForP(a))?.body);
          }
          for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
            if(!dr&&!dc)continue;
            const label=kit+' ('+dr+','+dc+')';
            time+=2400;
            position(dr,dc);
            const src=source(),t=target(src),distance=cheb(a,b);
            check(t&&srcRange(src)===2,'Not reachable '+label);
            if(distance===2){
              S.spikes.push({r:a.r+Math.sign(dr),c:a.c+Math.sign(dc)});
              try{check(!target(src),'Reached through blocked tile '+label);result.blocked++}
              finally{S.spikes.pop()}
            }
            const face=face89(face82({r:a.r,c:a.c},b));
            const from=center(a.r,a.c),to=center(b.r,b.c);
            const dx=(to.x-from.x)/TW,dy=(to.y-from.y)/TW,span=Math.hypot(dx,2*dy);
            const k=26/(1.85*25.4),inset=1-.14*k/span;
            const wantX=dx*inset,wantY=dy*inset-k*(1.17+3.2*1.85/32.5)*Math.sqrt(.75);
            const start=time;
            fire(src,t);
            await ready(()=>{
              draw();
              return !Fitted437.stats().pending&&Fitted437.sample(a)?.name==='attack';
            });
            for(const [elapsed,i] of [[206,3],[270,4],[350,5],[430,6],[535,7]]){
              time=start+elapsed;
              const {effects,points,glints,pose}=capture();
              check(pose.name==='attack'&&pose.face===face&&pose.i===i&&pose.changed===changed,
                'Wrong pose '+label+' '+JSON.stringify(pose));
              if(i===3||i===7){
                check(!effects.length&&!glints.length,'Unexpected trail '+label+' / '+i);
                result.unlitFrames++;continue;
              }
              const e=effects[0];
              check(effects.length===1&&e.id===a.id&&e.vfx==='thrust'&&e.face===face&&e.i===i&&
                e.changed===changed&&e.unit===TW,'Wrong effect '+label+' / '+i);
              check(points.length===1&&glints.length===1,'Missing or duplicate tip '+label+' / '+i+
                ' blade '+points.length+' glint '+glints.length);
              const glint=Math.hypot(glints[0][0]-points[0][0],glints[0][1]-points[0][1]);
              check(glint<.02,'Glint missed blade '+label+' / '+i+' by '+glint);
              result.maxGlintPx=Math.max(result.maxGlintPx,glint);
              const vx=e.tip[0]-e.butt[0],vy=e.tip[1]-e.butt[1];
              const gx=e.grip[0]-e.butt[0],gy=e.grip[1]-e.butt[1];
              const fraction=(gx*vx+gy*vy)/(vx*vx+vy*vy);
              const error=Math.abs(gx*vy-gy*vx)/Math.hypot(vx,vy);
              check(error<.001&&fraction>0&&fraction<1,'Grip missed shaft '+label+' / '+i);
              result.maxGripPx=Math.max(result.maxGripPx,error);
              result.tipFrames++;
              if(i===6){
                const miss=Math.hypot(e.tip[0]-e.base[0]-TW*wantX,e.tip[1]-e.base[1]-TW*wantY);
                check(miss<.01,'Contact missed target '+label+' by '+miss+' px');
                result.maxContactPx=Math.max(result.maxContactPx,miss);
                result[kit]++;
              }
            }
          }
          for(const [dr,dc] of [[0,3],[-3,0],[3,-3],[2,3]]){
            time+=2400;position(dr,dc);
            check(!target(source()),'Beyond reach');result.outOfReach++;
          }
          for(const mode of ['fxOff','reduced']){
            time+=2400;position(1,-2);
            SETTINGS.fx=mode!=='fxOff';SETTINGS.calm=mode==='reduced';
            const src=source();fire(src,target(src));
            time+=430;
            const {effects,glints,pose}=capture();
            check(!effects.length&&!glints.length&&pose.name==='idle','Unexpected motion '+mode);
            result[mode]++;
            SETTINGS.fx=true;SETTINGS.calm=false;
          }
        }
        return result;
      }finally{
        performance.now=clock;AN100.trace=previous;
        a.wL=null;SETTINGS.fx=true;SETTINGS.calm=false;
      }
    });
    assert.equal(coverage.stock,24);assert.equal(coverage.shield,24);
    assert.equal(coverage.tipFrames,144);assert.equal(coverage.blocked,32);
    // Resolve a real attack through the full wrapper stack in each game.
    // Never reset an arm-use or hit-target limit in order to repeat an attack.
    async function resolve(pg,thrown){
      return pg.evaluate(async thrown=>{
        const [a,b]=S.players;
        const src=attackSources(a).find(s=>s.arm==='R'&&!!s.thr===thrown&&s.w.key==='hasta');
        a.r=6;a.c=6;b.r=thrown?2:4;b.c=thrown?6:7;
        AN100.st.delete(a);AN100.st.delete(b);
        const t=targetsFor(a,src).find(v=>v.ref===b);
        if(!t)throw Error('Attack not legal');
        const clock=performance.now,prior=AN100.trace;
        let time=performance.now()+300000;
        try{
          performance.now=()=>time;
          draw();
          AN100.trace=[];
          await doAttack(a,src,t);
          const acts=AN100.trace.filter(e=>e.id===a.id&&e.act).map(e=>e.act);
          const flight=PROJ.filter(v=>v.kind==='spear').length;
          const count=()=>FXL.filter(l=>l.a.r===a.r&&l.a.c===a.c&&l.b.r===b.r&&l.b.c===b.c).length;
          const lines=count();
          if(!thrown)fxLine(a,b,'#ff6a55');
          const released=count()===1;
          time+=430;
          // Switching back from a shield can miss a stock attack page.
          // Sample the held frame again once that page has arrived.
          const deadline=Date.now()+15000;
          do {
            draw();
            if(!Fitted437.stats().pending&&!Fitted437.stats().loading)break;
            await new Promise(r=>setTimeout(r,35));
          } while(Date.now()<deadline);
          draw();
          const effects=AN100.trace.filter(e=>e.id===a.id&&e.vfx);
          if(!thrown&&!effects.length)console.error('No direct glint',JSON.stringify({
            sample:Fitted437.sample(a),stat:Fitted437.stats(),speed:SPEED,trace:AN100.trace.slice(-5),
            t:time,elapsed:time-an100St(a).t0,calm:SETTINGS.calm,fx:SETTINGS.fx}));
          return {acts,flight,lines,released,spent:!a.wR,used:a.hitTargets.has(t.key),
            glowing:effects.some(e=>e.vfx==='thrust'&&e.i===6&&!!e.grip)};
        }finally{performance.now=clock;AN100.trace=prior}
      },thrown);
    }
    const thrust=await resolve(page,false);
    await page.close();
    const other=await practice();
    const toss=await resolve(other,true);
    console.log(JSON.stringify({engine,version:browser.version(),...coverage,thrust,toss,errors}));
    assert.deepEqual(thrust,{acts:['thrust'],flight:0,lines:0,released:true,spent:false,used:true,glowing:true});
    assert.deepEqual(toss,{acts:['throw'],flight:1,lines:1,released:true,spent:true,used:true,glowing:false});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
