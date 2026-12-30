'use strict';
// node check-memory.cjs webkit http://127.0.0.1:3000/roma-fast/ [--step=33] [--restore-only|--no-restore]
// Count requested RGBA8 texture storage. Excludes driver padding, framebuffers,
// decoded source images, the JS heap, and staging buffers. No WebGL handles or
// decoded images held by the observer after their owner releases them.
const pw=require('playwright'), assert=require('node:assert/strict');
const [engine='webkit',address='http://127.0.0.1:3000/roma-match/',...args]=process.argv.slice(2);
const url=new URL(address);
url.searchParams.set('renderer','gpu');
const step=Number(args.find(a=>a.startsWith('--step='))?.slice(7)||0);
assert(Number.isInteger(step)&&step>=0);
const out=o=>console.log(JSON.stringify(o));
function observe(){
  const ids=new WeakMap(),live=new Map(),tracked=new WeakSet(),events=[],unsupported=new Set();
  const s={stage:'boot',creates:0,uploads:0,deletes:0,draws:0,uploadedBytes:0,
    liveBytes:0,peakBytes:0,deletedBytes:0,losses:0,restorations:0,invalidatedBytes:0,
    buffers:0,bufferCreates:0,bufferDeletes:0,bufferAllocations:0};
  const orig=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,...args){
    const gl=orig.call(this,kind,...args);
    if(!gl||this.id!=='view'||!kind.includes('webgl')||tracked.has(gl))return gl;
    tracked.add(gl);
    const patch=(name,after)=>{
      const fn=gl[name];if(!fn)return;
      gl[name]=function(...a){const v=fn.apply(this,a);after(v,...a);return v};
    };
    patch('createTexture',t=>{if(t){ids.set(t,++s.creates);live.set(s.creates,{bytes:0})}});
    patch('deleteTexture',(_,t)=>{
      const id=ids.get(t),m=live.get(id);if(!m)return;
      live.delete(id);s.deletes++;s.liveBytes-=m.bytes;s.deletedBytes+=m.bytes;
      events.push({stage:s.stage,op:'delete',id,bytes:m.bytes});
    });
    patch('texImage2D',(_,target,level,internal,...a)=>{
      const src=a.at(-1),sourceOverload=a.length===3;
      const [w,h]=sourceOverload?[src.naturalWidth||src.width,src.naturalHeight||src.height]:a;
      const [fmt,type]=sourceOverload?a:a.slice(3);
      const id=ids.get(gl.getParameter(gl.TEXTURE_BINDING_2D)),old=live.get(id);
      if(!old||target!==gl.TEXTURE_2D||level!==0||fmt!==gl.RGBA||type!==gl.UNSIGNED_BYTE||
        !(internal===gl.RGBA||internal===gl.RGBA8)||!(w*h>0)){
        unsupported.add('Unknown texImage2D format, level or binding');return;
      }
      const bytes=w*h*4, name=src?.src?.split('/').pop().split('?')[0]?.slice(0,70)||src?.constructor.name||'allocation';
      live.set(id,{name,w,h,bytes});
      s.liveBytes+=bytes-old.bytes;s.uploadedBytes+=bytes;s.uploads++;
      s.peakBytes=Math.max(s.peakBytes,s.liveBytes);
      events.push({stage:s.stage,op:'upload',id,name,w,h,bytes});
    });
    for(const name of ['texSubImage2D','texStorage2D','generateMipmap','compressedTexImage2D','copyTexImage2D','copyTexSubImage2D'])
      patch(name,()=>unsupported.add(name));
    // Vertex content changes on every draw. Reallocation of the underlying
    // store, or an unbounded stream of replacement buffers, is different.
    patch('createBuffer',v=>{if(v){s.buffers++;s.bufferCreates++}});
    patch('deleteBuffer',(_,v)=>{if(v){s.buffers--;s.bufferDeletes++}});
    patch('bufferData',()=>s.bufferAllocations++);
    patch('drawArrays',()=>s.draws++);
    this.addEventListener('webglcontextlost',()=>{
      s.losses++;s.invalidatedBytes+=s.liveBytes;s.liveBytes=0;s.buffers=0;live.clear();
    });
    this.addEventListener('webglcontextrestored',()=>s.restorations++);
    return gl;
  };
  window.audit23={
    stage:n=>{s.stage=n},
    snap:()=>({...s,live:live.size,liveMiB:+(s.liveBytes/1048576).toFixed(3),
      textureSizes:Array.from(live.values(),v=>v.bytes).sort((a,b)=>a-b),
      unsupported:[...unsupported],events:events.splice(0)})
  };
}
async function run(){
  const b=await pw[engine].launch();
  const errors=[],failures=[];let workers=0,bundles=0;
  try{
    const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
    p.on('worker',()=>workers++);
    p.on('response',r=>{if(new URL(r.url()).pathname.endsWith('/engine.bin')&&r.ok())bundles++});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='warning')console.error(m.text().slice(0,170))});
    await p.addInitScript(observe);
    await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});
    await p.waitForFunction(()=>loaded||$('loader').textContent.includes('Unable'),null,{timeout:120000});
    const info=await p.evaluate(()=>{
      if(!loaded||!isMatch||!ctx?.gpu)throw Error('Loaded WebGL CPU duel required');
      if(!settings.paused)pause(true);
      return {seed:show.record.seed,seeds:[...games.keys()],screen:[view.width,view.height]};
    });
    out({engine,version:b.version(),url:url.href,step,...info});
    async function report(label,extra={}){
      const stats=await p.evaluate(()=>{
        const gl=view.getContext('webgl');
        // Older fixed-sheet builds do not have a page registry.
        const sheets=typeof sprites==='undefined'?{bytes:0,pages:[]}:sprites.stats();
        return {...audit23.snap(),glError:gl.getError(),seed:show.record.seed,
          spriteBytes:sheets.bytes,pages:[...sheets.pages].sort()};
      });
      out({label,...extra,...stats});
      assert.deepEqual(stats.unsupported,[]);assert.equal(stats.glError,0);
      return stats;
    }
    const boot=await report('ready');
    assert(boot.liveBytes>0&&boot.draws>0&&!boot.losses);
    // Derive the fixed footprint from boot. It includes the two light
    // plates and masks even if the set of always-loaded sprites changes.
    const bootSpriteBytes=boot.spriteBytes;
    const checkFootprint=s=>{
      const bytes=boot.liveBytes+s.spriteBytes-bootSpriteBytes;
      const count=boot.live+s.pages.length-boot.pages.length;
      assert.equal(s.liveBytes,bytes,s.stage+' unexpected resident RGBA bytes');
      assert.equal(s.live,count,s.stage+' unexpected resident texture count');
      assert.equal(s.buffers,boot.buffers,s.stage+' unexpected vertex buffer count');
      assert.equal(s.textureSizes.reduce((a,b)=>a+b,0),bytes,s.stage+' texture ledger mismatch');
    };
    const checkReturn=s=>{
      checkFootprint(s);
      for(const k of ['seed','live','liveBytes','spriteBytes','pages','textureSizes'])
        assert.deepEqual(s[k],boot[k],s.stage+' did not restore '+k);
    };
    const verify=(s,base,swap=false)=>{
      checkFootprint(s);
      const added=swap?s.pages.filter(x=>!base.pages.includes(x)).length:0;
      const removed=swap?base.pages.filter(x=>!s.pages.includes(x)).length:0;
      if(!swap)for(const k of ['seed','spriteBytes','pages','textureSizes'])
        assert.deepEqual(s[k],base[k],s.stage+' changed '+k+' mid-bout');
      const deltas={creates:added,uploads:added,deletes:removed,losses:0,restorations:0,
        bufferCreates:0,bufferDeletes:0,bufferAllocations:0};
      for(const [key,expected] of Object.entries(deltas)){
        const actual=s[key]-base[key];
        if(actual!==expected)failures.push(s.stage+' '+key+' delta '+actual+' expected '+expected);
      }
      assert(s.draws>base.draws);
    };
    checkFootprint(boot);
    let current=boot;
    async function views(label,base){
      await p.evaluate(label=>{
        audit23.stage(label);
        for(let i=0;i<3;i++)for(const key of ['dark','ringside','more','forward','prev','less','fitview','sunny']){
          $(key).click();render();
        }
        if(settings.night||cam.follow||cam.z!==1)throw Error('View not reset');
      },label);
      const state=await report(label);
      verify(state,base);
      return state;
    }
    if(!args.includes('--restore-only')){
      current=await views('views',boot);
      const seen=new Set();
      for(let n=0;n<=info.seeds.length;n++){
        const expected=info.seeds[(info.seeds.indexOf(info.seed)+n)%info.seeds.length];
        if(n){
          const before=workers,prior=bundles,start=Date.now();
          await p.evaluate(n=>{audit23.stage('worker-'+n);$('new').click()},n);
          await p.waitForFunction(()=>!$('new').disabled,null,{timeout:105000});
          await p.evaluate(()=>{pause(true);render()});
          const ws=await report('new-bout',{ms:Date.now()-start,workers,bundles});
          assert.equal(ws.seed,expected,'New bout failed to advance');assert(workers>before||bundles>prior,'No worker or engine request detected');
          verify(ws,current,true);
          current=ws;
        }
        const detail=await p.evaluate(({expected,step})=>{
          const game=show.record;
          if(game.seed!==expected||game.hash!==games.get(game.seed))throw Error('Unexpected bout');
          audit23.stage('bout-'+expected);
          show.reset();
          let frames=0,attacks=0;
          for(const [i,e] of game.events.entries()){
            const j=show.job;
            if(e!==j.event||house.people.length!==32)throw Error('Event or crowd mismatch');
            audit23.stage('seed '+expected+' event '+i+' '+e.type);
            if(i%4===0)$(settings.night?'sunny':'dark').click();
            if(i%5===0)$('ringside').click();
            const samples=new Set([j.total*.45]);
            if(e.type==='attack'){
              attacks++;
              samples.add(j.wind+j.hold*.5);samples.add(j.end-80);
            }
            if(step)for(let t=0;t<j.total-.001;t+=step)samples.add(t);
            for(const t of [...samples].sort((a,b)=>a-b)){
              show.advance(t-show.elapsed);camera(16);render();frames++;
            }
            if(e.type==='end')break;
            show.advance(j.total-show.elapsed);
          }
          if(show.job.type!=='end'||!attacks)throw Error('Incomplete duel');
          $('sunny').click();$('fitview').click();render();
          return {frames,attacks,events:game.events.length,hash:game.hash};
        },{expected,step});
        seen.add(expected);
        const action=await report('action',detail);
        verify(action,current);
        current=action;
      }
      assert.equal(seen.size,info.seeds.length);
      assert(seen.size>=5,'Expected the five Roma duels');
      current=await views('repeat-views',current);
      checkReturn(current);
    }
    if(!args.includes('--no-restore')){
      const supported=await p.evaluate(()=>{
        const gl=view.getContext('webgl'),ext=gl.getExtension('WEBGL_lose_context');
        if(!ext)return false;
        audit23.stage('loss');
        window.restore23=()=>ext.restoreContext();ext.loseContext();return true;
      });
      if(!supported)out({label:'restore',status:'extension unavailable'});
      else{
        await p.waitForFunction(()=>lost,null,{timeout:15000});
        const loss=await p.evaluate(()=>audit23.snap());
        out({label:'lost',...loss});assert.equal(loss.liveBytes,0);assert.equal(loss.losses,1);
        assert.equal(loss.live,0);assert.equal(loss.buffers,0);
        assert.equal(loss.invalidatedBytes,current.liveBytes);
        await p.waitForTimeout(150);
        await p.evaluate(()=>{audit23.stage('restore');restore23()});
        await p.waitForFunction(()=>!lost&&$('loader').hidden,null,{timeout:60000});
        const rgba=await p.evaluate(()=>{
          show.reset();$('fitview').click();$('sunny').click();render();
          const gl=view.getContext('webgl'),pixel=new Uint8Array(4);
          gl.readPixels(view.width>>1,view.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          return [...pixel];
        });
        const after=await report('restored',{rgba});
        assert(rgba.slice(0,3).some(Boolean),'Empty frame after restoration');
        assert.equal(after.restorations,1);assert(after.draws>loss.draws);
        checkReturn(after);
        assert.equal(after.creates-loss.creates,boot.live,'Unexpected restored texture count');
        assert.equal(after.uploads-loss.uploads,boot.live,'Unexpected restored uploads');
        assert.equal(after.uploadedBytes-loss.uploadedBytes,boot.liveBytes,'Unexpected restored RGBA bytes');
        assert.equal(after.deletes,loss.deletes,'Texture churn during restore');
        checkReturn(await views('post-restore-views',after));
      }
    }
    out({label:'summary',workers,bundles,errors,failures,pass:!errors.length&&!failures.length});
    assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
  }finally{await b.close()}
}
module.exports={observe}; if(require.main===module)run().catch(err=>{console.error(err);process.exitCode=1});
