/* Projected foreground seating. Two mirror wings of the same stand.
 * u runs along the arena rail, d runs out toward the street, z is elevation.
 * The viewer sees the BACK wall of these seats. The risers face the fight.
 * The scene builder runs once for each light, never on an animation tick. */
'use strict';
const Terraces=(()=>{
  const base=574,along=.54,out=.515;
  const project=(u,d,z)=>[u-d,base+along*u+out*d-z];
  const mirror=([x,y])=>[WIDTH-x,y];
  const stair=Array.from({length:7},(_,i)=>({d:i*18,z:i*11.5}));
  const courses=[{edge:17,end:61,d:22,z:13},{edge:59,end:104,d:65,z:40}];
  const bayA=[[312,0],[291,1],[201,0],[164,1]];
  const bayB=[[618,0],[584,1],[490,0],[457,1]];
  function seats(s){
    const places=s===4||s===7?bayA:bayB;
    const left=s>=6;
    return (left?places:places.slice().reverse()).map(([u,row])=>{
      const {d,z}=courses[row],xy=project(u,d,z);
      return [...(left?xy:mirror(xy)),row];
    });
  }
  function build(g,night){
    const stone=night?['#ffe0b5','#ecafa0','#a96e6e','#603744','#301c2c']:
                      ['#fff5cd','#efcb99','#c09363','#895633','#4d2816'];
    const [shine,marble,honey,clay,deep]=stone;
    const gold=night?'#ffb235':'#e6a546';
    const top=night?'#ffe1a0':'#fff5c6';
    const copper='#913e0f';
    const shade=night?'#2c0e23':'#42190d';
    const y=x=>base+along*x;
    const lip=(x,a)=>[x,y(x)+a];
    const wall=x=>683+.518*x;
    const crest=stair.at(-1),sill=project(0,crest.d,crest.z)[1]-y(-crest.d);
    const colour=(...stops)=> (a,b)=>{
      const grad=g.createLinearGradient(...a,...b);
      stops.forEach((c,i)=>grad.addColorStop(i/(stops.length-1),c));
      return grad;
    };
    const polygon=(paint,...ps)=>{
      g.beginPath();g.moveTo(...ps[0]);
      for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);
      g.closePath();g.fillStyle=paint;g.fill();
    };
    function run(from,to,height,a,b,...tones){
      const p=project(from,a,height),q=project(from,b,height);
      const k=(along+out)*(b-a)/(1+along**2);
      const paint=tones.length===1?tones[0]:colour(...tones)(p,[p[0]-along*k,p[1]+k]);
      polygon(paint,p,project(to,a,height),project(to,b,height),q);
    }
    function ribbon(x0,x1,t,b,...tones){
      // Shear local stone courses to keep depth shading perpendicular to the rail.
      g.save();g.transform(1,along,0,1,0,base);
      g.fillStyle=tones.length===1?tones[0]:colour(...tones)([0,t],[0,b]);
      g.fillRect(x0,t,x1-x0,b-t);g.restore();
    }
    function metal(a,b,w){
      const up=(p,t)=>[p[0],p[1]+t];
      stroke(g,'#361508',w+2,a,b);
      stroke(g,copper,w,a,b);
      stroke(g,gold,w*.68,up(a,-w*.17),up(b,-w*.17));
      stroke(g,top,w*.24,up(a,-w*.38),up(b,-w*.38));
    }
    function upright([x,foot],h,r=3){
      const z=foot-h;
      const sheen=colour(shade,'#c27826','#ffe795','#aa500e',shade);
      const finish=sheen([x-r,foot],[x+r,foot]);
      ellipse(g,x,foot,r*1.8,2.6,'#350d09ad');
      g.fillStyle=finish;g.fillRect(x-r,z,r*2,h);
      for(const a of [z+4,foot-3]){
        g.fillStyle=sheen([x-r-1,a],[x+r+1,a]);
        g.fillRect(x-r-1,a,2*r+2,3);stroke(g,top,.7,[x-r,a],[x+r,a]);
      }
      const s=r*1.6,t=g.createRadialGradient(x-1,z-1,.3,x,z,s);
      ['#fffecc','#ffcf63','#a35216','#3b180e'].forEach((c,i)=>t.addColorStop(i/3,c));
      ellipse(g,x,z,s,s,t);
    }
    // The visible cheek is perpendicular to the long side of the stand.
    function cheek(u,d0,d1,z,bottom){
      const p=project(u,d0,z),q=project(u,d1,z);
      polygon(colour(clay,deep)(p,[p[0],p[1]+30]),
        p,q,project(u,d1,bottom),project(u,d0,bottom));
      stroke(g,shine,.85,p,q);
      stroke(g,'#2c0e166e',1,q,project(u,d1,bottom));
    }
    function aisle(a,b){
      // The treads hide their own inward risers. Keep the zigzag end
      // profile visible from the outside, especially in the middle aisle.
      const bottom=project(b,0,0);
      polygon(colour(clay,honey)(bottom,[bottom[0],bottom[1]+25]),
        bottom,project(b,crest.d,crest.z),project(b,crest.d,0));
      for(let i=0;i<stair.length-1;i++){
        const {d,z}=stair[i],next=stair[i+1].d;
        const p=project(b,d,z),q=project(b,next,z);
        const depth=Math.min(15,z+.7);
        // Alternating keyed blocks, with a bright lip and a contact shadow.
        const side=colour(honey,clay,night?'#593038':'#805239');
        g.save();g.translate(...p);g.transform(-1,out,0,1,0,0);
        g.fillStyle=side([0,0],[0,12]);g.fillRect(0,0,next-d,depth);
        g.fillStyle=deep;g.fillRect(0,0,next-d,3.1);
        g.fillStyle=marble;g.fillRect(0,0,next-d,1.4);
        g.fillStyle='#3c180b87';g.fillRect(0,0,1.05,depth);
        g.restore();
        // The stone ends are lit more strongly than the shaded inner edges.
        run(a,b,z,d,next+.15,marble,shine,honey,clay);
        stroke(g,clay,2,project(a,d,z),project(b,d,z));
        stroke(g,shine,1.7,project(a,d+1.4,z),project(b,d+1.4,z));
        stroke(g,shine,1.3,p,q);
        stroke(g,honey,1.4,project(a,d,z),project(a,next,z));
      }
      // Outer landing, supported by the tall parapet.
      run(a,b,crest.z,crest.d,crest.d+5,shine,marble);
      for(const u of [a+4,b-4]){
        const [x,y]=project(u,crest.d,crest.z);
        g.save();g.translate(x,y);
        polygon(honey,[-7,-5],[0,-9],[7,-5],[7,3],[-7,3]);
        polygon(clay,[-7,-5],[0,-1],[0,5],[-7,3]);
        polygon(shine,[-8,-5],[0,-10],[8,-5],[0,-1]);
        ellipse(g,0,-5,4,2,clay);
        upright([0,-5],4,2.5);
        g.restore();
      }
    }
    function bay(a,b){
      // Marble landing and protective rail on the low (arena) edge.
      run(a,b,0,0,19,marble,shine,honey,deep);
      for(let i=0;i<2;i++){
        const {edge:d,end,z}=courses[i];
        if(i===1)run(a,b,z,d-8,d,'#23051600','#1f04135c','#240310dc');
        cheek(b,d,end,z,0);
        run(a,b,z,d-2,end,'#4b1916','#85332a','#421118');
        const count=Math.round((b-a)/42);
        for(let n=0;n<count;n++){
          const left=mix(a,b,n/count),right=mix(a,b,(n+1)/count);
          const cushion=night?['#7b0f20','#a2202e','#6c041c','#490718','#4f0717','#690f1c']:
            ['#77222b','#a13433','#721924','#4f0b16','#590f19','#781923'];
          run(left+.45,right-.45,z,d,end,...cushion);
          const seam=(k,c,t)=>stroke(g,c,t,project(left+.6,k,z),project(right-.6,k,z));
          seam(d,'#3e0b17',1.3);seam(d+1.6,i?'#ffae6c':'#f8865c',i?1.6:1.25);
          seam(d+3,'#812127',.85);
          stroke(g,'#f88f6c66',1,project(left+1,d+1,z),project(left+1,end,z));
          stroke(g,'#38071992',1,project(right-.5,d+.5,z),project(right-.5,end,z));
          if(n%3===1)run(left+1,right-1,z,d+2,end,'#ff93300a');
        }
      }
    }
    function badge(x,red){
      // Freestanding section standard on the back of the upper bench.
      const v=sill-28;
      const ink=red?'#b62223':'#233774',rim=red?'#42091a':'#0d1634';
      g.save();g.translate(x,y(x)+v);
      upright([0,34],34,2.3);
      g.transform(1,.29,0,1,0,0);
      polygon('#24061470',[-14,4],[19,4],[19,48],[3,39],[-14,48]);
      polygon(colour(gold,top,gold)([-14,1],[14,1]),[-17,0],[17,0],[17,45],[0,35],[-17,45]);
      polygon(colour(rim,ink,rim,ink,rim)([-15,0],[15,0]),[-15,0],[15,0],[15,41],[0,32],[-15,41]);
      for(const side of [-1,1]){
        for(let i=0;i<6;i++){
          const r=.28+i*.34;
          ellipse(g,side*8*Math.sin(r),15+10*Math.cos(r),3,1.3,
            i%2?gold:'#ffdb75',-side*(r+.44));
        }
      }
      metal([-18,0],[18,0],2.6);
      for(const dx of [-18,18])ellipse(g,dx,0,2.3,2.3,gold);
      g.restore();
    }
    function facade(left){
      // Exterior wall carries the high row. Its continuous cornice sits
      // above the existing arcade, the only full-height face visible here.
      const edge=618;
      const a=sill;
      polygon(honey,lip(-1,a),lip(edge,a),[edge,wall(edge)],[-1,wall(-1)]);
      ribbon(0,edge,a,a+44,honey,marble,honey);
      for(let x=0;x<edge;x+=42){
        const q=Math.min(x+42,edge);
        const key=rand(x);
        g.save();g.transform(1,along,0,1,0,base);
        g.fillStyle=colour(clay,honey,marble,honey)([0,a+18],[0,a+60]);
        g.fillRect(x,a+8,q-x,wall(x)-y(x)-a-9);
        g.fillStyle=key>.5?'#bf522618':'#ffdfac14';
        g.fillRect(x,a+8,q-x,wall(x)-y(x)-a-9);g.restore();
        stroke(g,clay,.75,lip(x,a+10),[x,wall(x)-4]);
        stroke(g,shine,1,lip(x+1,a+10),[x+1,wall(x)-4]);
      }
      // Recessed porphyry frieze with gilded returns.
      ribbon(0,edge,a+14,a+34,deep,'#8c4f2e',clay);
      ribbon(0,edge,a+15,a+32,night?'#381421':'#4a1820','#7c2922','#42131b');
      for(let i=0;i<2;i++)ribbon(0,edge,a+16+i*14,a+17+i*14,gold);
      for(let x=1;x<edge-16;x+=18){
        const line=(l,t,r,b)=>stroke(g,'#e5b468',1.25,lip(x+l,a+t),lip(x+r,a+b));
        line(0,27,13,27);line(13,27,13,20);line(13,20,5,20);line(5,20,5,24);line(5,24,9,24);
        line(0,27,0,20);line(0,20,-5,20);
      }
      for(const u of [12,274,603]){
        ribbon(u-16,u+16,a+5,a+41,clay);
        ribbon(u-14,u+14,a+6,a+40,clay,honey,marble);
        ribbon(u-11,u+11,a+7,a+38,marble,honey,shine);
        for(const dx of [-7,0,7])ribbon(u+dx-1.6,u+dx+1.6,a+16,a+36,clay,honey);
        ribbon(u-17,u+17,a+10,a+15,shine,honey,clay);
      }
      polygon(clay,[0,wall(0)-9],[edge,wall(edge)-9],[edge,wall(edge)],[0,wall(0)]);
      for(const [h,c,r] of [[8,shine,2],[5,honey,3],[3,deep,1],[1,marble,2]]){
        stroke(g,c,r,[0,wall(0)-h],[edge,wall(edge)-h]);
      }
      for(const [t,h,col] of [[0,14,[honey,deep]],[0,6,[shine,marble,honey]],[7,3,[shine,honey]],[11,1,[marble]]]){
        ribbon(0,edge,a+t,a+t+h,...col);
      }
      badge(141,!left);badge(432,left);
    }
    function wing(left){
      g.save();
      if(!left){g.translate(WIDTH,0);g.scale(-1,1)}
      // Trim the spandrels where they meet the cornice and entrance.
      g.beginPath();g.moveTo(0,566);g.lineTo(732,566);
      g.lineTo(732,991);g.lineTo(618,991);g.lineTo(618,wall(618));
      g.lineTo(0,wall(0));g.closePath();g.clip();
      g.lineCap='round';g.lineJoin='round';
      // Fill the raised plinth and open entrance between the two wings.
      polygon(marble,[0,626],lip(96,0),lip(723,0),[723,975],[620,990],[0,wall(0)]);
      polygon(clay,lip(722,0),project(722,crest.d,crest.z),[614,982],[722,965]);
      for(const [a,b] of [[132,358],[405,680]])bay(a,b);
      for(const [a,b] of [[97,132],[358,405],[680,722]])aisle(a,b);
      facade(left);
      // A restrained tooth in the limestone and cloth ties it to the arena.
      g.save();
      g.beginPath();g.moveTo(0,625);g.lineTo(...lip(96,0));g.lineTo(...lip(720,0));
      g.lineTo(720,985);g.lineTo(616,wall(616));g.lineTo(0,wall(0));g.closePath();g.clip();
      const grain=document.createElement('canvas');grain.width=grain.height=96;
      const c=grain.getContext('2d');
      for(let k=0;k<1780;k++){
        c.fillStyle=k%2?'#410c0614':'#fff7d916';
        c.fillRect(96*rand(k),96*rand(5042+k),.75+1.27*rand(k+961),.44+rand(3000+k));
      }
      g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,570,732,460);
      g.restore();
      if(night){
        g.save();
        g.beginPath();g.moveTo(0,625);g.lineTo(...lip(96,0));g.lineTo(...lip(723,0));
        g.lineTo(723,973);g.lineTo(619,wall(619));g.lineTo(0,wall(0));g.closePath();g.clip();
        g.fillStyle='#25103d41';g.fillRect(0,575,740,475);
        g.globalCompositeOperation='lighter';
        for(const x of [51,276,615])haze(g,x,y(x)+70,128,94,'#ff73183c');
        g.restore();
      }
      g.restore();
    }
    wing(true);wing(false);
    // Standing braziers are in front of the entry stair and its two cheeks.
    for(const x of [626,886]){
      g.save();g.translate(x,973);
      polygon(shine,[-40,16],[-30,2],[30,2],[40,16],[40,29],[-40,29]);
      g.fillStyle=colour(shine,marble,honey,clay)([0,15],[0,29]);g.fillRect(-40,15,80,15);
      stroke(g,shine,2,[-40,17],[40,17]);
      stroke(g,clay,2,[-40,22],[40,22]);
      ellipse(g,0,14,32,10,'#48181373');
      const bronze=colour('#160e0c','#733b18','#e2a349','#6e3514','#180e0a','#4f2e1d','#83401b','#23110c')([-29,0],[29,0]);
      ellipse(g,0,12,19,7,bronze);
      ellipse(g,0,10,18,5,shade);
      ellipse(g,0,3,27,17,bronze);
      ellipse(g,0,6,26,11,'#2f1509b2');
      for(let i=-3;i<=3;i++)ellipse(g,i*6.6,14-i*i*.53,1.3,1.3,gold);
      ellipse(g,0,1,30,12,'#410e07');
      ellipse(g,0,0,29,11,gold);
      ellipse(g,0,-1,27,10,'#65230a');
      ellipse(g,0,-2,23,8,'#ff8007');
      for(let j=-3;j<=3;j++){
        const k=j*5,h=18+rand(j+11)*23-Math.abs(j)*4;
        for(const [s,c] of [[1,'#f75206'],[.8,'#ffaf17'],[.57,'#fff3ad']]){
          g.fillStyle=c;g.beginPath();g.moveTo(k-6,0);
          g.bezierCurveTo(k-12,-h*.45*s,k+2,-h*.45*s,k+j*2,-h*s);
          g.bezierCurveTo(k+3,-h*.45*s,k+13,-9,k+6,0);g.fill();
        }
      }
      ellipse(g,0,-1,15,5,'#fffabc');
      g.globalCompositeOperation='lighter';
      haze(g,0,-17,night?84:53,night?85:64,night?'#ff781065':'#ff741339');
      g.restore();
    }
  }
  function foreground(cut){
    const {edge,z}=courses[1];
    const cap=project(edge,edge,z)[1]-base-1;
    const at=(x,y)=>[x,base+along*x+y];
    // Keep the bottom of each seat behind the next ledge. Section
    // standards are in front of both rows, including when cheering.
    for(const turn of [false,true]){
      const mask=points=>points.map(v=>(turn?mirror(v):v).map(Math.round));
      for(const [a,b] of [[137,322],[432,640]]){
        cut(mask([at(a,cap),at(b,cap),at(b,cap+20),at(a,cap+20)]),true);
      }
      for(const x of [141,432]){
        const dy=project(stair.at(-1).d,stair.at(-1).d,stair.at(-1).z)[1]-base-28;
        const tip=(dx,d)=>[x+dx,base+along*x+dy+.29*dx+d];
        cut(mask([tip(-18,-1),tip(18,-1),tip(18,45),tip(0,35),tip(-18,45)]));
      }
    }
  }
  return {seats,project,courses,stair,build,foreground};
})();
