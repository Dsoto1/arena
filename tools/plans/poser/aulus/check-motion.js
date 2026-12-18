// Run in the same disposable page as bake-motion. No GPU or extra renders.
// The original rows are a measurement baseline, not acceptance criteria.
module.exports=async function checkMotion(pg) {
  return pg.evaluate(()=>{
    const T=THREE93, [a,b]=duel.fighters, {length,fps,strike,guard}=DUEL;
    const v=p=>new T.Vector3(...p);
    const requireAt=(test,t,message)=>{if(!test)throw Error('Frame '+t+' · '+message)};
    const mm=x=>Math.round(10000*x)/10;
    const peak=()=>({flex:0,dev:0});
    function wrists(target,stats){
      for(const wrist of Object.values(stats.wrists))for(const k of ['flex','dev'])
        target[k]=Math.max(target[k],Math.abs(wrist[k]));
    }

    // Test the face of the shield at the contact vertex as well as the
    // nominal disc plane. A relief, stud or boss may stand proud of it.
    function contact(t,event,item,disc,normal,axe){
      const point=v(event.at), q=item.worldToLocal(point.clone());
      const n=new T.Vector3(0,0,1).transformDirection(disc.matrixWorld);
      const ray=new T.Raycaster(point.clone().addScaledVector(n,.25),n.negate());
      const surface=ray.intersectObject(disc,true).find(h=>h.object.visible&&!h.object.name.endsWith('_ink'));
      requireAt(axe?q.x>.13&&q.y>.18:q.y>.5,t,'Wrong end of weapon');
      requireAt(event.radius<.34&&Math.abs(event.distance)<.005,t,'Missed shield disc');
      requireAt(surface&&Math.abs(surface.distance-.25)<.005,t,'Missed shield surface');
      requireAt(normal>.9,t,'Shield turned away from attacker');
      return {frame:t,timeMs:Math.round(1000*t/fps),planeMm:mm(event.distance),
        surfaceMm:mm(surface.distance-.25),radiusMm:mm(event.radius),shieldForward:normal,at:event.at};
    }

    const stock={},fitted=[a,b].map(()=>({wrists:peak(),maxClash:-Infinity,maxFootDriftMm:0}));
    const contacts={};
    let first,minEdge=1;
    try{
      for(const name of ['slash','sweep','block','thrust']){
        const index=name==='thrust'?1:0,keys=AN100L.ROWS[name];
        const sample=stock[name]={keys:keys.length,wrists:peak(),shieldForward:[]};
        for(let i=0;i<keys.length;i++){
          const rows=[['idle',0],['idle',0]];
          rows[index]=[name,i];
          const s=duel.pose(0,rows).stats[index];
          wrists(sample.wrists,s);
          sample.shieldForward.push(s.normal[2]);
        }
      }
      // Baseline only. A mounted model at this seat spacing can fall
      // short even when the stock pose plays at the correct time.
      stock.slash.shieldClearanceMm=mm(duel.pose(0,[['slash',2],['block',1]]).cut.distance);
      stock.thrust.shieldClearanceMm=mm(duel.pose(0,[['block',1],['thrust',2]]).thrust.distance);
      for(let t=0;t<length;t++){
        const {stats,cut,thrust}=duel.pose(t);
        if(t===0)first=stats;
        stats.forEach((s,i)=>{
          const out=fitted[i];
          wrists(out.wrists,s);
          requireAt(out.wrists.flex<=15&&out.wrists.dev<=10,t,'Wrist limit on fighter '+i);
          requireAt(s.elbows&&s.clash<=.015,t,'Elbow or arm collision on fighter '+i);
          out.maxClash=Math.max(out.maxClash,s.clash);
          s.feet.forEach((p,j)=>{
            const drift=v(p).distanceTo(v(first[i].feet[j]));
            requireAt(drift<.002&&Math.abs(p[1]-.095)<.002,t,'Foot lifted or slid on fighter '+i);
            out.maxFootDriftMm=Math.max(out.maxFootDriftMm,mm(drift));
          });
          if(t===length-1)for(const k of ['normal','tip','shaft'])
            requireAt(v(s[k]).distanceTo(v(first[i][k]))<.001,t,'Discontinuous loop on fighter '+i);
        });
        checkMount(T,a.api,'R',a.axe,80);
        checkMount(T,b.api,'R',b.sword,15);
        checkSol(T,a.api,a.shield,.063);
        const edge=checkAxe(T,a.api,a.axe,'R',false);
        minEdge=Math.min(minEdge,edge.alongArm);
        requireAt(minEdge>.96,t,'Blade misaligned with forearm');
        requireAt(cut.distance>-.005&&thrust.distance>-.005,t,'Weapon crossed the shield');
        if(t===strike){
          requireAt(edge.forward>.8,t,'Axe turned away at contact');
          contacts.axe=contact(t,cut,a.axe,b.shield,stats[1].normal[2],true);
        }
        if(t===guard)contacts.block=contact(t,thrust,b.sword,a.shield,stats[0].normal[2],false);
      }
      requireAt(contacts.axe&&contacts.block,length,'Missing contact frame');
      return {frames:length,fps,stock,fitted,contacts,minEdgeAlongArm:+minEdge.toFixed(5)};
    }finally{duel.pose(0)}
  });
};
