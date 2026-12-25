/* online v0.82 (mock, several windows): 🏛 Found your house first (greyed window, need_domus, bad / taken names), the Domus screen
   (4 slots, record, locked name, rank bar with tokens + living counts, patron look), Glory ranks + no demotion, prices by AP + the buy
   confirmation, the flat award × table size in the result line (Custom: no purse), the pre-match room's table note, the guest landing
   (read-only, refusals, guest glows + count, two hours), invites via lobby.accept (room_gone + 👁 Watch, invite.gone), free tickets +
   Flavius's guest pass (only while the purse is thin and a room sells seats; +1 Fame on the Domus record), the patron look saved on the house
   (domus.patron) and drawn on ANOTHER screen from the stands entries, "🎟 Patron of House …" in the stands.
   SHOT=<dir> saves screenshots onl_*.png. */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');(async()=>{const root=path.dirname(path.resolve(process.argv[2])),page=path.basename(process.argv[2]);const SHOT=process.env.SHOT||'';
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'}[ext]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL0='http://127.0.0.1:'+srv.address().port+'/'+page;const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.route(/fonts\./,r=>r.abort());
await ctx.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('flavius_firstrun','shown');localStorage.setItem('flavius_online77','1');localStorage.setItem('flavius_tally102off','1');localStorage.setItem('flavius_onlcd83','0');
  window.T82=[];const iv=setInterval(()=>{if(typeof mToast==='function'){const m=mToast;mToast=function(h){T82.push(String(h));return m.apply(this,arguments)};clearInterval(iv)}},20)});
const errs=[];const pg=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+':'+e.message+' '+(e.stack||'').split('\n')[1]));await p.goto(URL0,{timeout:90000});return p};
const A=await pg('A');await A.evaluate(()=>{for(const k of Object.keys(localStorage))if(/^flavius_onl/.test(k))localStorage.removeItem(k)});await A.reload({timeout:90000});
const B=await pg('B'),C=await pg('C'),F=await pg('F');for(const P of [A,B,C,F])await P.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});
const shot=async(p,n)=>{if(SHOT)await p.screenshot({path:path.join(SHOT,'onl_'+n+'.png')})};
const err=async(p,fn,arg)=>p.evaluate(async([fn,arg])=>{try{await (0,eval)('('+fn+')')(arg);return 'ok'}catch(e){return (e.code||'')+'|'+((e.extra||{}).why||'')+'|'+e.message}},[fn.toString(),arg]);
const miss=[];const ok=(c,m)=>{if(!c)miss.push(m)};
/* pv: poll a read until the state its check needs is there (3 tests at once stretch timers/storage sync); returns the last read */
const pv=async(p,fn,pred,arg,ms=30000)=>{const t0=Date.now();let v;for(;;){v=await p.evaluate(fn,arg).catch(()=>null);if((v!=null&&pred(v))||Date.now()-t0>ms)return v;await p.waitForTimeout(200)}};
/* the mock world is one localStorage item shared by the windows: before another window writes (or reads what was just written), it
   must have the last write — a stale copy would overwrite it (the regression runs 3 tests at once: storage sync stretches too) */
const sync=async(from,...tos)=>{for(const to of tos){const t0=Date.now();while(Date.now()-t0<15000){const v=await from.evaluate(()=>localStorage.getItem('flavius_onlmock'));if(await to.evaluate(v=>localStorage.getItem('flavius_onlmock')===v,v))break;await to.waitForTimeout(100)}}};
/* ── 1. A signs in: the house first ── */
await A.evaluate(async()=>{menuHide();ONL.acct=await NET.req('auth.signin',{name:'Alpha'});onlineOpen('play')});await A.waitForFunction(()=>!!document.querySelector('#onl .dom82-found'),null,{timeout:30000}).catch(()=>{});await A.waitForTimeout(500);
const f1=await A.evaluate(()=>({card:!!document.querySelector('#onl .dom82-found'),grey:document.querySelectorAll('#onl [data-d82]').length,live:document.querySelectorAll('#onl .dom82-grey [data-onl]').length,need:ONL.needDomus}));
ok(f1.card&&f1.grey>5&&!f1.live&&f1.need,'found-your-house card, everything else greyed');await shot(A,'found');
ok(/^need_domus\|/.test(await err(A,o=>NET.req('char.create',o),{name:'Too Soon',cls:'hero'})),'char.create refused without a house');
await A.fill('#dom82Name','ab');await A.click('[data-onl82="found"]');await A.waitForFunction(()=>/3–24/.test(document.querySelector('#onl .onl-err')?.textContent||''),null,{timeout:10300}).catch(()=>{});ok(await A.evaluate(()=>/3–24/.test(document.querySelector('#onl .onl-err')?.textContent||'')),'short name refused');
await A.evaluate(()=>{ONLC.SLOT100.start=4}); /* v1.0: a house of four slots (the pre-v1.0 rule this check needs) */
await A.fill('#dom82Name','Vettii');await A.click('[data-onl82="found"]');await A.waitForFunction(()=>!ONL.needDomus&&ONL.domus&&ONL.domus.name==='Vettii'&&!!document.querySelector('#onl .onl-create'),null,{timeout:20000}).catch(()=>{});
const f2=await A.evaluate(()=>({need:ONL.needDomus,name:ONL.domus&&ONL.domus.name,creator:!!document.querySelector('#onl .onl-create')}));ok(!f2.need&&f2.name==='Vettii'&&f2.creator,'house founded → the creator opens');
/* B: a taken name, then its own */
await sync(A,B);await B.evaluate(async()=>{menuHide();ONL.acct=await NET.req('auth.signin',{name:'Beta'})});
ok(/^name_taken\|/.test(await err(B,o=>NET.req('domus.create',o),{name:'vettii'})),'house names are unique');
await B.evaluate(async()=>{await NET.req('domus.create',{name:'Aemilii'});ONL.char=await NET.req('char.create',{name:'Beta the Bold',cls:'soldier'})});
await sync(B,F);await F.evaluate(async()=>{menuHide();ONL.acct=await NET.req('auth.signin',{name:'Gamma'});await NET.req('domus.create',{name:'House Gammae'});ONL.char=await NET.req('char.create',{name:'Gamma the Swift',cls:'amazonia'})});
/* ── 2. four gladiators, the Domus screen ── */
await sync(F,A);const g4=await A.evaluate(async()=>{const out=[];for(const [n,c] of [['Alpha the Bold','hero'],['Aulus','slave'],['Brutus','veteranus'],['Cato','venatore']])out.push((await NET.req('char.create',{name:n,cls:c})).domus);
  let fifth='';try{await NET.req('char.create',{name:'Decimus',cls:'royalty'})}catch(e){fifth=e.message}return {out,fifth}});
ok(g4.out.every(x=>x)&&/Up to 4/.test(g4.fifth),'four gladiators per house, each carries the house');
ok(/^domus_locked\|/.test(await err(A,o=>NET.req('domus.rename',o),{name:'Nova'})),'a house with gladiators keeps its name');
/* glory: Brutus is a veteran by Glory, Aulus was Gregarius before v0.82 (never demoted) */
await A.evaluate(async()=>{await mockLocked(async()=>{const w=mockLoad();const cs=Object.values(w.chars).filter(c=>c.owner===ONL.acct.id);const by=n=>cs.find(c=>c.name===n);
  Object.assign(by('Brutus'),{glory:350});Object.assign(by('Aulus'),{glory:40,rank:'gregarius',rankK:'gregarius'});mockSave(w)});ONL.newGlad=false;await onlRefresh();ONL.tab='char';onlRedraw()});await A.waitForFunction(()=>document.querySelectorAll('#onl .rb82-tok').length>=4&&!!document.querySelector('#onl .pat82 svg'),null,{timeout:20000}).catch(()=>{});await A.waitForTimeout(300);
const dm=await A.evaluate(()=>{const o=document.getElementById('onl');/* v0.89: the rebuilt Domus (175) */return {rail:[...o.querySelectorAll('.onl-rail button')].map(b=>b.textContent).join('|'),slots:o.querySelectorAll('.gc89-row .gc89:not(.up)').length,empty:o.querySelectorAll('.gc89-row .gc89.empty:not(.up)').length,
  rec:o.querySelector('.db89-rec')?.textContent||'',lock:!o.querySelector('#dom82Ren'),bar:o.querySelectorAll('.rb82-band').length,toks:o.querySelectorAll('.rb82-tok').length,counts:[...o.querySelectorAll('.rb82-n')].map(x=>x.textContent),
  bandTop:o.querySelector('.rb82-band b')?.textContent||'',pat:!!o.querySelector('.pat82 svg'),aulus:ONLC.rankFor(ONL.chars.find(c=>c.name==='Aulus')).k,brutus:ONLC.rankFor(ONL.chars.find(c=>c.name==='Brutus')).k,
  barRight:(()=>{const a=o.querySelector('.rb82').getBoundingClientRect(),m=o.querySelector('.dom82-main').getBoundingClientRect();return a.left>m.left})()}});
ok(/🏛 Domus/.test(dm.rail)&&dm.slots===4&&dm.empty===0,'Domus tab: 4 gladiator slots');ok(/Fame/.test(dm.rec)&&/Ranked/.test(dm.rec)&&/Unranked/.test(dm.rec)&&/\d+ CF/.test(dm.rec)&&dm.lock,'house record + locked name');
ok(dm.bar===8&&/Invictus/.test(dm.bandTop)&&dm.toks===4&&dm.barRight,'rank bar on the right, the top rank at the top, four tokens (v0.83: 8 ranks)');ok(dm.counts.length===8&&dm.counts.some(t=>/[1-9]\d* living/.test(t)),'living counts by rank');
ok(dm.aulus==='gregarius'&&dm.brutus==='veteranus','Glory ranks, never demoted');ok(dm.pat,'patron look');
/* the draft is read the moment the edit stores it (the save clears it 600 ms later — under load the test could read after that) */
await A.evaluate(()=>{const d=document.querySelector('#onl [data-fd89="pat"]')||document.querySelector('details.pat82d');if(d)d.open=true;window.__pat82d=null;const b0=onlPatronPut82;onlPatronPut82=function(p){const r=b0.apply(this,arguments);if(p&&window.__pat82d==null)window.__pat82d=localStorage.getItem('flavius_patron82.'+ONL.acct.id);return r}});await A.selectOption('select[data-pat82="skin"]',{index:3}).catch(()=>{});await A.waitForFunction(()=>window.__pat82d!=null,null,{timeout:10000}).catch(()=>{});ok(await A.evaluate(()=>!!window.__pat82d),'patron draft kept while editing');
await A.waitForFunction(()=>!localStorage.getItem('flavius_patron82.'+ONL.acct.id),null,{timeout:20000}).catch(()=>{});await A.waitForTimeout(300);const pat=await A.evaluate(async()=>({srv:(await NET.req('domus.get',{})).domus.patron,draft:localStorage.getItem('flavius_patron82.'+ONL.acct.id),skin:document.querySelector('select[data-pat82="skin"]').value}));
ok(pat.srv&&pat.srv.skin===pat.skin&&!pat.draft,'patron look saved on the house (domus.patron), the draft cleared');
await A.evaluate(()=>{const e=document.querySelector('.rb82');if(e)e.scrollIntoView()});await shot(A,'domus');
/* phones: the bar is a strip above the slots */
await A.setViewportSize({width:420,height:860});await A.waitForTimeout(400);const ph=await A.evaluate(()=>{const a=document.querySelector('.rb82').getBoundingClientRect(),s=(document.querySelector('#onl .gc89-row')||document.querySelector('.onl-gslots')).getBoundingClientRect();return a.bottom<=s.top+2&&a.width>a.height});
ok(ph,'phone: the rank bar is a strip above the slots');await A.evaluate(()=>{document.querySelector('.rb82').scrollIntoView()});await shot(A,'domus_phone');await A.setViewportSize({width:1300,height:900});
/* ── 3. prices by AP + the confirmation ── */
await A.evaluate(async()=>{await mockLocked(async()=>{const w=mockLoad();const c=w.chars[ONL.char.id];c.wallet=0;w.domus82[c.domus].treasury=100;mockSave(w)}); /* v0.92: the treasury pays */await onlRefresh();ONL.tab='armory';ONL.mkt='a';onlRedraw()});await A.waitForTimeout(300);
/* v0.83: the market board (137) — the tile's title names the AP, the tile shows the price */
const pr=await A.evaluate(()=>{const t=document.querySelector('#onl .mb83-it[data-v="galea"]');return {ocrea:ONLC.priceOf(onlCatalog().ocrea),txt:t?(t.title+' '+t.textContent):'',w1:ONLC.priceOf(onlCatalog().gladius||{kind:'w',lv:1})}});
ok(pr.ocrea===220&&/2 AP/.test(pr.txt)&&/ 30/.test(pr.txt)&&pr.w1===60,'prices by AP and level');
await A.click('#onl [data-onl82="buy"][data-v="galea"]');await A.waitForFunction(()=>/100 → 70/.test(document.querySelector('.ask76bg')?.textContent||''),null,{timeout:10000}).catch(()=>{});const cf=await A.evaluate(()=>document.querySelector('.ask76bg')?.textContent||'');await shot(A,'buy');
await A.click('.ask76bg [data-ask76="1"]');await A.waitForFunction(()=>ONL.domus&&ONL.domus.treasury===70,null,{timeout:20000}).catch(()=>{});const wal=await A.evaluate(()=>ONL.domus.treasury);ok(/30 coin/.test(cf)&&/100 → 70/.test(cf)&&wal===70,'buy confirmation with the price');
/* ── 3b. the Domus (v0.89, 175): what a gladiator wears; off → the shelf; onto another gladiator from the bar ── */
await A.evaluate(()=>{ONL.tab='char';onlRedraw()});await A.waitForFunction(()=>!!document.querySelector('#onl .sc89 [data-d89off^="galea"]'),null,{timeout:20000}).catch(()=>{});await A.waitForTimeout(300);
const ids=await A.evaluate(()=>Object.fromEntries(ONL.chars.map(c=>[c.name,c.id])));
const sr0=await A.evaluate(()=>{const o=document.querySelector('#onl .sc89');return o?{worn:!!o.querySelector('[data-d89off^="galea"]'),txt:o.textContent}:null});
ok(sr0&&sr0.worn&&/Iron Helm/.test(sr0.txt)&&/Alpha the Bold/.test(sr0.txt),'the showcase shows what the active gladiator wears');
await A.click('#onl .sc89 [data-d89off^="galea"]');await A.waitForFunction(()=>!ONL.busy&&(ONL82.dg.gear||[]).some(g=>/^galea/.test(g)),null,{timeout:20000}).catch(()=>{});await A.waitForTimeout(300);
ok(await A.evaluate(id=>(ONL82.dg.gear||[]).some(g=>/^galea/.test(g))&&!mockLoad().chars[id].gear.some(g=>/^galea/.test(g)),ids['Alpha the Bold']),'onto the house shelf');await shot(A,'storeroom');
await A.evaluate(async id=>{await NET.req('char.active',{char:id});await onlRefresh();onlRedraw()},ids['Aulus']);await A.waitForTimeout(300);
await A.evaluate(()=>{const i=(V89D.bar||[]).findIndex(x=>/^galea/.test(x.it));const t=document.querySelector(`#onl [data-p89="${i}"]`);if(t)t.click()});await A.waitForFunction(id=>ONLC.equipOf(mockLoad().chars[id]).some(g=>/^galea/.test(g)),ids['Aulus'],{timeout:20000}).catch(()=>{});
ok(await A.evaluate(id=>ONLC.equipOf(mockLoad().chars[id]).some(g=>/^galea/.test(g)),ids['Aulus']),'move between gladiators (worn by Aulus)');
await A.waitForFunction(()=>{if(ONL.busy)return false;const it=ONLC.equipOf(ONL.char).find(g=>/^galea/.test(g));const b=it&&document.querySelector(`#onl .sc89 [data-d89off="${it}"]`);if(b){b.click();return true}return false},null,{timeout:20000,polling:200}).catch(()=>{});await A.waitForFunction(id=>!ONLC.equipOf(mockLoad().chars[id]).some(g=>/^galea/.test(g)),ids['Aulus'],{timeout:20000}).catch(()=>{});await A.waitForTimeout(400);
ok(await A.evaluate(id=>!ONLC.equipOf(mockLoad().chars[id]).some(g=>/^galea/.test(g)),ids['Aulus']),'taken off: left at home');
await A.evaluate(async id=>{await NET.req('char.active',{char:id});await onlRefresh();onlRedraw()},ids['Alpha the Bold']);await A.waitForTimeout(300);
/* ── 4. a Ranked bout with two lanistas: half the award; the room note ── */
const R1=await A.evaluate(async()=>{const L=await NET.req('lobby.create',{ev:'democritus',loc:6,ranked:true,cry:false});return L.id});
await sync(A,B);await B.evaluate(async id=>{await NET.req('lobby.join',{id})},R1);await B.evaluate(()=>NET.req('ping'));await sync(B,A);await A.evaluate(async()=>{ONL.lobbies=await NET.req('lobby.list');ONL.tab='play';onlRedraw()});await A.waitForTimeout(300);
await A.evaluate(()=>{ONL.tab='char';onlRedraw()});
const lk=await pv(A,()=>{onlRedraw();return [...document.querySelectorAll('#onl .gc89')].filter(b=>b.querySelector('.lk89t')).map(b=>b.textContent).join('|')},v=>/Alpha the Bold/.test(v));ok(/Alpha the Bold/.test(lk),'a seated gladiator is locked in the Domus');
ok(/^in_match\|/.test(await err(A,o=>NET.req('domus.dress',o),{char:ids['Alpha the Bold'],equip:[]})),'server-side lock for dressing (in a match)');
ok(/^in_match\|/.test(await err(A,o=>NET.req('domus.equip',o),{char:ids['Alpha the Bold'],item:'galea',on:true})),'server-side lock (in a match)');
await A.evaluate(()=>{ONL.tab='play';onlRedraw()});
const note=await pv(A,()=>document.querySelector('#onlRoom80 .tbl82')?.textContent||'',v=>/2 lanistas: half rewards · seat 4 for the full purse/.test(v));ok(/2 lanistas: half rewards · seat 4 for the full purse/.test(note),'room: table-size note');await shot(A,'room');
const st=await A.evaluate(async id=>{/* the bout is reported by hand below: A's window must not walk into it on the start push (116 auto-enter) */ONL.entered[id]=1;ONLC.SEAT_RND100=false;/* v1.0 batch B deals Ranked seats at random; this test reports a fixed table */const L=await NET.req('lobby.start',{id});onlPre82(L);const t=L.players.map((p,i)=>({seat:i,won:i===0,place:i?2:1,f:i?5:20,coin:40,survives:true}));ONL82._t=t;return t},R1);
await sync(A,B);await B.evaluate(async([id,t])=>{await NET.req('match.result',{id,table:t,hash:'h'})},[R1,st]);await sync(B,A);
const rA=await A.evaluate(async id=>{const r=await NET.req('match.result',{id,table:ONL82._t,hash:'h'});T82.length=0;onlSettled(r);/* the line comes 2.5 s after the result: poll for it */for(let i=0;i<200&&!T82.some(t=>/lifetime CF/.test(t));i++)await new Promise(x=>setTimeout(x,100));await new Promise(x=>setTimeout(x,200));return {pay:r.out&&r.out.pay,award:r.out&&r.out.award,f:r.out&&r.out.factor,toast:T82.join(' ')}},R1);
ok(rA.award===Math.round(36*0.5)&&rA.pay===0&&rA.f===0.5&&new RegExp('\\+'+rA.award+' coin').test(rA.toast.replace(/<[^>]+>/g,''))&&/win \+50%/.test(rA.toast)&&/×½ table/.test(rA.toast),'award × table shown (v0.92: all of it to the house treasury)');
const cu=await A.evaluate(async()=>{ONL82.pre={ranked:false};T82.length=0;onlSettled({char:ONL.char,out:{pay:0,cf:9,glory:4.5,factor:0.5}});/* the line comes 2.5 s after the result: poll for it */for(let i=0;i<200&&!T82.some(t=>/lifetime CF/.test(t));i++)await new Promise(x=>setTimeout(x,100));await new Promise(x=>setTimeout(x,200));return T82.join(' ')});ok(/Custom bout — no purse/.test(cu)&&!/carried/.test(cu),'Custom: no purse');
const hd=await A.evaluate(async()=>(await NET.req('domus.get',{})).domus);ok(hd.bouts===1&&hd.wins===1&&hd.survived===1&&hd.lifeCF===20,'the house record follows the result');
/* ── 5. the guest ── */
await sync(A,C);await C.evaluate(async()=>{localStorage.removeItem('flavius_onlacct');menuHide();onlineOpen('play')});await C.waitForFunction(()=>!!document.querySelector('#onl [data-onl82="guest"]'),null,{timeout:20000}).catch(()=>{});ok(await C.evaluate(()=>!!document.querySelector('#onl [data-onl82="guest"]')),'sign-in card offers Watch as a guest');
await C.click('#onl [data-onl82="guest"]');await C.waitForFunction(()=>!!document.querySelector('#onl .g82card')&&!!(document.querySelector('#onl #g82left')||{}).textContent,null,{timeout:20000}).catch(()=>{});await C.waitForTimeout(300);
const gl=await C.evaluate(()=>{const o=document.getElementById('onl');return {g:ONL.acct&&ONL.acct.guest,id:ONL.acct&&ONL.acct.id,tabs:[...o.querySelectorAll('.onl-rail [data-onl="tab"]')].map(b=>b.dataset.v),quick:o.querySelectorAll('[data-onl="quick"]').length,gq:o.querySelectorAll('[data-g82="quick"]').length,card:!!o.querySelector('.g82card'),left:(o.querySelector('#g82left')||{}).textContent||''}});
ok(gl.g&&/^guest-g[a-z0-9]{8,}/.test(gl.id)&&gl.tabs.join()==='play,lobby,auction,season,hall,prof' /* v0.84: guests read the auction too; v0.89: Profile (sign-in note + Find by FID); v1.0: no Wagers tab; Spectate → Lobby Browser · Live matches, + 🏆 Season */&&!gl.quick&&gl.gq>0&&gl.card&&/h|min/.test(gl.left),'guest landing, read-only');await shot(C,'guest');
await C.click('#onl [data-g82="quick"]',{force:true});ok(await pv(C,()=>T82.some(t=>/Sign in to fight/.test(t)),x=>x),'a guest control says Sign in to …');
ok(/^guest\|\|Sign in to speak in the Forum/.test(await err(C,o=>NET.req('forum.say',o),{q:'ave'})),'server-side refusal for guests');
ok(Array.isArray(await C.evaluate(()=>NET.req('lobby.list'))),'guests read the lobby list');
await C.evaluate(()=>NET.req('auth.guest',{tz:'Europe/Rome'}));await sync(C,A);
const hereA=await A.evaluate(async()=>{await NET.req('hello',{all:1});await new Promise(r=>setTimeout(r,100));ONL.tab='play';onlRedraw();let e1='';try{onlHTML()}catch(e){e1=e.message+e.stack}return {e1,onl:!!document.getElementById('onl'),tab:ONL.tab,h:ONLF.here,cap:onlCap80().replace(/<[^>]*>/g,''),dots:(onlDots80(1).match(/omap-dot g82/g)||[]).length}});
ok(hereA.h.guests>=1&&/1 guest/.test(hereA.cap)&&hereA.dots>=1,'guests counted apart, their own glow');
const exp=await C.evaluate(async()=>{const G=JSON.parse(localStorage.getItem('flavius_onlmock_guests82'));G[ONL.acct.id].first=Date.now()-3*3600e3;localStorage.setItem('flavius_onlmock_guests82',JSON.stringify(G));
  try{await NET.req('hello',{all:1});return 'no'}catch(e){return e.code}});ok(exp==='guest_expired','two hours, then sign in');
await C.evaluate(async()=>{const G=JSON.parse(localStorage.getItem('flavius_onlmock_guests82'));G[ONL.acct.id].first=Date.now();localStorage.setItem('flavius_onlmock_guests82',JSON.stringify(G))});
/* ── 6. invitations die with the room ── */
const inv=await A.evaluate(async()=>{const L=await NET.req('lobby.create',{ev:'cassian',loc:3,ranked:false,cry:false});ONL.lobbies=await NET.req('lobby.list');return L.id});
await sync(A,B);await B.evaluate(()=>{onlineOpen('play')});await B.waitForFunction(()=>!!document.querySelector('#onl .onl-main'),null,{timeout:30000}).catch(()=>{});await B.waitForTimeout(500);
await A.evaluate(async([id,to])=>{await NET.req('lobby.invite',{id,to})},[inv,await B.evaluate(()=>ONL.acct.id)]);
const iv1=await pv(B,id=>({has:ONL81.invRooms.has(id),dom:ONL82.dom[Object.keys(ONL82.dom).find(k=>ONL82.dom[k]==='Vettii')]==='Vettii',pop:document.querySelector('.inv80bg')?.textContent||''}),v=>v.has&&/House Vettii/.test(v.pop),inv);
ok(iv1.has&&/House Vettii/.test(iv1.pop),'invite arrives with the inviter’s house');await shot(B,'invite');
await A.evaluate(async id=>{await NET.req('lobby.leave',{id})},inv);await sync(A,B);await B.waitForFunction(id=>!ONL81.invRooms.has(id)&&!document.querySelector('.inv80bg'),inv,{timeout:20000}).catch(()=>{});
ok(await B.evaluate(id=>!ONL81.invRooms.has(id)&&!document.querySelector('.inv80bg'),inv),'invite.gone removes the invitation');
ok(/^room_gone\|/.test(await err(B,id=>NET.req('lobby.accept',{id}),inv)),'accept a closed room → room_gone');
/* started room: 👁 Watch */
const inv2=await A.evaluate(async()=>(await NET.req('lobby.create',{ev:'egidious',loc:2,ranked:false,cry:false})).id);
await A.evaluate(async([id,to])=>{await mockLocked(async()=>{const w=mockLoad();const me=w.accounts[ONL.acct.id];for(const k of Object.keys(me))if(/^iv/.test(k))delete me[k];mockSave(w)});await NET.req('lobby.invite',{id,to})},[inv2,await B.evaluate(()=>ONL.acct.id)]);await B.waitForTimeout(1200);
await B.evaluate(()=>{for(const p of document.querySelectorAll('.inv80bg'))p.remove()});
await A.evaluate(id=>mockLocked(async()=>{const w=mockLoad();w.lobbies[id].status='live';w.lobbies[id].started=Date.now();mockSave(w)}),inv2);await sync(A,B);
const lj=await err(B,id=>NET.req('lobby.join',{id}),inv2);
ok(/^room_gone\|.*started/.test(lj)&&await pv(B,()=>!!document.querySelector('.dead81bg [data-onl81="dwatch"]'),x=>x),'a started room offers 👁 Watch');
await B.evaluate(()=>{for(const p of document.querySelectorAll('.dead81bg'))p.remove()});
await sync(B,A);const R3=await A.evaluate(async()=>{await mockLocked(async()=>{const w=mockLoad();const L=Object.values(w.lobbies).find(x=>x.status==='live'&&x.ev==='egidious');L.status='done';mockSave(w)});return (await NET.req('lobby.create',{ev:'democritus',loc:4,ranked:false,cry:false})).id});
await sync(A,B);ok(/^no_invite\|/.test(await err(B,id=>NET.req('lobby.accept',{id}),R3)),'no invitation → no_invite');
/* ── 7. free tickets + the guest pass ── */
const R4=await A.evaluate(async()=>{const L=(ONL.lobbies=await NET.req('lobby.list')).find(x=>x.ev==='democritus'&&x.loc===4);await NET.req('lobby.set',{id:L.id,free:1});return L.id});
const lb=await A.evaluate(async id=>{const r=(await NET.req('lobby.list')).find(x=>x.id===id);return {free:r.free,ticket:r.ticket}},R4);ok(lb.free&&!lb.ticket,'host sets free tickets');
const fsel=await A.evaluate(async()=>{ONL.lobbies=await NET.req('lobby.list');ONL.tab='play';let v='';for(const t0=Date.now();Date.now()-t0<30000&&v!=='free';){onlRedraw();await new Promise(r=>setTimeout(r,300));const s=document.querySelector('#onlRoom80 select[data-onlrs="ticket"]');v=s?s.value:''}return v});ok(fsel==='free','the host’s ticket select reads free');
await sync(A,F);await F.evaluate(async id=>{await NET.req('lobby.join',{id})},R4);await sync(F,B);
await B.evaluate(async()=>{await mockLocked(async()=>{const w=mockLoad();w.domus82[w.accounts[ONL.acct.id].domus].treasury=30;mockSave(w)}); /* v0.92: the treasury decides */await onlRefresh();ONL.tab='play';onlRedraw()});await B.waitForFunction(()=>!document.getElementById('pass82'),null,{timeout:10300}).catch(()=>{});
ok(await B.evaluate(()=>!document.getElementById('pass82')),'no pass while the treasury is full');
await B.evaluate(async()=>{await mockLocked(async()=>{const w=mockLoad();w.domus82[w.accounts[ONL.acct.id].domus].treasury=8;mockSave(w)});await onlRefresh();onlRedraw()});await sync(B,A,C,F);
const ps=await pv(B,()=>document.getElementById('pass82')?.textContent||'',v=>/guest pass/.test(v)&&/Democritus|democritus/i.test(v));ok(/guest pass/.test(ps)&&/Democritus|democritus/i.test(ps),'pass card names the room');await shot(B,'pass');
await B.evaluate(()=>NET.req('domus.patron',{look:{skin:'#8d5524',robe:'#123456',c1:'#112233',c2:'#445566',hat:'pileus'}}));
await B.click('#pass82 [data-onl82="pass"]');await B.waitForFunction(()=>!document.getElementById('pass82'),null,{timeout:20000}).catch(()=>{});await B.waitForTimeout(300);
const tk=await B.evaluate(id=>{const w=mockLoad();const L=w.lobbies[id];const t=(L.stands||[]).find(s=>s.id===ONL.acct.id);return {t,wal:(w.domus82[w.accounts[ONL.acct.id].domus]||{}).treasury|0,card:!!document.getElementById('pass82')}},R4);
ok(tk.t&&tk.t.pass&&tk.t.paid===0&&tk.wal===8&&!tk.card&&tk.t.domus==='Aemilii'&&tk.t.patron&&tk.t.patron.robe==='#123456','one tap → a free seat (house + patron on the entry); the card is gone');
ok(/One guest pass a day/.test(await err(B,id=>NET.req('lobby.pass',{id}),R4)),'once a day');
/* a free ticket for another lanista */
const C2=await pg('D');await sync(B,C2);await C2.evaluate(async()=>{menuHide();ONL.acct=await NET.req('auth.signin',{name:'Delta'});await NET.req('domus.create',{name:'Domus Delta'});ONL.char=await NET.req('char.create',{name:'Delta the Bold',cls:'royalty'})});
const ft=await C2.evaluate(async id=>{const r=await NET.req('lobby.ticket',{id});return {paid:(r.lobby.stands||[]).find(s=>s.id===ONL.acct.id).paid,wal:r.char.wallet}},R4);ok(ft.paid===0&&ft.wal===0,'free ticket');
/* ── 8. the horns: patrons in the stands; the pass pays Fame ── */
await sync(C2,F);await F.evaluate(()=>NET.req('ping'));await sync(F,B);await B.evaluate(()=>NET.req('ping'));await sync(B,A);
await A.evaluate(async id=>{ONL.lobbies=await NET.req('lobby.list');const L=await NET.req('lobby.start',{id});onlEnter(L)},R4);await A.waitForFunction(()=>typeof S!=='undefined'&&S&&S.onl&&(S.spect||[]).filter(s=>s.ticket).length>=2,null,{timeout:60000}).catch(()=>{});
const sp=await pv(A,()=>(S.spect||[]).filter(s=>s.ticket).map(s=>({n:s.name,c:!!s.cush82,robe:s.look&&s.look.robe,cu:s.cush82&&s.cush82[0]})),v=>v.length===2&&v.every(s=>s.c)&&v.some(s=>s.n==='🎟 Patron of House Aemilii'&&s.robe==='#123456'));
ok(sp.some(s=>s.n==='🎟 Patron of House Aemilii'&&s.robe==='#123456'&&s.cu==='#112233'),'another screen draws the patron the house chose');
ok(sp.length===2&&sp.some(s=>s.n==='🎟 Patron of House Aemilii')&&sp.some(s=>s.n==='🎟 Patron of Domus Delta')&&sp.every(s=>s.c),'"🎟 Patron of House …" in the stands with a cushion');
await A.evaluate(()=>{if(CUR_MODAL)CUR_MODAL.done(null);try{sideTab('stands')}catch(e){}});await A.waitForFunction(()=>/Patron of House Aemilii/.test((document.getElementById('standsPane')||document.body).textContent),null,{timeout:10900}).catch(()=>{});
ok(await A.evaluate(()=>/Patron of House Aemilii/.test((document.getElementById('standsPane')||document.body).textContent)),'the Stands tab names the patron');await shot(A,'stands');
const tb=await A.evaluate(id=>{const w=mockLoad();const L=w.lobbies[id];return L.players.map((p,i)=>({seat:i,won:i===0,place:i?2:1,f:i?3:9,coin:0,survives:true}))},R4);
await sync(A,F);for(const p of [A,F]){await p.evaluate(async([id,t])=>{await NET.req('match.result',{id,table:t,hash:'z'})},[R4,tb]);await sync(p,p===A?F:B)}
const fame=await pv(B,async()=>(await NET.req('domus.get',{})).domus.fame,v=>v===1);ok(fame===1,'sitting through the match on the pass: +1 Fame');
const frec=await B.evaluate(async()=>{await onlRefresh();ONL82.dgAt=0;ONL.tab='char';onlRedraw();for(let i=0;i<200&&!/✦ 1/.test(document.querySelector('#onl .db89-rec')?.textContent||'');i++)await new Promise(r=>setTimeout(r,100));return document.querySelector('#onl .db89-rec')?.textContent||''});
ok(/Fame/.test(frec)&&/✦ 1/.test(frec),'the Domus record shows the Fame');
console.log(JSON.stringify({f1,f2,g4,dm,pr,note,rA,gl,hereA,iv1:{has:iv1.has,pop:iv1.pop.slice(0,80)},lj,ps:ps.slice(0,120),tk,ft,sp,fame}));
console.log('MISS',miss);console.log('ERRS',errs);await b.close();srv.close();process.exit(miss.length||errs.length?1:0)})();
