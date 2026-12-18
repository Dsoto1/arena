// Build an owner-only comparison from a disposable copy of the real, built game.
// The shipped page, studio records, saved events and source art stay untouched.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..');
if(!process.argv[2])throw Error('Pass a separate output directory');
const out=path.resolve(process.argv[2]);
if(out===root||out.startsWith(root+path.sep))throw Error('Use a folder outside the checkout');
const write=(name,data)=>fs.writeFileSync(path.join(out,name),data);
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','frame.html','panel.css','panel.js','arch.svg','wreath.svg','review.css','review.js']){
  fs.copyFileSync(path.join(__dirname,file),path.join(out,file));
}
if(process.argv.includes('--skin'))process.exit(0);
fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
write('version.json',read('version.json'));
// Use the same faces in each view, even when the external font host is unavailable.
const fonts=['Alegreya Sans','Marcellus SC','IBM Plex Mono'];
let css='';
for(const name of fonts){
  const family=name.toLowerCase().replaceAll(' ','-');
  const dir=path.dirname(require.resolve('@fontsource/'+family+'/package.json'));
  for(const weight of name===fonts[0]?[400,500,700]:name===fonts[1]?[400]:[400,500]){
    const file=family+'-latin-'+weight+'-normal.woff2';
    fs.copyFileSync(path.join(dir,'files',file),path.join(out,file));
    css+='@font-face{font-family:"'+name+'";src:url('+file+') format("woff2");font-weight:'+weight+';font-display:swap}\n';
  }
  fs.copyFileSync(path.join(dir,'LICENSE'),path.join(out,family+'-LICENSE.txt'));
}
write('fonts.css',css);
function sandbox(){
  function memory(){
    const data=Object.create(null);
    return new Proxy(data,{get(obj,k){
      if(k==='length')return Object.keys(obj).length;
      if(k==='key')return i=>Object.keys(obj)[i]??null;
      if(k==='getItem')return key=>obj[key]??null;
      if(k==='setItem')return (key,val)=>{obj[key]=String(val)};
      if(k==='removeItem')return key=>{delete obj[key]};
      if(k==='clear')return ()=>{for(const key in obj)delete obj[key]};
      return obj[k];
    }});
  }
  Object.defineProperties(window,{localStorage:{value:memory()},sessionStorage:{value:memory()},
    indexedDB:{value:undefined},BroadcastChannel:{value:undefined}});
  localStorage.setItem('flavius_firstrun','shown');
  localStorage.setItem('flavius_onlauto96','0');
}
async function start(){
  const wait=async f=>{const start=Date.now();while(!f()){
    if(Date.now()-start>100000)throw Error('Arena timed out');
    await new Promise(requestAnimationFrame);
  }};
  await wait(()=>window.FLAVIUS_READY);
  while(CUR_MODAL){CUR_MODAL.done(null);await new Promise(requestAnimationFrame)}
  SETTINGS.briefing=false;SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.bases101=true;
  applySettings(false);menuShow();playNowMenu();
  const choice=text=>Array.from(document.querySelectorAll('#mBtns button')).find(b=>b.textContent.includes(text));
  await wait(()=>choice('Aulus vs Cassius'));choice('Aulus vs Cassius').click();
  const bears=()=>document.getElementById('duel439beasts');
  await wait(bears);
  const pick=new URLSearchParams(location.search).get('lead');
  if(['Aulus','Cassius'].includes(pick)){await wait(()=>choice(pick));choice(pick).click()}
  await wait(()=>e94Testing()&&humanTurn()&&['action','choice'].includes(S.phase)&&!S.busy&&!CUR_MODAL);
  if(innerWidth>=820){CAM.z=1.6;S.zoomIn=true;render()}
  window.reviewMounted=true;
}
const head='<meta http-equiv="Content-Security-Policy" content="connect-src \'self\' blob: data:; form-action \'none\'">'+
  '<link rel="stylesheet" href="fonts.css"><script>('+sandbox+')()</script>';
const app=read('flavius-arena.html').replace(/<link [^>]*https:\/\/fonts\.[^>]+>/g,'')
  .replace('<head>',()=>'<head>'+head).replace(/<\/body>\s*<\/html>\s*$/i,'');
write('practice.html',app+'\n<link rel="stylesheet" href="panel.css"><script src="panel.js"></script>'+
  '<script>('+start+')().catch(console.error)</script></body></html>');

// Render actual seats, then build detached equipment states for the comparison
// only. No control in the comparison issues a game command.
function sample(){
  const real=cur(), original=document.querySelector('#board'), variants=[];
  const helmet=real.pieces.head[0]||{id:-1,key:'galea',n:ARM.galea.n,ap:ARM.galea.ap,bonus:{}};
  for(let mask=0;mask<8;mask++){
    const id=1000+mask;
    const view={...real,id,hp:{...real.hp},ap:{...real.ap},pieces:{...real.pieces}};
    if(mask&1){
      view.pieces.head=real.pieces.head.length?[]:[helmet];
      view.ap.head=view.pieces.head.length?helmet.ap:0;
    }
    if(mask&2)view.ap.chest=Math.max(1,real.ap.chest-2);
    if(mask&4){view.pieces.rarm=[];view.ap.rarm=0}
    const box=document.createElement('div');
    box.innerHTML=boardHTML(view,true);
    const grid=box.querySelector('.boardgrid');
    // The hit overlay stamps this for live players only. Detached grids
    // need the same seat marker for matching pieces across renders.
    grid.querySelector('.avatar svg').setAttribute('data-h100',real.id);
    const html=grid.outerHTML.replaceAll('acp'+id,'acp'+real.id);
    if(!html.includes('assets/avatar.png')||!html.includes('assets/armor2.webp'))throw Error('Missing native artwork');
    variants.push(html);
  }
  // The panels are framed at their actual match width. Take the parent
  // viewport's media decisions for the desktop baseline.
  function flatten(sheet){
    return [...sheet.cssRules].map(rule=>{
      if(rule instanceof CSSMediaRule&&/width|height/.test(rule.conditionText))
        return matchMedia(rule.conditionText).matches?flatten(rule):'';
      return rule.cssText;
    }).join('\n');
  }
  return {name:real.name,original:original.outerHTML,variants,hasHelm:!!real.pieces.head.length,
    css:[...document.styleSheets].filter(s=>!s.href).map(flatten).join('\n')};
}
async function capture(){
  const b=await require('playwright').chromium.launch();
  const url='http://127.0.0.1:18279/';
  const fixtures={};
  try{
    for(const name of ['Aulus','Cassius']){
      const page=await b.newPage({viewport:{width:1440,height:900}});
      page.setDefaultTimeout(120000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',r=>{
        const u=r.request().url();
        if(!u.startsWith(url))return r.abort();
        // Capture the stock markup before the review treatment is applied.
        if(u===url+'panel.js'||u===url+'panel.css')return r.fulfill({body:'',contentType:u.endsWith('.js')?'text/javascript':'text/css'});
        const file=path.resolve(out,new URL(u).pathname.slice(1));
        if(!file.startsWith(out+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
        return r.fulfill({path:file});
      });
      await page.goto(url+'practice.html?lead='+name,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.reviewMounted);
      const {css,...f}=await page.evaluate(sample);
      if(f.name!==name||errors.length)throw Error(name+' capture '+errors.join(', '));
      if(name==='Aulus')write('game.css',css);
      fixtures[name]=f;
      console.log('Captured',name,f.variants.length);
      await page.close();
    }
    write('seats.json',JSON.stringify(fixtures));
  }finally{await b.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1});
