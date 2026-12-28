// Run from a Cato preview. Exercise every mix of eight visible guards.
// Use real page dimensions with stub bitmaps, then repeat with cast-eight
// in a browser for the actual decodes and board state.
const assert=require('node:assert/strict'),path=require('node:path');
const F=require(path.resolve('src/board/436-fighterpages'));
const data=(folder,id)=>require(path.resolve('assets/fighters',folder,id+'.json'));
const profiles=[...F.profiles,...F.cast];
assert.equal(profiles.length,8);
function roster(guards){
  let tier=F.withHands('standard',data('v1','standard'),data('hands1','enhanced'),data('hands1','sockets'));
  if(guards)tier.guards=guards;
  for(const f of F.cast){
    tier=F.withCast('standard',tier,f,data('cast1',f.id+'-standard'));
    tier=F.withHands('standard',tier,data('grips1',f.id+'-enhanced'),{[f.id]:data('grips1',f.id+'-sockets')},f);
  }
  return tier;
}
async function run(){
  // The old check must still reject a caller unable to report live kits.
  assert.throws(()=>roster(null),/Combined actor pages exceed standard cache/);
  const active=new Set(),tier=roster(()=>active),pages=tier.pages;
  const bytes=k=>pages[k].w*pages[k].h*4;
  const keys=Object.keys(pages),guards=keys.filter(k=>k.endsWith('-idle'));
  const largest=keys.filter(k=>!guards.includes(k)).sort((a,b)=>bytes(b)-bytes(a))[0];
  const limit=F.limits.standard*1024*1024;
  const pinned=guards.reduce((sum,k)=>sum+bytes(k),0);
  assert(pinned<limit&&pinned+bytes(largest)>limit);
  // Even with an occupancy callback, an oversize visible set must fail.
  const heavy=Object.fromEntries(guards.map(k=>[k,{w:512,h:480}]));
  const f=F.cast[0];
  assert.throws(()=>F.withCast('standard',{...tier,pages:{...heavy,huge:{w:1024,h:900}}},f,
    data('cast1',f.id+'-standard')),/Combined actor pages exceed/);

  let opened=0,closed=0;
  const cache=F.cache('standard',tier,async info=>{
    opened++;
    return {info,closed:false,close(){assert(!this.closed);this.closed=true;closed++}};
  });
  const expect=k=>{
    const image=cache.get(k,false);
    assert(image&&!image.closed&&image.info===pages[k],k);
  };
  const timer=setTimeout(()=>{throw Error('Cache stalled')},10000);
  try{
    for(let mask=0;mask<256;mask++){
      active.clear();
      profiles.forEach((f,i)=>active.add((mask&(1<<i)?'bare-':'')+f.id+'-idle'));
      await Promise.all(guards.map(k=>cache.request(k)));
      guards.forEach(expect);
      await cache.request(largest);
      expect(largest);active.forEach(expect);
      assert(guards.some(k=>!cache.get(k,false)));
      const {peak,bytes,reserved,pending,errors}=cache.stats();
      assert(peak<=limit&&bytes<=limit&&!reserved&&!pending&&!errors);
    }
    console.log(JSON.stringify({masks:256,pinned,largest,largestBytes:bytes(largest),
      staticExcess:pinned+bytes(largest)-limit,...cache.stats()}));
  }finally{clearTimeout(timer);cache.dispose()}
  assert.equal(opened,closed);
  assert.equal(cache.stats().bytes,0);
}
run().catch(e=>{console.error(e);process.exitCode=1});
