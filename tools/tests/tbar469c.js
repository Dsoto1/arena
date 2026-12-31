/* 469 part 3 (C17): during a computer's turn the bar's unseen copy is not laid out, becomes the laid-out copy the moment its size is asked for, and the small
   face on the bar stays the same element from refresh to refresh. Both have switches; with them off the old behaviour is back. */
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('./_browser');const T=require('./_wait');
(async()=>{const page=process.argv[2]||'flavius-arena.html',url=/^https?:/.test(page)?page:pathToFileURL(path.resolve(page)).href;const b=await chromium.launch();const errs=[],bad=[];
  const ok=(name,cond,info)=>{console.log((cond?'ok  ':'FAIL')+' '+name+(info!==undefined?' '+JSON.stringify(info):''));if(!cond)bad.push(name)};
  const run=async ls=>{const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:469,ls});await p.goto(url,{waitUntil:'domcontentloaded'});await T.ready(p,90000);
    const r=await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,60));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&!cur().cpu&&i>25)break}
      /* the acting seat is made a computer's for the test, as tpanels469 does; the copy is caught the moment it enters the page */
      const me=cur(),was=me.cpu;me.cpu=true;const seen=[];let ask=false;const after=Element.prototype.after;
      Element.prototype.after=function(n){const r=after.apply(this,arguments);try{if(n&&n.nodeType===1&&n.classList.contains('dock')&&n!==this&&this.dataset.p469==='actions'){const o={display:getComputedStyle(n).display,vis:n.style.visibility,asked:ask};
            if(ask){o.h=n.offsetHeight;o.displayAfter=getComputedStyle(n).display;o.visAfter=n.style.visibility;o.w=n.getBoundingClientRect().width;o.live=this.offsetHeight}seen.push(o)}}catch(e){seen.push({err:String(e)})}return r};
      const faces=[];const shown0=P469.shown,stood0=P469.stood;
      P95.last=0;render();await __W.frames(2); /* the first bar after one built anew goes in whole */
      let moves=0;const mo=new MutationObserver(L=>{moves+=L.length});mo.observe(document.querySelector('#actions .fslot96'),{childList:true});
      for(let i=0;i<4;i++){P95.last=0;render();await __W.frames(2);faces.push(document.querySelector('#actions .f96'))}moves+=mo.takeRecords().length;mo.disconnect();
      ask=true;P95.last=0;render();await __W.frames(2);ask=false;faces.push(document.querySelector('#actions .f96'));
      Element.prototype.after=after;const out={lazy:P469.lazy,face:P469.face,seen,shown:P469.shown-shown0,stood:P469.stood-stood0,sameFace:faces.every(f=>f&&f===faces[0]),faces:faces.length,moves,
        bar:document.querySelectorAll('#actions').length,style:document.getElementById('actions').getAttribute('style'),own:['offsetHeight','getBoundingClientRect'].filter(k=>Object.prototype.hasOwnProperty.call(document.getElementById('actions'),k)).length};
      me.cpu=was;render();return out});
    await c.close();return r};
  const on=await run({}),off=await run({flavius_twin469off:'1',flavius_face469off:'1'});
  const first=on.seen.filter(s=>!s.asked),asked=on.seen.find(s=>s.asked);
  ok('with the switches untouched both parts are on',on.lazy===true&&on.face===true,{lazy:on.lazy,face:on.face});
  ok('the copy enters the page not laid out',first.length>=3&&first.every(s=>s.display==='none'),first.slice(0,2));
  ok('asked for its size, the copy becomes the laid-out unseen one and answers truly (it is still empty then: a few pixels high, as wide as the bar)',!!asked&&asked.display==='none'&&asked.h>0&&asked.displayAfter!=='none'&&asked.visAfter==='hidden'&&asked.w>100&&on.shown===1,asked);
  ok('the shown bar is left clean: one bar, no helper style, no helper getters',on.bar===1&&!/display|visibility/.test(on.style||'')&&on.own===0,{style:on.style,own:on.own});
  ok('the face on the bar stays where it is: its slot is not touched by a refresh',on.sameFace&&on.moves===0,{moves:on.moves,faces:on.faces});
  ok('switches off: the copy is laid out as before and the face travels',off.lazy===false&&off.face===false&&off.seen.length>=3&&off.seen.every(s=>s.display!=='none'&&s.vis==='hidden')&&off.shown===0&&off.stood===0&&off.moves>0,{seen:off.seen.slice(0,1),moves:off.moves});
  console.log('ERRS',JSON.stringify(errs));await b.close();process.exit(bad.length||errs.length?1:0)})().catch(e=>{console.error('FAIL',e);process.exit(1)});
