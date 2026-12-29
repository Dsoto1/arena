/* 470-weektasks.js — Weekly tasks on Your ludus as Astra drew them (A20-tasks; his "Build all three", 2026-12-29).
   Works on 294's finished parchment (lu100Desk): the rows, their buttons, ✕, letters, the done fold and every count stay the game's own (270, 88 …).
   1. THE BOUTS ARE IN THE LIST, one line each in running order: his face, name and freshness + Armory, or "Pick a fighter" (opens that bout).
      REPLACES the lineup box under the tasks (442, v1.18).
   2. TWO GROUPS: "Before the games" (cannot wait) and "Worth doing" (the rest).
   3. NOTHING HIDDEN: each thing an advisor wants is its own line. REPLACES the one row per advisor (319 M40, v1.01: "Doctore — 2 things").
   4. A short word on what is lost, where the row does not say it itself.
   5. A CLEAR END: what is still open, or, with nothing urgent left, End the week (17's own button, all its warnings).
   6. The parchment grows with its list; the page scrolls, not the parchment. REPLACES the inner scroll of v1.0.
   No new rule, reward, number or save field. Not in the Manager lesson. Kill switch: localStorage flavius_tasks470off=1. Test ttasks470. */
const Tasks470=(()=>{
  let off=false;try{off=localStorage.getItem('flavius_tasks470off')==='1'}catch(e){}
  const T={on:!off};if(off||typeof lu100Desk!=='function'||typeof r101Group!=='function')return T;
  const live=w=>T.on&&!!w&&!w.dead&&!w.tutorial&&!MGR.view;
  /* 3 · one line a thing */
  {const base=r101Group;r101Group=function(rows){try{if(live(W_()))return rows}catch(e){}return base.apply(this,arguments)}}

  const svg=(d,c)=>`<svg class="${c||'g470'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const P={shield:'M4 5l8-2 8 2v6c0 5-3 8-8 11-5-3-8-6-8-11zM12 3v19',swords:'M4 3l4 1 12 12-3 3L5 7zM14 20l7-7m-3 5 3 3M20 3l-4 1-4 4m-3 3-5 5 3 3 5-5M3 13l7 7m-4-2-3 3',cross:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    hours:'M6 3h12M6 21h12M7 3c0 5 3 6 5 9 2-3 5-4 5-9M7 21c0-5 3-6 5-9 2 3 5 4 5 9M10 18h4',lock:'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',scroll:'M7 3h12v13M7 3a2 2 0 0 0-2 2v3h4V5a2 2 0 0 0-2-2zM9 8v11a2 2 0 0 1-4 0v-1M7 21h12a2 2 0 0 0 2-2v-1H9M12 8h4m-4 4h4',
    recruit:'M10 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8zM3 21a7 7 0 0 1 14 0M19 8v6m-3-3h6',scales:'M12 3v18M7 21h10M4 7h16M4 7l-3 7h6zM20 7l-3 7h6z',letter:'M3 6h18v13H3zM3 7l9 7 9-7',star:'M12 3l3 6 6 1-5 4 2 7-6-4-6 4 2-7-5-4 6-1z',
    hammer:'M4 8l5-5 5 5-3 3-2-2-2 2zM10 10l10 10',cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',voice:'M3 9h6l11-5v16L9 15H3zM5 15l2 6h3',temple:'M3 21h18M5 18h14M6 15V9m4 6V9m4 6V9m4 6V9M2 7h20L12 2z',
    coin:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 7v10M9 9h5a2 2 0 0 1 0 3h-4a2 2 0 0 0 0 3h5',cal:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4'};
  const MARK={'⚔':'swords','⚕':'cross','🛏':'cross','🦿':'cross','🏋':'swords','⏳':'hours','🔒':'lock','📜':'scroll','🤝':'recruit','⚖':'scales','⭐':'star','🩹':'hammer','🛡':'shield','🎓':'cap','🗣':'voice','🧭':'temple','🏛':'temple','💰':'coin','✉':'letter','📬':'letter'};
  const bare=s=>String(s||'').replace(/\uFE0F/g,'').trim();
  const laurel='<svg class="wr470" viewBox="0 0 100 90" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>{const a=(105+i*23)*Math.PI/180,x=50+36*Math.cos(a),y=44+36*Math.sin(a),t=105+i*23;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="3.6" transform="rotate(${t+70} ${x.toFixed(1)} ${y.toFixed(1)})"/><ellipse cx="${(100-x).toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="3.6" transform="rotate(${-(t+70)} ${(100-x).toFixed(1)} ${y.toFixed(1)})"/>`}).join('')+'<path d="M36 45l10 10 20-22"/></svg>';

  /* 1 · the bouts: every booking of his, in the week's running order */
  function bouts(w,pm){const n=w.night;if(!n||n.bye||n.selfBye||!n.bouts||!n.bouts.length)return [];
    const mine=new Map(rosterOf(pm).map(g=>[g.id,g])),day=LU100_DAY(),tier=LU100_TIER();
    return (typeof any100Seq==='function'?any100Seq(n):n.bouts.map((b,i)=>i)).map(i=>{const b=n.bouts[i];
      return {i,b,day:b.tier==='spc100'&&typeof any100DayShort==='function'?any100DayShort(b):day[b.tier]||'',name:tier[b.tier]||(typeof mw105Lab==='function'&&mw105Lab(b))||'',own:(b.ents||[]).map(x=>mine.get(x)).filter(Boolean)}})}
  function boutRow(x,g,again,can){const {i,b}=x,band=g?fatBand90(gFat(g)):'',F=g&&FB90_TXT()[band];
    const label=`${x.day} ${x.name}`.trim(),who=g?` data-who442="${esc(g.id)}"`:'';
    const when=`<button class="wh470" type="button" data-room442="night"${who} data-bout442="${i}" aria-label="${esc(_T('Open Match Week')+' · '+label+(g?' · '+g.name:''))}"${again?' data-again470="1"':''}><em>${esc(x.day)}</em><b>${esc(x.name)}</b></button>`;
    const man=g?`<button class="man470" type="button" data-room442="roster"${who} aria-label="${esc(g.name)} · ${esc(_T('Roster'))}"><span class="face470" aria-hidden="true">${gArt(g,'xs')}</span><span class="nm470"><b>${esc(g.name)}</b><small class="${g.inj?'worn':band}" title="${esc(F[1])}">${g.inj?_T('Hurt'):esc(F[0])}${!g.inj&&band==='worn'?' · '+_T('−1 movement'):''}</small></span></button>`
      :`<span class="man470 none"><span class="face470" aria-hidden="true">${svg(P.shield)}</span><i>${b.done?_T('No fighter'):_T('Open slot')}</i></span>`;
    const act=b.done?`<span class="ok470">✓ ${_T('Fought')}</span>`:g?`<button class="go470 quiet" type="button" data-room442="armory"${who} aria-label="${esc(g.name)} · ${esc(_T('Armory'))}">${_T('Armory')}</button>`
      :can?`<button class="go470" type="button" data-room442="night" data-bout442="${i}" aria-label="${esc(_T('Pick a fighter')+' · '+label)}">${_T('Pick a fighter')} <span aria-hidden="true">›</span></button>`:'';
    return `<div class="bo470${g&&!b.done&&(g.inj||band==='worn')?' warn':''}${b.done?' done':''}">${when}${man}${act}</div>`}
  const table=(B,can)=>`<div class="bt470" role="group" aria-label="${esc(_T('Match Week'))}">${B.map(x=>x.own.length?x.own.map((g,k)=>boutRow(x,g,k>0,can)).join(''):boutRow(x,null,false,can)).join('')}</div>`;

  /* 4 · what skipping costs, for the checklist's own rows that do not say it */
  const LOSS=()=>({'🏋':_T('Choose this week’s regime.'),'⏳':_T('Spend them before the week ends.'),'🔒':_T('They only count once locked in.'),'⚕':_T('Still untreated.'),'📜':_T('Renew to keep them.')});
  const head=(t,n)=>`<div class="hd470"><h3>${t}</h3><i></i><span>${n}</span></div>`;

  function finish(o){const end=c=>`<button class="end470${c||''}" type="button" data-mg="endask">${_T('End the week')} <span aria-hidden="true">→</span></button>`;
    if(!o.open){
      if(o.ready)return `<div class="fin470 big">${laurel}<b>${o.games?_T('The games are fought.'):_T('Nothing waits for you.')}</b><span>${_T('Your school is ready for next week.')}</span>${end()}</div>`;
      return `<div class="fin470 big low">${laurel}<b>${_T('Ready for the games.')}</b><span>${o.slots?_T`${o.slots} bout${o.slots===1?'':'s'} without a fighter of yours.`:_T('Every task is done.')}</span><button class="end470" type="button" data-mg="tab" data-id="night">${_T('Open Match Week')} <span aria-hidden="true">→</span></button></div>`}
    if(o.ready&&!o.urgent)return `<div class="fin470"><b>${svg(P.cal)}${_T('Nothing urgent is left.')}</b>${end(' small')}</div>`;
    const L=[];if(o.decide)L.push(_T`${o.decide} decision${o.decide===1?'':'s'} due`);if(o.slots)L.push(_T`${o.slots} bout${o.slots===1?'':'s'} open`);if(!L.length)L.push(_T`${o.open} task${o.open===1?'':'s'} open`);
    return `<div class="fin470"><b>${svg(P.cal)}${L.join(' · ')}</b><span>${o.decide?_T('Decide before the week ends.'):o.slots?_T('Enter more fighters or leave these slots open.'):''}</span></div>`}

  function dress(D,w,pm){
    const tw=D.querySelector('.lu100tl>.dk99tw'),sc=D.querySelector('.lu100tl');if(!tw||!sc)return;
    const data=new Map(deskItems99().filter(r=>r.sec==='week'&&!r.done).map(r=>[r.key||'',r])),loss=LOSS();
    const B=bouts(w,pm),fought=!B.length||B.every(x=>x.b.done),can=typeof st105Can!=='function'||st105Can(w,pm);
    const slots=can?B.filter(x=>!x.b.done&&!x.own.length).length:0;
    const top=[],mid=[],rest=[];let decide=0;
    for(const row of [...tw.querySelectorAll(':scope>.dk99row')]){const r=data.get(row.dataset.dk99||''),ic=row.querySelector(':scope>.ic'),em=bare(ic&&ic.textContent),tier=+row.dataset.tier||5;
      if(ic){ic.innerHTML=`<span class="em470">${esc(ic.textContent)}</span>${MARK[em]?svg(P[MARK[em]]):''}`;ic.classList.toggle('plain470',!MARK[em])}
      const tl=row.querySelector(':scope>.tx>.tl');if(tl&&loss[em]&&(!r||r.src==='ck')&&!tl.querySelector('.q'))tl.insertAdjacentHTML('beforeend',` <span class="q"><i>· </i>${loss[em]}</span>`);
      const bt=[...row.querySelectorAll(':scope>.dk99b .btn')];if(bt.length>1||(bt[0]&&bt[0].textContent.length>22))row.classList.add('two470'); /* two buttons or a long one: under the text on a phone */
      const now=!!(r&&r.due&&r.due.c==='now'),dec=!!(r&&r.decide),urgent=tier<=2||now||!!(r&&r.req)||!!row.querySelector('[data-wq109="go|classic"]'); /* the Winter Classic must be answered before the week ends */
      if(dec&&now)decide++;
      if(!urgent)rest.push(row);else if(dec||tier===1||(r&&r.src==='mail'))top.push(row);else mid.push(row)}
    const urgent=top.length+mid.length,open=urgent+rest.length;
    D.classList.add('tk470');for(const x of sc.querySelectorAll(':scope>.lu100clear,:scope>.slate442'))x.remove();
    const f=document.createDocumentFragment(),add=h=>f.appendChild(lu100Tpl(h).content),group=rows=>{const d=document.createElement('div');d.className='dk99tw';for(const r of rows)d.appendChild(r);if(rows.length)f.appendChild(d)};
    const showB=B.length&&!(fought&&!open);
    if(urgent||showB){const own=B.filter(x=>x.own.length).length;
      add(head(fought?_T('Before the week ends'):_T('Before the games'),decide?_T`${decide} decision${decide===1?'':'s'} due`:showB?_T`${own} of ${B.length} entered`:_T`${urgent} to do`));
      group(top);if(showB)add(table(B,can));group(mid)}
    if(rest.length){add(head(_T('Worth doing'),_T`${rest.length} to do`));group(rest)}
    tw.replaceWith(f);
    const last=D.querySelector('.lu100more');const fin=lu100Tpl(finish({open,urgent,decide,slots,ready:weekReady().ok,games:B.length})).content;
    if(open){sc.appendChild(fin)}else{const foot=sc.querySelector(':scope>.dk99foot');if(foot)foot.before(fin);else sc.appendChild(fin)}
    if(last)last.classList.add('off470');
    {const h=D.querySelector('.dk99hd h2');D.classList.toggle('long470',!!h&&h.textContent.trim().length>13&&!/[\u3000-\u9fff]/.test(h.textContent))} /* a longer title in another language: smaller, without the wreath */
    /* Astra's line icons where 294 has emoji */
    const swap=(q,re,d)=>{const e=D.querySelector(q);if(e&&re.test(e.innerHTML))e.innerHTML=e.innerHTML.replace(re,d)};
    swap('.lu100mb',/📬\uFE0F?/u,svg(P.letter));swap('.lu100up',/📅\uFE0F?/u,svg(P.cal));swap('.lu100qt',/🌿\uFE0F?\s*/u,'')}
  {const base=lu100Desk;lu100Desk=function(R,w,pm){const r=base.apply(this,arguments);try{if(live(w)){const D=R.querySelector('#desk99');if(D)dress(D,w,pm)}}catch(e){console.error(e)}return r}}

  const st=document.createElement('style');st.id='tasks470';const A='html #mgrBody #desk99.lu100tasks.tk470';
  st.textContent=`
body.lu100on #mgrPane>.lu100:has(.tk470){align-items:start}
.lu100:has(.tk470)>.lu100L{align-self:stretch;display:grid;grid-template-columns:minmax(0,1fr);min-width:0}
${A}{position:relative;inset:auto;min-height:100%;box-sizing:border-box;padding:18px 20px 14px}
${A} .off470{display:none}
${A} .lu100tl{overflow:visible;-webkit-mask:none;mask:none;flex:1 1 auto;display:flex;flex-direction:column}
${A} .dk99hd{padding-bottom:12px;margin-bottom:4px;border-bottom:3px double #b48f5c}
${A} .dk99hd h2{font-size:25px;flex:none}${A} .lu100bar{flex:0 1 110px;min-width:20px}${A} .lu100n2,${A} .lu100mb{flex:none}
${A} .lu100bar i{background:linear-gradient(#a2391f,#6f2213)}${A} .lu100bar i[style*="width:100%"]{background:#3b6a35}
${A} .hd470{display:flex;align-items:center;gap:12px;margin:14px 0 2px}
${A} .hd470 h3{margin:0;font:400 19px/1.2 var(--display);letter-spacing:.03em;color:#33220f}
${A} .hd470 i{flex:1;height:1px;background:linear-gradient(90deg,#b08a56,#b08a5640)}
${A} .hd470 span{font:700 13px var(--body);color:#5b3a1c}
${A} .dk99row{grid-template-columns:36px minmax(0,1fr) auto 26px;gap:10px;min-height:52px;padding:7px 0;border-left:0;border-top:1px solid #9a704033}
${A} .dk99tw>.dk99row:first-child{border-top:0}
${A} .dk99row>.ic{width:34px;height:34px;border-radius:50%;background:#fbeed0;border:1px solid #b58c55;box-shadow:none;font-size:17px;color:#7a4a22}
${A} .dk99row.k-fight>.ic{box-shadow:none;color:#97311c;border-color:#c07a5c}
${A} .ic:not(.plain470) .em470{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
${A} svg.g470{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;display:block}
${A} .dk99row>.tx{font-size:15px;line-height:1.3;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px}
${A} .dk99row>.tx>.tl{white-space:normal;overflow:visible;font-weight:700;color:#2a1a0a}${A} .dk99row>.tx .q{font-weight:400;font-size:14.5px}
${A} .dk99row>.tx>.due99.now{display:none} /* the heading says it */
${A} .q>i{font-style:normal}${A} .lu100mb svg.g470{flex:none;width:17px;height:17px}${A} .lu100up svg.g470{display:inline-block;width:15px;height:15px;vertical-align:-3px;margin-right:4px}
${A} .dk99b{gap:6px;flex-wrap:nowrap}
${A} .dk99b .btn,${A} .go470{box-sizing:border-box;min-width:128px;min-height:36px;padding:6px 12px;border-radius:4px;font:700 14px/1.15 var(--body);letter-spacing:0;text-align:center;white-space:normal;
  color:#fdf3da;background:linear-gradient(#25463f,#152f2a);border:1px solid #8f7440;box-shadow:inset 0 1px #ffffff1f,0 1px 3px #2a170a40;text-shadow:none;cursor:pointer}
${A} .dk99b .btn small{display:inline;margin-left:5px;opacity:.9;color:inherit;font:inherit;font-weight:400}
${A} .dk99b .btn{max-width:230px}
${A} .dk99b .btn:disabled{opacity:.5;cursor:not-allowed}
${A} .two470 .dk99b .btn{min-width:0}
${A} .dk99b .dk99dec,${A} .end470{color:#fff1d2;background:linear-gradient(#a23a20,#741f12);border-color:#cf8d4e}
${A} :is(.dk99b .btn,.go470,.end470):hover:not(:disabled){filter:brightness(1.14)}
${A} .dk99x{width:26px;height:26px;font-size:15px;line-height:24px;color:#6a4a2a}
${A} .bt470{border:1px solid #b99a68;border-radius:6px;overflow:hidden;background:#fffaeb8c;margin:8px 0}
${A} .bo470{display:grid;grid-template-columns:172px minmax(0,1fr) auto;align-items:center;min-height:56px;padding:3px 14px 3px 0}
${A} .bo470+.bo470{border-top:1px solid #b99a6880}
${A} .bo470.warn{background:#f6cfae80}${A} .bo470.done{opacity:.72}
${A} .bo470 button:is(.wh470,.man470){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left;min-width:0;border-radius:4px}
${A} .wh470{display:grid;grid-template-columns:54px minmax(0,1fr);align-items:center;gap:6px;padding:6px 10px 6px 14px!important;align-self:stretch;border-right:1px solid #b99a6880!important;border-radius:0!important}
${A} .wh470 em{font:700 12px var(--body);letter-spacing:.08em;text-transform:uppercase;color:#96351d}
${A} .wh470 b{font:400 16px/1.15 var(--display);color:#38260f;overflow-wrap:anywhere}
${A} .wh470[data-again470]>*{opacity:.35}
${A} .man470{display:flex;align-items:center;gap:11px;margin:0 12px}
${A} .face470{position:relative;flex:none;width:36px;height:46px;overflow:hidden;border:1px solid #8a5f34;border-radius:9px 9px 4px 4px;background:#2a1a10;display:grid;place-items:center}
${A} .face470>:not(svg.g470){position:relative!important;inset:auto!important;width:100%!important;height:100%!important;display:block;margin:0!important;object-fit:cover}
${A} .face470 :is(img,canvas){width:100%;height:100%;object-fit:cover}
${A} .man470.none .face470{width:34px;height:34px;border-radius:50%;border-style:dashed;background:none;color:#8a6a42}
${A} .man470.none i{color:#5f4a30;font-size:15px}
${A} .nm470{min-width:0;display:grid}${A} .nm470 b{font:700 16px/1.2 var(--body);color:#2a1a0a;overflow-wrap:anywhere}
${A} .nm470 small{font:700 13px/1.3 var(--body);color:#3c6b2c}${A} .nm470 small::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#6fae4c}
${A} .nm470 small.tired{color:#76540a}${A} .nm470 small.tired::before{background:#d8a92b}${A} .nm470 small.worn{color:#a02a18}${A} .nm470 small.worn::before{background:#e0573f}
${A} .go470.quiet{color:#33220f;background:#fff8e4;border-color:#a98753;box-shadow:none}
${A} .ok470{font:700 14px var(--body);color:#3b6a35}
${A} .dk99foot{border-top:0;padding:8px 2px;font-weight:700;color:#4a5a2c}
${A} .fin470{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 14px;margin-top:auto;padding:10px 14px;border:1px solid #c6a46e;border-radius:4px;background:#e5cd9c99;color:#4b3115;font-size:14px}
${A} .fin470 b{display:flex;align-items:center;gap:9px;font:700 15px/1.25 var(--body);color:#7c2b17}
${A} .end470{min-height:44px;padding:9px 22px;border-radius:4px;border-width:1px;border-style:solid;font:400 19px/1.15 var(--display);letter-spacing:.02em;cursor:pointer;box-shadow:inset 0 1px #ffd9a04d,0 2px 6px #0005}
${A} .end470.small{min-height:36px;padding:6px 14px;font-size:16px}
${A} .fin470.big{flex:1 1 auto;flex-direction:column;justify-content:center;text-align:center;gap:10px;min-height:290px;margin:14px 0 4px;color:#efe2c4;font-size:15px;border-color:#7d6a42;
  background:linear-gradient(#0f2a27d9,#0d2320f0),url("${assetURL('ludus456_ludus.webp')}") center/cover no-repeat,#12302b}
${A} .fin470.big.low{min-height:190px}
${A} .fin470.big b{font:400 27px/1.15 var(--display);color:#fdf0d0;letter-spacing:.03em}
${A} .wr470{width:92px;height:82px;fill:#d9ad5b}${A} .wr470 path{fill:none;stroke:#fdeec6;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
${A} :is(button):focus-visible{outline:2px solid #8a2c17;outline-offset:1px}
${A} .lu100ft{margin-top:10px;border-top:0;padding-top:4px}
@media(max-width:900px){${A}{min-height:0}body.lu100on #mgrPane>.lu100:has(.tk470){grid-template-columns:minmax(0,1fr)}}
@media(min-width:1251px) and (max-width:1500px){${A}{padding:15px 14px 12px}${A} .bo470{grid-template-columns:118px minmax(0,1fr) auto;padding-right:9px}${A} .wh470{grid-template-columns:1fr;gap:1px;padding-left:11px!important;align-content:center}
 ${A} .man470{margin:0 9px}${A} .dk99b .btn,${A} .go470{min-width:104px;max-width:170px}${A} .lu100bar{flex-basis:70px}}
/* a narrow parchment: phones, and tablets where the tiles stand beside it */
@media(max-width:600px),(min-width:901px) and (max-width:1250px){
 ${A}{padding:12px 11px}
 ${A} .dk99hd .lu100wr,${A} .lu100mb span{display:none}${A} .lu100mb{flex:none}${A} .lu100bar{flex-basis:56px}${A} .q>i{display:none}
 ${A} .dk99hd h2{font-size:20px}${A} .hd470 h3{font-size:18px}
 ${A} .dk99row{grid-template-columns:32px minmax(0,1fr) auto 30px;grid-template-rows:auto;gap:8px;padding:8px 0}
 ${A} .dk99row>.ic{width:30px;height:30px;grid-row:1;align-self:center;margin:0}
 ${A} .dk99row>.tx{display:block;grid-column:2;grid-row:1;font-size:15px}${A} .dk99row>.tx .q{display:block;width:fit-content}
 ${A} .dk99row>.dk99b{grid-column:3;grid-row:1}${A} .dk99row>.dk99x{grid-column:4;grid-row:1;align-self:center}
 ${A} .dk99row>.dk99ex{grid-column:1/-1;grid-row:2}
 ${A} .dk99row.two470>.dk99b{grid-column:2/-1;grid-row:2;flex-wrap:wrap}${A} .dk99row.two470>.dk99ex{grid-row:3}
 ${A} .dk99b .btn,${A} .go470{min-width:86px;max-width:112px;min-height:44px;padding:6px 9px}${A} .two470 .dk99b .btn{max-width:none}
 ${A} .bo470{grid-template-columns:86px minmax(0,1fr) auto;min-height:62px;padding-right:8px}
 ${A} .wh470{grid-template-columns:1fr;gap:1px;padding:6px 6px 6px 8px!important;align-content:center}${A} .wh470 b{font-size:14px;overflow-wrap:normal}
 ${A} .man470{gap:8px;margin:0 6px}${A} .face470{width:32px;height:42px}${A} .nm470 b{font-size:15px}
 ${A} .fin470.big{min-height:250px}${A} .fin470.big b{font-size:23px}}
${A}.long470 .dk99hd .lu100wr,${A}.long470 .lu100mb span{display:none}${A}.long470 .dk99hd h2{font-size:20px;letter-spacing:.02em}
@media(max-width:600px),(min-width:901px) and (max-width:1300px){${A}.long470 .dk99hd h2{font-size:17px;letter-spacing:0}${A}.long470 .dk99hd{gap:7px}}
@media(max-width:374px),(min-width:901px) and (max-width:1000px){${A} .dk99hd{gap:6px}${A} .dk99hd h2{font-size:17px;letter-spacing:.02em}${A}.long470 .dk99hd h2{font-size:14px}${A} .lu100bar{display:none}}
`;document.head.appendChild(st);return T})();
