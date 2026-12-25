// What does bringing the panels up to date cost in a match, and what helps (REPORT 4.6)? One match of eight computer players in one page. After a warm-up (a new
// browser draws its figures and compiles its shaders in the first seconds) the variants take turns, forwards, then backwards, so the course of the match
// favours none of them. An update's cost: the time that is left when every frame is counted at the length it has without any update. "script" is the part of it in
// render() itself (building, comparing, forced layouts); the rest is styles, layout and waiting for the painting.
//   node panel-cost.cjs <page> [screen]      EV=familia (a match the menu can start) · PW_BROWSER=webkit · SECS=4 · ROUNDS=4 · WARM=15 · ONLY=name,name · LS='flavius_panel440off=1;flavius_ui443off=1' (old panels)
const L=require('./_lib.cjs'),fs=require('node:fs');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'retina',SECS=+(E.SECS||4),ROUNDS=+(E.ROUNDS||4),WARM=+(E.WARM||15);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('='))),X=f=>fs.readFileSync(path.join(__dirname,'experiments',f),'utf8');
/* E13 always stands on E7: "E13 bar patched" is the two together. At Mac size the player board is always in the window, so E12 has nothing to do there and this is the proposed set */
const V={'as it ships':{},'E7 styles stay':{e7:1},'E13 bar patched':{e7:1,e13:1},'E11 own layers':{e11:1},'E12 unseen waits':{e12:1},'E7 E11 E13':{e7:1,e11:1,e13:1},'E7 E11 outer E13':{e7:1,e11:'outer',e13:1},'all four E11 outer':{e7:1,e11:'outer',e12:1,e13:1},'E7 E12 E13':{e7:1,e12:1,e13:1},'all four':{e7:1,e11:1,e12:1,e13:1},
  'no filters':{css:'*,*::before,*::after{filter:none!important}'},'no shadows':{css:'*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}'},
  'no gradients or pictures':{css:'#board,#board *,#board *::before,#board *::after,#actions,#actions *,#actions *::before,#actions *::after{background-image:none!important}'},
  'none of the three':{css:'*,*::before,*::after{filter:none!important;box-shadow:none!important;text-shadow:none!important}#board,#board *,#board *::before,#board *::after,#actions,#actions *,#actions *::before,#actions *::after{background-image:none!important}'},'half the updates':{hz:2} /* two a second instead of four (230, P95.cpuHz): the numbers would follow up to half a second later, so that is not mine to decide */,'no updates at all':{frozen:1}};
const START=async match=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent(match);for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';await wait(2500)};
const med=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?(b[n>>1]+b[n-1>>1])/2:0}; /* until 25 December, 09:00: the upper of the two in the middle */
/* the experiments, all switched off, and window.__set(variant); __c counts the updates and the time they spend in render() */
const LOAD=async p=>{for(const f of ['e7-panels.js','e11-layers.js','e12-unseen.js','e13-bar.js'])await p.evaluate(X(f));
  return p.evaluate(()=>{window.__c={ups:0,js:0};const css=document.createElement('style');document.head.appendChild(css);const b=p95Patch;p95Patch=function(ids){if(ids===P95_IDS)__c.ups++;return b.apply(this,arguments)};
    const rn=render;render=function(){const t=performance.now(),u=__c.ups;try{return rn.apply(this,arguments)}finally{if(__c.ups>u)__c.js+=performance.now()-t}};
    window.__set=v=>{E7.asShipped=!v.e7;const l=document.getElementById('e11Css');if(l){l.disabled=!v.e11;const inner=[...l.sheet?.cssRules||[]][1];if(inner)inner.style.willChange=v.e11==='outer'?'auto':'opacity'}E12.on=!!v.e12;E13.on=!!v.e13;P95.cpuHz=v.hz||4;css.textContent=v.css||''};__set({});return {e7:!!window.E7,e11:!!document.getElementById('e11Css'),e12:!!window.E12,e13:!!window.E13}})};
module.exports={V,START,LOAD};
if(require.main===module)(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START,L.MATCH);
    const have=await LOAD(p);
    const only=(E.ONLY||'').split(',').filter(Boolean),list=Object.entries(V).filter(([k])=>!only.length||only.includes(k)),R=Object.fromEntries(list.map(([k])=>[k,{f:[],fr:0,ms:0,ups:0,js:0,all:[]}]));
    await p.waitForTimeout(WARM*1000);
    let stopped='',done=0;try{for(let r=0;r<ROUNDS;r++)for(const [k,v] of r%2?[...list].reverse():list){
      const o=await p.evaluate(async([v,ms])=>{__set(v);const rb=render;if(v.frozen)render=function(){};await new Promise(r=>setTimeout(r,400));for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);const a=[],u0=__c.ups,j0=__c.js;let t=performance.now();const t0=t;
        try{while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);const u=performance.now();a.push(u-t);t=u}}finally{render=rb}return {a,ups:__c.ups-u0,js:__c.js-j0,over:!!S?.over}},[v,SECS*1000]);
      const T=o.a.reduce((x,y)=>x+y,0),q=R[k];q.f.push(1000*o.a.length/T);q.fr+=o.a.length;q.ms+=T;q.ups+=o.ups;q.js+=o.js;q.all.push(...o.a);if(o.over)q.over=true;done++}}catch(e){stopped=String(e.message||e).split('\n')[0].slice(0,120)} /* what was measured until then still counts */
    const zz=R['no updates at all'],z=zz&&zz.fr?zz:null,base=z?z.ms/z.fr:0;
    console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${L.MATCHNAME}${E.LS?' · '+E.LS:''} · ${ROUNDS} rounds of ${SECS} s a variant after ${WARM} s${Object.values(have).every(Boolean)?'':' · MISSING '+JSON.stringify(have)}${stopped?` · STOPPED after ${done} of ${ROUNDS*list.length} pieces: ${stopped}`:''}`);
    for(const [k,q] of Object.entries(R)){if(!q.all.length)continue;const s=[...q.all].sort((a,b)=>a-b);console.log(`  ${k.padEnd(24)} ${med(q.f).toFixed(1).padStart(5)} frames a second (${q.f.map(x=>x.toFixed(1)).join(', ')}) · median ${s[s.length>>1].toFixed(0)} · 95th ${s[Math.floor(s.length*.95)].toFixed(0)} ms · ${q.ups} updates${z&&q!==z&&q.ups?' · an update costs '+((q.ms-q.fr*base)/q.ups).toFixed(0)+' ms':''}${q.ups?' (script '+(q.js/q.ups).toFixed(0)+')':''}${q.over?' · match over':''}`)}
    if(!stopped)console.log('  waited '+await p.evaluate(()=>`E12 ${E12.waited}, brought up late ${E12.late} · E13 patched ${E13.patched}`));if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close().catch(()=>{})}finally{await browser.close().catch(()=>{})}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
