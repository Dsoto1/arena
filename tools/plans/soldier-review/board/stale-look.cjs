// What a stored picture shows when the board changes in the middle of a zoom (the lead's question about E14, REPORT 6.2). Your own turn, ten notches in; after the third:
//   log     a line goes into the match's log, as after every action: the very next step has to be painted live
//   hurt    a beast loses a point without a line: the same
//   net     a net lies over a beast, without a line: nothing in the picture's key knows it. The steps go on with the old picture, the sharp one must show the net
//   EXP=e14-first.js node stale-look.cjs <page> [screens]      PW_BROWSER=webkit
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html');
const RUN=async()=>{const G=__G,F={live:0},rec=layers93Rec;layers93Rec=function(n){if(n==='stands')F.live=1;return rec.apply(this,arguments)};
  const px=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0);return g.getImageData(0,0,c.width,c.height).data};
  const X=window.E3||window.E14,live=()=>{const go=()=>{Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}};if(X)X.hold(go);else go()};
  const n=S.npcs[0],out={};
  for(const [kind,change,undo] of [['log',()=>log('·'),()=>{}],['hurt',()=>{n.hp--},()=>{n.hp++}],['net',()=>{n.netted=1},()=>{n.netted=0}]]){
    await G.home();await G.idle(1500);draw();await G.idle(300);const steps=[];
    for(let i=0;i<10;i++){if(i===3)change();F.live=0;G.wheel(-100);await G.frame();steps.push(F.live)}
    await G.quiet(6000);await G.idle(1200);for(let i=0;i<200&&window.E2?.run;i++)await G.frame();const a=px();live();const b=px();let far=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>8||Math.abs(a[i+1]-b[i+1])>8||Math.abs(a[i+2]-b[i+2])>8)far++;
    out[kind]={before:steps.slice(0,3),after:steps.slice(3),far};undo();draw()}
  return out};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit',init:[[L.GESTURES]]});await L.duel(p,{});await L.crowd(p,2,true);const r=await p.evaluate(RUN);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const [k,v] of Object.entries(r))console.log(`  ${k.padEnd(5)} painted live: steps 1-3 ${v.before.join('')} · steps 4-10, after the change ${v.after.join('')} · at rest ${v.far} pixels differ from a live picture`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
