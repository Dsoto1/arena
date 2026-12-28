// Offline rig check. From the cast-five directory, pass the Aulus studio
// and the cast-2b tools/plans paths used by bake.cjs. Emit JSON to stdout.
const fs=require('node:fs'),{resolve,join}=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const [studio,plans,root=process.cwd()]=process.argv.slice(2).map(x=>resolve(x));
const roles=require(join(root,'roles.json'));
const profile=require(join(root,'../../../src/board/436-fighterpages')).profiles.find(f=>f.id==='cassius');
const keys=[...new Set(Object.values(profile.clips).flat().map(String))];
const extra=require(join(root,'diagonal.json')).cato.map(k=>'d'+k);
async function check(){
  const browser=await chromium.launch();
  try{
    const errors=[];
    async function create(id){
      const role=roles.find(r=>r.id===id),pg=await browser.newPage();
      pg.on('pageerror',e=>errors.push(e.message));
      for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
      const game=fs.readFileSync(join(root,'../../../src/board/311-v100anim.js'),'utf8');
      await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
      const scripts=(base,files)=>files.map(f=>join(base,f+'.js'));
      for(const path of [
        ...scripts(studio,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride']),
        ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
        ...scripts(root,['atelier',id])
      ])await pg.addScriptTag({path});
      await pg.evaluate(async r=>{window.actor=await sculpt(THREE93,r)},role);
      return pg;
    }
    const hero=await create('thraex');
    const rim=await hero.evaluate(()=>{
      positionActor(THREE93,actor,'20');
      return actor.board.matrixWorld.toArray();
    });
    await hero.close();
    const pg=await create('cato');
    const data=await pg.evaluate(({keys,extra,rim})=>{
      const T=THREE93,{api,right,left}=actor,b=api.B.rig.bones;
      const V=(...p)=>new T.Vector3(...p),node=k=>b[k].getWorldPosition(V());
      const num=n=>Math.round(n*10)/10,coords=v=>v.toArray().map(n=>num(n*1000));
      const inverse=new T.Matrix4().fromArray(rim).invert();
      function guard(){
        const s=node('sL'),e=node('eL'),w=node('wL');
        return {drop:num(1000*(s.y-e.y)),rise:num(1000*(w.y-e.y)),
          bend:num(e.clone().sub(s).angleTo(w.clone().sub(e))*180/Math.PI),
          hand:coords(left.getWorldPosition(V()))};
      }
      function contact(key){
        // Signed distance along the shield normal, in mm. Sample the
        // actual wooden blade against the arched shield, rolled rim and
        // four concentric bosses of the stock Thraex sculpt.
        const spacing=1.85*25.4/26*(key.startsWith('d')?1:Math.SQRT1_2);
        let gap=Infinity,point;
        const bosses=[[16,119,29],[35,103,30],[48,80,53],[93,37,17]];
        for(const side of [-1,1])for(let j=0;j<=80;j++)for(let i=-14;i<=14;i++){
          const v=j/80,u=i/14,r=(50-8*Math.sin(4*v))*Math.sqrt(Math.min(1,(1-v)*6));
          const p=right.localToWorld(V(u*r,103+630*v,16*side*(1-u**4)).multiplyScalar(.001));
          const {x,y,z}=V(-p.x,p.y,spacing-p.z).applyMatrix4(inverse).multiplyScalar(1000);
          const dy=Math.abs(y)-(310-34*(Math.abs(x)/230)**9),dx=Math.abs(x)-230;
          if(dx>14||dy>14)continue;
          const curve=19-.00072*x*x;
          let front=curve+3;
          const border=Math.max(dx,dy);
          if(Math.abs(border)<=14)front=curve+Math.sqrt(196-border**2);
          for(const [height,a,h] of bosses){
            const t=1-(x*x+(y/1.08)**2)/(a*a);
            if(t>=0)front=Math.max(front,height+h*Math.sqrt(t));
          }
          if(z-front<gap){point=[x,y,z].map(num);gap=z-front}
        }
        return {gap:num(gap),point};
      }
      const frames={};
      for(const key of keys.concat(extra)){
        let changed;
        if(!key.startsWith('d')){
          positionActor(T,actor,key,true);
          changed={...guard(),right:coords(right.getWorldPosition(V()))};
        }
        const {tip}=positionActor(T,actor,key);
        const h=right.getWorldPosition(V()),free=left.getWorldPosition(V());
        const blade=new T.Line3(h,V(...tip));
        frames[key]={...guard(),changed,tip:coords(V(...tip)),right:coords(h),
          offHandDistance:num(1000*blade.closestPointToPoint(free,true,V()).distanceTo(free)),
          ankles:['aL','aR'].map(k=>coords(node(k))),
          contact:key.endsWith('54')?contact(key):undefined};
      }
      return frames;
    },{keys,extra,rim});
    assert.deepEqual(errors,[]);
    process.stdout.write(JSON.stringify(data,null,2)+'\n');
    for(const [key,row] of Object.entries(data)){
      for(const guard of [row,row.changed].filter(Boolean)){
        assert(guard.drop>120&&guard.rise>50&&guard.bend>65&&guard.bend<145,'Free arm '+key);
      }
      assert(row.offHandDistance>150,'Blade too close to free fist '+key);
    }
    assert(data[0].changed.right[1]>data[0].right[1]+70,'Unarmed guard');
    for(const key of ['52','d52']){
      const [x,y,z]=data[key].tip;
      assert(Math.abs(x)<40&&Math.abs(y-1400)<45&&z>(key==='52'?1150:1600),'Strike '+key);
    }
    assert.deepEqual(data[52].ankles[1],data.d52.ankles[1]);
    assert(Math.abs(data.d52.ankles[0][2]-data[52].ankles[0][2]-95)<1);
    for(const key of ['54','d54'])assert(Math.abs(data[key].contact.gap)<10,'Shield contact '+key);
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
