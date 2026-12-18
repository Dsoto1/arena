// The opening plays inside the ordinary game. Only a new lineup needs a reload.
(() => {
  'use strict';
  const query=new URLSearchParams(location.search);
  const film=query.has('film'), watch=!query.has('play');
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const order=AULUS_MATCH.status().order;
  const count=AULUS_MATCH.count || order.length;
  const first=FIGHTERS.find(f=>f.id===order[0]);
  const other=FIGHTERS.find(f=>f!==first && order.includes(f.id));
  const ui=document.createElement('div');
  ui.id='duelReview';
  ui.innerHTML=`<style>
    #duelReview{position:fixed;z-index:2147483646;inset:0;display:grid;place-content:center;
      background:#19140f;color:#f0ddbb;font:14px/1.4 system-ui,sans-serif;cursor:default}
    #duelReview main{text-align:center;max-width:86vw}
    #duelReview b{display:block;letter-spacing:.24em;text-transform:uppercase;color:#d5ae6a;font-size:11px}
    #duelReview h1{font:clamp(26px,6vw,52px) Georgia,serif;margin:10px auto}
    #duelReview #matchControls{display:none}
    #duelReview.live{background:transparent;pointer-events:none}
    #duelReview.live main{display:none}
    #duelReview.live.watching{pointer-events:auto}
    #duelReview.live #matchControls{position:fixed;display:flex;align-items:center;gap:4px;
      border:1px solid #ac8654;background:#221b15f7;border-radius:6px;padding:3px;
      box-shadow:0 2px 10px #27190e30;font-size:12px;pointer-events:auto}
    #duelReview #matchLabel{margin:0 6px}
    #duelReview button,#duelReview select{display:inline-flex;align-items:center;justify-content:center;
      gap:6px;font:600 12px system-ui;color:#f5da9f;background:transparent;padding:4px 9px;
      min-height:30px;border:0;border-radius:3px;cursor:pointer}
    #duelReview button:hover,#duelReview #matchOptions[aria-expanded=true]{background:#493421}
    #duelReview #matchManual,#duelReview #matchRestart{color:#23190e;background:#e6c47e}
    #duelReview #matchManual:hover,#duelReview #matchRestart:enabled:hover{background:#f8dc9b}
    #duelReview #matchClose{min-width:30px;padding:2px;font-size:17px}
    #duelReview #matchPanel{position:absolute;top:calc(100% + 5px);left:-1px;width:min(262px,100vw - 24px);
      max-height:calc(100dvh - var(--toolbar-y) - 58px);overflow:auto;overscroll-behavior:contain;
      background:linear-gradient(#332418,#201711);border:1px solid #ac8654;border-radius:6px;
      box-shadow:0 6px 18px #17090150;padding:14px;color:#f1e1c8;font-size:14px}
    #duelReview #matchPanel label{display:flex;align-items:center;justify-content:space-between;gap:6px}
    #duelReview #matchPanel select{background:#1b130d;border:1px solid #866442;width:114px;min-height:36px}
    #duelReview #matchPanel p{margin:6px 0 0;color:#d3b995;font-size:12px}
    #duelReview #matchPlayersRow{border-top:1px solid #634a31;margin-top:12px;padding-top:12px}
    #duelReview #matchRestart{margin-top:10px;width:100%;min-height:36px}
    #duelReview #matchRestart:disabled{cursor:default;color:#dcc6a6;background:#463629}
    #duelReview :focus-visible{outline:2px solid #ffe2a1;outline-offset:1px}
    #duelReview [hidden]{display:none}
    #duelReview.compact #matchLabel,#duelReview.compact #matchSummary,#duelReview.compact #matchSwap .restart{display:none}
    #duelReview.compact #matchControls{gap:1px}
    #duelReview.compact #matchControls button{min-width:34px;min-height:34px;padding:4px 6px;gap:4px}
    #duelReview.compact #matchPanel select{font-size:16px;width:132px}
    @media(max-width:389px){#duelReview #matchSwap span{display:none}}
  </style>
  <main><b>Flavius Rule Arena</b><h1>${first.name} &amp; ${other.name}</h1><span role="status">Preparing the arena…</span></main>
  <div id="matchControls" role="group" aria-label="Match review">
    <button id="matchOptions" aria-controls="matchPanel" aria-expanded="false" title="Match options">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M1 5h3m4 0h7M1 11h7m4 0h3"/><circle cx="6" cy="5" r="2"/><circle cx="10" cy="11" r="2"/></svg>
      <span id="matchSummary"></span>
    </button>
    <div id="matchPanel" hidden>
      <label>Fighter detail<select id="matchQuality" aria-describedby="matchFeedback">
        <option value="standard">Standard</option><option value="enhanced">Enhanced</option><option value="ultra">Ultra</option>
      </select></label>
      <p id="matchFeedback" role="status">Changes apply immediately.</p>
      <label id="matchPlayersRow">Players<select id="matchPlayers" aria-describedby="matchWarning">
        <option>2</option><option>4</option><option>8</option>
      </select></label>
      <p id="matchWarning">Restarting clears this local match.</p>
      <button id="matchRestart" disabled>Restart match</button>
    </div>
    <span id="matchLabel">${first.name} opens</span>
    <button id="matchManual">Take over</button>
    <button id="matchSwap" hidden aria-label="Restart with ${other.name} first" title="Restart with ${other.name} first">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M1 5h13l-3-3M15 11H2l3 3"/></svg>
      <span><span class="restart">Restart · </span>${other.name} first</span>
    </button>
    <button id="matchClose" hidden aria-label="Hide review controls" title="Hide review controls">×</button>
  </div>`;
  document.body.append(ui);
  const get=id=>ui.querySelector('#'+id);
  const controls=get('matchControls'),label=get('matchLabel'),action=get('matchManual');
  const close=get('matchClose'),swap=get('matchSwap'),options=get('matchOptions'),panel=get('matchPanel');
  const quality=get('matchQuality'),feedback=get('matchFeedback'),players=get('matchPlayers'),restart=get('matchRestart');
  function place(){
    const r=document.getElementById('cv').getBoundingClientRect();
    // The sidebars can leave a tablet-sized board even on desktop.
    ui.classList.toggle('compact',r.width<760);
    controls.style.left=r.left+8+'px';
    controls.style.top=r.top+8+'px';
    controls.style.setProperty('--toolbar-y',r.top+8+'px');
  }
  function fail(err){
    console.error(err);
    ui.className='';
    ui.querySelector('main [role=status]').textContent='Unable to load this match. Reload to try again.';
  }
  const observer=new ResizeObserver(place);
  function replay(lead,size=count){
    const params=new URLSearchParams({lead:lead.id,players:size,quality:AULUS_RENDER.quality()});
    location.assign(location.pathname+'?'+params);
  }
  function showOptions(open){
    options.setAttribute('aria-expanded',String(open));
    panel.hidden=!open;
  }
  function dismiss(e){
    if(!panel.hidden && !panel.contains(e.target) && !options.contains(e.target))showOptions(false);
  }
  function syncQuality(){
    quality.value=AULUS_RENDER.quality();
    const summary=quality.selectedOptions[0].text+' · '+count+' players';
    get('matchSummary').textContent=summary;
    options.setAttribute('aria-label','Match options, '+summary);
  }
  function bindOptions(){
    syncQuality();
    players.value=String(count);
    options.onclick=()=>showOptions(panel.hidden);
    document.addEventListener('pointerdown',dismiss,true);
    document.addEventListener('focusin',dismiss,true);
    controls.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Escape' && !panel.hidden){
        showOptions(false);
        options.focus();
      }
    };
    players.onchange=()=>{
      restart.disabled=Number(players.value)===count;
      restart.textContent=restart.disabled?'Restart match':'Restart with '+players.value+' players';
    };
    restart.onclick=()=>replay(first,players.value);
    quality.onchange=async()=>{
      const focused=document.activeElement===quality;
      quality.disabled=true;
      feedback.textContent='Updating fighters…';
      try{
        await AULUS_RENDER.setQuality(quality.value);
        const url=new URL(location.href);
        url.searchParams.set('quality',AULUS_RENDER.quality());
        history.replaceState(history.state,'',url);
        feedback.textContent='Changes apply immediately.';
      }catch(err){
        console.error(err);
        feedback.textContent='Unable to change detail. Try again.';
      }finally{
        quality.disabled=false;
        syncQuality();
        if(focused && !panel.hidden && document.activeElement===document.body)quality.focus();
      }
    };
  }
  function handOff(){
    ui.classList.remove('watching');
    label.textContent='Local play · Unsaved';
    action.textContent='Replay';
    action.onclick=()=>replay(first);
    swap.hidden=false;
    swap.onclick=()=>replay(other);
    close.hidden=false;
    close.onclick=()=>{
      observer.disconnect();
      window.removeEventListener('resize',place);
      window.removeEventListener('scroll',place);
      document.removeEventListener('pointerdown',dismiss,true);
      document.removeEventListener('focusin',dismiss,true);
      ui.remove();
    };
  }
  async function start(){
    const text=ui.querySelector('main [role=status]');
    await AULUS_RENDER.load('pieces/',p=>{
      text.textContent='Preparing the arena… '+Math.floor(100*p)+'%';
    });
    for(let i=0;!window.FLAVIUS_READY&&i<400;i++)await sleep(50);
    if(!window.FLAVIUS_READY)throw Error('Arena did not boot');
    for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await sleep(250)}
    menuHide();
    window.AULUS_BEGIN=()=>AULUS_MATCH.start({watch});
    window.AULUS_READY=true;
    if(film){ui.remove();return}
    bindOptions();
    window.addEventListener('aulus-step',({detail})=>{
      if(detail.done)handOff();
      if(detail.phase==='ready'||detail.done){
        ui.className='live'+(detail.done?'':' watching');
        place();
      }
    });
    observer.observe(document.getElementById('cv'));
    window.addEventListener('resize',place);
    window.addEventListener('scroll',place,{passive:true});
    action.onclick=()=>AULUS_MATCH.takeOver();
    await window.AULUS_BEGIN();
  }
  start().catch(fail);
})();
