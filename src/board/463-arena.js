/* 463 · Arena furniture and paths. Visuals only. 2:1 projection, same tile anchors as 07.
   Load one immutable plate. No reads of game pixels. Keep the native painters for
   the offline page, missing assets and custom spike tints. */
const Arena463=(()=>{
  let ready=false,off=false,plate;
  try{off=localStorage.getItem('flavius_arena463off')==='1'}catch(e){}
  if(!off&&!HEADLESS&&typeof Image!=='undefined'){
    plate=new Image();plate.decoding='async';
    plate.onload=()=>{
      ready=plate.naturalWidth===720&&plate.naturalHeight===524;
      if(ready&&typeof S!=='undefined'&&S&&S.players)requestAnimationFrame(()=>{if(S&&S.players)draw()});
    };
    plate.src=assetURL('arena463-01.webp');
  }
  function contact(x,y,w){
    ctx.fillStyle='rgba(48,24,10,.34)';ell(x+w*.045,y+w*.045,w*.53,w*.255);ctx.fill();
  }
  function pillar(pl){
    if(!ready)return false;
    const m=center(pl.r,pl.c),w=TW,a=w/320;
    pillarShadow82(m.x,m.y,w*.50);
    ctx.drawImage(plate,4,4,192,512,m.x-96*a,m.y-440*a,192*a,512*a);
    // Go through drawPot so the printed blessing option, impacts and stack all agree.
    let y=m.y-w*1.222;
    for(let i=0;i<pl.pots.length;i++){drawPot(m.x,y,w*.482,false);y-=w*.44}
    if(pl.pots.length>1&&w>28){
      ctx.save();ctx.font='700 '+Math.round(w*.15)+'px IBM Plex Mono, monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
      ctx.lineWidth=Math.max(2,w*.026);ctx.strokeStyle='#412813';ctx.fillStyle='#fff0b3';
      const label='×'+pl.pots.length;
      ctx.strokeText(label,m.x+w*.32,m.y-w*1.17);ctx.fillText(label,m.x+w*.32,m.y-w*1.17);ctx.restore();
    }
    return true;
  }
  function jug(x,y,s){
    if(!ready)return false;
    const flip=typeof POT111D!=='undefined'&&POT111D.on&&(POT111D.seed(x,y)&1);
    ctx.save();contact(x,y,s*.48);
    ctx.translate(x,y);
    if(flip)ctx.scale(-1,1);
    ctx.drawImage(plate,200,4,192,192,-s/2,-s*166/192,s,s);
    ctx.restore();return true;
  }
  function tunnel(t,exit,sealed){
    if(!ready)return false;
    const m=center(t.r,t.c),a=TW/352;
    ctx.save();contact(m.x,m.y,TW*.66);
    ctx.drawImage(plate,!sealed&&exit?200:460,sealed||exit?200:4,256,160,m.x-128*a,m.y-88*a,256*a,160*a);
    ctx.restore();return true;
  }
  // Front sockets last. Each facet runs all the way down to the corresponding hole.
  const shafts=[[-.1005,.174],[.1005,.174],[-.201,0],[0,0],[.201,0],[-.1005,-.174],[.1005,-.174]];
  function spikes(m,up){
    if(!ready)return false;
    const metal=(THEME.spike||'#6d6862').toLowerCase(),gold=metal==='#9a6a32';
    if(!gold&&metal!=='#6d6862')return false;
    const a=TW/320;
    ctx.save();contact(m.x,m.y,TW*.735);
    ctx.drawImage(plate,gold?460:200,364,256,160,m.x-128*a,m.y-84*a,256*a,160*a);
    if(up>0){
      ctx.translate(m.x,m.y);ctx.scale(TW,TW);
      ctx.lineJoin='round';ctx.lineWidth=.009;
      for(let i=0;i<7;i++){
        const x=shafts[i][0],v=shafts[i][1],y=-v*.5-.049;
        const tx=x*(1+.61*up),ty=y-up*((i===3 ? .54 : .38)+v*.3);
        const r=.045*Math.min(1,up*3);
        ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(tx,ty);ctx.lineTo(x+r,y);ctx.lineTo(x,y+.021);ctx.closePath();
        ctx.fillStyle=gold?'#633316':'#383539';ctx.strokeStyle='#261a13';ctx.stroke();ctx.fill();
        ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(tx,ty);ctx.lineTo(x,y+.021);ctx.closePath();
        ctx.fillStyle=gold?'#e5a344':'#a6a9a2';ctx.fill();
        ctx.beginPath();ctx.moveTo(tx,ty+.008);ctx.lineTo(x,y+.015);
        ctx.strokeStyle=gold?'#ffdf81':'#fff7d9';ctx.lineWidth=.007;ctx.stroke();
      }
    }
    ctx.restore();return true;
  }
  function move(r,c,cost){
    if(off)return false;
    const m=center(r,c),w=TW,x=m.x,y=m.y,pad=Math.max(1,w*.025),a=w*.5-pad,b=TH*.5-pad*.5;
    const trap=S.spikes&&S.spikes.some(s=>s.r===r&&s.c===c);
    const gate=S.tunnels&&S.tunnels.some(s=>s.r===r&&s.c===c);
    ctx.save();
    tilePath(r,c,pad);
    ctx.globalAlpha=TB.hlAlpha;
    if(!trap&&!gate){ctx.fillStyle=TB.hlMove;ctx.fill()}
    ctx.lineWidth=Math.max(1,w*.013);ctx.strokeStyle=TB.hlMove;ctx.stroke();
    ctx.globalAlpha=Math.min(1,TB.hlAlpha*1.65);
    if(w>=38){
      ctx.beginPath();
      for(let d=-1;d<2;d+=2){
        ctx.moveTo(x+a*d*.72,y-b*.28);ctx.lineTo(x+a*d,y);ctx.lineTo(x+a*d*.72,y+b*.28);
      }
      ctx.lineWidth=Math.max(1,w*.012);ctx.lineJoin='round';
      ctx.strokeStyle=trap||gate?'#004645':'#d4ffec';ctx.stroke();
    }
    if(w>30){
      const py=trap||gate?y+b*.58:y;
      ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='700 '+Math.max(9,Math.round(w*((trap||gate) ? .146 : .177)))+'px IBM Plex Mono, monospace';
      ctx.strokeStyle='rgba(14,32,29,.89)';ctx.lineWidth=Math.max(2,w*.022);
      ctx.fillStyle='#fffae7';ctx.lineJoin='round';
      ctx.strokeText(cost,x,py);ctx.fillText(cost,x,py);
    }
    ctx.restore();return true;
  }
  return {pillar,jug,spikes,tunnel,move,get ready(){return ready}};
})();
