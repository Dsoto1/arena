// Does E7 leave the look of the page alone? One page at rest: a picture and every computed style of the panels and the command bar (with ::before and ::after), then E7 is loaded
// into the same page, the panels are rebuilt, and both are taken again. A control does the same without E7 first. The board itself is hidden: it is a canvas
// that style sheets do not reach, and its light moves.
//   node panel-parity.cjs <page> [screens]      PW_BROWSER=webkit · FILE=e7-panels.js,e11-layers.js (one or more experiments)
const L=require('./_lib.cjs'),fs=require('node:fs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),FILE=E.FILE||'e7-panels.js';
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad,retina,phone').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await L.duel(p);await L.crowd(p,8,true);
    await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}#cv{visibility:hidden!important}'});
    const shot=async()=>{await p.evaluate(async()=>{render();for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)});await p.waitForTimeout(700);
      return p.screenshot({fullPage:true,animations:'disabled'})};
    const styles=()=>p.evaluate(()=>{const o=[];for(const id of [...P95_IDS,'actions']){const root=document.getElementById(id);if(!root)continue;let i=0;for(const e of [root,...root.querySelectorAll('*')]){for(const ps of ['','::before','::after']){const c=getComputedStyle(e,ps||undefined);if(ps&&c.content==='none')continue;let t='';for(const k of c)if(!k.startsWith('--'))t+=k+':'+c.getPropertyValue(k)+';';o.push([id+' '+i+' '+e.tagName+'.'+(e.getAttribute('class')||'')+ps,t])}i++}}return o});
    const diff=(a,b)=>p.evaluate(async([a,b])=>{const im=async s=>{const x=await createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob()),c=new OffscreenCanvas(x.width,x.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(x,0,0);return g.getImageData(0,0,x.width,x.height)};
      const A=await im(a),B=await im(b);if(A.width!==B.width||A.height!==B.height)return `other size: ${A.width}x${A.height} and ${B.width}x${B.height}`;let n=0,m=0;for(let i=0;i<A.data.length;i+=4){let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(A.data[i+k]-B.data[i+k]));if(d){n++;m=Math.max(m,d)}}return `${n} of ${A.width*A.height} pixels differ, by at most ${m}`},[a.toString('base64'),b.toString('base64')]);
    const cmp=(x,y)=>{let n=0,first='';for(let i=0;i<Math.max(x.length,y.length);i++)if(!x[i]||!y[i]||x[i][0]!==y[i][0]||x[i][1]!==y[i][1]){n++;if(!first){const u=(x[i]||['','' ])[1].split(';'),v=(y[i]||['',''])[1].split(';');first=(x[i]||y[i])[0]+' '+u.filter((t,k)=>t!==v[k]).slice(0,3).join(' | ')+' -> '+v.filter((t,k)=>t!==u[k]).slice(0,3).join(' | ')}}return `${n} of ${x.length} elements styled differently${first?' · '+first:''}`};
    let s0=await shot(),s1=await shot();for(let i=0;i<6&&!s0.equals(s1);i++){s0=s1;s1=await shot()} /* late pictures: until two in a row are alike */
    const c0=await styles();await shot();const c1=await styles();
    for(const f of FILE.split(','))await p.evaluate(fs.readFileSync(path.join(__dirname,'experiments',f),'utf8'));const e=await p.evaluate(()=>window.E7&&{sheets:E7.sheets,rules:E7.rules,failed:E7.failed.length});
    const s2=await shot(),c2=await styles();
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}`);console.log('  control, two rebuilds without it: '+await diff(s0,s1)+' · '+cmp(c0,c1));console.log(`  with ${FILE} ${JSON.stringify(e)}: `+await diff(s1,s2)+' · '+cmp(c1,c2));
    if(p.errors.length)console.log('PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
