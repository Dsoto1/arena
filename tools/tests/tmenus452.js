/* Exercise the production menu hierarchy in a disposable profile. */
const {chromium}=require('./_browser'),T=require('./_wait'),serve=require('../perf95/serve');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.MENU_SHOTS;
async function run(){
  const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:1366,height:858}}),errors=[],images=new Set();
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(100000);
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin!==new URL(url).origin)return r.abort();
      if(u.pathname.includes('/menu452_'))images.add(u.pathname);
      return r.continue();
    });
    await T.boot(p,{seed:439});
    await p.goto(url,{timeout:130000});await T.ready(p,100000);
    await p.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      SETTINGS.briefing=SETTINGS.rulePops=false;
      menuShow();await mmSaves76();mm98();
    });
    await p.waitForFunction(()=>document.querySelector('#aulus453 img')?.naturalWidth>0);
    await p.evaluate(async()=>{await document.fonts.ready;await __W.frames(3)});
    async function shot(name){
      if(!dir)return;
      fs.mkdirSync(dir,{recursive:true});
      await p.screenshot({path:path.join(dir,name+'.jpg'),quality:93});
      console.log(name);
    }
    async function checkHome(width,height){
      await p.setViewportSize({width,height});
      await p.evaluate(async()=>{document.querySelector('#mainMenu').scrollTop=0;await __W.frames(3)});
      await shot('home-'+width);
      const result=await p.evaluate(()=>{
        const m=document.querySelector('#mainMenu');
        return {width:m.clientWidth,scroll:m.scrollWidth,items:[...m.querySelectorAll('.mm98t')].map(e=>{
          const b=e.closest('button'),r=b.getBoundingClientRect();
          return [e.textContent,Math.round(r.x),Math.round(r.right),Math.round(r.height),e.scrollWidth-e.clientWidth];
        })};
      });
      if(dir)console.log(JSON.stringify(result));
      assert(result.scroll<=result.width+2,'Unexpected horizontal scroll '+JSON.stringify(result));
      assert.equal(result.items.length,9);
      for(const [title,x,end,h,clip] of result.items){
        assert(x>=0&&end<=width+1&&h>=40&&clip<=2,JSON.stringify({width,title,x,end,h,clip}));
      }
    }
    await checkHome(1366,858);
    assert.equal([...images].filter(s=>s.includes('view')).length,0);
    await p.click('[data-turn="1"]');
    await p.waitForFunction(()=>{const el=document.querySelector('#aulus453 img');return el.src.endsWith('view45.webp')&&el.naturalWidth>0});
    await p.click('[data-turn="-1"]');
    await p.waitForFunction(()=>document.querySelector('#aulus453 img').naturalWidth>0);
    await checkHome(390,844);await checkHome(320,640);
    await p.setViewportSize({width:390,height:844});
    for(const [sel,id] of [['[data-mm="multi"]','mmMulti'],['[data-mm82="tut"]','mmLearn']]){
      await p.click(sel);
      await p.waitForSelector(sel+'[aria-expanded=true]');
      assert(await p.locator('#'+id).isVisible());
      await shot(id);
      await p.click(sel);
      await p.waitForSelector(sel+'[aria-expanded=false]');
    }
    await p.evaluate(()=>{document.querySelector('#mainMenu').scrollTop=0});
    const leave=async()=>{
      await p.evaluate(async()=>{while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(3)}menuShow()});
      await p.waitForTimeout(750);
    };
    for(const id of ['play','studio','settings','rules','annals','saves','manager']){
      await p.setViewportSize({width:1366,height:858});
      await p.click('[data-mm="'+id+'"]');
      await p.waitForSelector('#modal:not([hidden])');
      await p.evaluate(async()=>{await __W.frames(6);await document.fonts.ready});
      await shot(id);
      if(id==='play'){
        assert(await p.locator('#mBtns .primary').isVisible());
        await p.setViewportSize({width:390,height:844});
        await shot('play-390');
      }
      if(id==='manager')assert(await T.mgrDrawn(p));
      await leave();
    }
    // No career or actual save is touched. Exercise the built-in confirmation on a narrow phone.
    await p.setViewportSize({width:320,height:640});
    await p.emulateMedia({reducedMotion:'reduce'});
    const motion=await p.locator('#mainMenu [data-mm="play"]').evaluate(b=>getComputedStyle(b).transitionDuration);
    assert.equal(motion,'0s');
    await p.evaluate(()=>{window.testAnswer452=ask76('Delete a test career?','This cannot be undone.',_T('Delete'),_T('Keep it'))});
    await p.waitForSelector('.ask76bg [data-ask76="1"].sd100d');
    const choices=await p.locator('.ask76bg [data-ask76]').evaluateAll(items=>items.map(el=>{
      const r=el.getBoundingClientRect();
      return {col:getComputedStyle(el).color,width:r.width,right:r.right,height:r.height};
    }));
    assert.equal(choices.length,2);
    assert.equal(choices[0].col,'rgb(255, 179, 156)');
    assert.notEqual(choices[0].col,choices[1].col);
    assert(choices.every(c=>c.height>=40&&c.width>=40&&c.right<=321),JSON.stringify(choices));
    await p.click('.ask76bg [data-ask76="0"]');
    assert.equal(await p.evaluate(()=>window.testAnswer452),false);
    // Render a waiting prompt without writing or opening an autosave.
    const bounds=await p.evaluate(()=>{
      const find=r102Find;
      try{
        r102Find=()=>({slot:'auto',sv:{summary:'Tullia Maxima vs Don Retiarius · Arena in Verona · Round 11',r102:{t:1}}});
        r102Menu();
        const box=document.getElementById('mmRes102').getBoundingClientRect();
        return [...document.querySelectorAll('#mmRes102 [data-r102]')].map(el=>{
          const r=el.getBoundingClientRect();
          return [r.left-box.left,box.right-r.right,r.width,r.height,el.scrollWidth-el.clientWidth];
        });
      }finally{r102Find=find;r102Menu()}
    });
    assert.equal(bounds.length,2);
    assert(bounds.every(([l,r,w,h,clip])=>l>=10&&r>=10&&w>=44&&h>=44&&clip<=1),JSON.stringify(bounds));
    const palettes=await p.evaluate(()=>{
      const was={...THEME},root=document.documentElement;
      applyTheme({...was,panel:'#342143'},false);
      const custom=!root.classList.contains('fr452')&&getComputedStyle(document.querySelector('#aulus453')).display==='none';
      applyTheme(was,false);
      return [custom,root.classList.contains('fr452')];
    });
    assert.deepEqual(palettes,[true,true]);
    assert.deepEqual(errors,[]);
    console.log('PASS menu sizes, lazy rotation, trays, seven destinations, reduced motion, cancel, waiting prompt and custom palette restore');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
