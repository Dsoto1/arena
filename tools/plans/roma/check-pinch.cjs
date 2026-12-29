const pw=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await pw.chromium.launch();
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const c=await p.context().newCDPSession(p);
 await p.goto(process.argv[2]||'http://127.0.0.1:3000/roma-match/');
 await p.waitForFunction(()=>loaded,null,{timeout:60000});
 await p.evaluate(()=>{$('run').click()});
 const r=await p.locator('#view').boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.54;
 // Send the end event for the second contact. The first stays down and pans.
 const touch=async(type,...points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([dx,dy,key],id)=>({x:x+dx,y:y+dy,id:key??id}))});
 const sample=()=>p.evaluate(()=>[cam.z,cam.x,cam.y,show.now,view.width]);
 await touch('touchStart',[-33,0],[33,0]);
 for(let j=0;j<16;j++)await touch('touchMove',[-33-j*4,0],[33+j*4,0]);
 await p.waitForTimeout(135);const first=await sample();
 await touch('touchEnd',[93,0,1]);await touch('touchMove',[-70,0]);await touch('touchMove',[-60,0]);
 await p.waitForTimeout(180);const after=await sample();
 await touch('touchEnd');await p.locator('#fitview').click();const fit=await sample();
 console.log({first,after,fit,errors});
 assert.ok(first[0]>2.6&&first[0]<3.1&&Math.abs(after[1]-first[1])>8&&after[3]>first[3]&&fit[0]===1&&errors.length===0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
