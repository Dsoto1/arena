// Verify what the browser actually presents, including when motion is paused.
// Requires Playwright and sharp. Set SCREEN=1 for local review copies.
const {strict:assert}=require('node:assert'),pw=require('playwright'),sharp=require('sharp');
const [, ,engine='webkit',url='http://127.0.0.1:3000/roma-match/']=process.argv;
(async()=>{
 const b=await pw[engine].launch();
 const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 try{
  p.on('pageerror',console.error);
  await p.goto(url);
  await p.waitForFunction(()=>loaded&&settings.paused,null,{timeout:60000});
  console.log(engine,await p.evaluate(()=>ctx.gpu?'WebGL':'Canvas'));
  async function shot(name){
    await p.evaluate(async()=>{for(let n=0;n<5;n++)await new Promise(resolve=>requestAnimationFrame(resolve))});
    const {x,y,width,height}=await p.locator('#view').boundingBox();
    const pic=await p.screenshot({type:'jpeg',quality:95});
    if(process.env.SCREEN)require('fs').writeFileSync(name+'.jpg',pic);
    const pixels=sharp(pic).extract({left:Math.round(x),top:Math.round(y),width:Math.round(width),height:Math.round(height)});
    const frame=await pixels.resize(104,72,{fit:'fill'}).removeAlpha().raw().toBuffer();
    const lum=frame.reduce((v,a)=>v+a,0)/frame.length;
    assert.ok(lum>20,name+' was blank ('+lum+')');
    console.log(name,Math.round(lum));
    return frame;
  }
  const day=await shot('day');
  await p.evaluate(()=>{$('dark').click();$('ringside').click();show.advance(2603);changed=true});
  const night=await shot('night');
  const changes=night.reduce((n,p,i)=>n+Number(Math.abs(p-day[i])>22),0);
  assert.ok(changes>night.length*.25,'Stale image after changing to night ringside');
  await p.evaluate(()=>{$('fitview').click();$('sunny').click();$('replay').click();pause(true)});
  await p.setViewportSize({width:390,height:844});await shot('mobile');
  await p.setViewportSize({width:844,height:390});await shot('landscape');
  await p.evaluate(()=>{$('run').click();$('dark').click()});await shot('motion');
  console.log('PASS',engine,'visible frames');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
