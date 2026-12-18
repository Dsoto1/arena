// Stage a paused Arena match. Draw through the normal board pipeline, then
// reserve the two measured base centers for the animated sparring partners.
const fs = require('node:fs');
const path = require('node:path');

async function stage(pg,outputDir) {
  await pg.evaluate(async()=>{
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    SETTINGS.briefing=false;
    SETTINGS.light106='light';
    SETTINGS.calm=true;
    startEvent({ev:'democritus',loc:6,seed:777,
      seats:['soldier','hero','royalty','venatore'].map((cls,i)=>({cls,cpu:i!==0})),
      opts:{spect:0}});
    await wait(1200);
    SPEED='snap';
    const ready=()=>humanTurn()&&['choice','action'].includes(S.phase)&&!CUR_MODAL;
    for(let i=0;i<160&&!ready();i++){
      await wait(150);
      if(CUR_MODAL) CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);
    }
    if(!ready()||cur().cls!=='soldier')throw Error('No human Soldier turn');
    if(S.phase==='choice')await takeChoice(cur(),'coin');
    SPEED='pause';
    XRAY='off';
    FLAV.lineUntil=0;
    bbClear();
    S.mode='';
    render();
    draw();
  });
  await pg.waitForFunction(()=>['soldier','hero'].every(k=>an100Bm(an100Printed(k),'move','idle')),null,{timeout:90000});
  await pg.setViewportSize({width:2620,height:1436});
  await pg.evaluate(()=>{
    // Keep the actual game pieces, moving the chest, animals and columns
    // away from the center line of this disposable match. Their previous
    // territory tints are irrelevant to the sparring demonstration.
    for(const n of S.npcs)n.zone=null;
    const place=(p,r,c)=>Object.assign(p,{r,c,_fr:r,_fc:c});
    place(cur(),7,6);
    place(S.players.find(p=>p.cls==='hero'),6,7);
    place(S.players.find(p=>p.cls==='royalty'),10,0);
    const move=(kind,positions)=>S.npcs.filter(n=>n.t===kind).forEach((p,i)=>place(p,...positions[i]));
    move('bear',[[12,1],[1,12]]);
    move('wolf',[[8,1],[1,8]]);
    move('snake',[[12,4],[4,12]]);
    move('zora',[[3,11]]);
    place(S.chest,11,3);
    for(const p of S.pillars){
      const spot={'4,4':[1,4],'8,8':[4,1],'10,10':[11,11],'2,2':[1,1],
        '4,8':[3,8],'8,4':[8,3]}[p.r+','+p.c];
      if(spot)place(p,...spot);
    }
    // Draw at a native resolution large enough for the close-up.
    const wrap=cv.parentElement;
    wrap.style.width='2114px';
    wrap.style.maxWidth='none';
    render();
    draw();
  });
  const out={};
  for(const [name,zoom] of [['wide',1],['arena',2.4]]){
    await pg.evaluate(z=>{
      CAM.z=z;
      S.zoomIn=z>1;
      SETTINGS.cam88=false;
      draw();
    },zoom);
    await pg.waitForTimeout(900);
    const shot=await pg.evaluate(close=>{
      const a=cur(),b=S.players.find(p=>p.cls==='hero');
      const cell=an100Cell;
      const d=devicePixelRatio,pts={};
      try{
        an100Cell=function(src,pose,face,x,y,opt){
          const p=AN100.cur;
          if(p===a||p===b) pts[p===a?'left':'right']=[x*d,y*d];
          return cell.apply(this,arguments);
        };
        draw();
      }finally{an100Cell=cell}
      if(!pts.left||!pts.right || Math.abs(pts.right[0]-pts.left[0]-TW*d)>.01 ||
          Math.abs(pts.right[1]-pts.left[1])>.01) throw Error('Invalid stage anchors');
      // Let the floor pass and piece renderer skip the same two seats.
      const flags=[a.exited,b.exited];
      try{
        a.exited=b.exited=true;
        draw();
        const canvas=document.createElement('canvas');
        const unit=Math.floor(Math.min(cv.width/16,cv.height/9)*(close ? .78 : 1));
        const w=canvas.width=16*unit,h=canvas.height=9*unit;
        const x=Math.floor((cv.width-w)/2),y=Math.floor((cv.height-h)/2);
        canvas.getContext('2d').drawImage(cv,-x,-y);
        const local=([cx,cy])=>[cx-x,cy-y];
        return {w,h,tw:TW*d,th:TH*d,left:local(pts.left),right:local(pts.right),webp:canvas.toDataURL('image/webp',.97)};
      }finally{[a.exited,b.exited]=flags}
    },name==='arena');
    fs.writeFileSync(path.join(outputDir,name+'.webp'),Buffer.from(shot.webp.split(',')[1],'base64'));
    delete shot.webp;
    out[name]=shot;
  }
  return out;
}
module.exports={stage};
