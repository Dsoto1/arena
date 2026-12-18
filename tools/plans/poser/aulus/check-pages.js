// Node-only cache checks. Avoid relying on the timing of browser decodes.
const assert=require('node:assert/strict');
const {cache,validate}=require('./match-pages');
const mb=1024*1024;
function checkBudget(){
  const tier={pages:{},cells:{a:{}}};
  for(const key of [0,1]){
    tier.cells.a[key]=Array.from({length:8},(_,i)=>{
      const id=key?'a-stride-'+i:'a-idle';
      tier.pages[id]={file:'standard-'+id+'.webp',w:1024,h:1024};
      return [id,0,0,128,128,64,100,90];
    });
  }
  const roster=[{id:'a',clips:{idle:[0],walk:[1]}}];
  assert.equal(validate('standard',tier,roster).size,9);
  tier.pages['a-stride-2'].h=2048;
  assert.throws(()=>validate('standard',tier,roster),/exceed/);
}

async function checkCache(){
  const closed=[],started=[],queued=new Map();
  const tier={pages:{}};
  for(const key of ['a-idle','walk','block','cut','miss','late','stale','next','other']){
    tier.pages[key]={key,w:key==='a-idle'?512:1024,h:1024};
  }
  const pages=cache('standard',tier,({key},signal)=>{
    started.push(key);
    return new Promise((resolve,reject)=>queued.set(key,{
      done:()=>resolve({close:()=>closed.push(key)}),signal,reject
    }));
  });
  const idle=pages.request('a-idle'),walk=pages.request('walk');
  const block=pages.request('block'),cut=pages.request('cut');
  assert.equal(pages.request('cut',true),cut);
  assert.deepEqual(started,['a-idle','walk']);
  assert.equal(pages.stats().reserved,6*mb);
  queued.get('a-idle').done();
  await idle;
  assert.deepEqual(started,['a-idle','walk','cut']);
  queued.get('walk').done();
  queued.get('cut').done();
  await Promise.all([walk,cut]);
  assert.equal(pages.stats().peak,10*mb);
  assert.equal(pages.get('walk'),null);
  assert.deepEqual(closed,['walk']);
  queued.get('block').done();
  await block;
  assert(pages.get('cut'));
  const miss=pages.request('miss');
  assert.deepEqual(closed,['walk','block']);
  queued.get('miss').reject(Error('bad image'));
  await assert.rejects(miss,/bad image/);
  assert.equal(await pages.request('miss'),null);
  assert.equal(pages.stats().errors,1);
  assert.equal(pages.stats().reserved,0);
  assert.equal(pages.get('a-idle'),await idle);
  const pending=['late','stale','next'].map(name=>pages.request(name));
  pages.dispose();
  assert(queued.get('late').signal.aborted);
  assert(!queued.has('next'));
  assert.deepEqual(await Promise.all(pending),[null,null,null]);
  for(const key of ['late','stale'])queued.get(key).done();
  await new Promise(setImmediate);
  assert.equal(await pages.request('other'),null);
  assert.equal(pages.stats().bytes+pages.stats().reserved,0);
  assert.deepEqual(closed.sort(),['a-idle','block','cut','late','stale','walk']);
}
checkBudget();
checkCache().then(()=>console.log('Budget, priority, deduplication, LRU, retry and disposal passed'))
  .catch(e=>{console.error(e);process.exitCode=1});
