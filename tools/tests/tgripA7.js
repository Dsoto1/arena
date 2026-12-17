/* A7: exercise the real Studio registration, loadout snapshot and animation
   cache key. No WebGL or sprite bake is needed to check what the renderer gets. */
const {chromium}=require('playwright');
const path=require('node:path');
const T=require('./_wait');

(async()=>{
  const browser=await chromium.launch();
  try {
    const pg=await browser.newPage(),errs=[];
    pg.on('pageerror',e=>errs.push(e.message));
    await pg.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
    await T.boot(pg);
    await pg.goto('file://'+path.resolve(process.argv[2]),{timeout:120000});
    await T.ready(pg,120000);
    const result=await pg.evaluate(()=>{
      const miss=[],ok=(v,msg)=>{if(!v)miss.push(msg)};
      const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      const family={sword:'sword',dagger:'dagger',axe:'axe',spear:'spear',trident:'trident',
        hammer:'hammer',club:'club',flail:'flail',bow:'bow',sling:'sling',scythe:'sica',shield:'parma'};
      let serial=0;
      function register(type,name,shield=false){
        const d=blankCW();
        d.id='a7grip'+(++serial);
        d.name=name;
        d.art.type=type;
        d.stats.shield=+shield;
        cwReg(d);
        return 'cw_'+d.id;
      }
      // A forged weapon keeps its ID and explicit shape even with a misleading name.
      const keys={};
      for(const [type] of CW_TYPES){
        if(type==='none')continue;
        const key=keys[type]=register(type,type==='spear'?'Axe':'Spear');
        const studio=t93Parts({R:key,L:key}).gear;
        const board=an100GearOf([],key,key);
        for(const side of ['wR','wL']){
          const w=studio[side];
          ok(family[type]&&w&&w.t===family[type]&&w.k===key,'Studio '+type+' '+side);
          ok(w&&eq(w,board[side]),'board '+type+' '+side);
        }
      }
      const axe=register('axe','Vesper'),replacement=register('axe','Vesper');
      ok(t93Weapon(axe).t==='axe','Vesper uses its forged shape');
      ok(t93Weapon(register('axe','Axe',true)).t==='parma','shield stats outrank decorative art');
      ok(t93Weapon(register('none','Broad Axe')).t==='axe','blank art falls back to the name');
      ok(t93Weapon(register(undefined,'Hasta')).t==='spear','legacy art without a type');
      ok(t93Weapon('axe').k==='axe'&&t93Weapon('labrys').t==='labrys','printed axe IDs');
      ok(!t93Weapon(null)&&!t93Weapon('cw_a7_missing'),'empty and unknown IDs');

      for(const [R,L,revised] of [['axe','achilles',false],['gladius','pugio',false],['gladius','axe',true],
        ['labrys',null,true],['arcu',null,true],['bow','achilles',true],['bow',null,false],['scutum','thracian',true]]){
        const c={R,L},p=t93Parts(c);
        const old=hashStr(JSON.stringify({v:T93_VER,p,pose:''})).toString(36);
        ok((old!==t93Hash(c,''))===revised,'targeted sheet refresh '+R+'/'+L);
      }

      // Force both ends of the display-only random choice. The match dice stay untouched.
      const random=Math.random,previousRng=RNG;
      RNG=mulberry32(7047);
      const dice=RNG.s;
      try {
        for(const endpoint of [0,.99999]){
          Math.random=()=>endpoint;
          const row=(key,thr=false)=>an100AtkRow({},{w:mkW(key),thr},{});
          for(const type of ['axe','hammer','club','flail']){
            ok(row(keys[type])===(endpoint?'sweep':'slash'),type+' uses a heavy swing');
          }
          ok(row(keys.spear)==='thrust'&&row(keys.trident)==='thrust','polearm thrust');
          ok(row(keys.axe,true)==='throw','actual throw overrides art');
        }
        ok(RNG.s===dice,'row selection leaves the match RNG alone');
      } finally {Math.random=random;RNG=previousRng}

      // Snapshot a real pair of mkW instances. Supply the saved pose at the
      // token boundary, and inspect the exact parts handed to the device cache.
      const saved=S,devFail=AN100.devFail;
      const R=[19,8],L=[-33,-10],both={R,L};
      let cases=0;
      function snapshot(label,from,to,g,expected){
        const parts=t93Parts({R:from[0],L:from[1]});
        const t={parts,pose:JSON.stringify({g})},before=JSON.stringify(t);
        const p={cls:'soldier',hp:{},pieces:{},wR:to[0]?mkW(to[0]):null,wL:to[1]?mkW(to[1]):null};
        S={evKey:'democritus',players:[p]};
        an100Snap();
        an100SrcFor(p,{t93:t});
        const snap=AN100.gear.get(p),out=snap&&snap.tp;
        if(!out)throw Error('Missing post-snapshot token for '+label);
        for(const sd of ['R','L']){
          ok(eq((out.grip||{})[sd],expected[sd]),label+' '+sd+' grip '+JSON.stringify(out.grip));
          ok(eq(out.gear['w'+sd],snap.gear['w'+sd]),label+' keeps actual gear '+sd);
        }
        ok(JSON.stringify(t)===before,label+' keeps saved token intact');
        const key=an100DevKey(out);
        ok(AN100.dev.has(key),label+' reaches the device cache');
        cases++;
        return key;
      }
      try {
        AN100.devFail='skip hardware rendering in routing test';
        const kit=[axe,'achilles'];
        const kept=snapshot('same kit',kit,kit,both,both);
        const neutral=snapshot('no adjustments',kit,kit,{},{});
        ok(kept!==neutral,'gripped and neutral variants have different keys');
        ok(kept===snapshot('repeat',kit,kit,both,both),'equivalent kits reuse the cache key');
        snapshot('same shape, new ID',kit,[replacement,'achilles'],both,{L});
        snapshot('shield removed',kit,[axe,null],both,{R});
        snapshot('hands swapped',kit,['achilles',axe],both,{});
        snapshot('malformed adjustment',kit,kit,{R:{},L},{L});
        snapshot('bow and axe',['bow',axe],['bow',axe],both,both);
        snapshot('free draw hand',['bow',axe],['bow',null],both,{});
        snapshot('unarmed',kit,[null,null],both,{});
        for(const key of ['bow','knives','lyre']){
          snapshot(key+' secondary hand',[key,null],[key,null],{L},{L});
          snapshot(key+' replaced',[key,null],[axe,null],{L},{});
        }
      } finally {S=saved;AN100.devFail=devFail}
      return {miss,cases,shapes:Object.keys(keys).length};
    });
    console.log('GRIP',result.shapes,'shapes',result.cases,'snapshots');
    console.log('MISS',JSON.stringify(result.miss));
    console.log('ERRS',JSON.stringify(errs));
    if(result.miss.length||errs.length)process.exitCode=1;
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
