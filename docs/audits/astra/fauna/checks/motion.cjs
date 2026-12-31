const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
module.exports=async(p,dir)=>{
  const env=process.env,fps=+env.FPS||20,frames=+env.FRAMES;
  const target=path.join(dir,'arena.mp4');
  const enc=spawn('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0','-vf','crop=trunc(iw/2)*2:trunc(ih/2)*2','-threads','2','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-movflags','+faststart',target],{stdio:['pipe','ignore','inherit']});
  const finished=once(enc,'close'), log=[], activation=[['Ursa',1200],['Leaena',2950],['Moechus',4650]];
  let prev=0;
  try{
    await p.evaluate(()=>{window.acts=[];window.messages=[];BUS.on('hit',e=>messages.push([e.by?.name,e.target?.name,e.loc,e.amount]));});
    for(let i=0;i<frames;i++){
      const t=Math.round(i*1000/fps);
      if(t)await p.clock.fastForward(t-prev);prev=t;
      let k=null;
      if(activation.length&&activation[0][1]<=t)k=activation.shift()[0];
      let z=null;
      if(t<1050)z=1+((+env.ZOOM||2.25)-1)*.5*(1-Math.cos(Math.min(t,1000)/1000*Math.PI));
      const read=(k,z)=>p.evaluate(({k,z})=>{
        if(z!=null)Zoom444.manual(z,true);
        if(k){
          const beast=S.npcs.find(b=>b.key===k),actor=S.players[k==='Leaena'?0:1];
          acts.push(['start',k]);
          npcAct(beast,actor).then(()=>acts.push(['complete',k])).catch(e=>acts.push(['fail',e.message]));
        }
        draw();if(Wild438.stats().pending)return null;
        return {data:cv.toDataURL('image/jpeg',.947).split(',')[1],heroes:S.players.map(v=>[v.alive,Fitted437.sample(v)?.pose]),beasts:S.npcs.map(v=>{const s=Wild438.sample(v);return [v.key,v.r,v.c,s?.pose,s?.face,s?.page]}),acts:acts.splice(0),hits:messages.splice(0),waiting:CUR_MODAL?document.getElementById('mBody').innerText.slice(0,90):false};
      },{k,z});
      let result=await read(k,z);for(let retry=0;retry<80&&!result;retry++){await p.waitForTimeout(20);result=await read(null,null)}
      if(!result)throw Error('Unable to load pages');const {data,...metrics}=result;
      const buf=Buffer.from(data,'base64');
      if(!enc.stdin.write(buf))await once(enc.stdin,'drain');
      log.push({t,...metrics});
      if(!(i%fps)||metrics.hits.length||metrics.acts.length)console.log('frame',i,t,JSON.stringify(metrics.acts),JSON.stringify(metrics.hits),metrics.beasts.filter(v=>v[3]!=='idle0'));
      if((env.STILLS||'').split(',').includes(String(i)))fs.writeFileSync(path.join(dir,'f'+i+'.jpg'),buf);
    }
  }finally{
    enc.stdin.end();
    const [status]=await finished;
    fs.writeFileSync(path.join(dir,'sequence.json'),JSON.stringify(log,null,1));
    if(status)throw Error('encoder failed '+status);
  }
};
