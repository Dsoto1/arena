/* Manager room navigation on each side of the 600 / 900 layout changes.
   A collapsed strip still contains all 13 buttons. Measure their container
   and hit-test the Roster button in the real Manager instead of counting alone. */
const {chromium}=require('./_browser'),T=require('./_wait');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage({viewport:{width:744,height:1080}}),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.route(/fonts\.g/,r=>r.abort());
    await T.boot(pg,{seed:1});
    await pg.goto('file://'+path.resolve(process.argv[2]||'flavius-arena.html'),{timeout:180000});
    await T.ready(pg,120000);
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await __W.frames(2)}
      menuHide();openManager();
    });
    assert(await T.mgrDrawn(pg,'#mgrBody [data-mg=create]',60000));
    await pg.evaluate(()=>{
      newWorld({type:'pre',key:'crispus'});W_().welc99=1;
      MGR.view=null;MGR.tab='roster';MGR_REDRAW();
    });
    assert(await T.mgrDrawn(pg,'#mgrBody .railmain',60000));
    for(const width of [600,601,744,820,899,900]){
      await pg.setViewportSize({width,height:1080});
      const s=await pg.evaluate(async()=>{
        await document.fonts.ready;await __W.frames(3);
        const row=document.querySelector('#mgrBody .tabrow');
        const tabs=row.querySelector('.mtabs'),roster=tabs.querySelector('[data-mg=tab][data-id=roster]');
        if(innerWidth>=601&&innerWidth<=899){
          // An entire group heading used to occupy the visible strip, even
          // though scrolling programmatically to a button looked successful.
          const group=roster.closest('.railgrp'),folded=group.classList.contains('shut');
          group.classList.add('shut');
          tabs.scrollLeft=0;
          const first=tabs.querySelector('[data-mg=tab]').getBoundingClientRect();
          const rail=tabs.getBoundingClientRect();
          if(tabs.querySelector('.railhd')?.offsetWidth||!roster.offsetWidth||
            first.width===0||first.right>rail.right+1)throw Error('Room buttons hidden at '+innerWidth);
          group.classList.toggle('shut',folded);
        }
        roster.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
        await __W.frames(2);
        const r=roster.getBoundingClientRect();
        return {rooms:tabs.querySelectorAll('[data-mg=tab]').length,list:tabs.clientWidth,
          end:row.querySelector('.endwk').offsetHeight,close:row.querySelector('#mClose').offsetHeight,
          hit:roster.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
      });
      console.log(width,JSON.stringify(s));
      assert.ok(s.rooms>=13&&s.list>=120&&s.hit,'Manager rooms must remain usable at '+width);
      assert.ok(s.end>0&&s.end<100&&s.close>0&&s.close<100,'Manager actions must fit at '+width);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS mgrtablet · room list, Roster and Manager actions at 600, 601, 744, 820, 899 and 900');
  }finally{await browser.close()}
})().catch(error=>{console.error('FAIL',error);process.exitCode=1});
