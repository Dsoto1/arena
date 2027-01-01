const root=process.cwd(), path=require('node:path'),fs=require('node:fs');
const {chromium}=require(root+'/tools/tests/_browser'),T=require(root+'/tools/tests/_wait'),serve=require(root+'/tools/perf95/serve');
const output=process.env.C;
if(!output)throw Error('Set C to a folder for the frames.');
fs.mkdirSync(output,{recursive:true});
async function shoot(browser,url,light){
 const pg=await browser.newPage({viewport:{width:1690,height:1100},deviceScaleFactor:1.5,serviceWorkers:'block'});
 pg.on('pageerror',e=>console.error(e.message));
 pg.setDefaultTimeout(120000);
 await pg.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin&&r.request().method()==='GET'?r.continue():r.abort());
 await T.boot(pg,{seed:439});
 await pg.goto(url,{waitUntil:'domcontentloaded',timeout:180000});
 await T.ready(pg,120000);
 await pg.evaluate(async()=>{
  while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
  SETTINGS.briefing=SETTINGS.rulePops=SETTINGS.bases101=false;
  SETTINGS.fighterDetail='enhanced'; SETTINGS.quality110='high';
  applySettings(false);await seedEmpireCrowd();menuShow();
 });
 console.log('go',light);
 await pg.click('#mainMenu [data-mm="play"]');
 await pg.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
 await pg.selectOption('#duel439arena',light);
 await pg.locator('#mBtns .pick439').filter({hasText:'Aulus'}).first().click();
 await pg.waitForFunction(()=>ROMA471.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase));
 await pg.evaluate(async()=>{
  document.getElementById('evIntro')?.click();

  SPEED='normal';XRAY='off';S.pillars=[];S.spikes=[];S.tunnels=[];
  Object.assign(S.players[0],{r:7,c:6});Object.assign(S.players[1],{r:7,c:9});
  S.npcs=[mkNPC('tholo','Tholo',7,4),mkNPC('commodus','Commodus',5,8),mkNPC('zora','Zora',4,6)];
  for(const n of S.npcs) n.aggro=S.players[n.t==='commodus'?1:0].id;
  face82(S.players[0],S.npcs[0]);face82(S.players[1],S.npcs[1]);
  computeHL();render();draw();
 });
 await pg.waitForFunction(()=>{
  draw();
  return S.npcs.every(n=>Wild438.sample(n)?.pose==='idle0')&&S.players.every(n=>Fitted437.sample(n)?.role)&&!Fitted437.stats().pending;
 });
 await pg.mouse.move(0,0);
 console.log('active',await pg.evaluate(()=>[cv.width,cv.height,S.npcs.map(n=>Wild438.sample(n))]));
 await pg.evaluate(async()=>{Zoom444.manual(2.4,true);await document.fonts.ready;await __W.frames(7);draw()});
 await pg.waitForTimeout(490);
 await pg.evaluate(async()=>{
    const pose=bst100Pose, action=an100Pose;
    let step=-1;
    // Step a series of existing poses in a local game for close inspection.
    const offset=[4,17,30];
    bst100Pose=function(n,k,...extra){
      const idx=S.npcs.indexOf(n);
      if(idx<0)return pose.apply(this,arguments);
      const t=step<0?5:step-offset[idx],act=t>=0&&t<=11;
      return {name:act?'attack'+[0,0,1,1,2,2,2,3,3,4,4,4][t]:'idle0',act};
    };
    an100Pose=function(p,s){
      const i=S.players.indexOf(p);
      if(i<0||!s?.frames)return action.apply(this,arguments);
      let t=step<0?5:step-offset[i];
      if(i===0&&step>=29)t=step-30;
      if(t<0||t>=12)return {name:'idle',set:'move',i:0,next:Infinity};
      const name='block',f=s.frames[name];
      return {name,set:'move',i:Math.round((f.length-1)*t/11),next:0};
    };
    window.frame37=(i)=>{step=i;draw();return cv.toDataURL('image/jpeg',.98).split(',')[1]};
    if(!await __W.until(()=>{draw();return S.npcs.every(n=>Wild438.sample(n)?.pose==='attack2'&&!Wild438.sample(n).page.endsWith('-rest'))&&S.players.every(n=>Fitted437.sample(n)?.name==='block')},'strike pages',50000))throw Error('Cold scene');
 });
 for(let i=0;i<48;i++){
   const data=await pg.evaluate(i=>frame37(i),i);
   fs.writeFileSync(path.join(output,'frame'+String(i).padStart(2,'0')+'.jpg'),Buffer.from(data,'base64'));
 }
 await pg.close();
}
(async()=>{
 const url=await serve(path.resolve('flavius-arena.html'));
 const b=await chromium.launch();
 try{await shoot(b,url,process.env.LIGHT||'day')}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
