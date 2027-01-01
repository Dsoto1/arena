// A36 · Painted beasts in a disposable live match. No saved turns or external requests.
const {chromium,engine}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {fauna:{pack,keys},champions,wildLimit}=require('../../src/board/436-fighterpages');
const roster=[['lion','Leo'],['lion','Leaena'],['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus']];
const names=roster.map(([,name])=>name.toLowerCase());
const root=path.resolve(__dirname,'../../assets/fighters');
const read=id=>JSON.parse(fs.readFileSync(path.join(root,id,'index.json'),'utf8'));

function checkPack(){
  assert.match(pack,/^fauna-[a-f0-9]{8}$/);
  assert.deepEqual([...keys].sort(),[...names].sort());
  assert.equal(wildLimit,14*1024*1024);
  // fighter-packs checks immutable files and the five retained wild1 entries.
  // Check every new crop and space for two concurrent decodes with all NPCs idle.
  const {cells,pages}=read(pack),files=['index.json'];
  for(const k of names){
    const rects=Object.values(cells[k]).flat().map(r=>r.slice(0,5).join(','));
    assert.equal(new Set(rects).size,160,k+' needs 20 poses in eight directions');
  }
  let idle=0,largest=0;
  for(const [id,page] of Object.entries(pages)){
    const size=4*page.w*page.h;
    if(id.endsWith('-rest'))idle+=size;
    else largest=Math.max(largest,size);
    if(names.includes(id.split('-')[0]))files.push(page.file);
  }
  assert(idle+2*largest<=wildLimit,'All idle pages plus two actions must fit');
  assert.equal(files.length,1+names.length*17);
  // Check even the directions that this short match won't request.
  const dir=path.join(root,pack);
  let bytes=0;
  for(const file of files){
    const data=fs.readFileSync(path.join(dir,file));
    bytes+=data.length;
    if(file.endsWith('.webp')){
      assert.equal(data.toString('ascii',0,4),'RIFF',file);
      assert.equal(data.toString('ascii',8,12),'WEBP',file);
      assert.equal(data.readUInt32LE(4)+8,data.length,'Truncated '+file);
    }
  }
  return bytes;
}

async function match(pg,url){
  const errors=[],requests=[],origin=new URL(url).origin;
  pg.on('pageerror',e=>errors.push(e.message));
  await pg.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!==origin)return r.abort();
    if(u.pathname.startsWith('/assets/fighters/'))requests.push(u.pathname.slice('/assets/fighters/'.length));
    return r.continue();
  });
  await T.boot(pg,{seed:438});
  await pg.goto(url,{timeout:120000});await T.ready(pg,90000);
  await pg.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=SETTINGS.bases101=false;
    SETTINGS.fighterDetail='enhanced';applySettings(false);menuHide();
    startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},
      seats:['soldier','hero','amazonia','venatore'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
  });
  await pg.waitForFunction(()=>{
    if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
    return __W.isTurnReady(true);
  });
  await pg.evaluate(async roster=>{
    if(S.phase==='choice')await act(()=>takeChoice(cur(),'coin'));
    SPEED='normal';XRAY='off';S.pillars=[];S.spikes=[];S.tunnels=[];
    const m=Math.floor(N/2);
    S.players.forEach((p,i)=>{[p.r,p.c]=[[m,m],[1,1],[1,N-2],[N-2,1]][i]});
    S.npcs=roster.map(([type,name],i)=>mkNPC(type,name,m+(i<3?-2:2),m+i%3-1));
    S.npcs.push(mkNPC('tholo','Tholo',m,m+2));
    computeHL();render();draw();
  },roster);
  await pg.waitForFunction(()=>{
    const w=Wild438.stats();
    if(w.failed||w.errors)throw Error('Beast index or page failed '+JSON.stringify(w));
    return S.npcs.every(n=>Wild438.ready(bst100Key(n))===true);
  });
  const result=await pg.evaluate(async()=>{
    const beasts=S.npcs.slice(0,-1);
    // Isolate actual ground draws for the six animals, excluding contact shadows.
    function bases(on){
      SETTINGS.bases101=on;
      const ground=Foot437.ground,seen=new Set(),stone=new Set();
      Foot437.ground=function(...args){
        const n=MINI_CUR;
        if(!beasts.includes(n))return ground(...args);
        seen.add(n);
        const paint=ctx.drawImage;
        ctx.drawImage=function(...a){if(!Foot437.aim.shadow)stone.add(n);return paint.apply(this,a)};
        try{return ground(...args)}finally{ctx.drawImage=paint}
      };
      try{draw()}finally{Foot437.ground=ground}
      return [seen.size,stone.size];
    }
    const off=bases(false),on=bases(true);SETTINGS.bases101=false;
    const idle=S.npcs.map(n=>Wild438.sample(n)?.page);
    // Warm one direction at a time. Hold the clock only for a synchronous board
    // draw so a slow engine cannot skip the frame while the page is decoding.
    const poses=[];
    for(const n of beasts){
      let glide;
      const show=(clip,i)=>{
        const clock=performance.now,now=clock.call(performance),a=bst100St(n);
        try{
          performance.now=()=>now;
          if(clip==='walk'){
            if(!glide){
              n.r+=Math.sign(cur().r-n.r);
              bst100Track(n,a,'full',now);
              glide=a.g;
            }
            a.g=glide;a.g.t0=now-a.g.dur/2;
          }else{
            bst100Act(n,clip);a.t0=now-(i+.5)*BST100.step*bst100K();
          }
          draw();return Wild438.sample(n);
        }finally{a.act=a.g=null;performance.now=clock}
      };
      for(const [clip,i] of [['walk',1],['attack',2],['hit',1]]){
        show(clip,i);
        if(!await __W.until(()=>!Wild438.stats().pending,'beast '+clip,15000))throw Error('Pending '+n.key);
        poses.push(show(clip,i));
      }
    }
    const attacks=targetsFor(cur(),attackSources(cur())[0]);
    const box=cv.getBoundingClientRect();
    const picked=beasts.map(n=>{
      const m=center(n.r,n.c),t=pick({clientX:box.left+m.x,clientY:box.top+m.y});
      return t&&npcAt(t.r,t.c)===n&&attacks.some(a=>a.ref===n)&&bst100Key(n);
    });
    return {idle,off,on,picked,poses,stats:Wild438.stats()};
  });
  assert.deepEqual(result.idle,[...names,'tholo'].map(k=>k+'-rest'));
  assert.deepEqual(result.off,[6,0]);assert.deepEqual(result.on,[6,6]);
  assert.deepEqual(result.picked,names);
  assert.deepEqual(requests.filter(s=>/^(wild1|(?:fauna|champions)-[^/]+)\/index\.json$/.test(s)),[champions.pack+'/index.json']);
  assert(requests.includes(champions.pack+'/tholo-rest.webp'));
  const expected=new Set();
  for(const [i,s] of result.poses.entries()){
    const k=names[Math.floor(i/3)];
    assert.equal(s.key,k);assert.equal(s.pose,['walk1','attack2','hit1'][i%3]);
    assert.equal(s.page,k+(i%3?'-act-':'-walk-')+s.face);
    expected.add(pack+'/'+k+'-rest.webp');expected.add(pack+'/'+s.page+'.webp');
  }
  for(const file of expected)assert(requests.includes(file),'Missing '+file);
  assert(!requests.some(f=>names.some(k=>f.startsWith('wild1/'+k+'-'))));
  const w=result.stats;
  assert.equal(w.quality,'wild');
  assert.equal(w.limit,wildLimit);assert(w.peak>0&&w.peak<=w.limit);
  assert.equal(w.errors,0);assert.equal(w.pending,0);assert(!w.failed);
  assert.deepEqual(errors,[]);
  return w.peak;
}

(async()=>{
  const bytes=checkPack(),url=await serve(process.argv[2]||'flavius-arena.html');
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:1280,height:880},serviceWorkers:'block'});
    pg.setDefaultTimeout(90000);
    const peak=await match(pg,url);
    console.log('PASS',engine,pack,bytes,'bytes, six beasts, targets, bases, walks, attacks and hits, peak',peak,'of',wildLimit,'bytes\nERRS []');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
