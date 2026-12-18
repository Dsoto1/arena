// The opening plays inside the ordinary game. Refresh to start over.
(() => {
  'use strict';
  const query=new URLSearchParams(location.search);
  const film=query.has('film'), watch=!query.has('play');
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const order=AULUS_MATCH.status().order.map(id=>FIGHTERS.find(f=>f.id===id));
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
    #duelReview.live #matchControls{position:fixed;display:flex;align-items:center;gap:9px;
      border:1px solid #ac8654;background:#221b15f7;border-radius:6px;padding:4px 5px 4px 10px;
      box-shadow:0 2px 10px #27190e30;font-size:12px;pointer-events:auto}
    #duelReview.live.watching{pointer-events:auto}
    #duelReview button{display:inline-block;font:600 12px system-ui;color:#23190e;
      background:#e6c47e;padding:5px 10px;min-height:26px;border:0;border-radius:3px;cursor:pointer}
    #duelReview button:hover{background:#f8dc9b}
    #duelReview #matchClose{color:#dec794;background:transparent;padding:2px 6px;font-size:15px}
    #duelReview button[hidden]{display:none}
    @media(max-width:750px){#duelReview #matchLabel{display:none}
      #duelReview.live #matchControls{padding:3px;gap:1px}}
  </style>
  <main><b>Flavius Rule Arena</b><h1>${order[0].name} &amp; ${order[1].name}</h1><span role="status">Preparing the duel in Roma…</span></main>
  <div id="matchControls"><span id="matchLabel">${order[0].name} opens</span><button id="matchManual">Take over</button>
  <button id="matchSwap" hidden>${order[1].name} first</button>
  <button id="matchClose" hidden aria-label="Hide review controls">×</button></div>`;
  document.body.append(ui);
  const label=ui.querySelector('#matchLabel'),action=ui.querySelector('#matchManual');
  const close=ui.querySelector('#matchClose');
  function place(){
    const r=document.getElementById('cv').getBoundingClientRect();
    Object.assign(ui.querySelector('#matchControls').style,{left:r.left+8+'px',top:r.top+8+'px'});
  }
  function fail(err){
    console.error(err);
    ui.className='';
    ui.querySelector('[role=status]').textContent='Unable to load this duel. Reload to try again.';
  }
  const observer=new ResizeObserver(place);
  function handOff(){
    ui.classList.remove('watching');
    label.textContent='Local play · Unsaved';
    action.textContent='Replay';
    const replay=f=>location.assign(location.pathname+'?lead='+f.id);
    action.onclick=()=>replay(order[0]);
    const swap=ui.querySelector('#matchSwap');
    swap.hidden=false;
    swap.onclick=()=>replay(order[1]);
    close.hidden=false;
    close.onclick=()=>{
      observer.disconnect();
      window.removeEventListener('resize',place);
      window.removeEventListener('scroll',place);
      ui.remove();
    };
  }
  async function start(){
    const text=ui.querySelector('[role=status]');
    await AULUS_RENDER.load('pieces/manifest.json',p=>{
      text.textContent='Preparing the duel in Roma… '+Math.floor(100*p)+'%';
    });
    for(let i=0;!window.FLAVIUS_READY&&i<400;i++)await sleep(50);
    if(!window.FLAVIUS_READY)throw Error('Arena did not boot');
    for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await sleep(250)}
    menuHide();
    window.AULUS_BEGIN=()=>AULUS_MATCH.start({watch,zoom:2.4});
    window.AULUS_READY=true;
    if(film){ui.remove();return}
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
