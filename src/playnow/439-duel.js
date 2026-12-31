/* Local practice uses the Event Designer's unrecorded match and cleanup.
   Unlike the designer, one seat is human. The players own normal printed
   gear. Never register a design, change a roster or force a graphics mode.
   Kill switch: localStorage flavius_duel439off=1. */
const DUEL439 = (() => {
  const kits = [
    {name:'Aulus', cls:'cc_aulusStudy', color:'#c0433a', R:'axe', L:'thracian',
      armor:{head:null,legL:'greaves',chest:'lorica'}, beard:true},
    {name:'Cassius', cls:'cc_cassiusStudy', color:'#4f7fc4', R:'gladius', L:'achilles',
      armor:{chest:'pectorale'}, beard:false}
  ];
  // Read the printed classes after the game's loadout overrides have run.
  // These are regular seats. Only Aulus and Cassius need temporary classes.
  const printed = () => ['soldier','amazonia','slave','royalty','hero','veteranus','venatore','damnatio'].map(cls=>{
    const {hero:name,color,R,L}=CLASSES[cls];
    return {cls,name,color,R,L};
  });
  const title = () => _T('Aulus vs Cassius');
  const practice = () => _T('Practice against the CPU');
  const active = () => !!(E94T.live && E94T.snap?.practice);
  function available() {
    try { if (localStorage.getItem('flavius_duel439off')==='1') return false; } catch {}
    return !HEADLESS && !eventLive() && !S?.busy && !S?.onl && !ONL.live && !onl80Start() && !RPP.on &&
      !E94T.live && !E94T.ending && !kits.some(k=>Object.hasOwn(CLASSES,k.cls));
  }
  function button() {
    return {label:'⚔️ '+practice(),sub:[title(),...printed().map(k=>esc(k.name.split(' ')[0]))].join(' · '),value:'duel439'};
  }
  // Two 38 KB menu sheets of five, loaded only when opening the roster (the
  // second one is cut by tools/practice-sheet.js). No fitted
  // atlases or fighter settings are needed for these miniature portraits.
  function dressRoster(roster){
    if(!document.documentElement.classList.contains('fr452'))return;
    if(!document.getElementById('lineup439style')){
      const sheet=document.createElement('style');
      sheet.id='lineup439style';
      sheet.textContent=`
html.fr452 #modal #mboxEl:has(.lineup439){max-width:910px}
html.fr452 #modal .lineup439{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);
  column-gap:28px;row-gap:8px;color:var(--fr-text);font:500 17px/1.25 var(--fr-body)
}
html.fr452 #modal .lineup439 .s115-fighter,html.fr452 #modal .lineup439 .s115-fighter .t{display:contents}
html.fr452 #modal .lineup439 .s115-fighter b{display:flex;align-items:center;grid-area:1/2;color:inherit;font:inherit;max-width:44%}
html.fr452 #modal .lineup439 .s115-fighter .d{grid-area:2/2;color:var(--fr-muted);font-size:14px;line-height:1.2}
html.fr452 #modal .lineup439 #fighterDetail{grid-area:1/2;justify-self:end;width:55%}
html.fr452 #modal .lineup439 .cpu439{grid-area:1/1;display:flex;align-items:center;justify-content:space-between;gap:8px}
html.fr452 #modal .lineup439 #duel439cpu,html.fr452 #modal .lineup439 #duel439arena{width:72%;min-width:0}
html.fr452 #modal .lineup439 .roma471{grid-area:2/1}
#arrival471:not([hidden]){
  grid-area:3/2;position:relative;isolation:isolate;display:flex;align-items:center;justify-content:flex-end;
  min-width:0;min-height:40px;overflow:hidden;background:#101c1b;color:#ffe4a0;
  border:1px solid #ac905b99;border-radius:4px;padding:3px 10px;font-size:14px;text-align:right
}
#arrival471 canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-2;object-fit:cover}
#arrival471:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(95deg,transparent 12%,#0a1815bf 52%,#061512f7)}
html.fr452 #modal #mboxEl #mBtns .pick439[aria-busy]{border-color:#f3ce82;box-shadow:inset 0 0 0 2px #d8b468}
@media(max-width:620px){#arrival471:not([hidden]){grid-area:auto;min-height:36px}}
html.fr452 #modal .lineup439:has(.roma471) .bears439{grid-area:3/1}
html.fr452 #modal .lineup439:has(.roma471) .d{align-self:center}
html.fr452 #modal .lineup439 select{min-width:0;min-height:42px;padding:5px 8px;font:inherit}
html.fr452 #modal .lineup439 .bears439{grid-area:2/1;display:flex;gap:9px;align-items:center;min-height:40px;cursor:pointer}
html.fr452 #modal .lineup439 #duel439beasts{width:20px;height:20px;margin:0}
html.fr452 #modal .lineup439 p{grid-column:1/-1;border-top:1px solid var(--fr-line);margin:5px 0 0;padding-top:13px;color:var(--fr-text);font:inherit}
html.fr452 #modal #mboxEl #mBtns:has(.figure439){
  display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;align-items:stretch
}
html.fr452 #modal #mboxEl #mBtns .btn.pick439{
  display:flex;align-items:center;justify-content:flex-start;flex-direction:column;
  gap:5px;position:relative;min-width:0;padding:9px 5px 13px;text-align:center;
  white-space:normal;overflow-wrap:anywhere;letter-spacing:normal;
  background:radial-gradient(ellipse at 50% 40%,#bb823037,transparent 64%),var(--fr-deep);
  border:1px solid var(--fr-line);border-radius:5px;box-shadow:inset 0 2px var(--fighter-color439);
  color:var(--fr-text);font:400 18px/1.2 var(--fr-heading)
}
html.fr452 #modal #mboxEl #mBtns .btn.pick439 small{margin:0;display:block;color:var(--fr-muted);font:500 15px/1.18 var(--fr-body)}
html.fr452 #modal #mboxEl #mBtns .pick439 .figure439{
  display:block;width:100px;max-width:100%;aspect-ratio:152/204;flex:none;
  background:url("${assetURL('menu452_duel.webp')}") var(--pose439) center / 500% 100% no-repeat
}
html.fr452 #modal #mboxEl #mBtns .pick439:is(:hover,:focus-visible):enabled{
  border-color:var(--fr-gold);background-color:#5a231d;box-shadow:inset 0 2px var(--fr-gold)
}
html.fr452 #modal #mboxEl #mBtns .pick439:disabled{opacity:1;color:var(--fr-gold);border-color:var(--fr-gold);background-color:var(--fr-panel)}
html.fr452 #modal #mboxEl #mBtns .pick439:disabled .figure439{opacity:.58}
html.fr452 #modal #mboxEl #mBtns .pick439:disabled:after{
  content:attr(data-cpu439);display:block;position:absolute;top:6px;right:6px;
  background:var(--fr-gold);color:#251c0f;font:700 14px var(--fr-body);padding:1px 5px;border-radius:2px
}
html.fr452 #modal #mboxEl #mBtns:has(.figure439)>.btn:last-child{grid-column:1/-1;min-height:44px}
@media(min-width:621px){
  html.fr452 #modal .lineup439:not(:has(#fighterDetail)) .bears439{grid-area:1/2}
}
@media(min-width:621px) and (max-width:820px),(min-width:621px) and (max-height:520px){
  html.fr452 #modal #mboxEl #mBtns:has(.figure439){gap:5px}
  html.fr452 #modal #mboxEl #mBtns .btn.pick439{font-size:16px;padding:5px 3px 8px}
  html.fr452 #modal #mboxEl #mBtns .pick439 .figure439{width:72px}
  html.fr452 #modal #mboxEl #mBtns .btn.pick439 small{font-size:14px}
}
@media(max-width:620px){
  html.fr452 #modal #mboxEl #mBtns:has(.figure439){grid-template-columns:1fr;gap:6px}
  html.fr452 #modal #mboxEl #mBtns .btn.pick439{
    display:grid;grid-template-columns:50px minmax(0,1fr);text-align:left;
    padding:3px 9px;gap:2px 11px;box-shadow:inset 2px 0 var(--fighter-color439)
  }
  html.fr452 #modal #mboxEl #mBtns .btn.pick439:disabled{padding-right:46px}
  html.fr452 #modal #mboxEl #mBtns .pick439 .figure439{grid-row:1/3;width:46px}
  html.fr452 #modal #mboxEl #mBtns .pick439 .name439{align-self:end}
  html.fr452 #modal #mboxEl #mBtns .pick439 small{align-self:start}
  html.fr452 #modal .lineup439{grid-template-columns:100%;gap:4px}
  html.fr452 #modal .lineup439 .s115-fighter b,html.fr452 #modal .lineup439 #fighterDetail{grid-area:2/1}
  html.fr452 #modal .lineup439 .s115-fighter .d{grid-area:3/1}
  html.fr452 #modal .lineup439 #duel439cpu,html.fr452 #modal .lineup439 #duel439arena{width:62%}
  html.fr452 #modal .lineup439 .roma471,html.fr452 #modal .lineup439:has(.roma471) .bears439{grid-area:auto}
  html.fr452 #modal .lineup439 .bears439{grid-area:auto}
  html.fr452 #modal .lineup439 p{margin-top:0;padding-top:9px}
}`;
      document.head.appendChild(sheet);
    }
    for(const b of $('#mBtns').querySelectorAll('button[data-mi]')){
      const i=Number(b.dataset.mi),k=roster[i];
      if(!k)continue;
      b.classList.add('pick439');
      b.style.removeProperty('border-left');
      b.style.setProperty('--fighter-color439',k.color);
      b.style.setProperty('--pose439',(i%5*25)+'%');
      b.dataset.cpu439=_T('CPU');
      const figure=document.createElement('span');
      figure.className='figure439';
      if(i>=5)figure.style.backgroundImage='url("'+assetURL('menu452_duel2.webp')+'")';
      figure.setAttribute('aria-hidden','true');
      b.prepend(figure);
    }
  }
  async function choose() {
    if (!available() || modalBusy()) return;
    const roster=[...kits,...printed()];
    let beasts=false,cpu='',arena='',unmount;
    const body = '<div class="lineup439">'+
      '<label class="cpu439">'+_T('CPU')+' <select id="duel439cpu"><option value="">'+_T('Auto')+'</option>'+
      roster.map(k=>'<option value="'+k.cls+'">'+esc(k.name)+'</option>').join('')+'</select></label>'+
      (set115On()?set115Fighter():'')+
      '<label class="bears439"><input type="checkbox" id="duel439beasts"> '+_T('Add two bears')+'</label>'+
      ROMA471.picker()+
      '<p>'+_T('Pick your fighter. You move first. Practice is not saved.')+'</p></div>';
    const buttons=roster.map(k=>({label:'<span class="name439">'+esc(k.name)+'</span>',value:k.cls,
      style:'border-left:4px solid '+k.color,
      sub:[CLASSES[k.cls]?.name,W[k.R]?.n,W[k.L]?.n].filter(Boolean).map(n=>esc(n)).join(' · ')}));
    buttons.push({label:_T('Back'),value:null});
    const pick = await modal(practice(),body,buttons,{close:null,onOpen:done=>{
      dressRoster(roster);
      const detail=$('#mBody [data-fighter-detail]');
      if(detail)detail.onchange=()=>{
        if(!detail.disabled){SETTINGS.fighterDetail=detail.value;applySettings()}
      };
      $('#duel439cpu').onchange=e=>{
        cpu=e.target.value;
        for(const b of $('#mBtns').querySelectorAll('button[data-mi]'))b.disabled=buttons[b.dataset.mi].value===cpu;
      };
      const room=$('#duel439arena');
      if(room){
        const cleanup=ROMA471.warmPicker(room,roster,done);
        unmount=()=>{arena=room.value;cleanup()};
      }
      $('#duel439beasts').onchange=e=>{beasts=e.target.checked};
    }});
    unmount?.();
    if (!pick){ROMA471.close();return playNowMenu()}
    const human=roster.find(k=>k.cls===pick);
    const other=cpu?roster.find(k=>k.cls===cpu):human===kits[1]?kits[0]:kits[1];
    if (!human||!other||human===other){ROMA471.close();return choose()}
    const name=kits.includes(human)&&kits.includes(other)?title():_T('Duel')+' · '+human.name+' ⚔ '+other.name;
    if (available()) mmLaunch(()=>begin([human,other],name,beasts,arena),name);
    else ROMA471.close();
  }
  function makeClass(k) {
    const c = charFromClass({},'soldier');
    Object.assign(c,{id:k.cls.slice(3),name:k.name,nickname:'',city:'Roma',color:k.color,
      R:k.R,L:k.L,abil:'none',weak:'none',items:[],coin:0,keys:0,
      portrait:{skin:SKINS[2],hair:HAIRS[1],helm:HELMS[0][0],fem:false,beard:k.beard,long:false,scar:false,paint:false}});
    Object.assign(c.arm,k.armor);
    if (charCost(c)>CHAR_BUDGET) throw Error(k.name+' exceeds the Studio budget');
    return {...charClass(c),name:k.R==='axe'?_T('Axeman'):_T('Swordsman')};
  }
  async function begin(pair,name,beasts,arena) {
    if (!available() || modalBusy()){ROMA471.close();return menuShow()}
    const temporary=pair.filter(k=>kits.includes(k));
    const layout = classicLayout();
    layout.starts = [[7,pair[0].R==='axe'?2:3],[6,7]];
    layout.pillars = layout.pillars.filter(({r,c})=>r<4 || r>8 || c<4 || c>8);
    layout.npcs = layout.npcs.filter(n=>beasts && n.t==='bear');
    layout.chest = null;
    const design = {id:'duel439',name,min:2,max:2,loc:6,mode:'ffa',layout,
      classes:pair.map(k=>k.cls),loadout:'class',eaglePot:false,
      rounds:[{n:_T('Duel'),zone:1,pvp:1,pve:+beasts,cf:1,end:'alive1',endN:1}]};
    if(arena)design.spect=32;
    const errors = eventErrors(design);
    if (errors.length) throw Error(errors.join(' '));
    const prev = {state:S,replay:LAST_CFG,def:E94T.def};
    // Practice skips "Sound the horns". Give it the same menu watchdog
    // protection as a challenge while setup waits for the first turn.
    const launch=MM.goAt=Date.now();
    MM.fromMenu=false;
    E94T.snap = {practice:true,arena,back:_T('Leave practice'),exit(){
      if(arena)ROMA471.close();
      if(MM.goAt===launch)MM.goAt=0;
      S=prev.state; LAST_CFG=prev.replay; E94T.def=prev.def;
      for (const k of temporary) delete CLASSES[k.cls];
      menuShow();
    }};
    E94T.live = true;
    try {
      for (const k of temporary) Object.defineProperty(CLASSES,k.cls,{configurable:true,value:makeClass(k)});
      E94T.def = {...eventDef(design),nofates:true};
      const seats = pair.map((k,i)=>({cls:k.cls,name:k.name,cpu:i===1,diff:'normal'}));
      E94T.pending = true;
      const config={ev:'__e94t',loc:6,seed:793,order:[0,1],seats,opts:{spect:0}};
      if(arena){
        config.opts={spect:32,night:arena==='night'};
        config.omen=OMENS.find(o=>o.k==='clear');
      }
      await startEvent(config);
    } catch (error) {
      await e94TestEnd();
      throw error;
    }
  }
  return {available,active,button,choose};
})();

/* The seed cache is separate from the match saves. This event uses temporary
   classes and a selectable board, so its opening must never enter that cache. */
{const base=seedOpening;seedOpening=function(config){
  if(config?.ev==='__e94t' && DUEL439.active())return;
  return base.apply(this,arguments)}}
