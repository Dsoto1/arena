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

    let previousAxis, maxTurn=0, minClearance=Infinity;
    function checkSword(t){
      // In guard the point is high, tilted toward the opponent. An old
      // mount almost parallel to the forearm fails even at rest.
      const dir=axis(blade,0,1,0);
      if(t===0){
        const ahead=axis(b.api.turn,0,0,1);
        requireAt(dir.y>.78&&dir.dot(ahead)>.18,t,'Gladius guard lost its point');
      }
      if(previousAxis)maxTurn=Math.max(maxTurn,previousAxis.angleTo(dir)*180/Math.PI);
      previousAxis=dir;
      requireAt(maxTurn<32,t,'Gladius flicked between poses');
      // Check the entire mesh against its own round shield, in shield
      // coordinates. Reserve space for its relief beyond the basic disc.
      const xform=b.shield.matrixWorld.clone().invert().multiply(blade.matrixWorld);
      const point=new T.Vector3(),vertices=blade.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        point.fromBufferAttribute(vertices,i).applyMatrix4(xform);
        minClearance=Math.min(minClearance,Math.max(Math.hypot(point.x,point.y)-.34,Math.abs(point.z)-.015));
      }
      requireAt(minClearance>.03,t,'Gladius crossed its own shield');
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

    // Bound the moving arm with two capsules. Sample the fold attached
    // to the chest to catch a sleeve or elbow pushing through the cape.
    const fold=a.api.B.rig.bones.ch.getObjectByName('Left mantle');
    function checkMantle(S,E,W,t,arm){
      const inv=fold.matrixWorld.clone().invert();
      const [s,e,w]=[S,E,W].map(p=>p.clone().applyMatrix4(inv));
      const upper=new T.Line3(s,e),fore=new T.Line3(e,w);
      const vertices=fold.geometry.attributes.position,p=new T.Vector3(),q=new T.Vector3();
      let gap=Infinity;
      for(let j=0;j<vertices.count;j++){
        p.fromBufferAttribute(vertices,j);
        gap=Math.min(gap,upper.closestPointToPoint(p,true,q).distanceTo(p)-.10,
          fore.closestPointToPoint(p,true,q).distanceTo(p)-.06);
      }
      requireAt(gap>0,t,'Shield arm through mantle');
      arm.minMantleGapMm=Math.min(arm.minMantleGapMm??Infinity,mm(gap));
    }

    // These two round guards carry the fist above the elbow. A high
    // scutum pole can pass the wrist and grip checks with the arm inverted.
    const lastNormal=[];
    function shieldArm(i,t,out){
      const {api,shield}=duel.fighters[i], {sL,eL,wL}=api.B.rig.bones;
      const world=bone=>bone.getWorldPosition(new T.Vector3());
      const S=world(sL),E=world(eL),W=world(wL);
      const fore=W.clone().sub(E).normalize(), n=axis(shield,0,0,1);
      const drop=S.y-E.y, rise=W.y-E.y, bend=E.clone().sub(S).angleTo(fore)*180/Math.PI;
      const turn=t?n.angleTo(lastNormal[i])*180/Math.PI:0;
      lastNormal[i]=n;
      const who=' on fighter '+i;
      requireAt(drop>.02&&rise>.035,t,'High shield elbow or dropped fist'+who);
      requireAt(bend>70&&bend<140,t,'Shield elbow bend'+who);
      requireAt(turn<18,t,'Sudden shield turn'+who);
      requireAt(Math.abs(fore.dot(n))<.01,t,'Forearm twisted off shield'+who);
      // The rig92 strap is a 46 mm ring, 90 mm down the forearm.
      const band=wL.children.find(m=>m.geometry?.type==='TorusGeometry'&&Math.abs(m.geometry.parameters.radius-.046)<1e-5);
      requireAt(band&&world(band).distanceTo(E.clone().addScaledVector(fore,.09))<.003,t,'Shield strap slipped'+who);
      checkSol(T,api,shield,i?0:.063);
      const arm=out.shieldArm;
      if(i===0)checkMantle(S,E,W,t,arm);
      for(const [k,x] of Object.entries({dropMm:mm(drop),riseMm:mm(rise),bendDeg:+bend.toFixed(1)})){
        const [lo,hi]=arm[k]||[x,x];
        arm[k]=[Math.min(lo,x),Math.max(hi,x)];
      }
      arm.maxTurnDeg=Math.max(arm.maxTurnDeg,+turn.toFixed(1));
    }

    // Measure the solved pose along the line between the bases. A heavy
    // hit needs follow-through in the attacking shoulder and a later low
    // point in the defender's hips, even after the weapon starts to lift.
    const motion=[];
    const joint=(fighter,k)=>fighter.api.B.rig.bones[k].getWorldPosition(new T.Vector3());
    function weigh(beat,attacker){
      const defender=1-attacker,sign=attacker?-1:1;
      const start=motion[beat],pivot=start[defender].hip;
      const samples=motion.slice(beat,beat+13).map(pair=>{
        const {hip,brace}=pair[defender];
        return {
          gap:pair[attacker].gap,
          drive:sign*(pair[attacker].strike.x-start[attacker].strike.x),
          yield:sign*(brace.x-start[defender].brace.x),
          shift:sign*(hip.x-pivot.x),drop:pivot.y-hip.y
        };
      });
      const low=samples.reduce((best,s,i)=>s.drop>samples[best].drop?i:best,0);
      const bottom=samples[low];
      requireAt(samples[1].gap<.015&&samples[2].gap>.025,beat,'Lost contact or stuck at impact');
      requireAt(samples[2].drive>.04&&samples[6].drive<samples[2].drive,beat,'Missing follow-through or rebound');
      requireAt(low>=3&&low<=6&&bottom.drop>.07&&bottom.shift>.075,beat,'Guard failed to absorb impact');
      requireAt(samples[2].yield>samples[2].shift+.01,beat,'Shoulder and hips moved as a rigid unit');
      requireAt(samples[12].drop<bottom.drop*.4,beat+12,'Guard failed to recover');
      return {lowFrame:beat+low,delayMs:Math.round(1000*low/fps),dropMm:mm(bottom.drop),
        retreatMm:mm(bottom.shift),shoulderMm:mm(bottom.yield),followThroughMm:mm(samples[2].drive)};
    }

    const stock={},fitted=[a,b].map(()=>({wrists:peak(),shieldArm:{maxTurnDeg:0},maxClash:-Infinity,maxFootDriftMm:0}));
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
        motion.push(duel.fighters.map((f,i)=>({hip:joint(f,'pe'),brace:joint(f,'sL'),
          strike:joint(f,'sR'),gap:(i?counter:cut).distance})));
        if(t===0)first=stats;
        stats.forEach((s,i)=>{
          const out=fitted[i];
          wrists(out.wrists,s);
          shieldArm(i,t,out);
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
        checkMount(T,b.api,'R',b.sword,SWORD_GRIP);
        const edge=checkAxe(T,a.api,a.axe,'R',false);
        minEdge=Math.min(minEdge,edge.alongArm);
        requireAt(minEdge>.96,t,'Blade misaligned with forearm');
        requireAt(cut.distance>-.005&&counter.distance>-.005,t,'Weapon crossed the shield');
        if(t===strike){
          requireAt(edge.forward>.8,t,'Axe turned away at contact');
          contacts.axe=contact(t,cut,a.axe,b.shield,stats[1].normal[2],true);
        }
        checkSword(t);
        checkSwing(t);
        const sample=swordEdge(t);
        if(t===guard){
          contacts.block={...contact(t,counter,b.sword,a.shield,stats[0].normal[2],false),
            ...sample,minSwingAlignment:+minLead.toFixed(4)};
        }
      }
      requireAt(contacts.axe&&contacts.block,length,'Missing contact frame');
      const response={axe:weigh(strike,0),sword:weigh(guard,1)};
      requireAt(response.axe.retreatMm>response.sword.retreatMm+25&&
        response.axe.delayMs>response.sword.delayMs,strike,'Axe and sword need distinct reactions');
      const sword={tilt:SWORD_GRIP,maxTurnDeg:+maxTurn.toFixed(2),ownDiscGapMm:mm(minClearance)};
      return {frames:length,fps,stock,fitted,contacts,response,sword,minEdgeAlongArm:+minEdge.toFixed(5)};
    }finally{duel.pose(0)}
  });
};
