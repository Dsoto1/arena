/* 464 · Winter Quarters. Match by room key, never by step number or translated
   text. These backgrounds only resolve on a mounted winter room. The overview
   borrows its own courtyard and uses small copies for the other destinations.
   No new render hooks, timers or save fields. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_winter464off')==='1')return}catch{}
  const root='html.fr452 #mgrBody .wq109';
  const banner=root+' .roomhd.wq109ban';
  const scene=f=>'url("'+assetURL(f+'.webp')+'")';
  const winter={over:'court',awards:'laurel',books:'ledger',renown:'laurel',classic:'classic',next:'court'};
  const departments={council:'council',fac:'school',staff:'team',market:'recruit',camp:'practice'};
  const focus={str:'iron',wpn:'spar',mend:'rest',bond:'table'};
  const rooms=Object.entries({...winter,...departments}).map(([key,art])=>{
    const full=scene((winter[key]?'winter464_':'ludus456_')+art);
    const small=art==='court'?full:scene('winter464_'+art+'-sm');
    return root+'[data-wq109step="'+key+'"] .wq109ban{--view464:'+full+'}\n'+
      root+' .wqt[data-wq109="go|'+key+'"]{--view464:'+small+'}';
  }).join('\n');
  const camp=Object.entries(focus).map(([key,file])=>root+' .wqcf[data-wq109a="focus|'+key+'"]{--view464:'+scene('ludus457_'+file)+'}').join('\n');
  const style=document.createElement('style');
  style.id='winter464';
  style.textContent=rooms+'\n'+camp+`
${root}{container:winter464 / inline-size;--ink464:#101e27;--brass464:#a38756;--pos464:50% 42%}
${root}[data-wq109step="books"]{--pos464:65% 12%}
${root}[data-wq109step="classic"]{--pos464:60% 31%}
${root}:is([data-wq109step="over"],[data-wq109step="next"]){--pos464:80% 17%}
${root}:is([data-wq109step="awards"],[data-wq109step="renown"]){--pos464:65% 30%}
${banner}{
  isolation:isolate;display:grid;grid-template-columns:auto fit-content(54%) 1fr;align-content:center;
  grid-template-rows:auto auto;align-items:center;gap:12px 14px;
  padding:18px 54% 18px 22px;min-height:168px!important;min-height:clamp(162px,20.75cqi,320px)!important;
  background:var(--ink464);border:1px solid var(--brass464);margin:0;overflow-wrap:anywhere
}
${banner}>svg,${banner} .wqicon{display:none}
${banner}::before{
  content:"";position:absolute;inset:0 0 0 31%;pointer-events:none;z-index:0;
  background:var(--view464) var(--pos464)/cover no-repeat
}
${banner}::after{
  background:linear-gradient(90deg,var(--ink464) 31%,#101e27dc 39%,#101e2700 57%);
  box-shadow:inset 0 0 0 3px #06101666,inset 0 0 0 4px #e4c68647
}
${banner} .rm100adv{grid-row:1;grid-column:1;width:58px;height:58px;align-self:center;border-color:#ddbd75}
${banner} .cp105md{background:radial-gradient(ellipse at top,#37536b,#101e27 75%);color:#d4e9ff}
${banner} .roomttl{grid-row:1;grid-column:2/-1;min-width:0}
${banner} .roomttl b,${banner} .roomttl span{white-space:normal;overflow:visible;text-overflow:clip}
${banner} .roomttl b{font-size:26px;font-size:clamp(21px,2.55cqi,34px);letter-spacing:.035em;line-height:1.1;text-wrap:balance}
${banner} .roomttl>span{font:500 16px/1.2 var(--body,system-ui);color:#d5dfeb;text-wrap:balance;margin:5px 0 0}
${banner} .roomttl .wqbb{display:inline-flex}
${banner} .wqchip.roomstat.rm100cnt{
  grid-row:2;grid-column:3;display:flex;gap:6px;align-items:baseline;flex-flow:row wrap;align-content:flex-start;justify-content:flex-start;max-height:none;
  padding:0 0 0 12px;margin:0;border:none;border-left:1px solid #957d51;
  max-width:none;min-width:0;background:none;box-shadow:none;border-radius:0;text-align:left
}
${banner} .roomttl+.wqchip.roomstat.rm100cnt{grid-column:2;padding-left:0;border-left:0}
${banner} .wqchip.roomstat.rm100cnt>span{display:inline;white-space:normal;overflow:visible;color:#f2d8a6;font:500 15px/1.1 var(--body,system-ui)}
${banner} .wqchip.roomstat.rm100cnt .ptbox.on{font-size:20px;color:#fce3a4!important}

/* Ten destinations sit in two even rows. The number and completion mark are
   real text, so neither the painting nor colour alone carries state. */
${root} .wqtiles{grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin:10px 0}
${root} :is(.wqt,.wqcf){
  position:relative;display:flex;flex-direction:column;gap:4px;align-items:stretch;
  padding:0 0 10px;overflow:hidden;background:linear-gradient(125deg,#21303a,#101c22);
  border:1px solid #947a51;border-radius:5px;box-shadow:0 2px 4px #0004;overflow-wrap:anywhere
}
${root} :is(.wqt,.wqcf)::before{
  content:"";display:block;flex:none;width:100%;aspect-ratio:2.8;
  background:#172730 var(--view464) 60% 45%/cover no-repeat;
  border-bottom:1px solid #927245;box-shadow:inset 0 -7px 13px -9px #0009
}
${root} .wqt[data-wq109="go|next"]::before{background-size:146% auto;background-position:98% 31%}
${root} .wqt[data-wq109="go|renown"]::before{background-size:150% auto;background-position:83% 32%}
${root} .wqt .n{
  top:6px;left:6px;background:#101e27ed;border-color:#edc882;color:#ffe1a2;
  width:26px;height:26px;box-shadow:0 2px 5px #0007;font-size:14px
}
${root} .wqt.done .n{background:#1b422f;border-color:#c4e299;color:#dbf8ba}
${root} :is(.wqt,.wqcf) .ic{display:none}
${root} :is(.wqt,.wqcf) b{font-size:16px;line-height:1.12;padding:4px 10px 0;color:#ffe1a4}
${root} :is(.wqt,.wqcf) small{padding:0 10px;color:#d7e1e0;font-size:13px;line-height:1.16}
${root} .wqcf::before{aspect-ratio:2.2;background-position:center 36%}
${root} .wqcf[data-wq109a="focus|str"]::before{background-position:center top}
${root} .wqcf[data-wq109a="focus|wpn"]::before{background-position:center 18%}
${root} :is(.wqt,.wqcf):enabled:hover{border-color:#ffde94;background:#293c46}
${root} .wqcf.on{border-color:#ffda83;box-shadow:0 0 0 2px #dda957;background:#3d3021}
${root} .wqcf.on::after{
  content:"✓";position:absolute;right:7px;top:7px;display:grid;place-items:center;width:28px;height:28px;
  border-radius:50%;background:#f9db90;color:#17232b;font-weight:700;box-shadow:0 1px 4px #000a
}
${root} :is(.wqt,.wqcf,.wqs):focus-visible{outline:2px solid #ffe29a;outline-offset:2px}
${root} .wq109st{background:linear-gradient(#1f313a,#101c22);border-color:#7d6947}
${root} .wq109st .wqs{flex:1;min-width:0;color:#d2ddd9;font-size:12px;overflow-wrap:anywhere}
${root} .wq109st .wqs.cur{color:#ffe4ac}
${root} .wq109st .wqs.ov{flex:0 0 38px;font-size:19px}
${root} .wq109st .wqsl{flex:0 1 2%;min-width:0;background:#96794c;height:1px}
${root} .wq109nav .btn{white-space:normal;overflow-wrap:anywhere;height:auto;min-height:38px}
/* The off-season reuses the school projects outside their normal dialog.
   Fit each advisor's group (2 + 2, 3 + 1) across the room on wider displays. */
${root} .wqfac.bp104box .lu2bh{margin:8px 0 6px;color:#f1cc87}
${root} .wqfac.bp104box .lu2bh .rc-sub{color:#d5dfeb}
${root} .wqfac.bp104box .bp104g{grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))}
@container winter464 (min-width:1060px){
  ${root} .wqfac.bp104box{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  ${root} .wqfac.bp104box>.lu2b{grid-column:span var(--buildings);display:grid;grid-template-rows:auto 1fr;min-width:0}
  ${root} .wqfac.bp104box .bp104g{grid-template-columns:repeat(var(--buildings),minmax(0,1fr));margin:0}
}
@container winter464 (max-width:940px){
  ${root} :is(.wqt,.wqcf) b{font-size:14px;padding-inline:7px}
  ${root} :is(.wqt,.wqcf) small{padding-inline:7px}
  ${root} .wq109st .wqsl{display:none}
  ${banner}{padding:14px 51% 14px 14px;gap:8px 10px}
  ${banner} .roomttl>span{font-size:15px}
  ${root} .wq109st .wqs{font-size:11px}
  ${banner} .roomttl+.wqchip.roomstat.rm100cnt{grid-column:1/3}
  ${banner} .rm100adv{width:44px;height:44px}
}
@container winter464 (max-width:675px){
  ${root} .wq109st{padding:2px;overflow:visible}
  ${root} .wq109st .wqs{padding:7px 0;min-width:0}
  ${root} .wq109st .wqs.ov{flex:1}
  ${root} .wq109st .wqs .n{width:min(24px,7cqi);height:min(24px,7cqi);font-size:13px}
  ${root} .wq109st .wqs .t{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  ${root} .wqtiles,${root} .wqcfs{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  ${root} :is(.wqt,.wqcf) b{font-size:15px}
  ${root} :is(.wqt,.wqcf) small{font-size:12.5px}
  ${banner}{
    --strip464:clamp(92px,33cqi,188px);
    padding:calc(var(--strip464) + 6px) 12px 12px;min-height:0!important
  }
  ${banner}::before{inset:0 0 auto;height:var(--strip464)}
  ${banner}::after{background:linear-gradient(transparent calc(var(--strip464) - 24px),var(--ink464) var(--strip464))}
  ${banner} .roomttl{min-width:0}
  ${banner} .roomttl b{font-size:21px}
  ${banner} .wqchip.roomstat.rm100cnt{padding:0 0 0 10px;margin:0;justify-content:start;gap:4px;min-width:0}
  ${banner} .wqchip.roomstat.rm100cnt>span{display:inline;font-size:14px}
  ${root} .wq109nav .btn{min-height:44px}
}
`;
  document.head.appendChild(style);
})();
