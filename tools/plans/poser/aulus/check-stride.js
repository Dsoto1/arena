// Replay the new transitions on the in-house rig without rasterizing.
// A planted boot must stay fixed in tile space, including during a pivot.
const {chromium}=require('playwright');
const path=require('node:path');

async function checkStride(){
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    await require('./bake-motion').setup(page);
    for(const file of ['match-walk','match-stride','match-cape'])
      await page.addScriptTag({path:path.join(__dirname,file+'.js')});
    return await page.evaluate(()=>{
      const T=THREE93,report={};
      for(const {profile,api,shield,weapon} of duel.fighters){
        const {turn,B}=api,b=B.rig.bones;
        const panels=b.ch.children.filter(m=>m.userData.cape);
        const rest=panels.map(m=>m.geometry.attributes.position.array.slice());
        const joint=id=>b[id].getWorldPosition(new T.Vector3());
        const mm=d=>Math.round(d*10000)/10;
        if(panels.length!==6)throw Error(profile.name+' needs a fitted cape');
        const clips={
          launch:t=>matchLaunch(api,t,profile),
          walk:t=>matchWalk(api,profile.slot,t,profile),
          plant:t=>matchPlant(api,t,45,profile),
          stop:t=>matchPlant(api,t,0,profile),
          stance:t=>matchStance(api,t,profile)
        };
        for(const [clip,pose] of Object.entries(clips)){
          const supports=new Map(),hips=[],hem=[];
          let drift=0,lag=0,minFloor=Infinity;
          const count=clip==='walk'?32:33;
          for(let i=0;i<count;i++){
            const t=i/32;
            const check=(ok,msg)=>{if(!ok)throw Error(profile.id+' '+clip+' '+i+' '+msg)};
            turn.position.setScalar(0);turn.rotation.y=0;turn.updateMatrixWorld(true);
            const pivot=pose(t)||0;
            checkMount(T,api,'R',weapon,profile.grip.tilt);
            checkSol(T,api,shield,profile.pad);
            check(api.elbows().anatOk&&api.clash().worst.depth<=.015,'arm collision');
            for(const w of Object.values(api.wrists()))
              check(Math.abs(w.flex)<=15&&Math.abs(w.dev)<=10,'wrist outside limits');
            const cloth=matchCape(T,api,clip==='stop'?'plant':clip,i,count);
            minFloor=Math.min(minFloor,cloth.minY);
            check(cloth.minY>.025&&cloth.maxShift<.48,'cape left its safe range');
            const p=new T.Vector3();
            for(const [k,m] of panels.entries()){
              const a=m.geometry.attributes.position,base=rest[k];
              for(let j=0;j<a.count;j++){
                const y=base[3*j+1];
                if(y<-.04)continue;
                check(p.fromBufferAttribute(a,j).equals(new T.Vector3().fromArray(base,j*3)),'loose yoke');
              }
            }
            const clothPos=panels[0].geometry.attributes.position;
            const tip=p.fromBufferAttribute(clothPos,clothPos.count-1);
            hem.push(tip.clone());
            lag=Math.max(lag,tip.distanceTo(hem[0]));
            turn.rotation.y=pivot*Math.PI/180;turn.updateMatrixWorld(true);
            hips.push(joint('pe'));
            let sole=Infinity;
            for(const sd of ['L','R']){
              const ankle='a'+sd;
              b[ankle].traverseVisible(obj=>{
                if(!obj.isMesh)return;
                const a=obj.geometry.attributes.position;
                for(let j=0;j<a.count;j++)
                  sole=Math.min(sole,p.fromBufferAttribute(a,j).applyMatrix4(obj.matrixWorld).y);
              });
              const pinned=clip==='stance'||(clip==='launch'&&((sd==='L'&&t<=.34)||(sd==='R'&&t<=.56)))||
                ((clip==='plant'||clip==='stop')&&((sd==='R'&&t<=.30)||(sd==='L'&&t>=.34)));
              if(pinned){
                if(!supports.has(sd))supports.set(sd,joint(ankle));
                drift=Math.max(drift,joint(ankle).distanceTo(supports.get(sd)));
                check(drift<.002,'sliding support foot');
              }
            }
            check(Math.abs(sole)<.003,'no planted sole');
          }
          const ys=hips.map(v=>v.y),drop=Math.max(...ys)-Math.min(...ys);
          if(clip==='stance'&&!(drop>.025&&drop<.055))throw Error('Stance weight shift');
          if(clip==='plant'&&(lag<.09||drop<.075))throw Error('Missing braking motion');
          report[profile.id+' '+clip]={count,supportDriftMm:mm(drift),hipTravelYmm:mm(drop),
            hemTravelMm:mm(lag),minClothHeightMm:mm(minFloor)};
        }
      }
      return report;
    });
  }finally{await browser.close()}
}

checkStride().then(console.table).catch(err=>{console.error(err);process.exitCode=1});
