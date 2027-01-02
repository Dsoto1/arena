/* tpanels469 — 469 makes a panel refresh cheaper and changes no look: the same computed styles in every panel with and without it, no rule lost, the mark
   stays while a panel is written, the patched command bar equals one built anew, a person's own turn is never patched, the kill switch works. */
const {chromium}=require('./_browser'),T=require('./_wait');const {pathToFileURL}=require('url'),path=require('path');
(async()=>{const page=process.argv[2]||'flavius-arena.html',url=/^https?:/.test(page)?page:pathToFileURL(path.resolve(page)).href;const b=await chromium.launch();const errs=[],bad=[];
  const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+JSON.stringify(x).slice(0,400):''));if(!c)bad.push(n)};
  const open=async(off,w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(e.message));
    await T.boot(p,{seed:1,ls:{flavius_tok93auto:'0',...(off?{flavius_panels469off:'1'}:{})}});await p.goto(url);await T.ready(p,60000);
    await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
    await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;menuHide();
      startEvent({ev:'familia',loc:6,seed:437,order:[0,1,2,3],opts:{spect:0,mods:false},seats:['hero','soldier','royalty','venatore'].map((cls,i)=>({cls,cpu:i>0,team:i%2?'B':'A'}))});
      for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,60));if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null);else if(S.phase!=='setup'&&!cur().cpu&&i>25)break}
      for(let i=0;i<3;i++){render();await __W.frames(4)}});return {c,p}};
  const look=p=>p.evaluate(()=>{const o=[];for(const id of [...P95_IDS,'actions']){const root=document.getElementById(id);if(!root)continue;let i=0;for(const e of [root,...root.querySelectorAll('*')]){
    for(const ps of ['','::before','::after']){const c=getComputedStyle(e,ps||undefined);if(ps&&c.content==='none')continue;let t='';for(const k of c)if(!k.startsWith('--'))t+=k+':'+c.getPropertyValue(k).replace(/blob:[^")]+/g,'blob')+';';o.push([id+' '+i+' '+e.tagName+'.'+(e.getAttribute('class')||'')+ps,t])}i++}}return o});
  /* card pictures are drawn in the background: compare the two pages once neither changes any more */
  const settled=async p=>{let a=await look(p);for(let i=0;i<25;i++){await p.evaluate(async()=>{render();await __W.frames(6)});const z=await look(p);if(JSON.stringify(a)===JSON.stringify(z))break;a=z}return a};
  for(const [w,h] of [[1440,900],[390,844]]){const A=await open(true,w,h),B=await open(false,w,h);const a=await settled(A.p),z=await settled(B.p);let n=0,first='';
    for(let i=0;i<Math.max(a.length,z.length);i++)if(!a[i]||!z[i]||a[i][0]!==z[i][0]||a[i][1]!==z[i][1]){n++;if(!first)first=(a[i]||z[i])[0]+(a[i]&&z[i]?' '+a[i][1].split(';').filter((x,k)=>x!==z[i][1].split(';')[k]).slice(0,3).join('|'):' only in one')}
    ok(w+' · every computed style is the same',n===0&&a.length>150,{elements:a.length,differ:n,first});
    if(w===1440){ok('the kill switch leaves the sheets alone',await A.p.evaluate(()=>!P469.on&&P469.rules===0&&!document.querySelector('[data-p469]')));
      const s=await B.p.evaluate(()=>({on:P469.on,rules:P469.rules,failed:P469.failed}));ok('rules rewritten, none failed',s.on&&s.rules>200&&!s.failed.length,s);
      ok('while a panel is written the visible one keeps its mark and its look',await B.p.evaluate(()=>{const live=document.getElementById('board'),want=getComputedStyle(live).backgroundImage;let r=null;
        p95Patch(['board'],function(){r=[live.id,live.dataset.p469,getComputedStyle(live).backgroundImage===want];0},window,[]);render();return r&&r[1]==='board'&&r[2]}));
      ok('a person’s own turn: the bar is not patched',await B.p.evaluate(()=>{const n=P469.patched+P469.whole;render();return P469.patched+P469.whole===n}));
      const bar=await B.p.evaluate(async()=>{const me=cur(),was=me.cpu;me.cpu=true;const clean=()=>{const c=document.getElementById('actions').cloneNode(true);const e=[c,...c.querySelectorAll('*')];for(const x of e)for(const n of [...x.getAttributeNames()])if(/^(data-|aria-label$|style$)/.test(n))x.removeAttribute(n);return c.outerHTML};
          const t0=P469.patched;for(let i=0;i<4;i++){P95.last=0;render();await __W.frames(2)}const patched=P469.patched-t0,a=clean(),el=document.getElementById('actions').firstElementChild;P95.last=0;render();const kept=document.getElementById('actions').firstElementChild===el;
          const n0=P95.noPatch;P95.noPatch=true;P95.last=0;render();await __W.frames(2);const z=clean();P95.noPatch=n0;me.cpu=was;render();return {patched,kept,same:a===z,ids:document.querySelectorAll('#actions').length,a:a===z?0:a.slice(0,300),z:a===z?0:z.slice(0,300)}});
      ok('a computer’s turn: the bar is patched in place and equals one built anew',bar.patched>0&&bar.kept&&bar.same&&bar.ids===1,bar)}
    await A.c.close();await B.c.close()}
  await b.close();console.log('ERRS',JSON.stringify(errs.concat(bad)));process.exit(errs.length||bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
