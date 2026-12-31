/* panels475.js — C17: what the match panels cost a PLAYING match, variant against variant INSIDE one match (the Practice duel, both seats the computer, Normal speed,
   whole board). A block is BLOCK seconds; the variants take turns (A B C … C B A …) for ROUNDS rounds, so a slow stretch of the match or of the machine hits them all.
   A variant is a diagnostic style sheet and/or a switch: none of them is a setting. A report, never a pass or fail.
   SIZE=1920x990@2  ONLY=base,noSide,…  BLOCK=3  ROUNDS=4  QUICK=1 */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const Q=!!process.env.QUICK,[,W,H,D]=/^(\d+)x(\d+)@([\d.]+)$/.exec(process.env.SIZE||(Q?'1000x640@1':'1920x990@2')).map(Number),BLOCK=+process.env.BLOCK||(Q?1.5:3),ROUNDS=+process.env.ROUNDS||(Q?2:4);
const hide=s=>s+','+s.split(',').map(x=>x+' *').join(',')+'{visibility:hidden!important}';
const VAR={
  base:{},
  bare:{css:'body *{visibility:hidden!important}canvas{visibility:visible!important}'},
  noSide:{css:hide('aside.side')},
  noBoard:{css:hide('#board')},noRoster:{css:hide('#rosterGrp')},noNpc:{css:hide('#npcPanel,#crowdPanel')},
  noUpd:{flag:'noUpd'},                                  /* the panels stand still: what is left is their standing cost */
  noShadow:{css:'aside.side *{box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important;mix-blend-mode:normal!important}'},
  noAnim:{css:'aside.side *,aside.side *::before,aside.side *::after{animation:none!important;transition:none!important}'},
  noBox:{css:'aside.side *{box-shadow:none!important}'},noText:{css:'aside.side *{text-shadow:none!important}'},
  noFilter:{css:'aside.side *{filter:none!important;backdrop-filter:none!important}'},noBlend:{css:'aside.side *{mix-blend-mode:normal!important}'},
  layerBoard:{css:'[data-p469="board"]{will-change:opacity}'},
  layerHot:{css:'[data-p469="board"] :is(.mvtrack,.hint,.statrow,.econ,.pieces,.nums){will-change:opacity}'},
  layerAvatar:{css:'[data-p469="board"] .avatar{will-change:opacity}'},noFig:{css:hide('[data-p469="board"] .avatar')},
  /* frz…: the patch leaves one panel (or one part of the player board) as it stands, the rest is refreshed as always: what does THAT part's change cost? */
  frzBoard:{frz:'#board'},frzStatus:{frz:'#status'},frzRoster:{frz:'#roster,#rosterHd'},frzTurn:{frz:'#turnInd'},frzActs:{frz:'#actions'},frzNpc:{frz:'#npcPanel'},
  /* only…: every panel is left standing but one (the whole refresh still runs, its script included); onlyNone = the script alone */
  onlyNone:{frz:'!#none'},onlyBoard:{frz:'!#board'},onlyStatus:{frz:'!#status'},onlyRoster:{frz:'!#roster,#rosterHd'},onlyTurn:{frz:'!#turnInd'},onlyActs:{frz:'!#actions'},onlyNpc:{frz:'!#npcPanel'},onlyBtns:{frz:'!#btnDrawB,#ctTog,#btnTicket'},
  frzMv:{frz:'.mvtrack'},frzHint:{frz:'.hint'},frzStat:{frz:'.statrow'},frzEcon:{frz:'.econ'},frzPieces:{frz:'.pieces'},frzWarms:{frz:'.warms'},frzHead:{frz:'.pb-head'},frzAv:{frz:'.avatar'},
  /* t…: the panels stand still (as noUpd) and ONE thing a refresh does is done alone, five times a second: which of them makes the engine paint? */
  tPark:{flag:'noUpd',tick:'park'},tTwin:{flag:'noUpd',tick:'twin'},tBodyCls:{flag:'noUpd',tick:'bodyCls'},tBodyTog:{flag:'noUpd',tick:'bodyTog'},tChild:{flag:'noUpd',tick:'child'},
  tDraw:{flag:'noUpd',tick:'draw'},tLayout:{flag:'noUpd',tick:'layout'},tBoardTxt:{flag:'noUpd',tick:'boardTxt'},tStatusTxt:{flag:'noUpd',tick:'statusTxt'},tSame:{flag:'noUpd',tick:'same'},
  layerSide:{css:'aside.side{will-change:opacity}'},
  layerPanels:{css:'aside.side>*{will-change:opacity}'},
  contain:{css:'aside.side>*{contain:layout paint style}'},
  off475:{flag:'off475'}                                 /* the module of this branch switched off, where it is built */
};
(async()=>{console.log('REPORT panels475 on '+engine+' '+W+'x'+H+'@'+D+' · block '+BLOCK+' s × '+ROUNDS+' rounds');const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const names=(process.env.ONLY||'base,noSide,noUpd,noBoard,noRoster,noShadow,layerSide,contain').split(',').filter(n=>VAR[n]);
  const b=await chromium.launch(),errs=[],c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:D,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await T.boot(p,{seed:439,ls:Object.assign({flavius_tok93auto:'0'},Object.fromEntries((process.env.LS||'').split(',').filter(Boolean).map(x=>x.split('='))))});   /* LS=flavius_has476off=1: a switch for the whole page */await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
  await p.evaluate(async timing=>{window.__timing=timing;while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuShow();
    const r0=render;window.__n={render:0};
    {const IDS=['status','rosterHd','roster','board','npcPanel','turnInd'],el=id=>document.querySelector('[data-p469="'+id+'"]')||document.getElementById(id);let k=0;
      window.__T={park(){const L=IDS.map(el).filter(Boolean);for(const e of L)e.removeAttribute('id');for(const e of L)e.id=e.dataset.p469},
        twin(){let H=document.getElementById('p107hold');if(!H){H=document.createElement('div');H.id='p107hold';H.hidden=true;document.body.insertBefore(H,document.body.firstChild)}const L=IDS.map(el).filter(Boolean).map(e=>{const f=e.cloneNode(true);e.removeAttribute('id');H.appendChild(f);return [e,f]});for(const [e,f] of L){f.remove();e.id=e.dataset.p469}},
        bodyCls(){document.body.className=document.body.className},bodyTog(){document.body.classList.add('x475');document.body.classList.remove('x475')},
        child(){const d=document.createElement('div');d.hidden=true;document.body.appendChild(d);d.remove()},draw(){draw()},layout(){return document.body.offsetHeight},
        boardTxt(){const e=el('board'),x=e&&e.querySelector('.pname');if(x){k^=1;x.setAttribute('data-x475',k)}const n=e&&[...e.querySelectorAll('.nums,.stat b,.badge')].find(q=>q.firstChild&&q.firstChild.nodeType===3);if(n){const s=n.firstChild.nodeValue;n.firstChild.nodeValue=k?s+'\u200a':s.replace(/\u200a$/,'')}},
        statusTxt(){const e=el('status'),n=e&&[...e.querySelectorAll('*')].find(q=>q.firstChild&&q.firstChild.nodeType===3&&q.childNodes.length===1);if(n){k^=1;const s=n.firstChild.nodeValue;n.firstChild.nodeValue=k?s+'\u200a':s.replace(/\u200a$/,'')}},
        same(){for(const id of ['btnDrawB','ctTog','btnTicket','btnZoom','btnHintsM','hintsSeg','hintDock','btnManager','btnBets','crowdPanel','standsPane','turnPane']){const e=document.getElementById(id);if(e){e.hidden=e.hidden;e.title=e.title;e.className=e.className}}}}}
    /* frz: ids are matched by the mark 469 leaves on the live panel, parts by their class */
    {const hit=o=>{const f=window.__frz;if(!f||!o||o.nodeType!==1)return false;if(f[0]==='!'){const id=o.dataset&&o.dataset.p469;return !!id&&!f.slice(1).split(',').includes('#'+id)}for(const s of f.split(','))if(s[0]==='#'?(o.dataset&&o.dataset.p469===s.slice(1)||o.id===s.slice(1)):o.classList&&o.classList.contains(s.slice(1)))return true;return false};
      const k0=morph95Kids;morph95Kids=function(o,n){if(hit(o))return;return k0.apply(this,arguments)};const n0=morph95Node;morph95Node=function(o,n){if(hit(o))return;return n0.apply(this,arguments)};
      const a0=morph95Attrs;morph95Attrs=function(o,n){if(hit(o))return;return a0.apply(this,arguments)}}
window.__tm=[];
    /* TIMING=1: a refresh that reached the panels is split into its script, the layout it leaves behind, and the time to the next two frames */
    render=function(){if(window.__noUpd)return;__n.render++;if(!window.__timing)return r0.apply(this,arguments);
      const p0=P95.n.patched,t0=performance.now();try{return r0.apply(this,arguments)}finally{const t1=performance.now();if(P95.n.patched>p0){void document.body.offsetHeight;const t2=performance.now();requestAnimationFrame(()=>{const t3=performance.now();requestAnimationFrame(()=>{__tm.push([t1-t0,t2-t1,t3-t2,performance.now()-t3])})})}}}},!!process.env.TIMING);
  const enter=async()=>{await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>typeof DUEL439!=='undefined'&&DUEL439.active()&&S&&S.players&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,{timeout:60000,polling:50});
    await p.evaluate(()=>{document.getElementById('evIntro')?.click();SPEED='normal';S.players[0].cpu=true;try{Object.defineProperty(ROT89,'k',{get:()=>3,set(){},configurable:true})}catch(e){}endTurn()});await p.waitForTimeout(1500)};
  const leave=()=>p.evaluate(async()=>{try{await e94TestEnd()}catch(e){}for(let i=0;i<100&&(E94T.live||E94T.snap);i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,300))});
  await enter();
  console.log('SIDE '+JSON.stringify(await p.evaluate(()=>{const a=document.querySelector('aside.side'),r=e=>{const q=e.getBoundingClientRect();return [Math.round(q.width),Math.round(q.height)]};
    return {cv:cv.width+'x'+cv.height,side:a?r(a):null,kids:a?[...a.children].map(e=>(e.id||e.className)+' '+r(e)+' n'+e.querySelectorAll('*').length):[],webkit:typeof P107S!=='undefined'&&P107S.webkit,p469:typeof P469!=='undefined'&&P469.on}})));
  console.log('IDSTYLE '+JSON.stringify(await p.evaluate(()=>{const o={};for(const id of ['status','rosterHd','roster','board','npcPanel','turnInd','actions','btnDrawB','ctTog','btnTicket']){const B=document.getElementById(id);if(!B)continue;
      const snap=()=>[B,...B.querySelectorAll('*')].slice(0,500).map(e=>{const c=getComputedStyle(e);let s='';for(let i=0;i<c.length;i++)s+=c[i]+':'+c.getPropertyValue(c[i])+';';return s});
      const a=snap();B.removeAttribute('id');const b=snap();B.id=id;let d=0;const w={};a.forEach((s,i)=>{if(s!==b[i]){d++;const x=s.split(';'),y=b[i].split(';');for(let k=0;k<x.length;k++)if(x[k]!==y[k]){const pr=x[k].split(':')[0];w[pr]=(w[pr]||0)+1}}});o[id]=d?[d,a.length,Object.entries(w).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>x.join('×')).join(' ')]:0}
    o.failed=typeof P469!=='undefined'?P469.failed.slice(0,6):null;o.rules=typeof P469!=='undefined'?P469.rules:null;return o})));
  const R={};let matches=1;
  const block=async n=>{const v=VAR[n];if(await p.evaluate(()=>!S||S.over||!!CUR_MODAL)){await leave();await enter();matches++}
    const st=v.css?await p.addStyleTag({content:v.css}):null;
    const o=await p.evaluate(async([secs,flag,frz,tick])=>{window.__frz=frz||'';const tm=tick?setInterval(()=>{try{__T[tick]()}catch(e){window.__tickErr=String(e)}},200):0;if(flag)window['__'+flag]=true;if(flag==='off475'&&typeof P475!=='undefined'){P475.set(false);render()}
      await new Promise(r=>setTimeout(r,250));__tm.length=0;const n0=__n.render,F=[];let last=performance.now();const t0=last;
      await new Promise(done=>{const f=()=>{const x=performance.now();F.push(x-last);last=x;x-t0<secs*1000&&S&&!S.over?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
      clearInterval(tm);if(frz){window.__frz='';render()}if(flag){window['__'+flag]=false;if(flag==='off475'&&typeof P475!=='undefined')P475.set(true);render()}
      const big=F.filter(x=>x>50),s=(last-t0)/1000;return {tm:__tm.slice(),fps:F.length/s,over:big.reduce((a,b)=>a+b,0)/s,upd:(__n.render-n0)/s,secs:s}},[BLOCK,v.flag||'',v.frz||'',v.tick||'']);
    if(st)await st.evaluate(e=>e.remove());if(o.secs>BLOCK*.6)(R[n]=R[n]||[]).push(o)};
  for(let r=0;r<ROUNDS;r++)for(const n of r%2?names.slice().reverse():names)await block(n);
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.floor((s.length-1)/2)]:0};
  for(const n of names){const a=R[n]||[];if(process.env.TIMING){const M=[].concat(...a.map(o=>o.tm));console.log('TIME '+n.padEnd(12)+' refreshes '+String(M.length).padStart(3)+'  script / layout / to next frame / frame after, median ms: '+[0,1,2,3].map(k=>med(M.map(x=>x[k])).toFixed(0)).join(' / ')+'   95th: '+[0,1,2,3].map(k=>{const s=M.map(x=>x[k]).sort((x,y)=>x-y);return s.length?s[Math.floor(.95*(s.length-1))].toFixed(0):'-'}).join(' / '))}console.log('VAR '+n.padEnd(12)+' fps '+med(a.map(o=>o.fps)).toFixed(1).padStart(5)+'  ['+a.map(o=>o.fps.toFixed(0)).join(' ')+']  ms of a second in frames over 50 ms '+Math.round(med(a.map(o=>o.over)))+'  updates a second '+med(a.map(o=>o.upd)).toFixed(1))}
  console.log('TICKERR',await p.evaluate(()=>window.__tickErr||''));console.log('MATCHES',matches,'ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
