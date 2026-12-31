/* 476: no style rule asks :has() of body / html any more; the two rules that did (208's tooltip under the try-on box, 457's Manager toast on phones)
   give exactly the same result as with 476 switched off, in each state; the marks follow the page before the next frame. */
const assert=require('node:assert/strict');
const file=require('node:path').resolve(process.argv[2]||'flavius-arena.html');
const {chromium}=require('./_browser');
const T=require('./_wait'),serve=require('../perf95/serve');
(async()=>{const url=await serve(file),b=await chromium.launch();const errors=[];
  const run=async(off,w)=>{const page=await b.newPage({viewport:{width:w,height:800},serviceWorkers:'block'});page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
    await T.boot(page,{seed:476,ls:off?{flavius_has476off:'1'}:{}});await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(page,90000);
    const r=await page.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      const o={on:HAS476.on,args:HAS476.args.map(a=>a.root+':'+a.arg),rules:HAS476.rules};
      /* every rule of every sheet the page lets us read: which still hang :has() on body / html / :root? */
      const left=[];let n=0;const walk=l=>{for(const r of l){if(r.selectorText){n++;if(/(^|[\s,>+~(])(body|html|:root)(?![\w-])[^\s,>+~]*:has\(/.test(r.selectorText))left.push(r.selectorText.slice(0,90))}if(r.cssRules&&r.cssRules.length)walk(r.cssRules)}};
      for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}o.left=left;o.seen=n;
      /* sorted: the order in which custom properties are listed is not part of the style */
      const dump=e=>{const c=getComputedStyle(e),a=[];for(let i=0;i<c.length;i++)a.push(c[i]+':'+c.getPropertyValue(c[i]));return a.sort().join(';')};
      const tick=()=>new Promise(r=>setTimeout(r,0)),mark=()=>document.documentElement.getAttribute('data-has476')||'';
      /* 1 · the card tooltip under the try-on box */
      const tip=document.getElementById('tip');let box=document.getElementById('tryOn');if(!box){box=document.createElement('div');box.id='tryOn';box.className='tryon';box.hidden=true;document.body.appendChild(box)}
      const hid0=tip.hidden;tip.hidden=false;tip.style.display='block';tip.textContent='x';
      box.hidden=true;await tick();o.tipHidden0=getComputedStyle(tip).display;o.d1a=dump(tip);o.m1a=mark();
      box.hidden=false;await tick();o.tipHidden1=getComputedStyle(tip).display;o.d1b=dump(tip);o.m1b=mark();
      /* the mark is right before a frame is painted: asked inside the same frame callback chain */
      box.hidden=true;await new Promise(r=>requestAnimationFrame(()=>{box.hidden=false;Promise.resolve().then(()=>Promise.resolve()).then(()=>{o.sameFrame=getComputedStyle(tip).display;r()})}));
      box.hidden=true;await tick();o.tipHidden2=getComputedStyle(tip).display;o.m1c=mark();tip.style.display='';tip.textContent='';tip.hidden=hid0;
      /* 2 · the Manager toast on a phone: a made-up Manager page with one of the four things the rule names */
      let toast=document.getElementById('mToast');const made=!toast;if(!toast){toast=document.createElement('div');toast.id='mToast';document.body.appendChild(toast)}toast.textContent='Saved.';
      const mb=document.createElement('div');mb.id='mgrBody';document.body.appendChild(mb);await tick();o.d2a=dump(toast);o.m2a=mark();
      const y=document.createElement('div');y.className='y105';mb.appendChild(y);await tick();o.d2b=dump(toast);o.m2b=mark();
      y.className='other';await tick();o.d2c=dump(toast);o.m2c=mark();y.className='w104';await tick();o.d2d=dump(toast);
      mb.remove();await tick();o.d2e=dump(toast);o.m2e=mark();if(made)toast.remove();else toast.textContent='';
      o.fr452=document.documentElement.classList.contains('fr452');o.wide=innerWidth;
      /* 3 · nothing is written while nothing changes */
      let w=0;const mo=new MutationObserver(L=>{w+=L.length});mo.observe(document.documentElement,{attributes:true});const s0=HAS476.syncs;
      for(let i=0;i<5;i++){const d=document.createElement('i');document.body.appendChild(d);await tick();d.remove();await tick()}mo.disconnect();o.idleWrites=w;o.syncs=HAS476.syncs-s0;
      return o});
    await page.close();return r};
  for(const w of [1280,600]){const on=await run(false,w),off=await run(true,w);
    console.log(w,JSON.stringify({args:on.args,rules:on.rules,left:on.left,seen:on.seen,marks:[on.m1a,on.m1b,on.m1c,on.m2a,on.m2b,on.m2c,on.m2e],tip:[on.tipHidden0,on.tipHidden1,on.sameFrame,on.tipHidden2],fr452:on.fr452,syncs:on.syncs,idle:on.idleWrites}));
    assert(on.on&&!off.on,'476 is on, and off with its switch');
    assert(on.args.length>=2&&on.rules>=2,'both rules were found: '+on.args.join(' | '));assert.deepEqual(on.left,[],'no rule asks :has() of body or html');
    assert(off.left.length>=2,'with 476 off the two rules are back ('+off.left.length+')');assert(on.seen>2000,'the sheets could be read ('+on.seen+' rules)');
    assert.deepEqual([on.tipHidden0,on.tipHidden1,on.sameFrame,on.tipHidden2],['block','none','none','block'],'the tooltip hides under the try-on box, also inside one frame');
    for(const k of ['d1a','d1b','d2a','d2b','d2c','d2d','d2e']){const A=on[k].split(';'),B=off[k].split(';'),d=A.filter((x,i)=>x!==B[i]).slice(0,6);assert.deepEqual(d,[],'the same computed style with 476 on and off: '+k+' at '+w+': '+d.join(' ; ')+' / off: '+B.filter((x,i)=>x!==A[i]).slice(0,6).join(' ; '))}
    if(w===600){assert(on.fr452,'the page carries fr452 (the rule needs it)');assert.notEqual(on.d2a,on.d2b,'at phone width the Manager toast rule applies when the page holds .y105');assert.equal(on.d2a,on.d2c,'and not when it does not');assert.equal(on.d2b,on.d2d,'for .w104 too')}
    assert(on.m1a!==on.m1b&&on.m1a===on.m1c&&on.m2a!==on.m2b&&on.m2a===on.m2c&&on.m2a===on.m2e,'the marks follow the page');
    assert.equal(on.idleWrites,0,'no write to <html> while nothing changed');assert(on.syncs>=5,'the page was asked again after each change')}
  assert.deepEqual(errors,[]);console.log('PASS 476 root :has() rules');await b.close();process.exit(0)})().catch(e=>{console.error('FAIL',e.message||e);process.exit(1)});
