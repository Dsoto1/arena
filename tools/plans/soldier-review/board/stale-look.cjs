// What a stored picture shows when the board changes in the middle of a zoom (the lead's question about E14 and E3, REPORT 6.2). Your own turn, ten notches in; after the third:
//   line    a line goes into the match's log, as after every action
//   wound   a gladiator loses a hit point, without a line
//   beast   a beast loses one, without a line
//   net     a net lies over a beast, without a line
//   colour  a gladiator's base gets another colour, without a line (nothing in the game does that): the one change of the five that the pictures' key does not know
//           (until 25 December a helmet that was gone, but no pixel of the board changed with it)
// After the first four the very next step has to draw the figures afresh. After the fifth the steps go on with the old picture; the sharp one must show the new colour.
// A step reads: = laid from a stored picture · f stored scenery, live figures (E15) · L everything live
//   EXP=e14-first.js node stale-look.cjs <page> [screens]      PW_BROWSER=webkit
const L=require('./_lib.cjs'),{path,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html');
const RUN=async()=>{const G=__G,F={},rec=layers93Rec;layers93Rec=function(n){F[n]=1;return rec.apply(this,arguments)};
  const px=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0);return g.getImageData(0,0,c.width,c.height).data};
  const X=window.E3||window.E14,live=()=>{const go=()=>{Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}};if(X)X.hold(go);else go()},far=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>8||Math.abs(a[i+1]-b[i+1])>8||Math.abs(a[i+2]-b[i+2])>8)n++;return n};
  const n=S.npcs[0],p=S.players[1],w=LOCS.find(l=>p.hp[l]>1),out={};let old;
  for(const [kind,change,undo] of [['line',()=>log('·'),()=>{}],['wound',()=>{p.hp[w]--},()=>{p.hp[w]++}],['beast',()=>{n.hp--},()=>{n.hp++}],['net',()=>{n.netted=1},()=>{n.netted=0}],['colour',()=>{old=p.color;p.color='#19e0ff'},()=>{p.color=old}]]){
    await G.home();await G.idle(1500);draw();await G.idle(300);const steps=[];
    for(let i=0;i<10;i++){if(i===3)change();for(const k in F)delete F[k];G.wheel(-100);await G.frame();steps.push(F.stands?'L':F.pieces?'f':'=')}
    await G.quiet(6000);await G.idle(1200);for(let i=0;i<200&&window.E2?.run;i++)await G.frame();const a=px();live();const b=px();const o=out[kind]={before:steps.slice(0,3),after:steps.slice(3),far:far(a,b)};
    /* does the change show at all? */undo();live();o.seen=far(b,px());draw()}
  return out};
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of (process.argv[3]||'ipad').split(',')){const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit',init:[[L.GESTURES]]});await L.duel(p,{});await L.crowd(p,2,true);const r=await p.evaluate(RUN);
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const [k,v] of Object.entries(r))console.log(`  ${k.padEnd(6)} steps 1-3 ${v.before.join('')} · steps 4-10, after the change ${v.after.join('')} · at rest ${v.far} pixels differ from a live picture (the change itself: ${v.seen})`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}}finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
