/* Roma. All stage coordinates are in the same space as the two paintings. */
'use strict';
const WIDTH=1511, HEIGHT=1041, CX=755, CY=602, HUMAN=127;
const tile=({r,c})=>({x:CX+(c-r)*50.7,y:CY+(c+r-12)*25.35});
const clamp=(v,a=0,b=1)=>Math.min(Math.max(v,a),b), mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>clamp(t)**2*(3-2*clamp(t)), tau=2*Math.PI;
const frac=x=>x-Math.floor(x), rand=i=>frac(Math.sin(232.1*i+91.2)*8318.109);
const $=id=>document.getElementById(id);
function ellipse(g,x,y,w,h,fill,angle=0){
  g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fill();
}
const softSpots=new Map();
function haze(g,x,y,w,h,color,angle=0){
  if(g.gpu)return g.haze(x,y,w,h,color,angle);
  let spot=softSpots.get(color);
  if(!spot){
    spot=document.createElement('canvas');spot.width=spot.height=96;
    const c=spot.getContext('2d'),s=c.createRadialGradient(48,48,0,48,48,48);
    s.addColorStop(0,color);s.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=s;c.fillRect(0,0,96,96);softSpots.set(color,spot);
  }
  if(angle){g.save();g.translate(x,y);g.rotate(angle);g.drawImage(spot,-w,-h,w*2,h*2);g.restore()}
  else g.drawImage(spot,x-w,y-h,w*2,h*2);
}
function stroke(g,color,width,...points){
  g.beginPath();for(const p of points)g.lineTo(...p);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
function star(g,x,y,len,color){
  g.fillStyle=color;g.beginPath();
  for(let j=0;j<8;j++){
    const r=j%2?len*.18:len;g.lineTo(x+Math.cos(j*tau/8)*r,y+Math.sin(j*tau/8)*r);
  }g.fill();
}
const loadImage=async path=>{
  const im=new Image();im.src=path;await im.decode();return im;
};
const house=(()=>{
  // Section order on the painting, clockwise from the western gate.
  const dyes=['#d89b32','#8649a3','#317a50','#cb572a','#365a9c','#a4a4ae','#b83831','#4b495a'];
  const dirs=['SE','SE','SW','SW','NW','NW','NE','NE'];
  const names=('Vibius Livia Titus Nerva Quintus Marcus Marcia Galba Valeria Tullia Spurius Magnus Balbus Livia Drusus Antonia'+
   ' Sextus Aurelia Gaius Celsus Otho Faustus Remus Felix Octavia Livia Maximus Fausta Appius Lucius Claudia Rufus').split(' ');
  names[13]='Clodia';names[25]='Sabina';
  const sections=['West','West','North','North','East','East','South','South'];
  const seats=[
   [[147,484],[199,444],[282,421],[344,374]],[[460,326],[491,292],[548,282],[618,228]],
   [[881,231],[935,272],[1012,293],[1050,332]],[[1170,368],[1225,418],[1317,449],[1367,486]],
   ...[4,5,6,7].map(Terraces.seats)
  ];
  const people=seats.flatMap((row,s)=>row.map(([x,y,tier=-1],j)=>{
    const k=4*s+j;
    return {k,s,x,y,tier,h:98+6*rand(k),name:names[k],dir:dirs[s],color:dyes[s],
      side:s<2||s>=6?0:1,quadrant:[3,2,2,1,1,4,4,3][s],stand:sections[s],
      action:'idle',at:-10000,until:-1000};
  }));
  const byDepth=people.slice().sort((a,b)=>a.tier-b.tier||a.y-b.y);
  // Keep the actor and selection keyed by real spectator ID, independent
  // of the sprite family. The engine starts its clockwise count at green.
  const stands=['North-west stand','North-east stand','East stand (upper)','East stand (lower)',
    'South-east stand','South-west stand','West stand (lower)','West stand (upper)'];
  const quadrants=[2,1,1,4,4,3,3,2];
  const groups=Array.from({length:8},()=>[]);
  function position(s,j,n){
    // Distribute fans between the two courses of their own bay. The AI
    // can seat a large contingent together, especially behind Aulus.
    if(n<=4)return seats[s][[[1],[0,3],[0,1,3],[0,1,2,3]][n-1][j]];
    const row=j%2,count=Math.ceil((n-row)/2),i=j>>1;
    if(s>=4){
      const outer=s===4||s===7;
      // Stagger the tiers in screen space so heads and hit regions
      // remain distinct when the stands fill unevenly.
      const tier=(n+j+1)%2,{d,z}=Terraces.courses[tier];
      const lo=(outer?93:371)+(n%2?34:0),hi=outer?312:632;
      const [x,y]=Terraces.project(mix(lo,hi,j/(n-1))+d,d,z);
      return [s>=6?x:WIDTH-x,y,tier];
    }
    const outer=s===0||s===3;
    const x=mix(outer?148:443,outer?353:638,i/(count-1))+(row?-10:10);
    return [s<2?x:WIDTH-x,602-.512*x-(row?63:35),-1];
  }
  function sync(state){
    if(!state?.spect)return;
    let reseat=false;
    for(const sp of state.spect){
      const f=people[sp.id];
      if(!f)continue;
      if(f.sec!==sp.sec||f.gone!==!!sp.gone)reseat=true;
      if(f.side!==sp.fav||f.backing===undefined){
        f.side=sp.fav??null;
        f.backing=f.side===null?'Neutral':'Backs '+state.players[f.side].name;
      }
      Object.assign(f,sp);
    }
    if(!reseat)return people;
    for(const group of groups)group.length=0;
    for(const f of people)f.gone=true;
    for(const sp of state.spect){
      const f=people[sp.id],s=(sp.sec+2)%8;
      if(!f)continue;
      f.gone=!!sp.gone;
      f.s=s;f.stand=stands[sp.sec];f.quadrant=quadrants[sp.sec];
      f.dir=dirs[s];f.color=dyes[s];
      if(!f.gone)groups[s].push(f);
    }
    byDepth.length=0;
    for(let s=0;s<8;s++){
      const group=groups[s],n=group.length;
      for(let j=0;j<n;j++){
        const f=group[j];
        [f.x,f.y,f.tier=-1]=position(s,j,n);
        f.sprite=4*s+j%4;
        f.h=(98+6*rand(f.k))*clamp(1-(n-8)*.031,.72,1);
        byDepth.push(f);
      }
    }
    byDepth.sort((a,b)=>a.tier-b.tier||a.y-b.y);
    return people;
  }
  let emperor={at:-3000,action:'idle'},plates=[];
  function reset(){
    for(const f of people){f.action='idle';f.at=f.until=-3000}
    emperor.at=-3000;emperor.action='idle';
  }
  function animate(f,action,at,duration){
    if(f.gone)return;
    if(f.until>at&&f.action!=='cheer')return;
    f.action=action;f.at=at;f.until=at+duration;
  }
  function acclaim(side,t,amount){
    for(const f of people){
      if((f.side===side||amount>.9)&&rand(f.k+Math.floor(t))<amount)
        animate(f,'cheer',t+40+rand(52*f.k)*350,900+rand(f.k)*440);
    }
  }
  function react(action,t){emperor={action,at:t}}
  function makeSand(img,marble,night){
    const layer=document.createElement('canvas');layer.width=WIDTH;layer.height=HEIGHT;
    const g=layer.getContext('2d');
    g.drawImage(img,0,0,WIDTH,HEIGHT);
    // Sand rake arcs & foot scuffs. Static, so they cost nothing in motion.
    for(let j=0;j<70;j++){
      const x=CX+(rand(j+1)-.5)*1040,y=CY+(rand(j+422)-.5)*(525-Math.abs(x-CX));
      g.save();g.translate(x,y);g.rotate(rand(j+9)*4);g.scale(1,.52);
      for(let i=0;i<3;i++){
        g.beginPath();g.arc(-34,0,34+i*3,-.05,.09+rand(i+j)*.65);
        g.strokeStyle=i===1?'#fff9dc68':'#66301526';g.lineWidth=1.9;g.stroke();
      }g.restore();
    }
    // Only the static practice board is baked here. Its tunnels and
    // columns share the fighters' projection for both lights and all zooms.
    const board=isMatch?show.record.initial:null;
    if(board)for(const p of board.tunnels){
      const {x,y}=tile(p);
      haze(g,x+2,y+3,42,20,'#31160f9f');
      g.drawImage(marble,460,4,256,160,x-37,y-25.44,74,46.25);
    }
    const columns=board?board.pillars.map(p=>{const {x,y}=tile(p);return [x,y,p.pots]}):
      [[349,651,0],[1162,651,1]];
    for(const [x,y,jug] of columns){
      // Keep the vessels below the back parapet, clear of the fans' legs.
      g.save();g.translate(x,y);if(board)g.scale(.59,.59);g.translate(-x,-y);
      haze(g,x+27,y+12,93,20,night?'#54172e64':'#56381c80',.38);
      haze(g,x+3,y+4,45,19,'#31160f9f');
      g.drawImage(marble,4,4,192,512,x-31,y-142,62,165);
      if(jug)g.drawImage(marble,200,4,192,192,x-24,y-168,48,48);
      g.restore();
    }
    Terraces.build(g,night);
    return {layer,rails:railMasks(layer)};
  }
  async function setup(){
    const [day,night,stone]=await Promise.all(['day.webp','night.webp','arena463-01.webp'].map(loadImage));
    plates=[makeSand(day,stone,false),makeSand(night,stone,true)];
  }
  function flames(g,time,night,visible){
    const lights=[[60,506],[1450,506],[87,266],[1424,266],[626,972],[886,972],
      [137,382,0.38],[261,314,.38],[509,192,.38],[1000,192,.38],[1255,314,.38],[1377,382,.38]];
    g.save();g.globalCompositeOperation='lighter';
    for(const [x,y,s=1] of lights){
      if(!visible(x,y,100,115))continue;
      const t=x+time*.009,w=1+.08*Math.sin(t)+.07*Math.cos(t*2.4);
      haze(g,x,y-12*s,(night?73:36)*s*w,(night?76:51)*s*w,night?'#ff6b1548':'#ff7c1228');
      g.beginPath();g.moveTo(x-6*s,y);g.bezierCurveTo(x-10*s,y-12*s,x+7*s*Math.sin(t),y-19*s,x+5*s*Math.cos(t),y-32*w*s);
      g.quadraticCurveTo(x+11*s,y-12*s,x+6*s,y);g.fillStyle='#ffaf3965';g.fill();
      for(let i=0;i<4;i++){
        const phase=frac(time*.00094+x*.318+i*.25);
        ellipse(g,x+(13*Math.sin(i+t*.23)+4*phase)*s,y-s*(14+43*phase),s*1.6*(1-phase),s*2.7*(1-phase),'#ffae33b9');
      }
    }
    g.restore();
  }
  function pick(x,y){
    let min=1,fan=null;
    for(const f of byDepth){
      if(isMatch){
        const d=((x-f.x)/(.29*f.h))**2+((y-f.y+.215*f.h)/(.47*f.h))**2;
        if(d<min){min=d;fan=f}
        continue;
      }
      const d=((x-f.x-(f.dir.endsWith('E')?7:-7))/35)**2+((y-f.y+14)/52)**2;
      if(d<min){min=d;fan=f}
    }
    return fan;
  }
  function draw(g,time,night,selected,hover,camera,transparent=false){
    // Do not animate the seats or the box outside a ringside close-up.
    const visible=camera&&camera.z>1?((x,y,w,h)=>
      Math.abs(x-camera.x)<=WIDTH*.5/camera.z+w&&Math.abs(y-camera.y)<=HEIGHT*.5/camera.z+h):()=>true;
    const p=plates[+night];
    if(!transparent)g.drawImage(p.layer,0,0);
    flames(g,time,night,visible);
    const e=(time-emperor.at)/1700;
    if(visible(755,129,70,80))RomaBox.draw(g,755,129,63,e<1?emperor.action:'idle',e<1?e:frac(time/3000));
    function cover(between){
      for(const r of p.rails){
        if(r.between!==between)continue;
        const {x,y,w,h}=r;
        if(!visible(x+w/2,y+h/2,w/2,h/2))continue;
        if(g.gpu)g.rail(p.layer,r.points);
        else g.drawImage(r.bmp,x,y);
      }
    }
    for(const f of byDepth){
      if(visible(f.x,f.y,44,25))haze(g,f.x,f.y+4,f.h*.32,f.h*.12,'#230914c5',f.dir==='SE'||f.dir==='NW'?-.46:.46);
    }
    let behind=true;
    for(const f of byDepth){
      if(behind&&f.tier===1){cover(true);behind=false}
      if(!visible(f.x,f.y,74,116))continue;
      const {x,y,h,k,color,dir}=f,active=time>=f.at&&time<f.until;
      const a=active?f.action:'idle',t=active?(time-f.at)/(f.until-f.at):frac(time/2600+k*.43);

      if(f===selected||f===hover){
        haze(g,x,y-h*.17,h*.47,h*.67,f===selected?'#ffd05987':'#fff5bb9a');
        const near=f.tier>=0;
        g.beginPath();
        g.ellipse(x,y+(near?1:6),h*.29,h*(near?.08:.13),near?(dir==='NE'?.49:-.49):0,0,tau);g.strokeStyle='#ffe6a3';g.lineWidth=2;g.stroke();
      }
      RomaFans.draw(g,x,y,h,color,f.sprite??k,dir,a,t);
      if(f===selected||f===hover){
        const top=y-h*(.64+(a==='cheer'?.29*Math.sin(Math.PI*t):0))-2*Math.sin(time*.005);
        g.beginPath();g.moveTo(x-8,top-7);g.lineTo(x,top+2);g.lineTo(x+8,top-7);
        g.lineTo(x,top-15);g.closePath();g.fillStyle=f===selected?'#ffe0a0':'#fff3e3';g.fill();
        g.strokeStyle='#491910';g.lineWidth=2;g.stroke();
      }
    }
    cover(false);
  }
  // Pre-cut the rail masks once. Drawing the whole painting inside a path
  // on every tick incurred another full board pass on some browsers.
  function railMasks(layer){
    const rails=[];
    function cut(points,between=false) {
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const x=Math.min(...xs),y=Math.min(...ys);
      const w=Math.max(...xs)-x,h=Math.max(...ys)-y;
      if(ctx.gpu){rails.push({x,y,w,h,points,between});return}
      const bmp=document.createElement('canvas');
      bmp.width=w;bmp.height=h;
      const g=bmp.getContext('2d');
      g.beginPath();
      for(const [a,b] of points)g.lineTo(a-x,b-y);
      g.closePath();g.clip();
      g.drawImage(layer,x,y,bmp.width,bmp.height,0,0,bmp.width,bmp.height);
      rails.push({x,y,w,h,bmp,between});
    }
    cut([[141,519],[701,234],[714,277],[140,559]]);
    cut([[808,234],[1373,519],[1371,561],[805,278]]);

    Terraces.foreground(cut);
    return rails;
  }
  return {setup,sync,prewarm:c=>{for(const p of plates)c.warm([p.layer])},people,draw,animate,acclaim,react,pick,reset};
})();

// Copy a sheet once, then release it. Drawing a tiny crop can otherwise make
// WebKit resample or upload a 30 MB page over and over again.
const splitCells=(image,entries)=>{
  if(ctx.gpu){for(const f of entries)f.sprite={page:image,x:f.x,y:f.y,w:f.w,h:f.h};return}
  const atlas=document.createElement('canvas');
  atlas.width=image.width;atlas.height=image.height;
  const g=atlas.getContext('2d',{willReadFrequently:true});
  g.drawImage(image,0,0);
  const cells=new Map(),pixels=g.getImageData(0,0,atlas.width,atlas.height).data;
  for(const f of entries){
    const key=f.y*atlas.width+f.x;
    if(!cells.has(key)){
      const cell=document.createElement('canvas');
      cell.width=f.w;cell.height=f.h;
      const c=cell.getContext('2d'),tile=c.createImageData(f.w,f.h);
      for(let r=0;r<f.h;r++){
        const start=((f.y+r)*atlas.width+f.x)*4;
        tile.data.set(pixels.subarray(start,start+f.w*4),r*f.w*4);
      }
      c.putImageData(tile,0,0);
      cells.set(key,cell);
    }
    f.sprite=cells.get(key);
  }
  atlas.width=atlas.height=1;
};
