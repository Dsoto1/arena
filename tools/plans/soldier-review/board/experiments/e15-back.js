/* EXPERIMENT E15 · C3-perf · not part of the game (EXP=…,e15-back.js,e3-wide.js,…: BEFORE E3, whose pictures it uses). Zooming while others act.
   445, 447, E3 and E14 lay pictures of the whole board, figures included. They may do that only while nothing on it can change, that is in your own turn. While a computer player
   acts (seven turns of eight in a full match) every step of a zoom paints the whole scene, as shipped and with all of them.
   What such a step spends most on is the scenery, and the scenery is drawn first: rim, stands, sand and walls lie under everything that moves (219's order, 10 to 40; nothing that
   belongs to a figure hangs on these four, shadows and scrapes are drawn with the decals).
   So: one picture of these four layers at the home scale, and E3's border round it. While a zoom runs and E3 has nothing to lay, they go where the view is, and the other nine
   layers are drawn on top as always, live and sharp: marks, blood, shadows, lit tiles, figures, bubbles, effects.
   When a zoom leaves the home view the picture is painted in its first step, from the layers the game still has at this scale: it shows the crowd as it is at this moment, nothing in
   it can be out of date, and whoever does not zoom pays nothing. A zoom that starts from a close-up uses the last picture. If the scenery has changed since (key), it is made again at
   the next moment in which nothing moves.
   When it changes in the middle of a zoom (a beast falls and the marking of its area goes: seven times a minute in a full match), the picture is painted again in that very step, as in
   the first one, at most four times a second. Before 25 December, 14:00, all the steps that were left of the zoom were painted live (the lead's run 51791439193: 20 to 36 of 88 to 110).
   The price: for as long as a zoom runs, the scenery is as soft as in E3's steps, from a close-up at once, and the crowd holds its pose.
   Day arenas with stands, as E3; not in the final duel's zone, not at Fast, not while a dead spectator is carried away (55 draws that with the stands). E3 makes its border in your
   own turn, or between the others' moves in a match that nobody here plays. Until it is there the steps that show scenery beyond the home view are painted live,
   and so are those past 1.05x: Flavius's podium still stands in the picture then (the game draws it in the home view only, E3 lays its scenery over that spot).
   Memory: one canvas (iPad 4 MiB, Mac 8) besides E3's.   Off: localStorage flavius_e15off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e15off')==='1'}catch{}
if(off||HEADLESS)return;
  const BACK=new Set(['rim','stands','tiles','walls']),E15=window.E15={on:true,bare:false /* the canvas holds the scenery alone: never at the end of a frame */,stats:{steps:0,live:0,made:0,first:0,again:0,ms:[],why:{} /* what a live step was missing */}},image=document.createElement('canvas');image.width=image.height=0;
  let back=null,only=false,soft=false,timer=0,atHome=false /* the last draw was the home view */,armed=true /* one picture for each zoom that leaves it */,same=false /* still the zoom it was made in */,redo=0 /* when it was last painted again in the middle of a zoom */;
  const may=()=>E15.on&&window.E3?.on&&S&&!S.over&&S.phase!=='setup'&&!S.ed94&&!S.snap&&!S.clean&&!isNaum()&&!isChariot()&&!LAYERS93.dbg.size&&cv.width>0&&!duelZoneOn();
  /* the scenery's own look (E3), whom each spectator is for (sash and flag), and what the sand shows: 235's own key
     without its first sixteen values and the third from the end, which only say where the view stands. A flag is a plain cloth until its picture has loaded (321) */
  const flags=()=>flag101Holders().map(h=>FLAG101.im[h.si]?.im?1:0).join('');
  const key=()=>{const l=E3.tools.look();if(!l)return null;const t=tiles96Key().split('|').slice(16);t.splice(-3,1);return l+'|'+t.join('|')+'|'+(S.spect||[]).map(p=>p.gone?'':(p.fav??'-')+(p.favCls||'')).join('')+'|'+flags()};
  /* at the start of an event the spectators walk to their seats: a picture that shows them on the stairs serves only the zoom it was made in */
  const arriving=()=>{const w=WALKS91.get(S);return !!w&&!w.done};
  const no=w=>{E15.stats.why[w]=(E15.stats.why[w]||0)+1;return null};
  const plan=()=>{const k=key();if(!k)return no('scenery aside');if(!back)return no('no picture');if(back.key!==k||back.walk&&!same)return no('scenery changed');const T=E3.tools,b=T.place(back);if(back.podium&&TW>back.tw*1.05)return no('podium');if(T.covers(b))return [[back,b]];
    const B=E3.pictures().border;if(!B||B.key!==T.look())return no('no border');const v=T.place(B);return T.covers(v)?[[B,v,b],[back,b]]:no('beyond the border')};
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
    soft=same=false;return layers.apply(this,arguments)};
  /* The four layers alone, drawn at the home scale and copied. 235, 260 and 294 may put a second draw in one frame off to the next while a computer player acts (p95Defer).
     Not this one and not the one that follows: the board would stand there without its figures. */
  const shoot=()=>{const z=CAM.z,zi=S.zoomIn,D={...DUEL},f=Z100.force,bud=Z101.budget,defer=p95Defer;back=null;
    try{p95Defer=()=>false;only=true;CAM.z=null;S.zoomIn=false;Object.assign(DUEL,E3.tools.FLAT);Z100.force=true;Z101.budget=99;draw();
      if(E15.bare&&E3.tools.isHome({tw:TW})){if(image.width!==cv.width||image.height!==cv.height){image.width=cv.width;image.height=cv.height}const g=image.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0);g.globalCompositeOperation='source-over';
        const p={image,key:key(),walk:arriving(),tw:TW,ox:OX,oy:OY,px:0,py:0,seats:(S.spect||[]).filter(s=>!s.gone&&s._x!=null).map(s=>[s,s._x,s._y,DRAWN91.get(s)])};E3.tools.unbox(p);p.podium=!p.box&&SETTINGS.flavius!==false;back=p;E15.stats.made++}}
    finally{only=false;CAM.z=z;S.zoomIn=zi;Object.assign(DUEL,D);Z100.force=f;Z101.budget=bud;p95Defer=defer}};
  /* zoomed in, at a still moment: the picture, then the board again as it was */
  const make=()=>E3.hold(()=>{const t=performance.now(),f=Z100.force,bud=Z101.budget,defer=p95Defer;shoot();if(back)E3.finish(image);
    try{p95Defer=()=>false;Z100.force=true;Z101.budget=99;draw()}finally{Z100.force=f;Z101.budget=Math.min(bud,1);p95Defer=defer}
    E15.stats.ms.push(Math.round(performance.now()-t))});
  const still=()=>SPEED!=='fast'&&!PACE96.depth&&!E3.tools.busy()&&!Z100.st&&!Z101.raf&&!window.E2?.run&&!DUEL.raf&&!CAM.raf&&!FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!CUR_MODAL&&!document.hidden&&
    !arriving()&&performance.now()-(PERF92.lastInput||0)>400;
  const stale=()=>{const k=key();return !!k&&(back?.key!==k||back.walk||back.podium)};
  const paint=draw;
  draw=function(){
    if(only)return paint.apply(this,arguments);
    /* a zoom is about to leave the home view (the wheel and the pinch set CAM.z, the button S.zoomIn), and it is not your turn (E3 has its own pictures there) */
    const away=S&&(CAM.z>1||S.zoomIn),defer=p95Defer;let shot=false;
    if(atHome&&armed&&away&&SPEED!=='fast'&&may()&&!E3.tools.mine())try{if(key()){armed=false;shot=same=true;E3.hold(shoot);E15.stats.first++}}catch(e){console.error(e);only=false}
    else if(!atHome&&away&&back&&zoom444Active()&&performance.now()-redo>250&&SPEED!=='fast'&&may()&&!Z100.force&&!E3.tools.mine())try{const k=key();if(k&&back.key!==k){redo=performance.now();shot=same=true;E3.hold(shoot);E15.stats.again++}}catch(e){console.error(e);only=false}
    let r;if(shot)p95Defer=()=>false;
    try{r=paint.apply(this,arguments)}finally{if(shot)p95Defer=defer}
    atHome=!!window.E3?.tools.isHome({tw:TW});if(atHome&&!away)armed=true;
    if(!timer&&may()&&(CAM.z||S.zoomIn)&&!zoom444Active()&&stale())ask();return r};
  function ask(){timer=setTimeout(()=>{timer=0;try{if(!may()||!(CAM.z||S.zoomIn)||!stale())return;if(E3.pictures().border?.key!==E3.tools.look())return;if(still())make();else ask()}catch(e){console.error(e);only=false}},150)}
  E15.state=()=>({back:!!back&&back.key===key(),box:!!back?.box});
  E15.fresh=()=>{make();return back};E15.key=key; /* tests */
  E15.clear=()=>{back=null;image.width=image.height=0}; /* E5: nothing is on screen */
  E15.hold=fn=>{const o=E15.on;E15.on=false;try{return fn()}finally{E15.on=o}};
  BUS.on('event.start',()=>{back=null;soft=atHome=same=false;armed=true});
})();
