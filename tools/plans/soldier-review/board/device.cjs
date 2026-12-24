// A rehearsal of the owner's device check (docs/audits/claude/perf-c3/DEVICE-CHECK.md): the untouched page, the practice duel, the frame
// meter's own "10 s" recorder pressed for real, zooming by wheel or pinch while it records, the file it saves. Nothing is patched.
//   node device.cjs <page> [screens] <out dir>       PW_BROWSER=webkit (without it: Chromium on the Safari path, PATHX=own for its own)
// Read the files with read-perf.cjs, the same tool that reads what he sends.
const L=require('./_lib.cjs');
const {path,fs,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone').split(','),out=path.resolve(process.argv[4]||'.');
(async()=>{
  fs.mkdirSync(out,{recursive:true});const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){
    const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:engine!=='webkit'&&process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);
    await p.evaluate(async()=>{SETTINGS.fps100=true;applySettings();await __G.home();await __G.idle(4000)});
    const got=p.waitForEvent('download',{timeout:60000});await p.locator('#fps100 .r107b').click();
    await p.evaluate(async touch=>{const G=__G,t0=G.time();let far=100;const step=async up=>{if(touch){far=up?far*1.13:far/1.13;G.touch('touchmove',far)}else G.wheel(up?-100:100);await G.frame()};
      while(G.time()-t0<9300){if(touch){far=100;G.touch('touchstart',far)}
        for(let i=0;i<10;i++)await step(true);if(touch)G.touch('touchend');await G.idle(700);if(touch){far=200;G.touch('touchstart',far)}
        for(let i=0;i<5;i++)await step(false);for(let i=0;i<4;i++)await step(true);for(let i=0;i<10;i++)await step(false);if(touch)G.touch('touchend');await G.idle(700)}},!!SCREENS[sk].hasTouch);
    const d=await got,f=path.join(out,`${engine}-${sk}-${d.suggestedFilename()}`);await d.saveAs(f);
    console.log(`${engine} · ${SCREENS[sk].name}: ${path.basename(f)} (${fs.statSync(f).size} B) · the meter says: ${await p.locator('#fps100 .r107l').textContent()}`);
    if(p.errors.length)console.log('PAGE ERRORS',p.errors.slice(0,3));await cx.close();
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
