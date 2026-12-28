// One grip, two braided cords and a leather cradle. Positions use the
// same metres, 30 degree elevation and eight cameras as the baked figure.
const Sling=(()=>{
  const k=26/(1.85*25.4),floor=3.2*1.85/32.5,cos30=Math.sqrt(.75);
  const view=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  // The right arm leads the pouch. Until the cast, the loose end is
  // pinched beside the finger loop. It whips free as the stone leaves.
  // [angle from vertical, spread of loose cord, loose-end angle]
  const turns={42:[.33,0],45:[.63,0],47:[1.08,0],49:[1.69,0],51:[2.38,0],
    52:[3.065,0,-.04],53:[3.81,.78,1.36],54:[4.59,1,2.39],56:[5.55,1,3.66],
    59:[6.4,.95,4.83],61:[6.65,.69,5.04],63:[6.45,.31,5.69],66:[6.30,.08,6.26]};
  function pose(socket,face,key,loaded=true,opening=0){
    const m=socket.R,[a,b]=view[face];
    const sway=String(key)[0]==='w'?.28*Math.sin(Number(key.slice(1))*Math.PI/4):0;
    let [angle,open,tail=0]=turns[key]||[sway,0];
    if(+key===52&&opening>0){angle+=opening*.55;open=.64*opening;tail+=opening*1.16}
    const x=m[9],y=m[10],z=m[11];
    const pt=(r,h,v)=>({x:k*(a*r+b*v),y:k*((a*v-b*r)*.5-(h+floor)*cos30)});
    const grip=pt(x,y,z);
    const rear=-.10-.08*Math.max(0,Math.sin(angle));
    const span=Math.sqrt(.64**2-rear**2);
    const X=x+rear,Y=y-Math.cos(angle)*span,Z=z-Math.sin(angle)*span;
    const pouch=pt(X,Y,Z),end=pt(X-.08,Y-.54*Math.cos(tail),Z-.54*Math.sin(tail));
    const loose={x:grip.x+open*(end.x-grip.x),y:grip.y+open*(end.y-grip.y)};
    const stone=loaded&&open===0?pouch:null;
    return {grip,pouch,loose,stone,open,ground:k*(a*Z-b*X)*.5,
      front:(a*z-b*x)*.55+(a*Z-b*X)*.45>0};
  }
  function rock(g,x,y,unit){
    const r=unit*.044;
    g.fillStyle='#241c19';
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
    const shade=g.createRadialGradient(x-r*.34,y-r*.43,r*.06,x,y,r*.87);
    shade.addColorStop(0,'#fff6df');shade.addColorStop(.28,'#d1c3aa');
    shade.addColorStop(.63,'#8c8272');shade.addColorStop(1,'#453f3c');
    g.fillStyle=shade;g.beginPath();g.arc(x,y,r*.84,0,2*Math.PI);g.fill();
  }
  function paint(g,p,x,y,tw,front,show=true){
    if(p.front!==front)return;
    g.save();
    try{
      g.translate(x,y);g.scale(tw,tw);
      g.lineJoin='round';g.lineCap='round';
      const {grip:h,pouch:b,loose:l,open}=p;
      const dx=b.x-h.x,dy=b.y-h.y,len=Math.hypot(dx,dy)||1;
      const nx=-dy/len,ny=dx/len;
      function cord(q,s){
        const root=s>0?0:.02;
        const offset=s*.021*(1-open*.55);
        const path=new Path2D();
        path.moveTo(q.x+dx*root,q.y+dy*root);
        path.quadraticCurveTo((q.x+b.x)/2+offset*nx,(q.y+b.y)/2+offset*ny+.011*open,
          b.x+s*nx*.024,b.y+s*ny*.024);
        g.strokeStyle='#261713';g.lineWidth=.013;g.stroke(path);
        g.strokeStyle='#b57c42';g.lineWidth=.007;g.stroke(path);
        g.setLineDash([.004,.011]);g.strokeStyle='#ffdfa0';g.lineWidth=.004;g.stroke(path);
        g.setLineDash([]);
      }
      cord(h,-1);cord(l,1);
      if(open>.1){
        g.fillStyle='#44231b';g.beginPath();g.arc(l.x,l.y,.012,0,Math.PI*2);g.fill();
        g.fillStyle='#edbd6f';g.beginPath();g.arc(l.x,l.y,.006,0,Math.PI*2);g.fill();
      }
      g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(dy,dx)+open*1.6);
      const width=.042-.019*open;
      g.beginPath();g.ellipse(0,0,.058,width,0,0,Math.PI*2);
      g.fillStyle='#3b1e17';g.fill();g.lineWidth=.008;g.strokeStyle='#1b1110';g.stroke();
      g.strokeStyle='#cd9051';g.lineWidth=.004;g.stroke();
      g.restore();
      if(p.stone&&show)rock(g,b.x,b.y,1);
      // The leather lip retains the stone on the outer edge of the arc.
      if(!open){
        g.beginPath();g.moveTo(b.x-nx*.042,b.y-ny*.042);
        g.quadraticCurveTo(b.x+dx/len*.082,b.y+dy/len*.082,b.x+nx*.042,b.y+ny*.042);
        g.strokeStyle='#4a251a';g.lineWidth=.012;g.stroke();
        g.strokeStyle='#deac6b';g.lineWidth=.004;g.stroke();
      }
    }finally{g.restore()}
  }
  return {pose,paint,rock};
})();
