// Run from preview.py ... trajan damnatio --practice, after building the page.
// node /path/to/proof/check-sling.cjs chromium   (or webkit)
// One local Practice instance per engine. The matrix exercises display calls
// without spending dice or ammunition. Only the last shot calls doAttack.
const assert=require('node:assert/strict'),path=require('node:path'),pw=require('playwright');
const T=require(process.cwd()+'/tools/tests/_wait'),serve=require(process.cwd()+'/tools/perf95/serve');
const engine=process.argv[2]||'chromium';
assert(['chromium','webkit'].includes(engine));

async function main(){
  const url=await serve(path.resolve('flavius-arena.html'));
  assert(url.startsWith('http://127.0.0.1:'));
  const browser=await pw[engine].launch(),errors=[];
  try{
    const pg=await browser.newPage({viewport:{width:1060,height:760},serviceWorkers:'block'});
    pg.on('pageerror',e=>errors.push(e.message));
    pg.on('console',m=>{if(m.text().startsWith('sling-check'))console.error(engine,m.text())});
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin&&
      r.request().method()==='GET'?r.continue():r.abort());
    pg.setDefaultTimeout(180000);
    await T.boot(pg,{seed:439});
    await pg.goto(url);
    await T.ready(pg,180000);
    await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      menuShow();playNowMenu();
    });
    await pg.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await pg.selectOption('#duel439cpu','venatore');
    await pg.selectOption('#mBody #fighterDetail','enhanced');
    await pg.locator('#mBtns button').filter({hasText:'Damnatio'}).click();
    await pg.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
      ['choice','action'].includes(S.phase)&&!Fitted437.stats().loading&&!Fitted437.stats().pending);
    const roles=await pg.evaluate(async()=>{
      if(S.phase==='choice')await takeChoice(S.players[0],'coin');
      await __W.frames(4);
      S.busy=true;SPEED='slow';
      SETTINGS.fx=true;SETTINGS.calm=false;SETTINGS.cam88=false;SETTINGS.anim88='full';
      draw();
      return S.players.map(v=>[v.wR.key,Fitted437.sample(v)?.role]);
    });
    assert.deepEqual(roles,[['sling','damnatio'],['hasta','trajan']]);
    console.error(engine,'Practice ready');
    const coverage=await pg.evaluate(async()=>{
      const [a,b]=S.players,ammo=a.wR.ammoLeft;
      const source=()=>attackSources(a).find(s=>s.arm==='R'&&!s.thr&&s.w.key==='sling');
      const target=src=>targetsFor(a,src).find(t=>t.ref===b);
      const previous=AN100.trace,clock=performance.now,pillars=S.pillars,spikes=S.spikes;
      const proto=CanvasRenderingContext2D.prototype,arc=proto.arc,line=proto.lineTo,ellipse=proto.ellipse;
      let time=performance.now()+3000,label='Setup';
      const check=(ok,why)=>{if(!ok)throw Error(label+' / '+why)};
      const dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);
      const result={inRange:0,blocked:0,outOfRange:0,principal:0,oblique:0,shield:0,
        visibleStones:0,lit:0,maxReleaseGap:0,maxPouchError:0,maxGlintError:0,
        maxCradleErrorPx:0,minSeparationPx:Infinity,cradleChecks:0,openChecks:0,
        maxPaintError:0,maxLandingError:0,maxTrailError:0,trailChecks:0,motionChecks:[],real:null};
      async function ready(predicate){
        const deadline=Date.now()+45000;
        while(!predicate()){
          check(Date.now()<deadline,'Page timed out '+JSON.stringify(Fitted437.stats()));
          await new Promise(resolve=>setTimeout(resolve,32));
        }
      }
      const owned=()=>PROJ.filter(v=>v.kind==='stone'&&v.sling437);
      const duplicate=()=>PROJ.some(v=>v.kind==='stone'&&!v.sling437)||STUCK.some(v=>v.kind==='stone');
      function position(dr,dc){
        time+=3000;
        a.r=6;a.c=6;b.r=a.r+dr;b.c=a.c+dc;
        for(const p of [a,b])AN100.st.delete(p);
        computeHL();HL.clear();draw();
        check(!owned().length,'Previous shot not retired');
      }
      function fire(){
        const src=source(),t=target(src),row=an100AtkRow(a,src,t);
        check(t&&row==='attack'&&missileOf(src,cheb(a,b))==='stone','Wrong source or target');
        an100Act(a,row);an100Slash(a,row,src,t);
      }
      async function warm(){
        await ready(()=>{
          draw();
          const state=Fitted437.stats();
          return !state.loading&&!state.pending&&Fitted437.sample(a)?.name==='attack';
        });
      }
      // Intercept real paths and their final canvas transforms before rasterization,
      // independently of AN100.trace. Detect a second stone, even at the same point.
      function capture(){
        const stones=[],lights=[],tails=[],cradles=[];
        proto.ellipse=function(x,y,rx,ry){
          // The sling is painted in a nested coordinate system. A leather
          // cradle centred at the origin narrows as the loose cord opens.
          if(x===0&&y===0&&rx===.058&&this.strokeStyle==='#ffdfa0'){
            const m=this.getTransform();
            cradles.push({at:[m.e,m.f],width:ry});
          }
          return ellipse.apply(this,arguments);
        };
        proto.lineTo=function(x,y){
          if(typeof this.strokeStyle==='string'&&/^rgba?\(112,\s*51,\s*18[,)]/.test(this.strokeStyle)){
            const m=this.getTransform();
            tails.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
          }
          return line.apply(this,arguments);
        };
        proto.arc=function(x,y,r){
          if(this.fillStyle==='#241c19'||this.fillStyle==='#ffe2a0'&&this.globalCompositeOperation==='lighter'&&Math.abs(r-TW*.012)<.0001){
            const m=this.getTransform();
            const point={x,y,at:[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]};
            (this.fillStyle==='#241c19'?stones:lights).push(point);
          }
          return arc.apply(this,arguments);
        };
        AN100.trace=[];
        try{
          draw();
          const entries=AN100.trace.filter(v=>v.vfx==='sling');
          return {entries,stones,lights,tails,cradles,pose:Fitted437.sample(a)};
        }finally{AN100.trace=previous;proto.arc=arc;proto.lineTo=line;proto.ellipse=ellipse}
      }
      function inspect(phase,face,changed,opening=false){
        const {entries,stones,lights,tails,cradles,pose}=capture();
        check(entries.length===1&&entries[0].phase===phase,'Expected '+phase+' got '+JSON.stringify(entries));
        const e=entries[0],active=['release','flight','impact'].includes(phase);
        check(e.id===a.id&&e.face===face&&e.unit===TW&&!!e.changed===changed,'Wrong draw '+JSON.stringify(e));
        check(pose.role==='damnatio'&&pose.face===face&&pose.changed===changed,'Wrong pose '+JSON.stringify(pose));
        check(stones.length===1,'Expected one painted stone during '+phase+' got '+stones.length);
        check(!duplicate()&&!AN100.vfx.some(v=>v.p===a),'Duplicate missile, spent stone or slash');
        const dot=stones[0],m=ctx.getTransform(),[x,y]=e.stone;
        const paint=dist(dot.at,[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
        check(paint<.002,'Rendered stone differs from trace '+paint+' '+JSON.stringify({phase,dot,m,x,y}));
        result.maxPaintError=Math.max(result.maxPaintError,paint);
        result.visibleStones++;
        if(active){
          check(lights.length===1&&e.fx&&dist(e.stone,e.fx)<.001,'Glint count or anchor '+lights.length);
          const error=dist(dot.at,lights[0].at);
          check(error<.01,'Glint drift in device pixels '+error);
          result.maxGlintError=Math.max(result.maxGlintError,error);
          result.lit++;
        }else check(!lights.length&&e.fx==null,'Unexpected light before release');
        if(phase==='windup'||phase==='release'||opening){
          check(cradles.length===1,'Expected a single painted pouch, got '+cradles.length);
          const pouch=cradles[0],delta=dist(dot.at,pouch.at);
          if(opening){
            check(pouch.width<.042&&delta>.01,'Stone failed to separate as the pouch opened '+delta);
            result.minSeparationPx=Math.min(result.minSeparationPx,delta);
            result.openChecks++;
          }else{
            check(pouch.width===.042&&delta<.01,'Stone outside painted cradle '+delta);
            result.maxCradleErrorPx=Math.max(result.maxCradleErrorPx,delta);
            result.cradleChecks++;
          }
        }
        if(phase==='windup'||phase==='release'){
          const miss=dist(e.pouch,e.stone);
          check(miss<.001,'Stone outside pouch '+miss);
          result.maxPouchError=Math.max(result.maxPouchError,miss);
        }
        if(phase==='flight'){
          check(tails.length===5,'Expected five connected trail segments, got '+tails.length);
          const offset=dist(dot.at,tails[tails.length-1]);
          check(offset<.01,'Trail detached from painted stone '+offset);
          result.maxTrailError=Math.max(result.maxTrailError,offset);
          result.trailChecks++;
        }else check(!tails.length,'Stale trail '+phase);
        if(phase==='impact'){
          const to=center(b.r,b.c),error=dist(e.stone,[to.x,to.y-.64*TW]);
          check(error<.001&&dist(e.target,e.stone)<.001,'Impact off target '+error);
          result.maxLandingError=Math.max(result.maxLandingError,error);
        }
        return e;
      }
      async function trajectory(start,changed){
        const d=cheb(a,b),flight=260+70*d,face=face89(face82({r:a.r,c:a.c},b));
        check(owned().length===1&&!duplicate(),'Wrong number of projectiles before windup');
        time=start+399.99;
        await warm();
        const before=inspect('windup',face,changed);
        time=start+400;
        const release=inspect('release',face,changed);
        const gap=dist(before.stone,release.stone);
        check(gap<.05&&dist(release.stone,release.origin)<.001,'Gap at handoff '+gap);
        result.maxReleaseGap=Math.max(result.maxReleaseGap,gap);
        time=start+400+1000/60;
        inspect('flight',face,changed,true);
        time=start+400+flight/2;
        const mid=inspect('flight',face,changed);
        const avg=[(mid.origin[0]+mid.target[0])*.5,(mid.origin[1]+mid.target[1])*.5];
        check(dist(mid.origin,release.stone)<.001&&mid.stone[1]<avg[1],'Flight origin or arc');
        time=start+400+flight;
        inspect('impact',face,changed);
        return face;
      }
      performance.now=()=>time;
      try{
        // Temporarily remove only scenery that blocks sight in this disposable
        // Practice instance. Restore the actual board before the real attack.
        S.pillars=[];S.spikes=[];
        a.r=a.c=6;
        const src=source();
        check(srcRange(src)===5&&ammo>0,'Expected loaded five-tile sling');
        for(let dr=-6;dr<=6;dr++)for(let dc=-6;dc<=6;dc++){
          if(!dr&&!dc)continue;
          b.r=a.r+dr;b.c=a.c+dc;
          const d=cheb(a,b);
          if(d>5){
            check(!target(src),'Exceeded five tiles');
            result.outOfRange++;continue;
          }
          check(target(src),'Expected clear target '+dr+','+dc);
          result.inRange++;
          if(d>1){
            // First interior sample of the board's integer line, ties outwards.
            const step=x=>Math.sign(x)*Math.round(Math.abs(x)/d);
            S.spikes.push({r:a.r+step(dr),c:a.c+step(dc)});
            try{check(!target(src),'Through a spike '+dr+','+dc);result.blocked++}
            finally{S.spikes.pop()}
          }
        }
        const axes=[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]];
        const directions=new Set();
        for(const [dr,dc] of axes){
          const faces=new Set();
          for(let d=1;d<=5;d++){
            label='Stock '+[dr*d,dc*d];
            position(dr*d,dc*d);fire();
            faces.add(await trajectory(time,false));
            result.principal++;
          }
          check(faces.size===1,'Bearing changed with distance');
          directions.add([...faces][0]);
        }
        check(directions.size===8,'Missing bearing');
        for(const [dr,dc] of [[2,5],[5,2],[5,-2],[2,-5],[-2,-5],[-5,-2],[-5,2],[-2,5]]){
          label='Off-axis '+[dr,dc];
          position(dr,dc);fire();await trajectory(time,false);result.oblique++;
        }
        console.log('sling-check: stock and oblique passed');
        time+=3000;
        a.wL=mkW('scutum');draw();
        await ready(()=>an100SrcFor(a,tokenForP(a))?.body);
        for(const [dr,dc] of axes){
          label='Shield '+[dr*2,dc*2];
          position(dr*2,dc*2);fire();await trajectory(time,true);result.shield++;
        }
        a.wL=null;
        for(const mode of ['effects off','reduce motion','animations off']){
          label=mode;
          position(1,-2);
          SETTINGS.fx=mode!=='effects off';
          SETTINGS.calm=mode==='reduce motion';
          SETTINGS.anim88=mode==='animations off'?'off':'full';
          fire();time+=400;
          const {entries,lights,pose}=capture();
          check(!owned().length&&!entries.length&&!lights.length&&pose.name==='idle','Unexpected fitted motion');
          result.motionChecks.push(mode);
          SETTINGS.fx=true;SETTINGS.calm=false;SETTINGS.anim88='full';
        }
        check(a.wR.ammoLeft===ammo&&a.armUses.R===0,'Display consumed ammunition or an action');
        // Make the last stone go through the real wrapper stack. No scripted
        // damage or attack reset here. The last stone must survive the windup.
        label='Real attack';
        S.pillars=pillars;S.spikes=spikes;
        position(-2,1);
        a.wR.ammoLeft=0;
        check(!source(),'Empty sling attack appeared');
        a.wR.ammoLeft=1;
        const weapon=a.wR,s=source(),t=target(s);
        check(t,'Cannot target Trajan');
        const uses=a.armUses.R,attacks=a.attacks;
        const start=time;
        const lines=()=>FXL.filter(l=>l.a.r===a.r&&l.a.c===a.c&&l.b.r===b.r&&l.b.c===b.c).length;
        const first=H100.n;
        await doAttack(a,s,t);
        const arrival=start+660+70*cheb(a,b);
        const words=H100.list.filter(v=>v.n>first&&v.key===b);
        const flashes=HITFX.filter(v=>v.r===b.r&&v.c===b.c&&v.kind==='hit'&&v.t0>=start);
        check(words.length&&words.every(v=>v.t0>=arrival-.001),'Readout before impact '+JSON.stringify(words.map(v=>[v.t0-start,v.text])));
        check(flashes.every(v=>v.slingHeight===.64&&Math.abs(v.t0-arrival)<.001),'Unmatched impact flash');
        result.feedback={arrivalMs:arrival-start,readoutsMs:words.map(v=>Math.round(v.t0-start)),flashes:flashes.length};
        check(!lines()&&!duplicate(),'Duplicate attack line or native projectile');
        check(a.wR===weapon&&weapon.ammoLeft===0&&!source(),'Final ammunition or held item');
        check(a.armUses.R===uses+1&&a.attacks===attacks+1&&a.hitTargets.has(t.key),'Action usage');
        await trajectory(start,false);
        time+=125;
        inspect('spent',face89(face82({r:a.r,c:a.c},b)),false);
        // Confirm that attack-specific ownership did not eat a subsequent line.
        fxLine(a,b,'#ff6a55');
        check(lines()===1,'Stale ownership after shot');
        time+=3000;
        const idle=capture();
        check(!owned().length&&!idle.entries.length&&!idle.stones.length&&!idle.lights.length,'Empty sling reloaded itself');
        check(idle.cradles.length===1&&idle.pose.name==='idle'&&a.wR===weapon,'Empty sling disappeared after recovery');
        check(weapon.ammoLeft===0,'Ammunition changed on recovery');
        // A separate crowd stone still uses the native queue and timing.
        projectile('stone',{x:0,y:0},()=>scr(b,.62),{dur:620,arc:.9});
        check(!owned().length&&PROJ.filter(x=>x.kind==='stone').length===1,'Native stone stolen');
        time+=700;draw();
        check(!duplicate(),'Native stone failed to retire');
        result.nativeStonePreserved=true;
        result.real={range:cheb(a,b),consumed:1,ammoLeft:weapon.ammoLeft,held:true,emptyPouch:true,
          uses:a.armUses.R-uses,attacks:a.attacks-attacks,duplicateEffects:0};
        return result;
      }finally{
        performance.now=clock;AN100.trace=previous;proto.arc=arc;proto.lineTo=line;
        S.pillars=pillars;S.spikes=spikes;a.wL=null;
        SETTINGS.fx=true;SETTINGS.calm=false;SETTINGS.anim88='full';
      }
    });
    assert.equal(coverage.inRange,120);assert.equal(coverage.blocked,112);assert.equal(coverage.outOfRange,48);
    assert.equal(coverage.principal,40);assert.equal(coverage.oblique,8);assert.equal(coverage.shield,8);
    assert.equal(coverage.visibleStones,286);assert.equal(coverage.lit,228);assert.equal(coverage.trailChecks,114);
    assert.equal(coverage.cradleChecks,114);assert.equal(coverage.openChecks,57);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,version:browser.version(),...coverage,errors}));
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
