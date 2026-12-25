// E11 gives each panel a layer of its own (will-change: opacity). That makes the panel a stacking context: something inside it can no longer lie above a later panel.
// Does a player see a difference? A person's own turn; the mouse rests on everything in the panels that can say something (names, icons, buttons, gear), one after the
// other, until its tooltip is up. Two pictures of the whole window each time, without and with E11, compared pixel by pixel. What differs with the mouse away (text on
// a layer of its own, Chromium) is counted once and left out afterwards.
//   node hover-parity.cjs <page> [screens]      MAX=70 elements · LIST=1 prints each one
const L=require('./_lib.cjs'),{START,LOAD}=require('./panel-cost.cjs'),{path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),MAX=+(E.MAX||70);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'retina').split(',')){const sc={...SCREENS[sk],deviceScaleFactor:1,hasTouch:false,isMobile:false},{cx,p}=await L.open(browser,url,sc,{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);await LOAD(p);
    /* stop, and hand the turn to a person, so that the command bar has its buttons */
    await p.evaluate(async()=>{for(let i=0;i<400&&!(S&&!S.over&&cur()&&S.phase==='action');i++)await new Promise(r=>setTimeout(r,25));SPEED='pause';clearInterval(window.__closer);cur().cpu=false;render();await new Promise(r=>setTimeout(r,900));
      const st=document.createElement('style');st.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(st)});
    const spots=await p.evaluate(max=>{const o=[],done=new Set();for(const id of ['status','rosterHd','roster','board','npcPanel','actions']){const h=document.getElementById(id);if(!h)continue;for(const e of h.querySelectorAll('button,[title],[data-tt],[data-tip],[data-t],[role=button],.gt84,img,svg,abbr,b,i,span,small')){const r=e.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);
        if(r.width<4||r.height<4||x<0||y<0||x>=innerWidth||y>=innerHeight)continue;const top=document.elementFromPoint(x,y);if(!top||!h.contains(top))continue;const k=(x>>3)+','+(y>>3);if(done.has(k))continue;done.add(k);o.push([x,y,id+' '+(e.getAttribute('title')||e.textContent||e.className||e.tagName).toString().trim().slice(0,30)])}}
      const step=Math.max(1,o.length/max);return Array.from({length:Math.min(max,o.length)},(_,i)=>o[Math.floor(i*step)])},MAX);
    let bad=0,tips=0,worst=0;const list=[];
    const shot=async on=>{await p.evaluate(async on=>{__set(on?{e11:1}:{});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)},on);return (await p.screenshot({animations:'disabled'})).toString('base64')};
    const diff=(a,b,c,rest)=>p.evaluate(async([a,b,c,rest])=>{const px=async s=>{const i=await createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob()),k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return g.getImageData(0,0,k.width,k.height).data};
      const A=await px(a),B=await px(b),C=await px(c);let n=0,m=0,own=0;if(rest)window.__mask=new Uint8Array(A.length/4);for(let i=0;i<A.length;i+=4){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2])),e=Math.max(Math.abs(A[i]-C[i]),Math.abs(A[i+1]-C[i+1]),Math.abs(A[i+2]-C[i+2]));if(e>2){own++;continue}if(d>2){if(rest)__mask[i/4]=1;else if(__mask[i/4])continue;n++;m=Math.max(m,d)}}return [n,m,own]},[a,b,c,rest]);
    await p.mouse.move(2,2);await p.waitForTimeout(500);const still=await diff(await shot(0),await shot(1),await shot(0),true);
    for(const [x,y,name] of spots){await p.mouse.move(2,2);await p.waitForTimeout(60);const n0=await p.evaluate(()=>document.querySelectorAll('.tt[role=tooltip]').length);await p.mouse.move(x,y,{steps:2});await p.waitForTimeout(650);
      const tip=await p.evaluate(()=>[...document.querySelectorAll('[role=tooltip],.tt')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>8&&r.height>8&&s.visibility!=='hidden'&&+s.opacity>.1&&s.display!=='none'}).length);if(tip)tips++;
      const a=await shot(0),b=await shot(1),a2=await shot(0);
      const d=await diff(a,b,a2,false);
      if(d[0]){bad++;worst=Math.max(worst,d[1]);list.push(`${name} at ${x},${y}: ${d[0]} px, up to ${d[1]}`)}else if(E.LIST)list.push(`${name} at ${x},${y}: same${tip?', tooltip up':''}${d[2]?`, ${d[2]} px moved by themselves`:''}`)}
    console.log(`== ${engine} ${browser.version()} · ${sc.name} · ${spots.length} places in the panels, ${tips} with a tooltip up · with the mouse away ${still[0]} px differ (up to ${still[1]}) · beyond that with E11 different at ${bad}${bad?`, by up to ${worst} of 255`:''}`);for(const l of list.slice(0,E.LIST?200:12))console.log('  '+l);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
