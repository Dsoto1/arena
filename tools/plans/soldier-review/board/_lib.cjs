// Shared set-up for the C3-perf board probes. Diagnostics only: nothing here is loaded by the game.
// Runs the page it is given over loopback HTTP in Chromium or WebKit (PW_BROWSER=webkit).
//   Chromium takes the Safari code path with flavius_v107safariforce (the code path, NOT the engine).
//   WK_EXE=<…/webkit-2359/pw_run.sh> runs a WebKit that is not in Playwright's own folder (README: where it comes from).
//   EXP=a.js,b.js loads experiment scripts after the game, so an experiment never touches src/ or the built page.
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../../../..');
const {chromium:type,engine}=require(path.join(root,'tools/tests/_browser'));
const chromium={launch:o=>type.launch({...(engine==='webkit'&&process.env.WK_EXE?{executablePath:process.env.WK_EXE}:{}),...o})};
const EXP=(process.env.EXP||'').split(',').filter(Boolean).map(f=>path.resolve(__dirname,'experiments',f));
const T=require(path.join(root,'tools/tests/_wait'));
const serve=require(path.join(root,'tools/perf95/serve'));
const SCREENS={
  phone:{name:'phone 390x844@3',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true},
  phoneL:{name:'phone on its side 844x390@3',viewport:{width:844,height:390},deviceScaleFactor:3,hasTouch:true,isMobile:true},
  ipad:{name:'iPad 820x1180@2',viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true,isMobile:true},
  ipadL:{name:'iPad on its side 1180x820@2',viewport:{width:1180,height:820},deviceScaleFactor:2,hasTouch:true,isMobile:true},
  retina:{name:'Mac 1440x900@2',viewport:{width:1440,height:900},deviceScaleFactor:2},
  desktop:{name:'desktop 1366x880@1',viewport:{width:1366,height:880},deviceScaleFactor:1},
  big:{name:'Mac 2560x1440@2',viewport:{width:2560,height:1440},deviceScaleFactor:2},
};
const sum=a=>{a=[...a].sort((x,y)=>x-y);const q=f=>a.length?+a[Math.min(a.length-1,Math.floor(a.length*f))].toFixed(2):null;return {n:a.length,med:q(.5),p95:q(.95),max:a.length?+a[a.length-1].toFixed(2):null}};

async function open(browser,url,screen,{ls={},init=[],safari=true}={}){
  const cx=await browser.newContext({viewport:screen.viewport,deviceScaleFactor:screen.deviceScaleFactor,hasTouch:!!screen.hasTouch,isMobile:!!screen.isMobile&&engine!=='firefox'});
  const p=await cx.newPage();const errors=[];
  p.setDefaultTimeout(180000);
  p.on('pageerror',e=>errors.push(String(e.message).slice(0,200)));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  const all={...(safari?{flavius_v107safariforce:'1'}:{}),...ls};
  await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},all);
  for(const [fn,arg] of init)await p.addInitScript(fn,arg);
  await T.boot(p,{seed:444});
  await p.goto(url,{timeout:180000});
  await T.ready(p,120000);
  for(const f of EXP)await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
  p.errors=errors;
  return {cx,p};
}
// The owner's practice duel, Enhanced, his own seat first, paused.
async function duel(p,{detail='enhanced',bears=false,quality='high'}={}){
  await p.evaluate(async([detail,quality])=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;
    SETTINGS.quality110=quality;SETTINGS.fighterDetail=detail;applySettings(false);
    menuShow();playNowMenu();
  },[detail,quality]);
  await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  if(bears)await p.check('#duel439beasts');
  await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
  const ok=await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,120000);
  if(!ok)throw Error('practice did not start');
  // a normal human movement turn: the state in which the owner zooms
  await p.evaluate(async()=>{
    SPEED='pause';
    if(S.phase==='choice'){await takeChoice(cur(),'coin')}
    for(let i=0;i<200&&(S.busy||CUR_MODAL||S.phase!=='action');i++){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);await __W.frames(2)}
    S.mode='move';render();
  });
}
// The way out a player has: "Leave practice", then the main menu.
async function leave(p,ms=2500){
  await p.evaluate(async ms=>{if(DUEL439.active())await e94TestEnd();for(let i=0;i<60&&(CUR_MODAL||E94T.ending);i++){if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);await __W.frames(2)}
    if(document.getElementById('mainMenu').hidden)menuShow();await __G.idle(ms)},ms);
}
// tfitArt's crowded fixture: n gladiators and all eleven NPC models. No turns are simulated.
async function crowd(p,n=8,npcs=true){
  return p.evaluate(async([count,npcs])=>{
    const roster=[['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus'],['snake','Glykon'],['snake','Arenosus'],
      ['lion','Leo'],['lion','Leaena'],['tholo','Tholo'],['commodus','Commodus'],['zora','Zora']];
    if(npcs)S.npcs=roster.map(([type,name],i)=>mkNPC(type,name,[3,5,8][Math.floor(i/4)],3+i%4*2));
    while(S.players.length<count){
      const i=S.players.length,cls=S.players[i%2].cls;
      S.players.push({...mkPlayer(i,{cls,cpu:true}),r:i+2,c:i%2?8:4,wR:mkW(CLASSES[cls].R),wL:mkW(CLASSES[cls].L)});
    }
    draw();
    for(let k=0;k<240&&npcs&&S.npcs.some(v=>!Wild438.sample(v));k++)await __W.frames(1);
    draw();
    return {players:S.players.length,npcs:S.npcs.length,roles:S.players.map(v=>Fitted437.sample(v)?.role||'classic')};
  },[n,npcs]);
}
// The match of the panel tools. Democritus with eight is the one of REPORT 3.3: the menu seats only four there, so a player cannot choose it. EV=familia is an eight-fighter
// match as the menu starts it (New event, Familia, 8 gladiators, CPU on the first seat): two teams, Thysdrus. EV=democritus4 is the printed event with its four.
const CLS=['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'];
const MATCH=(ev=>({ev:ev==='familia'?'familia':'democritus',loc:ev==='familia'?5:6,seed:4242,seats:CLS.slice(0,ev==='democritus4'?4:8).map((cls,i)=>({cls,cpu:true,...(ev==='familia'?{team:i%2?'B':'A'}:{})})),opts:process.env.SPECT?{spect:process.env.SPECT==='auto'?'auto':+process.env.SPECT}:{} /* empty stands unless SPECT=auto (the menu's own default: the city decides) or a number */}))(process.env.EV||'democritus');
const MATCHNAME=({familia:'Familia, eight computer players in two teams',democritus4:'Democritus, four computer players'}[process.env.EV]||'eight computer players')+(process.env.SPECT?` · spectators: ${process.env.SPECT}`:'');
// in-page helpers for gestures; call once per page
const GESTURES=()=>{
  const frame=()=>new Promise(requestAnimationFrame),time=()=>performance.now();
  window.__G={
    frame,time,
    quiet:async(ms=3000)=>{const t=time();do{await frame()}while(time()-t<ms&&(Z100.st||Z101.raf||DUEL.raf||CAM.raf||time()-t<500))},
    idle:ms=>new Promise(r=>setTimeout(r,ms)),
    wheel:d=>cv.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:d})),
    touch:(type,d)=>{const e=new Event(type,{bubbles:true,cancelable:true});
      Object.defineProperty(e,'touches',{value:d?[{clientX:100,clientY:300},{clientX:100+d,clientY:300}]:[]});cv.dispatchEvent(e)},
    // The zoomed view follows whoever acts (camFocus, 86-v66, reads cur()). glide(k) passes the turn to fighter k and draws, as the game does, and the view eases
    // there by itself. apart() first puts fighter 2 on a free tile 3.5 tile widths from fighter 1, across the screen (the practice board is turned by a quarter).
    // Fighter 2 is the computer's: its tiles are not lit, those of fighter 1 are. No turn is played, no panel is built, nothing is saved.
    apart:()=>{const a=S.players[0],b=S.players[1],free=(r,c)=>r>0&&c>0&&r<N-1&&c<N-1&&!pillarAt(r,c)&&![...S.players,...S.npcs].some(u=>u!==b&&u.r===r&&u.c===c);
      for(const [dr,dc] of ROT89.k%2?[[3,4],[4,3],[-3,-4],[-4,-3]]:[[3,-4],[4,-3],[-3,4],[-4,3]])if(free(a.r+dr,a.c+dc)){b.r=a.r+dr;b.c=a.c+dc;draw();return tl(a.r,a.c)+' to '+tl(b.r,b.c)}
      throw new Error('no free tile for the glide')},
    glide:k=>{S.cur=k;draw()},
    home:async()=>{CAM.z=null;S.zoomIn=false;DUEL.on=false;DUEL.t0=-2000;DUEL.from=DUEL.z=1;draw();await __G.quiet()},
  };
};
// line:column in the readable page (sh build.sh --readable) → the source module it came from
function modules(page){try{const m=JSON.parse(fs.readFileSync(path.join(path.dirname(page),'flavius-arena.mods.json'),'utf8'));
  const src=fs.readFileSync(page,'utf8'),start=src.indexOf('<script>\n',src.lastIndexOf('</style>'))+9,lines=[0];for(let i=0;i<src.length;i++)if(src.charCodeAt(i)===10)lines.push(i+1);
  return ([line,col])=>{const at=(lines[line-1]??-1)+col-1-start,r=m.mods.find(x=>at>=x[1]&&at<x[2]);return r?r[0].replace(/^src\//,''):null}}catch{return null}}
module.exports={modules,EXP,root,path,fs,chromium,engine,T,serve,SCREENS,sum,open,duel,leave,crowd,GESTURES,MATCH,MATCHNAME};
