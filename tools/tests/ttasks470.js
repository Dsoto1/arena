/* ttasks470 — Weekly tasks as Astra drew them (470): every bout is a line, two groups, no advisor hides his things, the counts agree with the rail,
   the last word follows the week, navigation changes nothing, the kill switch brings the old panel back. Desktop, tablet and phone. */
const {chromium}=require('./_browser'),T=require('./_wait');const {pathToFileURL}=require('url'),path=require('path');
(async()=>{const page=process.argv[2]||'flavius-arena.html',url=/^https?:/.test(page)?page:pathToFileURL(path.resolve(page)).href;const b=await chromium.launch();const errs=[],bad=[];
  const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+JSON.stringify(x).slice(0,600):''));if(!c)bad.push(n)};
  const open=async(w,h,off)=>{const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:1,ls:off?{flavius_tasks470off:'1'}:{}});await p.goto(url);await T.ready(p,60000);
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}menuHide();openManager()});await T.mgrDrawn(p,'#mgrBody [data-mg=create]');
    await p.evaluate(()=>{newWorld({type:'pre',key:'crispus'});W_().welc99=1;MGR.view=null;MGR.tab='ludus';MGR_REDRAW();
      window.__q=()=>{const D=document.querySelector('#desk99'),t=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';return {heads:[...D.querySelectorAll('.hd470 h3')].map(t),bouts:[...D.querySelectorAll('.bo470')].map(x=>[t(x.querySelector('.wh470 b')),t(x.querySelector('.nm470 b')),t(x.querySelector('.go470,.ok470'))]),
        rows:D.querySelectorAll('.dk99tw .dk99row').length,groups:D.querySelectorAll('.dk101g').length,todo:ludusTodo73(),rail:+(t(document.querySelector('.mcount.hot.dk99n'))||0),prog:t(D.querySelector('.lu100n2')),fin:t(D.querySelector('.fin470')),end:D.querySelectorAll('.fin470 [data-mg="endask"]').length,
        out:[...D.querySelectorAll('.lu100tl *,.dk99hd *')].filter(e=>e.getClientRects().length&&!e.closest('svg,.face470,.em470')&&e.getBoundingClientRect().right>D.getBoundingClientRect().right+1).length,old:D.querySelectorAll('.slate442').length}};
      window.__draw=async()=>{DK99.c=null;MGR_REDRAW();await __W.frames(4);await new Promise(r=>setTimeout(r,60))};
      window.__skip=()=>{const w=W_();for(let k=0;k<4;k++){DK99.c=null;w.ckSkip={wk:w.week,s:w.season,keys:[...dk99Skips(w),...deskItems99().filter(r=>r.sec==='week'&&!r.done&&r.key).map(r=>r.key)]}}DK99.c=null};
      /* what the bouts leave behind (a wound, a letter) differs from run to run: for the empty week every task counts as done */
      {const b0=deskItems99;deskItems99=function(){const R=b0.apply(this,arguments);if(window.__clear)for(const r of R)if(r.sec==='week')r.done=true;return R}}});
    await T.mgrDrawn(p,'#desk99');return p};
  const p=await open(1650,1000);
  const A=await p.evaluate(async()=>{const w=W_(),n=w.night,mine=new Set(rosterOf(me()).map(g=>g.id));await __draw();return {...__q(),n:n.bouts.length,own:n.bouts.filter(x=>x.ents.some(i=>mine.has(i))).length}});
  ok('one line a bout, his fighters named, "Pick a fighter" on every open one',A.bouts.length===A.n&&A.bouts.filter(x=>x[1]).length===A.own&&A.bouts.every(x=>x[1]?x[2]==='Armory':/^Pick a fighter/.test(x[2])),A);
  ok('two groups; the old lineup box is gone',A.heads[0]==='Before the games'&&A.heads[1]==='Worth doing'&&!A.old);
  ok('one line a thing: no advisor row, and rows = rail count = the progress count',A.groups===0&&A.rows===A.todo&&A.rail===A.todo&&A.prog.split('/')[1]-A.prog.split('/')[0]===A.todo);
  const X=await p.evaluate(async()=>{const w=W_(),R=rosterOf(me());R[0].eq94.R=null;R[0].eq94.L=null;R[1].inj={until:w.week+3,label:'a cut',pen:1};const g=w.night.bouts.flatMap(x=>x.ents).map(gById).find(x=>x&&R.includes(x)&&!x.inj);g.fat=80;
    sendLetter(w,{key:'t470',kind:'offer',from:'Sica',seal:'✉',title:'A quiet word',body:'<p>x</p><div class="acts"><button class="btn">Yes</button><button class="btn">No</button></div>',until:w.week});await __draw();
    const D=document.querySelector('#desk99'),kids=[...D.querySelector('.lu100tl').children],bt=kids.findIndex(x=>x.matches('.bt470')),dec=kids.findIndex(x=>x.querySelector&&x.querySelector('.dk99dec')),hurt=[...D.querySelectorAll('.dk99row')].find(x=>/is hurt/.test(x.textContent)),worth=[...D.querySelectorAll('.hd470')][1];
    const q0=__q(); /* before it is opened: a letter that was read no longer counts on the rail (333) */
    D.querySelector('.dk99dec').click();const ex=D.querySelector('.dk99dec').closest('.dk99row').querySelector('.dk99ex');return {...q0,first:dec>=0&&dec<bt,worth:!!(worth.compareDocumentPosition(hurt)&4),worn:D.querySelectorAll('.bo470.warn').length,wornTxt:/Worn · −1 movement/.test(D.textContent),opened:!ex.hidden}});
  ok('a decision stands first, a wound under Worth doing, a worn fighter is marked, Decide opens',X.first&&X.worth&&X.worn===1&&X.wornTxt&&X.opened&&/1 decision due/.test(X.fin)&&X.end===0,X);
  ok('counts still agree with ten things open',X.rows===X.todo&&X.rail===X.todo&&X.groups===0);
  const N=await p.evaluate(async()=>{const w=W_(),s=JSON.stringify([w.night.bouts.map(x=>x.ents),me().coin]);const o=document.querySelector('#desk99 .go470:not(.quiet)'),i=o.dataset.bout442;o.click();for(let k=0;k<60&&MGR.tab!=='night';k++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,300));
    const t=document.querySelector(`[data-mw105t="${i}"]`);const r={tab:MGR.tab,open:!!t&&t.getAttribute('aria-expanded')==='true',same:JSON.stringify(w.night.bouts.map(x=>x.ents))===JSON.stringify(JSON.parse(s)[0])};MGR.tab='ludus';await __draw();return r});
  ok('"Pick a fighter" opens that bout on Match Week and enters nobody',N.tab==='night'&&N.open&&N.same,N);
  await p.close();const e2=await open(1650,1000); /* a fresh career: once Match Week is entered the game no longer lets a script simulate the bouts (397) */
  const E=await e2.evaluate(async()=>{const r={};const w=W_();__skip();await __draw();r.prep=__q();for(let i=0;i<w.night.bouts.length;i++)if(!w.night.bouts[i].done)await runBoutSim(i);w.pend=[];if(w.special)w.special.done=true;w.ckSkip={wk:w.week,s:w.season,keys:[]};await __draw();r.after=__q();r.und=w.night.bouts.map(x=>[x.tier,!!x.done,x.ents.length]);r.wr=weekReady();
    __clear=true;w.pend=[];await __draw();r.done=__q();const wk=w.week,go=document.querySelector('.fin470 [data-mg="endask"]');if(!go)return {...r,left:desk99Open().map(x=>[x.ic,x.key,x.req,x.line]),wr:weekReady()};go.click();await new Promise(x=>setTimeout(x,400));r.ask=!!document.querySelector('.endconfirm')&&w.week===wk;return r});
  ok('all tasks clear before the games: Match Week, not End the week',/Ready for the games/.test(E.prep.fin)&&E.prep.end===0&&E.prep.todo===0,E.prep.fin);
  ok('after the games: the bouts are ticked off, the heading changes',E.after.heads[0]==='Before the week ends'&&E.after.bouts.every(x=>/Fought/.test(x[2])),[E.after.heads,E.und,E.wr]);
  ok('nothing left: The games are fought + End the week, which asks first',/games are fought/.test(E.done.fin)&&E.done.end===1&&E.done.bouts.length===0&&E.ask,E.left||E.done.fin);
  const B=await e2.evaluate(async()=>{MGR.confirmEnd=false;MGR.tab='ludus';byeSetup(W_());W_().ckSkip.keys=[];__clear=false;await __draw();const a=__q();__clear=true;await __draw();return {a,z:__q()}});
  ok('a bye: no bout lines, care and training stay, then End the week',B.a.bouts.length===0&&B.a.rows===B.a.todo&&B.a.rows>0&&/Nothing waits/.test(B.z.fin)&&B.z.end===1,{fin:B.a.fin,z:B.z.fin});
  await e2.close();
  for(const [w,h] of [[1100,900],[768,1000],[390,844]]){const q=await open(w,h);const r=await q.evaluate(async()=>{await __draw();return {...__q(),doc:document.documentElement.scrollWidth-innerWidth}});ok(w+' px: nothing runs out of the parchment',r.out===0&&r.doc<=0&&r.bouts.length===A.n,{out:r.out,doc:r.doc});await q.close()}
  const k=await open(1440,900,true);const K=await k.evaluate(()=>({off:!Tasks470.on,old:document.querySelectorAll('#desk99 .slate442').length,neu:document.querySelectorAll('.tk470,.bt470').length}));ok('kill switch: the panel as before',K.off&&K.old===1&&K.neu===0,K);
  await b.close();console.log('ERRS',JSON.stringify(errs.concat(bad)));process.exit(errs.length||bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
