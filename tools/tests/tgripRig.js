/* A7 — the actual bundled modeller, independent of the roster or the UI.
   Verify mesh mounts in both slots. Test the Aulus study on the same bones. */
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    for(const f of ['assets/three93','assets/tok93','assets/body100','assets/gear100',
      ...['grip-check','arms','stance'].map(f=>'tools/plans/poser/aulus/'+f)])
      await page.addScriptTag({path:path.resolve(__dirname,'../..',f+'.js')});
    const result=await page.evaluate(async()=>{
      const T=window.THREE93,api=await TOK93LIB(T).createToken(),bones=api.B.rig.bones;
      const expect=(v,msg)=>{if(!v)throw Error(msg)};
      const weapon=sd=>bones['w'+sd].children.find(m=>m.userData.w4);
      const groups=[
        [15,'gladius rudis flavgl psykhe sica falcata'],[-100,'pugio knives'],
        [80,'axe mace charun flail'],[75,'labrys'],[90,'hasta jade pilum trident arcu bow lyre'],
        [0,'stones sling scissor']
      ];
      const axes={},supports={},shields=['thracian','scutum','achilles'];
      let mounts=0,poses=0;
      for(const slot of ['R','L']){
        for(const [angle,keys] of groups)for(const k of keys.split(' ')){
          const gear={['w'+slot]:{k}},sd=['bow','lyre'].includes(k)?'L':slot;
          api.apply({gear,pose:api.standFor(gear)});
          const m=weapon(sd);
          expect(m&&m.userData.w4.k===k,'Missing '+k+' on '+sd);
          checkMount(T,api,sd,m,angle);
          mounts++;
          if(k==='labrys'||k==='arcu'){
            const fit=api.fitTile({keep:true});
            try{
              expect(!fit.shaft,'Tile fit angled a two-handed weapon '+k+sd);
              supports[k+sd]=checkSupport(T,api,sd,m,angle);
            }finally{fit.restore()}
            expect(api.elbows().anatOk&&api.clash().ok,'Bad support arm '+k+sd);
          }
          if(k==='bow'){
            api.turn.updateMatrixWorld(true);
            m.userData.stringUpdate();
            expect(m.userData.string.drawn,'Free draw hand '+slot);
          }
          if(k==='labrys'){
            m.geometry.computeBoundingBox();
            const {min,max}=m.geometry.boundingBox;
            expect(min.x<-.18&&max.x>.18,'Both labrys edges');
          }
          if(k!=='axe')continue;
          axes[sd]=checkAxe(T,api,m,sd);
          for(const [, ,pose] of api.presets){
            api.setPose(pose);
            checkAxe(T,api,m,sd,false);
            poses++;
          }
        }
        for(const k of shields){
          const gear={['w'+slot]:{k}};
          api.apply({gear,pose:api.standFor(gear)});
          const bar=bones['w'+slot].children.find(m=>m.userData.shieldPart==='handle');
          checkMount(T,api,slot,bar,90,true);
          mounts++;
        }
      }
      const pairs=[['bow','axe'],['axe','bow'],['bow','achilles'],['lyre','axe'],['scutum','thracian']];
      for(const [R,L] of pairs){
        const gear={wR:{k:R},wL:{k:L}};
        api.apply({gear,pose:api.standFor(gear)});
        api.turn.updateMatrixWorld(true);
        for(const [sd,key] of [['R',R],['L',L]]){
          const ms=bones['w'+sd].children.filter(m=>m.userData.w4||m.userData.shieldPart==='handle');
          expect(ms.length===1&&api.holds()[sd]===(shields.includes(key)?'shield':key),'Collision '+R+'/'+L+' '+sd);
          if(key==='axe')checkAxe(T,api,ms[0],sd);
          if(key==='bow'){
            ms[0].userData.stringUpdate();
            expect(!ms[0].userData.string.drawn,'Occupied hand drawing bow');
          }
        }
      }
      const pair={wR:{k:'axe'},wL:{k:'axe'}};
      api.apply({gear:pair,pose:api.standFor(pair)});
      for(const sd of ['L','R'])checkAxe(T,api,weapon(sd),sd);
      const gear={wR:{k:'axe'},wL:{k:'achilles'}};
      api.apply({gear,pose:api.standFor(gear)});
      aulusStance(api);
      const pad=.063,{axe,shield}=aulusArms(T,api,.107,pad);
      checkMount(T,api,'R',axe,80);
      const vesper=checkAxe(T,api,axe,'R'),sol=checkSol(T,api,shield,pad);
      // A wrong roll inside the mesh must fail even when the mount is correct.
      const original=axe.geometry;
      for(const roll of [-1.29,Math.PI]){
        axe.geometry=original.clone().rotateY(roll);
        let caught=false;
        try{checkAxe(T,api,axe,'R')}catch(e){caught=/Axe edge/.test(e.message)}
        expect(caught,'Undetected wrong roll '+roll);
        axe.geometry.dispose();axe.geometry=original;
      }
      api.dispose();
      return {mounts,poses,axes,supports,pairs:pairs.length,vesper,sol};
    });
    console.log('GRIP',JSON.stringify(result));
    console.log('ERRS',JSON.stringify(errors));
    if(errors.length)process.exitCode=1;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
