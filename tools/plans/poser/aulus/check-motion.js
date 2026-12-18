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
      requireAt(axe?q.x>.13&&q.y>.18:q.y>.35&&q.x>.012,t,'Wrong end of weapon');
      requireAt(event.radius<.34&&Math.abs(event.distance)<.005,t,'Missed shield disc');
      requireAt(surface&&Math.abs(surface.distance-.25)<.005,t,'Missed shield surface');
      requireAt(normal>(axe ? .9 : .5),t,'Shield turned away from attacker');
      return {frame:t,timeMs:Math.round(1000*t/fps),planeMm:mm(event.distance),
        surfaceMm:mm(surface.distance-.25),radiusMm:mm(event.radius),shieldForward:normal,at:event.at};
    }

    // Gladius profile from rig92/hold.js, in metres from the centre of
    // the hilt. The 4 mm sides follow the two corners of the leading edge.
    const stations=[[.0297,.07],[.0324,.22],[.0243,.47],[0,.57]];
    const blade=b.sword, sol=a.shield;
    const axis=(mesh,x,y,z)=>new T.Vector3(x,y,z).transformDirection(mesh.matrixWorld);
    function swordEdge(t){
      const n=axis(sol,0,0,1);
      let nearest=Infinity, station;
      for(let k=1;k<stations.length;k++){
        const [x0,y0]=stations[k-1],[x1,y1]=stations[k];
        const steps=Math.ceil((y1-y0)/.004);
        for(let j=0;j<=steps;j++){
          const x=x0+(x1-x0)*j/steps,y=y0+(y1-y0)*j/steps;
          for(const z of [-.004,.004]){
            const p=blade.localToWorld(new T.Vector3(x,y,z));
            const local=sol.worldToLocal(p.clone());
            if(Math.hypot(local.x,local.y)>.34||local.z>.20)continue;
            const ray=new T.Raycaster(p.addScaledVector(n,.25),n.clone().negate());
            const hit=ray.intersectObject(sol,true).find(h=>h.object.visible&&!h.object.name.endsWith('_ink'));
            if(hit&&hit.distance-.25<nearest){nearest=hit.distance-.25;station=y}
          }
        }
      }
      requireAt(nearest>-.005,t,'Blade passed through shield relief');
      if(t===guard){
        requireAt(nearest<.005&&station>.35&&station<.55,t,'Expected a cut along the blade');
        const facing=-axis(blade,1,0,0).dot(n);
        requireAt(facing>.93,t,'Blade flat or turned away on Sol');
        return {edgeMm:mm(nearest),stationMm:mm(station),edgeFacing:+facing.toFixed(4)};
      }
    }

    // The moving edge should lead through the swing in the plane normal
    // to the blade. Test the drawn frames even if a contact pose looks good.
    function checkSwing(t){
      const p=blade.localToWorld(new T.Vector3(.0243,.47,0));
      if(t>guard-5&&t<=guard){
        const velocity=p.clone().sub(lastEdge).projectOnPlane(axis(blade,0,1,0));
        requireAt(velocity.length()>.10,t,'Sword is poking or stopped before impact');
        const lead=velocity.normalize().dot(axis(blade,1,0,0));
        requireAt(lead>.85,t,'Swing leads with flat or reverse edge');
        minLead=Math.min(minLead,lead);
      }
      lastEdge=p;
    }

    const stock={},fitted=[a,b].map(()=>({wrists:peak(),maxClash:-Infinity,maxFootDriftMm:0}));
    const contacts={};
    let first,lastEdge,minEdge=1,minLead=1;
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
      stock.counter={shieldClearanceMm:mm(duel.pose(0,[['block',1],['slash',2]]).counter.distance)};
      for(let t=0;t<length;t++){
        const {stats,cut,counter}=duel.pose(t);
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
        requireAt(cut.distance>-.005&&counter.distance>-.005,t,'Weapon crossed the shield');
        if(t===strike){
          requireAt(edge.forward>.8,t,'Axe turned away at contact');
          contacts.axe=contact(t,cut,a.axe,b.shield,stats[1].normal[2],true);
        }
        checkSwing(t);
        const sample=swordEdge(t);
        if(t===guard){
          contacts.block={...contact(t,counter,b.sword,a.shield,stats[0].normal[2],false),
            ...sample,minSwingAlignment:+minLead.toFixed(4)};
        }
      }
      requireAt(contacts.axe&&contacts.block,length,'Missing contact frame');
      return {frames:length,fps,stock,fitted,contacts,minEdgeAlongArm:+minEdge.toFixed(5)};
    }finally{duel.pose(0)}
  });
};
