// Bake-time only. Three strips follow the sternum with inertia. Their
// displacements drive both the woven panel and its corded borders.
window.matchCape=(()=>{
  const states=new WeakMap();
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const smooth=v=>{const a=clamp(v,0,1);return a*a*(3-2*a)};
  const duration={idle:0,launch:.28,walk:.55,plant:.42,stance:1.25,attack:.9,block:.9,hit:.49};
  return function(T,api,clip,i,n){
    const b=api.B.rig.bones,ch=b.ch;
    let state=states.get(api);
    if(!state){
      const panels=ch.children.filter(m=>m.userData.cape).map(({geometry:g})=>{
        const p=g.attributes.position;
        return {g,p,rest:p.array.slice()};
      });
      if(panels.length!==6)throw Error('Expected back panel and piping');
      states.set(api,state={panels});
    }
    const V=(...xyz)=>new T.Vector3(...xyz);
    const m=ch.matrixWorld,inv=m.clone().invert();
    const walk=clip==='walk',t=i/Math.max(1,n-(walk?0:1));
    const dt=(duration[clip]||.55)/Math.max(1,n-(walk?0:1));
    // Movement across tiles lives in the camera projection, so apply the
    // relative airflow here, in the figure's frame. A stop sheds that load.
    const travel=walk?1:clip==='launch'?smooth(t):clip==='plant'?1-smooth(2*t):0;
    // Taper transient inertia at the stride seam. The cyclic airflow
    // remains continuous into the launch and the planted step.
    const end=walk?smooth((1-t)*3):1-smooth((t-.67)/.33);
    const flare=clip==='plant'?Math.sin(2*Math.PI*t)*.069:0;
    const start=walk||clip==='plant'?1:smooth(t*4);
    const anchors=[-.43,0,.43].map(x=>V(x,-.9,-.36).applyMatrix4(m));
    if(i===0)state.mass=anchors.map(q=>({p:q.clone(),v:V(),last:q.clone()}));
    const offsets=state.mass.map(({p,v,last},k)=>{
      const goal=anchors[k],steps=Math.ceil(dt*120),h=dt/steps;
      const q=V(),gravity=V(0,-9.81,0);
      // Semi-implicit damped springs. Advance the attachment between poses
      // rather than accelerating the fabric against one large input jump.
      if(i)for(let j=1;j<=steps;j++){
        q.lerpVectors(last,goal,j/steps);
        const stiffness=110+12*k;
        v.addScaledVector(q.sub(p),stiffness*h).addScaledVector(gravity,h);
        v.multiplyScalar(Math.exp(-11*h));
        p.addScaledVector(v,h);
      }
      last.copy(goal);
      const d=p.clone().applyMatrix4(inv).sub(goal.clone().applyMatrix4(inv));
      return V(.21*Math.tanh(d.x/.22),.042*Math.tanh(d.y/.14),.23*Math.tanh(d.z/.25));
    });
    const joint=name=>b[name].getWorldPosition(V());
    const legs=['L','R'].map(side=>[joint('h'+side),joint('k'+side),joint('a'+side)]);
    const point=V(),lag=V();
    let minY=Infinity,maxShift=0;
    for(const {g,p,rest} of state.panels){
      for(let j=0;j<p.count;j++){
        const x=rest[3*j],y=rest[3*j+1],z=rest[3*j+2];
        if(y>=-.04)continue; // shoulder clasp and yoke stay attached
        const u=clamp(-y-.04,0,1),weight=u*smooth(u*3);
        const lateral=clamp(x/.47,-1,1);
        lag.lerpVectors(offsets[1],offsets[x<0?0:2],Math.abs(lateral));
        const gait=travel*Math.sin((walk?t*2*Math.PI:0)-2*u);
        const dx=(lag.x*start*end+.057*gait)*weight;
        const dz=(lag.z*start*end-travel*(.205+.025*gait*lateral)-flare)*weight;
        // Lift the trailing edge as its pendulum sweeps away from rest.
        const lift=(dx*dx+dz*dz-.59*dz)/(2*Math.max(u,.1));
        point.set(x+dx,y+lift+lag.y*start*end*weight,z+dz).applyMatrix4(m);
        // Keep the cloth on the back side of each hip, thigh and shin.
        // The parabolic clearance profile blends into the pleats.
        for(const [a,b,c] of legs){
          const hi=point.y>b.y,A=hi?a:b,B=hi?b:c;
          const f=clamp((point.y-A.y)/(B.y-A.y),0,1);
          const dist=point.x-(A.x+(B.x-A.x)*f);
          const height=point.y-(A.y+(B.y-A.y)*f);
          const radius=hi?.147:.109;
          point.z=Math.min(point.z,A.z+(B.z-A.z)*f-radius+(dist*dist+height*height)/(2*radius));
        }
        // Keep the bottom pleats clear of the base without flattening them.
        if(point.y<.078)point.y=.028+.05*Math.exp((point.y-.078)*20);
        minY=Math.min(minY,point.y);
        point.applyMatrix4(inv);
        maxShift=Math.max(maxShift,Math.hypot(point.x-x,point.y-y,point.z-z));
        p.setXYZ(j,point.x,point.y,point.z);
      }
      p.needsUpdate=true;
      g.computeVertexNormals();
    }
    return {minY,maxShift};
  };
})();
