/* tstudiolang · the Studio's shared designer frame (335) files every card under the same tab in every language as in English. */
const {chromium,url:fix}=require('./_browser');
const url=fix(/^https?:/.test(process.argv[2])?process.argv[2]:'file://'+require('path').resolve(process.argv[2]));
const TABS=['classes','npcs','cohorts','tokens','tourneys','specials','sponsors','spect'];
const errs=[],bad=[];
(async()=>{
  const b=await chromium.launch();
  const shape=async lang=>{
    const c=await b.newContext({viewport:{width:1280,height:900}});
    await c.addInitScript(l=>{if(l!=='en')localStorage.setItem('flavius_lang',l)},lang);
    const p=await c.newPage();p.on('pageerror',e=>errs.push(lang+' '+e.message));
    await p.goto(url,{timeout:90000});await p.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});
    await p.evaluate(()=>{menuHide();if(CUR_MODAL)CUR_MODAL.done(null);openStudio('classes')});
    await p.waitForSelector('#studio .df99');
    const o=await p.evaluate(tabs=>{const out={};HALL_LOCS=[...Array(13).keys()];for(const t of tabs){ST.tab=t;ST.draft=null;stReady();studioRedraw();
      /* cards told apart by the controls in them, not by their words */
      out[t]=[...document.querySelectorAll('#studio .df99.d102>.df99body>.df99main>.df99pane:not(.df99list)')].map(x=>x.dataset.df99p+':'+[...x.querySelectorAll('.df99card')].map(k=>{const e=k.querySelector('[data-f],[data-pxf],[data-pxm],[data-tkf],[data-tnf],[data-tns],[data-sxf],[data-sonf],select[id],input[id]');return e?Object.entries(e.dataset).filter(([n])=>/^(f|px|tk|tn|sx|son)/.test(n)).map(String).join()||e.id:'-'}).sort().join(' '))}return out},TABS);
    await c.close();return o;
  };
  const langs=['de','es','fr','it','ja','pt','zh'],res={};
  const todo=['en',...langs];
  await Promise.all([0,1].map(async()=>{let l;while(l=todo.shift())res[l]=await shape(l)}));
  for(const t of TABS){const en=res.en[t].join(' | ');if(!en)bad.push(t+' has no frame');
    for(const l of langs)if(res[l][t].join(' | ')!==en)bad.push(`${t} ${l}: ${res[l][t].map(x=>x.split(':')[0])} instead of ${res.en[t].map(x=>x.split(':')[0])}`)}
  for(const x of bad)console.log('FAIL '+x);
  if(!bad.length)console.log('ok   8 designers, 8 languages: same cards under the same tabs');
  console.log('ERRS',JSON.stringify(errs));
  await b.close();process.exit(bad.length||errs.length?1:0);
})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
