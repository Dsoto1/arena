/* EXPERIMENT E3 · C3-perf · not part of the game. Loaded after it by the bench (EXP=…,e3-wide.js).
   While a zoom moves in a quiet local turn, 445 and 447 reuse pictures of the board, but only where those pictures fill the screen. The
   camera keeps the acting fighter in view, so between about 1.2x and 1.6x a third of all views show scenery beside the home view and
   every such step repaints the whole scene. 447 also draws the home view live at the first step of a zoom-out: the stall at the start.
   Here three pictures, all made BEFORE they are needed:
     border  the scenery at the home scale with a margin round it (28/13/28/21 % left/top/right/bottom: the worst view found by
             coverage.cjs), painted once per scene look with the game's own painters, in stages while the board is idle;
     home    the whole board at the home scale: the canvas itself when a zoom starts there, or one home draw while resting zoomed in
             after the scene changed;
     near    the canvas when a zoom starts zoomed in (447's, feathered in place the first time a step leaves it).
   A step is one to three cropped blits. No step repaints the scene. Replaces 447 and 445's copy; day arenas with stands only, else the
   game's own path. Two canvases are kept and reused: no canvas is made per gesture.
   After a move the first zoom also glides: zoomed in, the view follows the fighter, and it still stands where the last zoom left it (86 camFocus, about 20 draws).
   445 and 447 use no picture while it glides, so that every step of the first zoom of a turn is painted live. The glide only moves the view: the same pictures
   serve it, laid where the view is (E3.glide=false: as they do).
   445 and 447 also stand aside at the start of your turn (coin or card) and while you aim. Here the whole of your own turn counts, phase and chosen action are part of
   the key (E3.all=false: only while you may walk, as they do). Computer turns stay live: nothing stands still there for as long as a zoom takes.
   Memory: border 2.1 screens + home 1 + near 1.   Off: localStorage flavius_e3off=1 */
(()=>{let off=false;try{off=localStorage.getItem('flavius_e3off')==='1'}catch{}
if(!off&&Zoom444.on&&Z100.on&&!HEADLESS&&typeof zb101Point==='function'){
  const M={l:.28,r:.28,t:.13,b:.21},NAMES=['under','deco','top','light'],E3=window.E3={on:true,glide:true,all:true,watch:true,M,stats:{steps:0,live:0,strips:0,near:0,homeFree:0,homeDrawn:0,borders:0,stages:0,maxStage:0}};
  const st=E3.stats,want={},dpr=()=>window.devicePixelRatio||1;
  const wasWide=Wide447.on;E3.set=v=>{E3.on=v;Wide447.on=v?false:wasWide;if(!v)drop()};Wide447.on=false;
  let seen=null,near=null,home=null,border=null,fresh=false,making=0,job=null,timer=0;const pool=[];
  /* Browsers record canvas commands and rasterise them at the first use. Work done while idle would then be paid in the first step after
     all: read one pixel through a tiny canvas, and it is finished now. */
  const tiny=document.createElement('canvas');tiny.width=tiny.height=1;const tg=tiny.getContext('2d',{willReadFrequently:true});
  let can=true;const finish=c=>{if(!can||!c?.width)return;try{tg.drawImage(c,0,0,1,1,0,0,1,1);tg.getImageData(0,0,1,1)}catch{can=false}};E3.finish=finish;
  const eligible=()=>E3.on&&S&&!S.over&&!S.busy&&!S.ed94&&!S.onl&&!S.sim&&!S.tutorial&&!S.snap&&!S.clean&&!CUR_MODAL&&!document.hidden&&
    (S.phase==='action'&&(E3.all||S.mode==='move')||E3.all&&S.phase==='choice')&&humanTurn()&&(!CAM.raf||E3.glide&&moving())&&!DUEL.raf&&!FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!LAYERS93.dbg.size&&
    !(typeof duelZoneOn==='function'&&duelZoneOn())&&cv.width>0;
  /* What the board shows of the match: the walk, the match log (every action of a player writes a line), the dice, everyone's place, state and hit points (a gladiator's are kept by body part) */
  const signature=()=>[S.turnNo,S.cur,S.phase,S.mode,ROT89.k,STANDS,cur().mv,cur().attacks,cur().focusRoll,cv.width,cv.height,S.logLines?.length,RNG?.s,(S.blood||[]).length,(S.rubble||[]).length,(S.pillars||[]).length,
    ...S.players.map(p=>[p.r,p.c,p.alive,p.exited,p.underground,p.netted,p.carrying,p.wR?.key,p.wL?.key,...Object.values(p.hp||{})]),...S.npcs.map(p=>[p.r,p.c,p.alive,p.out,p.hp,p.netted,p.tamedBy])].join('|');
  /* the glide outlasts the zoom by a few draws: until the settle begins (its timer is Z100.st) they are laid from the same pictures */
  let soft=false;const moving=()=>zoom444Active()||!!window.E2?.run||E3.glide&&soft&&!!Z100.st;
  const spare=()=>{let c=pool.find(c=>c!==near?.image&&c!==home?.image);if(!c){c=document.createElement('canvas');pool.push(c)}return c};
  const copy=()=>{const c=spare();if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}
    const g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0);g.globalCompositeOperation='source-over';return c};
  function drop(){near=home=border=null;job=null;for(const c of pool)c.width=c.height=0;pool.length=0}
  /* near was lit for the close-up: its rim fades into the wider picture (447's own fade) */
  const soften=p=>{const g=p.image.getContext('2d'),w=p.image.width,h=p.image.height,m=Math.max(8,Math.round(Math.min(w,h)*.1));g.globalCompositeOperation='destination-out';
    for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,m,0,0,0,m,h],[w,0,w-m,0,w-m,0,m,h],[0,0,0,m,0,0,w,m],[0,h,0,h-m,0,h-m,w,m]]){const f=g.createLinearGradient(x0,y0,x1,y1);
      f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(rx,ry,rw,rh)}g.globalCompositeOperation='source-over';p.soft=true};
  const place=p=>{const k=TW/p.tw,d=dpr();return {k,x:d*(OX-k*p.ox)-k*(p.px||0),y:d*(OY-k*p.oy)-k*(p.py||0),w:p.image.width*k,h:p.image.height*k}};
  const covers=v=>v.x<=.01&&v.y<=.01&&v.x+v.w>=cv.width-.01&&v.y+v.h>=cv.height-.01;
  /* one picture inside a box of whole pixels, cropped with a margin so that no edge is resampled. Enlarged at the default quality and shrunk
     at 'high', as 445 and 447 do: 'high' for every picture made the zoom in slower than it ships. */
  const blit=(p,v,x,y,w,h)=>{const I=p.image,k=v.k,l=Math.max(0,Math.floor((x-v.x)/k)-2),t=Math.max(0,Math.floor((y-v.y)/k)-2),r=Math.min(I.width,Math.ceil((x+w-v.x)/k)+2),b=Math.min(I.height,Math.ceil((y+h-v.y)/k)+2);
    if(w<=0||h<=0||r<=l||b<=t)return;const part=x>0||y>0||x+w<cv.width||y+h<cv.height;ctx.imageSmoothingQuality=k<1?'high':'low';
    if(part){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}ctx.drawImage(I,l,t,r-l,b-t,v.x+l*k,v.y+t*k,(r-l)*k,(b-t)*k);if(part)ctx.restore()};
  /* where near is solid once its rim has been faded: nothing under it needs drawing */
  const solid=v=>{const m=Math.max(8,Math.round(Math.min(near.image.width,near.image.height)*.1))*v.k;return {x:v.x+m,y:v.y+m,w:v.w-2*m,h:v.h-2*m}};
  /* what this step can be made of, or null: the game's own path */
  const plan=()=>{
    const P=near||home;if(!P||P.key!==signature())return null;
    if(home&&!home.box&&border)unbox(home); /* taken before the border was there */
    const n=place(P);if(!P.soft&&n.k>=1&&covers(n))return [[P,n]];
    if(!home||home.key!==P.key)return null;
    const h=near?place(home):n,out=[];
    if(!covers(h)){if(!border||border.key!==look())return null;const b=place(border);if(!covers(b))return null;out.push([border,b,h]);st.strips++}
    out.push(near&&E3.holes!==false?[home,h,solid(n)]:[home,h]);if(near)out.push([near,n]);return out};
  /* the pictures, bottom first; a picture with a hole only where the one above it does not reach, two pixels under its edge */
  const lay=L=>{for(const [p,v,hole] of L){
    if(!hole){blit(p,v,0,0,cv.width,cv.height);continue}
    const W=cv.width,H=cv.height,a=Math.max(0,Math.ceil(hole.x)+2),b=Math.max(0,Math.ceil(hole.y)+2),c=Math.min(W,Math.floor(hole.x+hole.w)-2),e=Math.min(H,Math.floor(hole.y+hole.h)-2);
    for(const [x,y,w,h] of c<=a||e<=b?[[0,0,W,H]]:[[0,0,W,b],[0,e,W,H-e],[0,b,a,e-b],[c,b,W-c,e-b]])blit(p,v,x,y,w,h)}};
  const layers=drawLayers93;
  drawLayers93=function(){
    if(!making&&E3.on&&(CAM.z||home&&TW===home.tw)&&(near||home)&&moving()&&!Z100.force&&eligible()){
      const L=plan();
      if(L){
        ctx.save();
        try{
          ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(ctx.filter!=='none')ctx.filter='none';ctx.imageSmoothingEnabled=true;
          if(near&&L.length>1&&!near.soft&&L.some(l=>l[0]===near))soften(near);
          lay(L);
          if(home?.box&&TW<=home.tw*1.05){const v=place(home),b=home.box;ctx.drawImage(b.image,v.x+b.x*v.k,v.y+b.y*v.k,b.image.width*v.k,b.image.height*v.k)}
          st.steps++;soft=true;seen={game:S,tw:TW,ox:OX,oy:OY,w:cv.width,h:cv.height};return;
        }finally{ctx.restore()}
      }
      st.live++;
    }
    soft=false;const r=layers.apply(this,arguments);
    seen=S?{game:S,tw:TW,ox:OX,oy:OY,w:cv.width,h:cv.height,sharp:Z100.force||!moving()}:null;
    return r};
  const input=Zoom444.manual;
  Zoom444.manual=function(){const z=CAM.z??DUEL.z,calm=!zoom444Active();input.apply(this,arguments);if(E3.on&&(CAM.z??DUEL.z)!==z&&(calm||!(near||home)))fresh=true};
  const isHome=v=>Z100.u?.tw&&Math.abs(v.tw-Z100.u.tw)<1e-6;
  /* the outermost draw: at the first step of a gesture the canvas still holds the last picture */
  const paint=draw;
  draw=function(){
    if(making||!E3.on)return paint.apply(this,arguments);
    if(fresh&&seen&&!seen.sharp&&(near||home)&&(near||home).key===(eligible()?signature():0))fresh=false; /* slow notches: the canvas holds a soft step, the good copies are still here */
    if(fresh){fresh=false;near=null;
      if(eligible()&&CAM.z&&seen&&seen.game===S&&seen.w===cv.width&&seen.h===cv.height){
        const p={...seen,px:0,py:0,key:signature()};
        if(isHome(seen)){home=null;p.image=copy();unbox(p);home=p;st.homeFree++}else{p.image=copy();near=p;st.near++}}}
    WK445.forget?.();                                   /* 445 would take its own copy of the same canvas */
    const r=paint.apply(this,arguments);
    if(S&&!S.over&&!moving())ask();
    return r};
  /* Zoomed in past 1.05x the game draws neither Flavius's box nor its podium (192, 271). The home view has both: lay the border's
     scenery (painted without them) over that spot, or an empty box travels with the zoom and vanishes when it rests. As long as there is no border (the first moments
     of a match, or while a dead spectator is carried off) it travels, as with 445's copy today. */
  const unbox=p=>{if(!border||border.key!==look()||SETTINGS.flavius===false)return;const d=dpr(),z=AR91.z,s=[TW,TH,OX,OY];let F;
    try{TW=p.tw;TH=TW/2;OX=p.ox;OY=p.oy;AR91.z=1;F=flavXY89()}finally{[TW,TH,OX,OY]=s;AR91.z=z}
    const x=Math.max(0,Math.floor((F.cx-F.w*.95)*d)),y=0,w=Math.min(p.image.width-x,Math.ceil(F.w*1.9*d)),h=Math.min(p.image.height,Math.ceil((F.cy+F.h*1.75)*d));
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(p.image,x,y,w,h,0,0,w,h);p.box={image:c,x,y}; /* put back below 1.05x */
    p.image.getContext('2d').drawImage(border.image,border.px+x,border.py+y,w,h,x,y,w,h)};
  /* ---- the pictures made at rest ---- */
  const lk=(n,k)=>{const f=String(k).split('|').slice(5);if(n==='top')f.pop();return f.join('|')}; /* 'top' ends in Flavius's box attached/detached */
  const usable=()=>STANDS&&ar91On()&&!ar91Lud()&&!night91On()&&Z100.u?.tw&&!CORPSES.length /* a dead spectator and the slaves who fetch him: 55 draws them with the stands, and they move */&&NAMES.every(n=>want[n]);
  function look(){return usable()?[Z100.u.tw,Z100.u.ox,Z100.u.oy,cv.width,cv.height,...NAMES.map(n=>want[n].look),S.spect.reduce((s,p)=>s+(p.gone?'':p.id+':'+p.sec+','),'')].join('|'):null}
  let ring=null; /* set while the border is painted: {g,out} */
  const DUMMY={cv:null,key:'e3'};
  {const base=ar91Layer;ar91Layer=function(name,key,paintIt){
    if(ring){if(name==='deco')paintIt(ring.g,ring.out);return DUMMY}
    if(NAMES.includes(name)&&typeof paintIt==='function'&&!ZB101.inB)want[name]={look:lk(name,key),paint:paintIt};
    return base.apply(this,arguments)}}
  {const base=ar91Blit;ar91Blit=function(L){if(L===DUMMY)return;return base.apply(this,arguments)}}
  function* stages(){
    const key=look(),u={...Z100.u},d=dpr(),W=cv.width,H=cv.height,px=Math.round(W*M.l),py=Math.round(H*M.t),image=border?.image||document.createElement('canvas');
    border=null;const w=W+px+Math.round(W*M.r),h=H+py+Math.round(H*M.b);if(image.width!==w||image.height!==h){image.width=w;image.height=h}
    const g=image.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    const at=(c,fn,y0=0,y1=h)=>{const s=[TW,TH,OX,OY,AR91.z,AR91.det,AR91PAT];c.save();
      try{c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,y0,w,y1-y0);c.clip();c.setTransform(d,0,0,d,px,py);TW=u.tw;TH=TW/2;OX=u.ox;OY=u.oy;AR91.z=1;AR91.det=true;const t=ar91Tex();AR91PAT=t?c.createPattern(t,'repeat'):null;fn()}
      finally{c.restore();[TW,TH,OX,OY,AR91.z,AR91.det,AR91PAT]=s}};
    const bands=Math.max(1,Math.ceil(w*h/1.2e6)),cut=i=>Math.round(h*i/bands),none=()=>({fires:[],walls:[]});
    for(let i=0;i<bands;i++){at(g,()=>want.under.paint(g,none()),cut(i),cut(i+1));finish(image);yield}
    /* benches, banners and the crowd: the game's own drawStands, drawn on the border instead of the board */
    {const keep=(S.spect||[]).map(p=>[p,p._x,p._y,DRAWN91.get(p)]),T=CR91.T,seen91=CR91.seen;
      at(g,()=>{ring={g,out:none()};zb101Point(g,()=>false);try{drawStands()}finally{zb101Unpoint();ring=null}});
      for(const [p,x,y,v] of keep){p._x=x;p._y=y;if(v)DRAWN91.set(p,v)}CR91.T=T;CR91.seen=seen91}finish(image);yield;
    const out=none();for(let i=0;i<bands;i++){at(g,()=>want.top.paint(g,i?none():out),cut(i),cut(i+1));finish(image);yield}
    {const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');for(let i=0;i<bands;i++){at(q,()=>want.light.paint(q,none()),cut(i),cut(i+1));finish(c);yield}
      g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.drawImage(c,0,0);g.restore();finish(image);c.width=c.height=0}yield;
    at(g,()=>{zb101Point(g,()=>false);try{ar91Flames(out.fires,false)}finally{zb101Unpoint()}});
    /* the sky: the home view's own, its edge columns and rows carried on */
    {const s=AR91.L.sky?.cv;if(s){const sx=s.width/W,sy=s.height/H;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';
      g.drawImage(s,px,py,W,H);g.drawImage(s,0,0,1,s.height,0,py,px,H);g.drawImage(s,s.width-1,0,1,s.height,px+W,py,w-px-W,H);g.drawImage(s,0,0,s.width,1,0,0,w,py);g.drawImage(s,0,s.height-1,s.width,1,0,py+H,w,h-py-H);g.restore()}}
    if(key!==look())return;
    finish(image);border={image,key,tw:u.tw,ox:u.ox,oy:u.oy,px,py};st.borders++;
  }
  const rested=()=>!moving()&&!Z100.st&&!Z101.raf&&!window.E2?.run&&performance.now()-(PERF92.lastInput||0)>400&&!(WALKS91.get(S)&&!WALKS91.get(S).done);
  /* Nobody here will act any more: a match you watch, or your gladiator is out. It has no quiet turn of yours, so the border is painted between the others' moves. Nothing in it is
     changed by a match (E3.watch=false: only in your own turn). For E15; the other two pictures stay your own turn's. */
  const watching=()=>E3.watch&&S&&!S.over&&S.phase!=='setup'&&!S.ed94&&!S.onl&&!S.sim&&!S.snap&&!S.clean&&SPEED!=='fast'&&!CUR_MODAL&&!document.hidden&&cv.width>0&&!S.players.some(p=>!p.cpu&&p.alive&&!p.exited)&&
    !PACE96.depth&&!FX.length&&!FXL.length&&!HITFX.length&&!PUSH100.raf&&!CAM.raf&&!DUEL.raf&&!LAYERS93.dbg.size;
  E3.hold=fn=>{const s=seen,o=E3.on,q=soft;E3.on=false;try{return fn()}finally{E3.on=o;seen=s;soft=q}}; /* tests: draw something else, then go on */
  /* the home view is drawn in advance only while you may walk, as before: not again for every attack you try out (a zoom out there is E15's) */
  const needBorder=()=>usable()&&border?.key!==look(),needHome=()=>(CAM.z||S.zoomIn)&&S.phase==='action'&&S.mode==='move'&&home?.key!==signature();
  function ask(){if(timer||!E3.on)return;timer=1;const go=()=>{timer=0;try{idle()}catch(e){console.error(e);making=0;ring=null;job=null}};typeof requestIdleCallback==='function'?requestIdleCallback(go,{timeout:1500}):setTimeout(go,120)}
  const FLAT={z:1,from:1,t0:-2000,on:false};
  function idle(){
    if(!E3.on||!S||S.over)return;const mine=eligible();if(!rested()||!mine&&!((job||needBorder())&&watching())){if(mine)ask();return}
    const t=performance.now();
    if(mine&&needHome()&&!needBorder()){
      /* the zoom button's close-up is DUEL's: a phone held sideways starts every match in it */
      const z=CAM.z,zi=S.zoomIn,D={...DUEL},f=Z100.force,bud=Z101.budget;making=1;home=null;
      try{CAM.z=null;S.zoomIn=false;Object.assign(DUEL,FLAT);Z100.force=true;Z101.budget=99;paint();if(seen&&isHome(seen)){const p={...seen,px:0,py:0,key:signature()};p.image=copy();unbox(p);finish(p.image);home=p;st.homeDrawn++}}
      finally{CAM.z=z;S.zoomIn=zi;Object.assign(DUEL,D);Z100.force=true;Z101.budget=99;try{paint()}finally{Z100.force=f;Z101.budget=Math.min(bud,1);making=0}}
      seen={game:S,tw:TW,ox:OX,oy:OY,w:cv.width,h:cv.height};
    }else if(needBorder()||job){if(!job||job.key!==look())job={key:look(),it:stages()};if(job.it.next().done)job=null}else return;
    const ms=performance.now()-t;st.stages++;st.maxStage=Math.max(st.maxStage,ms);(st.ms||(st.ms=[])).push(Math.round(ms));ask()}
  E3.state=()=>({near:!!near,home:home?.key===signature(),border:!!border&&border.key===look(),pool:pool.length,px:pool.reduce((s,c)=>s+c.width*c.height,0)+(border?border.image.width*border.image.height:0)});
  E3.pictures=()=>({near,home,border});
  E3.tools={FLAT,place,covers,lay,look,isHome,unbox:p=>unbox(p),busy:()=>!!making||moving(),mine:()=>eligible()}; /* for E15 */
  E3.clear=()=>{if(making)return;drop();fresh=false;seen=null}; /* E5: nothing is on screen, let the pictures go */
  BUS.on('event.start',drop);
  for(const n of ['resize'])addEventListener(n,()=>{near=home=null},true);
}})(); /* a function scope: a helper declared in a bare block would replace a game function of the same name */
