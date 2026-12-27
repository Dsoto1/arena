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
  const printed = () => ['soldier','amazonia','slave'].map(cls=>{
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
  async function choose() {
    if (!available() || modalBusy()) return;
    const roster=[...kits,...printed()];
    let beasts=false,cpu='';
    const body = '<p>'+_T('Pick your fighter. You move first. Practice is not saved.')+'</p>'+
      (set115On()?set115Fighter():'')+
      '<div style="display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap;margin-top:12px">'+
      '<label>'+_T('CPU')+' <select id="duel439cpu"><option value="">'+_T('Auto')+'</option>'+
      roster.map(k=>'<option value="'+k.cls+'">'+esc(k.name)+'</option>').join('')+'</select></label>'+
      '<label><input type="checkbox" id="duel439beasts"> '+_T('Add two bears')+'</label></div>';
    const buttons=roster.map(k=>({label:esc(k.name),value:k.cls,
      style:'border-left:4px solid '+k.color,
      sub:[CLASSES[k.cls]?.name,W[k.R]?.n,W[k.L]?.n].filter(Boolean).map(n=>esc(n)).join(' · ')}));
    buttons.push({label:_T('Back'),value:null});
    const pick = await modal(practice(),body,buttons,{close:null,onOpen:()=>{
      const detail=$('#mBody [data-fighter-detail]');
      if(detail)detail.onchange=()=>{
        if(!detail.disabled){SETTINGS.fighterDetail=detail.value;applySettings()}
      };
      $('#duel439cpu').onchange=e=>{
        cpu=e.target.value;
        for(const b of $('#mBtns').querySelectorAll('button[data-mi]'))b.disabled=buttons[b.dataset.mi].value===cpu;
      };
      $('#duel439beasts').onchange=e=>{beasts=e.target.checked};
    }});
    if (!pick) return playNowMenu();
    const human=roster.find(k=>k.cls===pick);
    const other=cpu?roster.find(k=>k.cls===cpu):human===kits[1]?kits[0]:kits[1];
    if (!human||!other||human===other) return choose();
    const name=kits.includes(human)&&kits.includes(other)?title():_T('Duel')+' · '+human.name+' ⚔ '+other.name;
    if (available()) mmLaunch(()=>begin([human,other],name,beasts),name);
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
  async function begin(pair,name,beasts) {
    if (!available() || modalBusy()) return menuShow();
    const temporary=pair.filter(k=>kits.includes(k));
    const layout = classicLayout();
    layout.starts = [[7,pair[0].R==='axe'?2:3],[6,7]];
    layout.pillars = layout.pillars.filter(({r,c})=>r<4 || r>8 || c<4 || c>8);
    layout.npcs = layout.npcs.filter(n=>beasts && n.t==='bear');
    layout.chest = null;
    const design = {id:'duel439',name,min:2,max:2,loc:6,mode:'ffa',layout,
      classes:pair.map(k=>k.cls),loadout:'class',eaglePot:false,
      rounds:[{n:_T('Duel'),zone:1,pvp:1,pve:+beasts,cf:1,end:'alive1',endN:1}]};
    const errors = eventErrors(design);
    if (errors.length) throw Error(errors.join(' '));
    const prev = {state:S,replay:LAST_CFG,def:E94T.def};
    // Practice skips "Sound the horns". Give it the same menu watchdog
    // protection as a challenge while setup waits for the first turn.
    const launch=MM.goAt=Date.now();
    MM.fromMenu=false;
    E94T.snap = {practice:true,back:_T('Leave practice'),exit(){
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
      await startEvent({ev:'__e94t',loc:6,seed:793,order:[0,1],seats,opts:{spect:0}});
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
