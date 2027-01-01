/* 466 · The Road to the Games. Presentation only. The road, its cost,
   sponsor conditions and the random event are owned by 35, 108 and 360. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_travel466off')==='1')return}catch{}
  const active=()=>document.documentElement.classList.contains('fr452');
  const art=['departure','arrival','bandits','axle','shrine','inn'];
  const picture=k=>'url("'+assetURL('travel466_'+k+'.webp')+'")';
  const route=(t,city)=>`<span class="journey466">${esc(t.from)} <i aria-hidden="true">⟶</i> ${esc(city)}</span>`;
  const balance=t=>{
    const funds=Number(me().coin),low=funds<t.cost;
    return `<span class="funds466${low?' short466':''}">${low?_T`Short by ${coinAmt87(t.cost-funds)}`:
      _T`Treasury ${coinAmt87(funds)} → ${coinAmt87(funds-t.cost)}`}</span>`;
  };
  function sponsor(t,o){
    const fighter=gById(o.gid);
    if(!fighter)return '';
    return _T`If <b>${esc(fighter.name)}</b> is left off the card, you owe ${coinAmt87(t.cost*2)}.`;
  }
  const paidBy=t=>t.free105?_T('Trip paid by the games'):t.deal?
    _T`Trip paid by ${esc(mgrById(t.deal.mgr)?.ludus||_T('another house'))}`:_T`Fare paid · ${coinAmt87(Number(t.cost))}`;

  // Read the existing travel record. Calling travelState here could book a
  // fighter's fare or draw a new offer while merely rendering the screen.
  function decorate(T,w){
    const n=w?.night,t=n?.travel;
    if(!t||!(t.cost>0)||n.bye||n.selfBye||w.tutorial||w.dead||(!t.gone&&n.bouts.every(b=>b.done)))return;
    const hd=T.content.querySelector('.mw105ban.mw105slim'),left=hd?.querySelector('.mw105L');
    if(!left)return;
    const city=mw105City(w),strip=T.content.querySelector('#mgrPane .travelcard');
    const pay=strip?.querySelector('[data-mg="travelpay"]');
    hd.dataset.road466=t.gone?'arrival':'departure';
    const label=t.gone?_T('Arrived'):t.paid?_T('Ready to depart'):_T('Departure');
    T.content.querySelector('#mgrPane')?.classList.add('travelWeek466');
    left.insertAdjacentHTML('afterbegin',`<div class="phase466"><strong>${label}</strong><span>${_T`From ${esc(t.from)}`}</span>${t.paid?`<span>${paidBy(t)}</span>`:''}</div>`);
    // Keep the original city, map, bout tabs, locks and actions in place.
    const week=hd.querySelector('.mw105wk'),actions=week?.querySelector('.mw105ba');
    if(actions?.querySelectorAll('[data-bt106="1"]').length===2){
      actions.classList.add('locked466');
      actions.insertAdjacentHTML('afterend',`<div class="until466">${_T('Set off to simulate bouts or end the week.')}</div>`);
    }
    if(!strip)return;
    strip.classList.add('trip466');
    hd.classList.add('ticket478');
    strip.dataset.ticket478=hd.dataset.road466;
    if(pay){
      const title=strip.querySelector('.travelrow>b');
      if(title){
        title.removeAttribute('data-tip');
        title.innerHTML=`<span class="fare466">${route(t,city)}${balance(t)}</span>`;
      }
      pay.innerHTML=_T`Pay ${coinAmt87(Number(t.cost))} and set off`;
      const offer=strip.querySelector('.traveloffer');
      if(t.offer&&offer)offer.querySelector('.acts')?.insertAdjacentHTML('beforebegin',
        `<div class="term466">${_T`If the fighter is left off the card, you owe ${coinAmt87(t.cost*2)}.`}</div>`);
    }
  }
  const shape=mw105Shape;
  mw105Shape=function(T,w){
    const r=shape.apply(this,arguments);
    try{if(r&&active())decorate(T,w)}catch(e){console.error(e)}
    return r;
  };

  // ask76 still owns both actions, keyboard handling and the one promise.
  // Only the two travel call sites supply metadata. Never match translated copy.
  function question(meta){
    const bg=document.querySelector('.ask76bg'),box=bg?.querySelector('.verask'),w=W_(),t=w?.night?.travel;
    if(!box||!t)return;
    const e=meta.encounter,head=box.querySelector(':scope>b'),body=head?.nextElementSibling;
    if(!head||!body)return;
    bg.dataset.road466=meta.road466;
    box.setAttribute('aria-labelledby','title466');
    head.id='title466';
    head.textContent=head.textContent.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,'');
    head.insertAdjacentHTML('beforebegin',`<div class="view466" aria-hidden="true"></div><div class="line466">${route(t,mw105City(w))}</div>`);
    body.classList.add('story466');
    const yes=box.querySelector('[data-ask76="1"]'),no=box.querySelector('[data-ask76="0"]');
    if(e){
      body.innerHTML=e.b;
      for(const [b,option] of [[yes,e.a],[no,e.z]]){
        const effect=e.k==='bandits'&&b===no?_T('+1 fame · +6 fatigue for each uninjured fighter · 25% chance one is cut'):
          e.k==='shrine'&&b===no?_T('No effect'):option[1];
        b.innerHTML=`<span>${option[0]}</span><small>${effect}</small>`;
      }
      // Escape and backdrop have always chosen the second option.
      box.insertAdjacentHTML('beforeend',`<div class="hint466">${_T`Esc or tapping outside selects “${e.z[0]}”.`}</div>`);
    }else{
      const deal=meta.action==='traveldeal'&&t.offer;
      const fare=t.paid?paidBy(t):deal?sponsor(t,deal):balance(t);
      if(fare)body.insertAdjacentHTML('beforeend',`<div class="bill466">${fare}</div>`);
      yes.innerHTML=deal?_T('🤝 Accept the deal'):t.paid?_T('🛣 Set off'):_T`Pay ${coinAmt87(Number(t.cost))} and set off`;
    }
  }
  const ask=ask76;
  ask76=function(title,body,yes,no,meta){
    const answer=ask.apply(this,arguments);
    try{if(meta&&active()&&art.includes(meta.road466))question(meta)}catch(e){console.error(e)}
    return answer;
  };

  const style=document.createElement('style');
  style.id='travel466';
  const h='html.fr452 #modal #mgrBody .roomhd.mw105ban[data-road466]';
  const s='html.fr452 #modal #mgrBody .travelcard.trip466';
  const pane='html.fr452 #modal #mgrBody #mgrPane.travelWeek466';
  const a='html.fr452 .ask76bg[data-road466]';
  style.textContent=`
${art.map(k=>'[data-road466="'+k+'"]{--road466:'+picture(k)+'}').join('\n')}
${h}{
  isolation:isolate;position:relative;box-sizing:border-box;background:#101d1b;
  border:1px solid #916f40;padding:5px 10px 5px 15px;gap:8px 12px;min-height:128px
}
${h}>svg{display:none}
${h}::before{
  content:"";position:absolute;inset:0 394px 0 0;z-index:0;pointer-events:none;
  mask-image:none;-webkit-mask-image:none;
  background:linear-gradient(90deg,#0a1615 2%,#091512e6 26%,#08151160 49%,transparent 74%,#0e1e1a33 91%,#101d1b),
    var(--destination478,var(--road466)) right 48%/auto 100% no-repeat
}
${h} .mw105L{position:relative;z-index:1;gap:2px;min-width:0}
${h} .mw105wk{background:#10211ffe;border-color:#755e3e;min-width:0}
${h} .roomttl b{font-size:24px;color:#fff1c7;line-height:26px}
${h} .roomttl span{font-size:13px;text-shadow:0 1px 4px #000}
${h} .phase466{
  color:#ffe3a5;display:flex;align-items:center;flex-wrap:wrap;gap:3px 9px;
  font:600 12px/1.18 var(--fr-body,sans-serif);letter-spacing:.025em
}
${h} .phase466 strong{font:600 11px/1.15 var(--mono);text-transform:uppercase;letter-spacing:.14em}
${h} .phase466>span{padding-left:9px;border-left:1px solid #dcb27191;color:#fff1d2}
${h} .mw105row{gap:3px 8px;max-width:100%;min-width:0}
${h} .roomstat.bt85w .bt85{background:#0d1816eb;opacity:1;min-width:0;border-color:#c9a36870;color:#f1debe}
${h} .roomstat.bt85w .bt85.next{background:#583818;border-color:#ffda8a}
${h} .walk96 .city90n{color:#ffeccc}
${h} .walk96{flex-wrap:wrap}
${h} .walk96b:disabled{opacity:.84;background:#10211fee}
/* 472 adds the house standard, including on travel weeks. */
@media(min-width:951px){${h}.games472{padding-left:128px}}
@media(min-width:951px) and (max-width:1350px){${h}.games472{padding-left:102px}}
@media(max-width:760px){${h}.games472 .phase466{margin-left:86px}}
${h} .locked466,${h} .until466~.mw105nt{display:none}
${h} .until466{grid-column:1/-1;color:#ffe0ae;padding:5px 2px 1px;font-size:14px;text-align:center}
${s}{
  box-sizing:border-box;min-width:0;max-width:100%;width:100%;padding:7px 13px;gap:6px 12px;
  background:linear-gradient(105deg,#233b35,#132522 75%);border:1px solid #977542a8
}
${s} .travelrow{flex:1 1 320px;min-width:0;gap:8px 16px}
${s} .travelrow>b{flex:1 1 185px;min-width:0;cursor:default}
${s} .fare466{display:flex;gap:2px 20px;align-items:center;flex-wrap:wrap}
${s} .journey466{font:400 18px/1.1 var(--display);color:#ffe6ad;overflow-wrap:anywhere}
.journey466 i{font-style:normal;color:#d8aa61;padding:0 5px}
.funds466{font-weight:500;font-size:15px;color:#f2e1c8}
.short466{color:#ffad8f}
${s} .btn[data-mg="travelpay"]{min-height:42px;padding:5px 17px;font-size:17px;white-space:normal}
${s} .term466{color:#ffd389}
${s} .traveloffer{font-size:15px;margin-top:5px!important}
${s} .traveloffer .acts{gap:8px}
${s} .sbye76row .btn{min-height:40px}
${s}>*,${s} .travelrow>*,${s} .sbye76row .btn{min-width:0;max-width:100%;box-sizing:border-box}

/* A locked Watch carries its reason in the button. Let it wrap rather
   than making the page as wide as the reason plus the label. */
${pane} .mw105acts .mw105dis{max-width:100%;min-width:0;box-sizing:border-box;flex-wrap:wrap;white-space:normal}
${pane} .mw105acts .mw105y{min-width:0;overflow-wrap:anywhere}
@media(min-width:901px) and (max-width:1130px){
  ${pane} .mw105b>.a1ev{grid-template-columns:46px minmax(0,1fr) minmax(135px,1fr) 102px;gap:8px}
  ${pane} .a1ev .a1art{display:none}
  ${pane} .a1ev .a1act{grid-column:2/-1}
}

/* Keep the full painting and the choice text separate. One scroll region
   for unusually short windows, with both actions in normal document flow. */
${a}{
  background:#020a09c9;box-sizing:border-box;overflow:auto;align-items:flex-start;
  padding:16px;overscroll-behavior:contain
}
${a} .verask{
  margin:auto;width:min(780px,100%);max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;
  padding:0 0 16px;background:linear-gradient(130deg,#1b302d,#10211f 70%);
  color:#f9eacb;box-shadow:0 24px 58px #000a,0 0 0 3px #140f0b,0 0 0 4px #ac8b51;
  border:1px solid #eed098!important;border-radius:6px;text-align:center;
}
${a} .view466{
  aspect-ratio:3/1;max-height:34vh;background:#291b11 var(--road466) center 44%/cover no-repeat;
  border-radius:5px 5px 0 0;border-bottom:1px solid #cfab70
}
${a} .line466{
  display:flex;justify-content:center;align-items:center;gap:15px;margin:16px auto 7px;
  font:600 12px/1.35 var(--mono);text-transform:uppercase;color:#e7c17c;letter-spacing:.14em
}
${a} .line466::before,${a} .line466::after{content:"";height:1px;width:12%;background:#caa56580}
${a} #title466{display:block;color:#ffedbf;font:400 clamp(23px,3vw,34px)/1.12 var(--display);padding:0 15px;text-wrap:balance}
${a} .story466{padding:0 28px;margin:6px auto 17px!important;color:#f0e4cb;font-size:18px;line-height:1.3;max-width:62ch;text-wrap:pretty}
${a} .story466 .leave76{padding:10px 14px;list-style:none;gap:4px;background:#0615137a;text-align:left;margin:10px auto 5px;
  border:1px solid #b18a513d;border-radius:4px;font-size:16px}
${a} .story466 .rc-sub{font-size:15px;color:#e6d5b8}
${a} .bill466{border-top:1px solid #cea26557;margin:10px 0 0;padding-top:10px;color:#ffd38a}
${a} .bill466 .funds466{font-size:18px;color:#ffdf9d}
${a} .verask>.acts{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 22px;margin:0;align-items:stretch}
${a} .verask .btn[data-ask76]{
  display:flex;flex-flow:column nowrap;justify-content:center;align-items:center;white-space:normal;
  text-align:center;gap:6px;min-width:0;width:100%;height:auto;max-height:none;padding:13px 10px;
  font:400 21px/1.16 var(--display);border-radius:4px;box-sizing:border-box;color:#fff0cc;
  border:1px solid #b79464;background:linear-gradient(#314841,#1a312e);
  box-shadow:inset 0 0 0 2px #0005,inset 0 0 0 3px #ecce891f,0 3px 4px #0004
}
${a} .verask .btn[data-ask76="1"]{background:linear-gradient(#a43c28,#702016);border-color:#dcaa64}
${a} .verask .btn[data-ask76] small{font:500 16px/1.2 'Alegreya Sans',sans-serif;color:#ffebc6;opacity:1;margin:0;letter-spacing:normal;text-transform:none}
${a} .verask .btn[data-ask76]:hover{filter:brightness(1.13)}
${a} .verask .btn[data-ask76]:focus-visible{outline:2px solid #ffdc87;outline-offset:2px}
${a} .hint466{margin:12px 16px 0;font-size:14px;color:#cfbea0}
${a}[data-road466="departure"] .btn[data-ask76]{display:block;font-size:19px}
@media(max-width:1250px){
  ${h}::before{right:0;background:linear-gradient(90deg,#091714eb,#08181238 64%,transparent),var(--destination478,var(--road466)) right top/auto 163px no-repeat}
  ${h} .mw105L{flex-basis:100%;min-width:0}
  ${h} .mw105wk{flex:1 1 100%}
  ${h} .roomttl{max-width:100%}
}
@media(max-width:900px){
  ${s} .travelrow{flex-basis:280px}
  ${s} .travelrow>b{flex-basis:144px}
}
@media(max-width:600px){
  ${h}{padding:9px 10px;gap:6px}
  ${h}::before{background:linear-gradient(90deg,#0b1818cf,transparent 88%),linear-gradient(0deg,#101d1b 0%,transparent 35%),var(--destination478,var(--road466)) center 44%/cover no-repeat;height:135px}
  ${h} .mw105L{gap:5px}
  ${h} .phase466{font-size:11px;gap:3px 6px}
  ${h} .phase466>span{padding-left:6px}
  ${h} .roomttl{flex:1 1 100%;align-items:baseline;gap:5px}
  ${h} .roomttl b{font-size:22px}
  ${h} .roomttl span{font-size:12px;text-shadow:0 1px 3px #000,0 0 6px #000,0 1px 3px #000}
  ${h} .mw105row{gap:5px}
  ${h} .walk96{max-width:100%;min-width:0}
  ${h} .walk96 .city90n{display:none}
  ${h} .mw105chip{min-width:0}
  ${s}{padding:9px;gap:7px}
  ${s} .travelrow{flex:1 1 100%;gap:7px}
  ${s} .travelrow>b{flex:1 1 132px}
  ${s} .journey466{font-size:15px}
  ${s} .funds466{font-size:14px}
  ${s} .btn[data-mg="travelpay"]{font-size:15px;min-height:44px;padding:6px 9px;flex:1 1 125px}
  ${s} .sbye76row{width:100%}
  ${s} .sbye76row .btn{width:100%;white-space:normal;min-height:36px}
  ${s} .sbye76row .btn small{display:inline;margin-left:7px;font-size:11px}
  ${a}{padding:14px}
  ${a} .view466{aspect-ratio:2.25;max-height:31vh}
  ${a} .line466{font-size:11px;margin-top:14px}
  ${a} .story466{padding:0 16px;font-size:16px;margin-bottom:14px!important}
  ${a} .story466 .leave76{padding:8px 10px;font-size:15px}
  ${a} .verask>.acts{grid-template-columns:minmax(0,1fr);padding:0 15px;gap:10px}
  ${a} .verask .btn[data-ask76]{padding:11px 10px;font-size:19px;min-height:48px;gap:4px}
  ${a} .verask .btn[data-ask76] small{font-size:15px}
  ${a} .hint466{font-size:13px}
}
@media(max-height:500px){
  ${a} .view466{height:22vh}
  ${a} .line466{margin-top:7px}
  ${a} .story466{font-size:15px;margin-bottom:10px!important}
  ${a} .verask .btn[data-ask76]{padding:8px;font-size:16px}
}
`;
  document.head.appendChild(style);
})();
