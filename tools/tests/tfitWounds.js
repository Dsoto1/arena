/* 480. Exhaustive art and mount checks, then a real event. Opening wounds
 * arrive on the seats. Later ones use hurt(), the same hit, elimination
 * and corpse path as a normal match. Run over HTTP with either browser. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require('../../src/board/436-fighterpages');
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const dir=path.resolve(__dirname,'../../assets/fighters');
function assets(){
  let bytes=0,poses=0,cuffs=0;
  for(const f of F.cast){
    const sockets=require(path.join(dir,f.pack,'grips1',f.id+'-sockets.json'));
    for(let mask=1;mask<=15;mask++){
      const id=f.id+'-'+mask,file=path.join(dir,F.wounds.pack,id);
      const {rows,offset,width,height,unit,jab}=require(file+'.json');
      const webp=fs.readFileSync(file+'.webp');
      bytes+=webp.length+fs.statSync(file+'.json').size;
      assert.equal(webp.toString('ascii',12,16),'VP8X');
      assert.equal(webp.readUIntLE(24,3)+1,width);
      assert.equal(webp.readUIntLE(27,3)+1,height);
      assert(width<=2048&&height<=2048&&width*height*4<=9*1024*1024&&unit>110&&unit<220,id);
      const out=(mask&3)===3;
      const must=out?['f1']:['0','h3',...(mask&12?['g4','g8']:['w0','w2','w4','w6'])];
      if(!(mask&2))must.push(...(f.style==='axe'?[15,18,19,20,22,27]:[45,49,51,52,53,56,61]));
      if(!(mask&1))must.push(...(f.style==='axe'?[47,52]:[15,20]));
      if((mask&3)===2){
        must.push('jab');
        for(const k of ['L','shield'])assert.equal(jab[k].filter(Number.isFinite).length,12,id);
      }
      must.push('f3','f5','f7');
      assert.deepEqual(Object.keys(rows).sort(),must.map(String).sort(),id);
      if(!out)assert.equal(!!offset[0],(mask&12)===12,id+' seated height');
      for(const [key,row] of Object.entries(rows)){
        if(key[0]!=='f'&&key!=='jab')assert(sockets[key],id+' grip '+key);
        assert.equal(row.length,8,id);
        for(const r of row){
          poses++;
          assert(r.every(Number.isInteger)&&r.length%7===6,id);
          for(let i=0;i<r.length;i+=7){
            if(i){assert(mask&r[i-1],id);cuffs++}
            const [x,y,w,h]=r.slice(i);
            assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height,id);
          }
        }
      }
    }
  }
  console.log('120 injury pages',JSON.stringify({bytes,poses,cuffs}));
}
async function run(){
  assets();
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const b=await chromium.launch(),errors=[],requests=[];
  try{
    const page=await b.newPage({viewport:{width:1160,height:860}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(r.url().includes('/'+F.wounds.pack+'/'))requests.push(r.url())});
    await T.boot(page,{seed:437});
    await page.goto(url,{timeout:120000});await T.ready(page,90000);
    assert.equal(requests.length,0,'menu should not fetch condition art');
    const result=await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      SETTINGS.fighterDetail='standard';SETTINGS.gore=true;applySettings(false);menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3,4,5,6,7],opts:{spect:0,mods:false},
        seats:FighterPages.cast.map((f,i)=>({cls:f.cls,cpu:!!i,team:i%2?'B':'A',
          severed:i===0?['lleg','rleg']:i===1?['larm']:[]}))});
      if(!await __W.until(()=>{if(CUR_MODAL){CUR_MODAL.done(CUR_MODAL.closeB?.value??null);return false}
        return __W.isTurnReady(true)&&!Fitted437.stats().loading&&Fitted437.stats().quality},'opening',90000))throw Error('no turn');
      async function ready(p,mask){
        draw();
        if(!await __W.until(()=>Fitted437.sample(p)?.mask===mask&&!Wounds480.stats().pending,
          'condition '+mask,30000))throw Error(JSON.stringify(Wounds480.stats()));
        return Fitted437.sample(p);
      }
      const [a,b]=S.players;
      const old=[(await ready(a,12)).blood,(await ready(b,1)).blood];
      const lose=(p,loc,q)=>hurt(p,loc,9,{p:q,type:'player'},q.name,{direct:true,noShield:true,noCards:true});
      await lose(b,'lleg',a);
      const mixed=await ready(b,5);
      await lose(a,'larm',b);
      const last=await ready(a,13);
      const alive=a.alive,src=an100SrcFor(a),before=JSON.stringify([a.hp,b.hp,a.wR,a.wL,S.seed]);
      const frames=[];
      for(const name of ['walk','attack','hit','idle']){
        const prior=AN100.cur;
        try{
          AN100.cur=a;
          an100Cell(src,{name,i:name==='attack'?6:2},0,0,0,null);
          frames.push(Fitted437.sample(a).key);
        }finally{AN100.cur=prior}
      }
      const warmed=Wounds480.stats().books;
      for(const z of [1.25,1.55,1.9,2.25,1.6,1]){Zoom444.manual(z,true);await __W.frames(1)}
      const stable=before===JSON.stringify([a.hp,b.hp,a.wR,a.wL,S.seed])&&Wounds480.stats().books===warmed;
      await lose(b,'rarm',a);
      const dead=await ready(b,7);
      const builds=FighterPages.cast.slice(0,2).flatMap(f=>[1,2].map(id=>{
        const p={mgrGid:'arena-'+id};
        const look=Wounds480.build(p,f);
        if(Wounds480.build({...p,wL:{}},f)!==look)throw Error('body changed');
        return look.name;
      }));
      return {old,mixed:mixed.blood,last:last.blood,alive,frames,stable,builds,
        fallen:!b.alive&&dead.name==='fall'&&S.piles.some(pl=>pl.owner===b.id&&pl.sev?.larm&&pl.sev.rarm),
        stats:Wounds480.stats()};
    });
    console.log(JSON.stringify(result));
    assert.deepEqual(result.old,[0,0]);
    assert.equal(result.mixed,4);assert.equal(result.last,1);
    assert.deepEqual(result.frames,['g8',52,'h3',0],'seated gait, sword contact, recoil, idle');
    assert(result.alive&&result.stable&&result.fallen);
    assert.equal(new Set(result.builds).size,4);
    assert(result.stats.bytes<=result.stats.cap&&result.stats.kept<=3*1024*1024);
    assert.equal(result.stats.failures,0);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
  console.log('PASS injury poses, real damage, fresh and treated wounds, elimination and zoom\nERRS []');
}
run().catch(e=>{console.error(e);process.exitCode=1});
