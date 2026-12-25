/* EXPERIMENT E15 · C3-perf · not part of the game (EXP=…,e15-back.js,e3-wide.js,…: BEFORE E3, whose pictures it uses). Zooming while others act.
   445, 447, E3 and E14 lay pictures of the whole board, figures included. They may do that only while nothing on it can change, that is in your own turn. While a computer player
   acts (seven turns of eight in a full match) every step of a zoom paints the whole scene, as shipped and with all of them.
   What such a step spends most on is the scenery, and the scenery is drawn first: rim, stands, sand and walls lie under everything that moves (219's order, 10 to 40).
   So: one picture of these four layers at the home scale, made at rest, and E3's border round it. While a zoom runs and E3 has nothing to lay, they go where the view is, and the
   other nine layers are drawn on top as always, live and sharp: marks, blood, shadows, lit tiles, figures, bubbles, effects.
   The price: for as long as a zoom runs, the scenery is as soft as in E3's steps, from a close-up at once, and the crowd holds its pose.
   Day arenas with stands, as E3; not in the final duel's zone, not at Fast. E3 makes its border in your own turn, so a match without a seat of yours goes the shipped way.
   Memory: one canvas (iPad 4 MiB, Mac 8) besides E3's.   Off: localStorage flavius_e15off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e15off')==='1'}catch{}
if(off||HEADLESS)return;
  const BACK=new Set(['rim','stands','tiles','walls']),E15=window.E15={on:true,bare:false /* the canvas holds the scenery alone: never at the end of a frame */,stats:{steps:0,live:0,made:0,ms:[]}},image=document.createElement('canvas');image.width=image.height=0;
  let back=null,only=false,soft=false,timer=0;
  const may=()=>E15.on&&window.E3?.on&&S&&!S.over&&S.phase!=='setup'&&!S.ed94&&!S.snap&&!S.clean&&!isNaum()&&!isChariot()&&!LAYERS93.dbg.size&&cv.width>0&&!duelZoneOn();
  /* the scenery's own look (E3), and what the sand shows: 235's key without the view */
  const key=()=>{const l=E3.tools.look();return l&&[l,tiles96Sid(S),N,RD().zone,S.zoneFull?1:0,TB.tileA,TB.tileB,TB.outZone,TB.grid,ROT89.k,
    S.npcs.filter(n=>n.zone&&n.alive&&n.tamedBy==null).map(n=>n.t+':'+n.zone.join()).join(';')].join('|')};
  const plan=()=>{if(!back||back.key!==key())return null;const T=E3.tools,b=T.place(back);if(T.covers(b))return [[back,b]];
    const B=E3.pictures().border;if(!B||B.key!==T.look())return null;const v=T.place(B);return T.covers(v)?[[B,v,b],[back,b]]:null};
  /* bubbles, tosses and the pointer look a spectator's seat up where the stands were last drawn */
  const seat=()=>{const k=TW/back.tw,x=v=>OX+(v-back.ox)*k,y=v=>OY+(v-back.oy)*k;for(const [p,a,b,D] of back.seats){p._x=x(a);p._y=y(b);if(D)DRAWN91.set(p,D.x===D.x?{...D,x:x(D.x),y:y(D.y)}:D)}};
  const layers=drawLayers93;
  drawLayers93=function(list){
    if(!Array.isArray(list))return layers.apply(this,arguments);
    if(only){E15.bare=true;return layers.call(this,list.filter(l=>l&&BACK.has(l[0])))}
    E15.bare=false;
    if(may()&&!Z100.force&&(zoom444Active()||soft&&Z100.st)){
      const L=plan();
      if(L){
        ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(ctx.filter!=='none')ctx.filter='none';ctx.imageSmoothingEnabled=true;E3.tools.lay(L);
          if(back.box&&TW<=back.tw*1.05){const v=E3.tools.place(back),b=back.box;ctx.drawImage(b.image,v.x+b.x*v.k,v.y+b.y*v.k,b.image.width*v.k,b.image.height*v.k)}}finally{ctx.restore()}
        seat();soft=true;E15.stats.steps++;return layers.call(this,list.filter(l=>!(l&&BACK.has(l[0]))))}
      E15.stats.live++}
    soft=false;return layers.apply(this,arguments)};
  /* made while nothing moves and no hand is on the board, once per round, zone and crowd: the four layers drawn at the home scale and kept, then the board again as it was */
  const still=()=>SPEED!=='fast'&&!PACE96.depth&&!E3.tools.busy()&&!Z100.st&&!Z101.raf&&!window.E2?.run&&!DUEL.raf&&!CAM.raf&&!FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!CUR_MODAL&&!document.hidden&&
    !(WALKS91.get(S)&&!WALKS91.get(S).done)&&performance.now()-(PERF92.lastInput||0)>400;
  const stale=()=>{const k=key();return !!k&&back?.key!==k};
  /* 235, 260 and 294 may put a second draw off to the next frame while a computer player acts (p95Defer). Not these two: the board would stand there without its figures. */
  const make=()=>E3.hold(()=>{const t=performance.now(),z=CAM.z,zi=S.zoomIn,f=Z100.force,bud=Z101.budget,defer=p95Defer;back=null;
    try{p95Defer=()=>false;only=true;CAM.z=null;S.zoomIn=false;Z100.force=true;Z101.budget=99;draw();
      if(E15.bare&&E3.tools.isHome({tw:TW})){if(image.width!==cv.width||image.height!==cv.height){image.width=cv.width;image.height=cv.height}const g=image.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0);g.globalCompositeOperation='source-over';
        const p={image,key:key(),tw:TW,ox:OX,oy:OY,px:0,py:0,seats:(S.spect||[]).filter(s=>!s.gone&&s._x!=null).map(s=>[s,s._x,s._y,DRAWN91.get(s)])};E3.tools.unbox(p);E3.finish(image);back=p;E15.stats.made++}}
    finally{only=false;CAM.z=z;S.zoomIn=zi;Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=f;Z101.budget=Math.min(bud,1);p95Defer=defer}}
    E15.stats.ms.push(Math.round(performance.now()-t))});
  const paint=draw;
  draw=function(){const r=paint.apply(this,arguments);if(!only&&!timer&&may()&&E3.tools&&!zoom444Active()&&stale())ask();return r};
  function ask(){timer=setTimeout(()=>{timer=0;try{if(!may()||!stale())return;if(E3.pictures().border?.key!==E3.tools.look())return;if(still())make();else ask()}catch(e){console.error(e);only=false}},150)}
  E15.state=()=>({back:!!back&&back.key===key(),box:!!back?.box});
  E15.clear=()=>{back=null;image.width=image.height=0}; /* E5: nothing is on screen */
  E15.hold=fn=>{const o=E15.on;E15.on=false;try{return fn()}finally{E15.on=o}};
  BUS.on('event.start',()=>{back=null;soft=false});
})();
