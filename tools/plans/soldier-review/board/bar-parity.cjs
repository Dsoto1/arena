// Does E13 leave the command bar as it would be if it were built anew? A match of computer players is stopped again and again. Each time the bar that has been
// patched since the start is compared with the one that a plain render builds in its place: every element (tag, class, text, attributes) and every pixel.
//   node bar-parity.cjs <page> [screens]      PW_BROWSER=webkit · STOPS=12
const L=require('./_lib.cjs'),fs=require('node:fs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),STOPS=+(E.STOPS||12),X=f=>fs.readFileSync(path.join(__dirname,'experiments',f),'utf8');
const {START}=require('./panel-cost.cjs');
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'retina,ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);
    await p.evaluate(X('e7-panels.js'));await p.evaluate(X('e13-bar.js'));await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
    let unseen=0;const snap=()=>p.evaluate(()=>[...document.querySelectorAll('#actions,#actions *')].map(e=>{let t='';for(const n of e.childNodes)if(n.nodeType===3)t+=n.nodeValue;return e.tagName+' '+[...e.attributes].filter(a=>a.name!=='data-e7').map(a=>a.name+'='+a.value).sort().join(' ')+' | '+t.trim()}));
    const pic=async()=>{const b=await p.evaluate(()=>{const r=document.getElementById('actions').getBoundingClientRect(),x=Math.max(0,Math.floor(r.left)-2),y=Math.max(0,Math.floor(r.top)-2);return {x,y,width:Math.min(innerWidth,Math.ceil(r.right)+2)-x,height:Math.min(innerHeight,Math.ceil(r.bottom)+2)-y}});
      if(b.width<4||b.height<4){unseen++;return null}return p.screenshot({clip:b,animations:'disabled'})}; /* on a phone on its side the bar is not on the screen in these moments */
    const diff=(a,b)=>!a||!b?[0,0]:p.evaluate(async([a,b])=>{const im=async s=>{const x=await createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob()),c=new OffscreenCanvas(x.width,x.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(x,0,0);return g.getImageData(0,0,x.width,x.height)};
      const A=await im(a),B=await im(b);if(A.width!==B.width||A.height!==B.height)return [1e9,0,0];let n=0,m=0;for(let i=0;i<A.data.length;i+=4){let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(A.data[i+k]-B.data[i+k]));if(d){n++;m=Math.max(m,d)}}return [n,m,A.width*A.height]},[a.toString('base64'),b.toString('base64')]);
    const redo=on=>p.evaluate(async on=>{E13.on=on;P95.inp=performance.now();render();for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);await new Promise(r=>setTimeout(r,450))},on);
    let el=0,px=0,worst=0,bad=[],n=0,cpx=0,all=0;
    for(let i=0;i<STOPS;i++){await p.evaluate(()=>{E13.on=true;SPEED='normal'});await p.waitForTimeout(1700+i*130);if(!await p.evaluate(()=>{const c=S&&!S.over&&cur();if(!c||!c.cpu)return false;SPEED='pause';return true}))continue;
      await p.waitForTimeout(250);await redo(true);const a=await snap(),pa=await pic();await redo(false);const b=await snap(),pb=await pic();await redo(false);const pc=await pic();n++;all+=a.length;
      const c=[];for(let k=0;k<Math.max(a.length,b.length);k++)if(a[k]!==b[k])c.push((a[k]||'–').slice(0,150)+'  ->  '+(b[k]||'–').slice(0,150));el+=c.length;if(c.length&&bad.length<4)bad.push(c[0]);
      const [d,m]=await diff(pa,pb),[d2]=await diff(pb,pc);px+=d;cpx+=d2;worst=Math.max(worst,m)}
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${n} stops · bars patched ${await p.evaluate(()=>E13.patched)} times${unseen?` · the bar was off the screen in ${unseen} of ${3*n} pictures`:''}`);console.log(`  patched against built anew: ${el} of ${all} elements differ · ${px} pixels differ, by at most ${worst} (built anew twice: ${cpx})`);for(const b of bad)console.log('   '+b);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
