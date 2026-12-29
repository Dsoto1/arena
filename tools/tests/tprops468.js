// tprops468 · Enhanced snakes and fallen bodies in a disposable local match.
// tarena463 covers the raised/retracted traps and the pieces of the broken pillar.
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const path=require('node:path'),assert=require('node:assert/strict');

async function match(browser,url,off){
  const pg=await browser.newPage({viewport:{width:1400,height:950},serviceWorkers:'block'});
  const errors=[];
  try{
    pg.setDefaultTimeout(90000);
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
    await T.boot(pg,{seed:468,ls:{flavius_tok93auto:'0',flavius_props468off:off?'1':'0'}});
    // Install before the board caches native drawImage. Only count successful
    // calls on the board itself, never downloads, previews or shadow bakes.
    await pg.addInitScript(()=>{
      const native=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
        const result=native.call(this,image,...a);
        const src=image.src||image.of?.src; /* a crop cut once (468) names its sheet */
        if(window.probe468&&this.canvas.id==='cv'&&src){
          const match=src.match(/\/(glykon|arenosus|fallen)468-01\.webp(?:[?#]|$)/);
          if(match)window.probe468.push(match[1]);
        }
        return result;
      };
    });
    await pg.goto(url,{timeout:150000});await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.bases101=false;
      menuHide();
      const seats=['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:''}));
      startEvent({ev:'democritus',loc:6,seed:463,order:[0,1,2,3],seats,opts:{spect:0,mods:false}});
    });
    await pg.waitForFunction(()=>{
      if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
      return __W.isTurnReady(true);
    });
    await pg.evaluate(async()=>{
      if(S.phase==='choice')await act(()=>takeChoice(cur(),'coin'));
      XRAY='off';S.mode='';S.pillars=[];S.spikes=[];S.tunnels=[];S.tunExit=S.chest=null;
      S.players.forEach((p,i)=>{[p.r,p.c]=[[6,6],[8,8],[3,6],[6,3]][i]});
      S.npcs=[mkNPC('snake','Glykon',7,6),mkNPC('snake','Arenosus',5,7),mkNPC('bear','Ursa',10,7)];
      computeHL();render();draw();
    });
    await pg.waitForFunction(()=>Wild438.ready('ursa')===true);
    await pg.evaluate(()=>{
      const n=S.npcs[2];n.alive=false;
      BUS.emit('hit',{target:{id:n.id,name:n.name,npc:true},amount:9,after:{hp:0}});
      // Exercise the persistent pile, not the transient fall animation.
      const saved=window.animOn;window.animOn=()=>false;
      try{eliminate(S.players[1],{type:'env'})}finally{window.animOn=saved}
      draw();
    });
    if(!off){
      await pg.waitForFunction(()=>[Snakes468.ready('glykon'),Snakes468.ready('arenosus'),Fallen468.ready()].every(v=>v!==false));
      const atlas=await pg.evaluate(()=>{
        const checks={otherBeasts:Snakes468.ready('ursa')===null,fallen:Fallen468.ready()===true};
        for(const k of ['glykon','arenosus']){
          const im=Snakes468.image(k),cells=new Set();
          if(Snakes468.ready(k)!==true||!im?.naturalWidth)throw Error('Missing page for '+k);
          for(const [pose,n] of Object.entries({idle:1,walk:6,attack:5,hit:3,die:5})){
            for(let i=0;i<n;i++)for(let dir=0;dir<8;dir++){
              const r=Snakes468.rect(k,pose+i,dir),[x,y,w,h]=r||[];
              if(!r||r.length!==6||!r.every(Number.isFinite)||![x,y,w,h].every(Number.isInteger)||
                  x<0||y<0||w<=0||h<=0||x+w>im.naturalWidth||y+h>im.naturalHeight)
                throw Error('Bad snake cell '+[k,pose+i,dir,r]);
              cells.add([x,y,w,h].join(','));
            }
          }
          checks[k]=cells.size;
        }
        return checks;
      });
      assert.deepEqual(atlas,{otherBeasts:true,fallen:true,glykon:160,arenosus:160});
    }
    // The bear's death animation can start late while the action sheet loads.
    await pg.waitForFunction(()=>{
      const n=CV107.stats.d3;draw();return CV107.stats.d3>n;
    },null,{polling:150});
    const report=await pg.evaluate(()=>{
      const state=()=>JSON.stringify([S.players.map(p=>[p.r,p.c,p.alive]),S.npcs.map(n=>[n.r,n.c,n.alive]),S.piles]);
      const before=state(),frames=[];
      draw();
      const masks=new Map(CV107.shadows);
      try{
        for(const z of [1,1.5,2.4,1.25,1]){
          CAM.z=z>1?z:null;S.zoomIn=z>1;
          window.probe468=[];
          const n=CV107.stats.d3;draw();
          frames.push({z,tw:TW,bear:CV107.stats.d3>n,images:[...new Set(window.probe468)].sort(),
            stable:CV107.shadows.size===masks.size&&[...masks].every(([key,c])=>CV107.shadows.get(key)===c)});
        }
      }finally{delete window.probe468}
      return {frames,contour:CV107.contour,masks:masks.size,unchanged:state()===before};
    });
    console.log(engine,off?'468 off':'468 on',report);
    assert.equal(report.contour,!off);
    assert.ok(off?report.masks===0:report.masks>=2,'expected both contact masks only with 468 on');
    assert.ok(report.unchanged,'drawing changed the match');
    for(const f of report.frames){
      assert.ok(Math.abs(f.tw-report.frames[0].tw*f.z)<.001,'wrong zoom '+f.z);
      assert.ok(f.bear,'missing fallen bear at '+f.z);
      assert.deepEqual(f.images,off?[]:['arenosus','fallen','glykon'],'board images at '+f.z);
      assert.ok(f.stable,'rebuilt a contact mask at '+f.z);
    }
    assert.deepEqual(errors,[]);
  }finally{await pg.close()}
}
(async()=>{
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const browser=await chromium.launch();
  try{await match(browser,url,false);await match(browser,url,true)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
