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
  const title = () => _T('Aulus vs Cassius');
  const active = () => !!(E94T.live && E94T.snap?.practice);
  function available() {
    try { if (localStorage.getItem('flavius_duel439off')==='1') return false; } catch {}
    return !HEADLESS && !eventLive() && !S?.busy && !S?.onl && !ONL.live && !onl80Start() && !RPP.on &&
      !E94T.live && !E94T.ending && !kits.some(k=>Object.hasOwn(CLASSES,k.cls));
  }
  function button() {
    return {label:'⚔️ '+title(),sub:_T('Practice against the CPU'),value:'duel439'};
  }
  async function choose() {
    if (!available() || modalBusy()) return;
    let beasts = false;
    const body = '<p>'+_T('Pick your fighter. You move first. Practice is not saved.')+'</p>'+
      '<label><input type="checkbox" id="duel439beasts"> '+_T('Add two bears')+'</label>';
    const buttons = kits.map(k=>({label:k.name,sub:esc(W[k.R].n)+' · '+esc(W[k.L].n),value:k.cls}));
    buttons.push({label:_T('Back'),value:null});
    const pick = await modal(title(),body,buttons,{close:null,onOpen:()=>{
      $('#duel439beasts').onchange=e=>{beasts=e.target.checked};
    }});
    if (!pick) return playNowMenu();
    if (available()) mmLaunch(()=>begin(pick,beasts),title());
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
  async function begin(pick,beasts) {
    if (!available() || modalBusy()) return menuShow();
    const pair = pick===kits[0].cls ? kits : [...kits].reverse();
    const layout = classicLayout();
    layout.starts = [[7,pair[0].R==='axe'?2:3],[6,7]];
    layout.pillars = layout.pillars.filter(({r,c})=>r<4 || r>8 || c<4 || c>8);
    layout.npcs = layout.npcs.filter(n=>beasts && n.t==='bear');
    layout.chest = null;
    const design = {id:'duel439',name:title(),min:2,max:2,loc:6,mode:'ffa',layout,
      classes:pair.map(k=>k.cls),loadout:'class',eaglePot:false,
      rounds:[{n:_T('Duel'),zone:1,pvp:1,pve:+beasts,cf:1,end:'alive1',endN:1}]};
    const errors = eventErrors(design);
    if (errors.length) throw Error(errors.join(' '));
    const prev = {state:S,replay:LAST_CFG,def:E94T.def};
    E94T.snap = {practice:true,back:_T('Leave practice'),exit(){
      S=prev.state; LAST_CFG=prev.replay; E94T.def=prev.def;
      for (const k of kits) delete CLASSES[k.cls];
      menuShow();
    }};
    E94T.live = true;
    try {
      for (const k of pair) Object.defineProperty(CLASSES,k.cls,{configurable:true,value:makeClass(k)});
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
