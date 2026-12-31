/* panels475.js — C17: what the match panels cost a PLAYING match, variant against variant INSIDE one match (the Practice duel, both seats the computer, Normal speed,
   whole board). A block is BLOCK seconds; the variants take turns (A B C … C B A …) for ROUNDS rounds, so a slow stretch of the match or of the machine hits them all.
   A variant is a diagnostic style sheet and/or a switch: none of them is a setting. A report, never a pass or fail.
   SIZE=1920x990@2  ONLY=base,noSide,…  BLOCK=3  ROUNDS=4  QUICK=1 */
const {chromium,engine}=require('../tests/_browser'),T=require('../tests/_wait'),serve=require('../perf95/serve');const path=require('path');
const Q=!!process.env.QUICK,[,W,H,D]=/^(\d+)x(\d+)@([\d.]+)$/.exec(process.env.SIZE||(Q?'1000x640@1':'1920x990@2')).map(Number),BLOCK=+process.env.BLOCK||(Q?1.5:3),ROUNDS=+process.env.ROUNDS||(Q?2:4);
const hide=s=>s+','+s.split(',').map(x=>x+' *').join(',')+'{visibility:hidden!important}';
const ARENA=process.env.ARENA||'';   /* ARENA=day|night = Astra's Roma (471) · std|stdN = Roma chosen but its art refused: the ordinary arena with the same 32 fans, by day / night · unset = the plain duel */
const VAR={
  base:{},
  bare:{css:'body *{visibility:hidden!important}canvas{visibility:visible!important}'},
  noSide:{css:hide('aside.side')},
  noBoard:{css:hide('#board')},noRoster:{css:hide('#rosterGrp')},noNpc:{css:hide('#npcPanel,#crowdPanel')},
  noUpd:{flag:'noUpd'},                                  /* the panels stand still: what is left is their standing cost */
  noShadow:{css:'aside.side *{box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important;mix-blend-mode:normal!important}'},
  /* the owner's Safari timeline (31 Dec, a real Mac): at a refresh the WHOLE page is painted again, the part below the window included. short = nothing below the
     window is there · cv = panels outside the window are not painted · layers = every panel on a layer of its own · boxed = every panel paints inside its own box */
  short:{css:'main.layout{max-height:calc(100vh - 60px)!important;overflow:hidden!important}'},cv:{css:'main.layout>*>*{content-visibility:auto;contain-intrinsic-size:auto 300px}'},
  layers:{css:'main.layout>*>*{will-change:transform}'},boxed:{css:'main.layout>*>*{contain:layout paint}'},
  /* which part of the box does it: layout only · paint only · only the fighter's panels and the command bar · the two columns as two boxes */
  boxL:{css:'main.layout>*>*{contain:layout}'},boxP:{css:'main.layout>*>*{contain:paint}'},boxSide:{css:'aside.side>*,#actions,[data-p469="actions"]{contain:layout paint}'},boxCols:{css:'main.layout>*{contain:layout paint}'},
  noAnim:{css:'aside.side *,aside.side *::before,aside.side *::after{animation:none!important;transition:none!important}'},
  noBox:{css:'aside.side *{box-shadow:none!important}'},noText:{css:'aside.side *{text-shadow:none!important}'},
  noFilter:{css:'aside.side *{filter:none!important;backdrop-filter:none!important}'},noBlend:{css:'aside.side *{mix-blend-mode:normal!important}'},
  layerBoard:{css:'[data-p469="board"]{will-change:opacity}'},
  layerHot:{css:'[data-p469="board"] :is(.mvtrack,.hint,.statrow,.econ,.pieces,.nums){will-change:opacity}'},
  layerAvatar:{css:'[data-p469="board"] .avatar{will-change:opacity}'},noFig:{css:hide('[data-p469="board"] .avatar')},
  /* frz…: the patch leaves one panel (or one part of the player board) as it stands, the rest is refreshed as always: what does THAT part's change cost? */
  frzBoard:{frz:'#board'},frzStatus:{frz:'#status'},frzRoster:{frz:'#roster,#rosterHd'},frzTurn:{frz:'#turnInd'},frzActs:{frz:'#actions'},frzNpc:{frz:'#npcPanel'},
  /* w…: no panel takes the refresh (as onlyNone) AND, while the refresh runs, one kind of write to the visible page is dropped: which kind makes the engine paint?
     wAll every write · wChild adding / removing / replacing nodes and text · wAttr attributes (hidden, title, id … included) · wClass classes · wStyle inline styles · wSame only writes of the value already there */
  wAll:{frz:'!#none',skip:'child,attr,class,style'},wChild:{frz:'!#none',skip:'child'},wAttr:{frz:'!#none',skip:'attr'},wClass:{frz:'!#none',skip:'class'},wStyle:{frz:'!#none',skip:'style'},wSame:{frz:'!#none',skip:'same'},
  /* only…: every panel is left standing but one (the whole refresh still runs, its script included); onlyNone = the script alone */
  onlyNone:{frz:'!#none'},onlyBoard:{frz:'!#board'},onlyStatus:{frz:'!#status'},onlyRoster:{frz:'!#roster,#rosterHd'},onlyTurn:{frz:'!#turnInd'},onlyActs:{frz:'!#actions'},onlyNpc:{frz:'!#npcPanel'},onlyBtns:{frz:'!#btnDrawB,#ctTog,#btnTicket'},
  frzMv:{frz:'.mvtrack'},frzHint:{frz:'.hint'},frzStat:{frz:'.statrow'},frzEcon:{frz:'.econ'},frzPieces:{frz:'.pieces'},frzWarms:{frz:'.warms'},frzHead:{frz:'.pb-head'},frzAv:{frz:'.avatar'},
  /* t…: the panels stand still (as noUpd) and ONE thing a refresh does is done alone, five times a second: which of them makes the engine paint? */
  tPark:{flag:'noUpd',tick:'park'},tTwin:{flag:'noUpd',tick:'twin'},tBodyCls:{flag:'noUpd',tick:'bodyCls'},tBodyTog:{flag:'noUpd',tick:'bodyTog'},tChild:{flag:'noUpd',tick:'child'},
  /* the fighter board's markup written 5 times a second into a hidden node (as the refresh does with its twins): with its pictures, without them, into a loose node, and with every :has() rule taken out */
  tTwinBoard:{flag:'noUpd',tick:'twinBoard'},tTwinPlain:{flag:'noUpd',tick:'twinPlain'},tLooseBoard:{flag:'noUpd',tick:'looseBoard'},tTwinNoHas:{flag:'noUpd',tick:'twinNoHas'},noHas:{flag:'noHas'},
  /* one small thing alone, 5 times a second: a copy of the command bar put next to it and taken out again (unseen · not laid out · at the end of the page · empty),
     a text or an attribute changed in the shown bar */
  tTwinIn:{flag:'noUpd',tick:'twinIn'},tTwinInNone:{flag:'noUpd',tick:'twinInNone'},tTwinInBody:{flag:'noUpd',tick:'twinInBody'},tTwinInEmpty:{flag:'noUpd',tick:'twinInEmpty'},tBarTxt:{flag:'noUpd',tick:'barTxt'},tBarAttr:{flag:'noUpd',tick:'barAttr'},
  /* an attribute nobody styles, set on one element of the fighter board (tBoardTxt: on the name; 70 ms each time on the Mac): the same with the page's observers muted,
     on other elements, as a class, and with the panel's shadows and filters off */
  tBoardQuiet:{flag:'noUpd',tick:'boardQuiet'},tBoardRoot:{flag:'noUpd',tick:'boardRoot'},tBoardLast:{flag:'noUpd',tick:'boardLast'},tBoardAv:{flag:'noUpd',tick:'boardAv'},tBoardCls:{flag:'noUpd',tick:'boardCls'},
  tRosterAttr:{flag:'noUpd',tick:'rosterAttr'},tSideAttr:{flag:'noUpd',tick:'sideAttr'},tBoardHead:{flag:'noUpd',tick:'boardHead'},
  tBoardTxtNoShadow:{flag:'noUpd',tick:'boardTxt',css:'aside.side *{box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important;mix-blend-mode:normal!important}'},
  /* a number in the fighter board changes by a hair, 5 times a second (70 ms each time on the Mac): colour only (no layout) · text only · and the text change with one part of the look taken away */
  tBoardColor:{flag:'noUpd',tick:'boardColor'},tBoardTxtOnly:{flag:'noUpd',tick:'boardTxtOnly'},
  xAvatar:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side .avatar{visibility:hidden!important}'},xBlend:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side *::before,aside.side *::after{mix-blend-mode:normal!important}aside.side *{mix-blend-mode:normal!important}'},
  xBgImg:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side *,aside.side *::before,aside.side *::after{background-image:none!important}'},xBoxSh:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side *{box-shadow:none!important}'},
  xTextSh:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side *{text-shadow:none!important}'},xFilter:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side *{filter:none!important}'},
  xSvg:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side svg{visibility:hidden!important}'},xImg:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side img,aside.side canvas{visibility:hidden!important}'},
  xContain:{flag:'noUpd',tick:'boardTxtOnly',css:':is([data-p469="board"],#board)>*{contain:layout paint}'},xRest:{flag:'noUpd',tick:'boardTxtOnly',css:'aside.side>:not([data-p469="board"]):not(#board){display:none!important}'},
  tDraw:{flag:'noUpd',tick:'draw'},tLayout:{flag:'noUpd',tick:'layout'},tBoardTxt:{flag:'noUpd',tick:'boardTxt'},tStatusTxt:{flag:'noUpd',tick:'statusTxt'},tSame:{flag:'noUpd',tick:'same'},
  /* the refresh also draws the whole board (about 400 pictures): rNoCv = the refresh leaves the board canvas alone · wAllNoCv = no visible write and no drawing ·
     wNothing = nor any write to the hidden twins (the refresh only computes) · layerCv / layerSide3d = the canvas / the side column on a layer of its own */
  wTarg:{frz:'!#none',skip:'child,attr,class,style,targ'},wLoose:{frz:'!#none',skip:'child,attr,class,style,loose'},wHold:{frz:'!#none',skip:'child,attr,class,style,hold'},w469:{frz:'!#none',skip:'child,attr,class,style,t469'},
  /* 469's unseen copy of the command bar, placed otherwise (P469.css): far off to the left · not laid out at all · no layer order of its own · boxed in */
  bFar:{bar:'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none;will-change:auto;z-index:auto'},bNone:{bar:'display:none'},
  bZ:{bar:'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;will-change:auto;z-index:auto'},bBox:{bar:'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;will-change:auto;contain:layout style paint'},
  bStatic:{bar:'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;will-change:auto;z-index:auto;filter:none;box-shadow:none;height:0;overflow:hidden'},
  /* the command bar: barFrz = the whole page is refreshed but nothing is written to the bar (shown or copy) · wBarOnly = nothing is written to the page except the bar ·
     barOff = 469's bar patch off (the bar is built anew at each refresh, as before 469) */
  /* on top of 477 (diagnostic): the parts of the fighter board boxed too · the avatar frame kept as a layer of its own (painted once, then only placed) · both */
  boxIn:{css:':is(#board,[data-p469="board"])>*,:is(#board,[data-p469="board"]) .boardgrid>*{contain:layout paint}'},boxAv:{css:':is(#board,[data-p469="board"]) .avatar{will-change:transform}'},
  boxInAv:{css:':is(#board,[data-p469="board"])>*,:is(#board,[data-p469="board"]) .boardgrid>*{contain:layout paint}:is(#board,[data-p469="board"]) .avatar{will-change:transform}'},
  plusPaint:{css:'main.layout>*>*{contain:layout paint}'},   /* 477 with paint containment added (diagnostic) */
  off477:{flag:'off477'},   /* 477's panel boxes taken away for the block (base = as built: on in Safari's engine) */
  faceOff:{flag:'faceOff'},lazyOff:{flag:'lazyOff'},
  barFrz:{skip:'bar'},wBarOnly:{frz:'!#none',skip:'child,attr,class,style,notbar'},barOff:{flag:'barOff'},
  rNoCv:{skip:'canvas'},wAllNoCv:{frz:'!#none',skip:'child,attr,class,style,canvas'},wNothing:{frz:'!#none',skip:'child,attr,class,style,canvas,twin'},
  layerCv:{css:'#cv{transform:translateZ(0)}'},layerSide3d:{css:'aside.side{transform:translateZ(0)}'},
  layerSide:{css:'aside.side{will-change:opacity}'},
  layerPanels:{css:'aside.side>*{will-change:opacity}'},
  contain:{css:'aside.side>*{contain:layout paint style}'},
  off475:{flag:'off475'}                                 /* the module of this branch switched off, where it is built */
};
(async()=>{console.log('REPORT panels475 on '+engine+' '+W+'x'+H+'@'+D+' · block '+BLOCK+' s × '+ROUNDS+' rounds');const url=await serve(path.resolve(process.argv[2]||'flavius-arena.html'));
  const names=(process.env.ONLY||'base,noSide,noUpd,noBoard,noRoster,noShadow,layerSide,contain').split(',').filter(n=>VAR[n]);
  const b=await chromium.launch(),errs=[],c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:D,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  /* observer callbacks (resize, intersection, mutation) are script too, and run inside the engine's part of a frame: timed from the first line of the page */
  await p.addInitScript(()=>{const O=window.__obs={ro:0,io:0,mo:0,by:{}};for(const [name,k] of [['ResizeObserver','ro'],['IntersectionObserver','io'],['MutationObserver','mo']]){const B=window[name];if(!B)continue;
      window[name]=class extends B{constructor(cb,...r){const tag=k+' '+String(cb).replace(/\s+/g,' ').slice(0,90);super(function(){if(window.__muteObs&&(window.__muteObs===true||window.__muteObs.test(tag)))return;const a=performance.now();try{return cb.apply(this,arguments)}finally{const d=performance.now()-a;O[k]+=d;const e=O.by[tag]||(O.by[tag]={ms:0,n:0});e.ms+=d;e.n++}},...r);this.__tag=tag}observe(target,opt){try{if(k==='mo'&&opt&&(opt.attributes||opt.attributeFilter||opt.characterData)){(O.attr=O.attr||[]).push((target&&target.nodeType===1?target.tagName+(target.id?'#'+target.id:''):String(target&&target.nodeName))+' '+(opt.subtree?'subtree ':'')+(opt.attributeFilter?'filter:'+opt.attributeFilter.join(','):opt.attributes?'attributes ':'')+(opt.characterData?'text ':'')+'| '+this.__tag)}}catch(e){}return super.observe(target,opt)}}}});
  if(/^std/.test(ARENA))await p.route(/roma471-/,r=>r.fulfill({status:503,body:''}));
  await T.boot(p,{seed:439,ls:Object.assign({flavius_tok93auto:'0'},Object.fromEntries((process.env.LS||'').split(',').filter(Boolean).map(x=>x.split('='))))});   /* LS=flavius_has476off=1: a switch for the whole page */await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await T.ready(p,90000);
  await p.evaluate(a=>{window.__arena=a},ARENA);
  console.log('P477 '+JSON.stringify(await p.evaluate(()=>{window.__p477was=typeof P477!=='undefined'&&P477.on;return {on:window.__p477was,webkit:typeof P107S!=='undefined'&&P107S.webkit}})));
  await p.evaluate(async timing=>{window.__timing=timing;while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.fighterDetail='enhanced';SETTINGS.quality110='high';applySettings(false);menuShow();
    const r0=render;window.__n={render:0,draw:0};{const d0=draw;draw=function(){__n.draw++;const a=performance.now();try{return d0.apply(this,arguments)}finally{__n.drawMs=(__n.drawMs||0)+performance.now()-a}}}
    /* the write filter of the w… variants: active only inside a refresh, only for nodes in the visible page (never the hidden twins) */
    {window.__skip='';window.__inR=0;window.__skipped={};const twin=x=>!!(x&&x.nodeType===1&&(x.id==='p107hold'||x.dataset&&x.dataset.p469&&x.style&&x.style.visibility==='hidden'));
      /* never the patch's own plumbing: the holder of the twins and 469's twin of the command bar, nor anything inside them */
      /* writes that are NOT to the shown page fall into four kinds, each of which a variant can drop too: targ = the node moved is a twin or the holder itself ·
         loose = the target is not in the page · hold = inside the hidden holder · t469 = inside 469's unseen copy of the command bar */
      window.__kinds={};const kind=(n,arg)=>{if(twin(arg))return 'targ';if(!n.isConnected)return 'loose';const e=n.nodeType===1?n:n.parentElement;if(!e||!e.closest)return '';if(e.closest('#p107hold'))return 'hold';const r=e.closest('[data-p469]');return r&&twin(r)?'t469':''};
      const inBar=(n,arg)=>{try{if(arg&&arg.nodeType===1&&arg.dataset&&arg.dataset.p469==='actions')return true;const e=n.nodeType===1?n:n.parentElement;return !!(e&&e.closest&&e.closest('[data-p469="actions"],#actions'))}catch(x){return false}};
      const live=(n,arg)=>{if(!window.__inR||!n)return false;if(window.__skip==='bar')return inBar(n,arg);if(window.__skip.indexOf('notbar')>=0&&inBar(n,arg))return false;const k=kind(n,arg);if(k)__kinds[k]=(__kinds[k]||0)+1;if(!window.__skip)return false;if(window.__skip.indexOf('twin')>=0)return true;return k?window.__skip.indexOf(k)>=0:true};
      const cnt=k=>{__skipped[k]=(__skipped[k]||0)+1},on=k=>k!=='canvas'&&k!=='same'&&window.__skip==='bar'||window.__skip.indexOf(k)>=0;
      for(const m of ['drawImage','fillRect','clearRect','strokeRect','fill','stroke','fillText','strokeText','putImageData']){const C=CanvasRenderingContext2D.prototype,b=C[m];C[m]=function(){if(window.__inR&&window.__skip&&on('canvas')&&this.canvas&&this.canvas.isConnected){cnt('canvas');return}return b.apply(this,arguments)}}
      const fn=(P,name,kind,same)=>{const b=P[name];if(typeof b!=='function')return;P[name]=function(){if(live(this,arguments[0])){if(on(kind)){cnt(kind);return name==='toggle'||name==='toggleAttribute'?false:name==='appendChild'||name==='insertBefore'||name==='replaceChild'||name==='removeChild'?arguments[0]:undefined}
          if(same&&on('same')&&same.apply(this,arguments)){cnt('same');return}}return b.apply(this,arguments)}};
      const prop=(P,name,kind,same)=>{const d=Object.getOwnPropertyDescriptor(P,name);if(!d||!d.set)return;Object.defineProperty(P,name,{configurable:true,enumerable:d.enumerable,get:d.get,set(v){if(live(this)){if(on(kind)){cnt(kind);return}if(same&&on('same')&&same.call(this,v)){cnt('same');return}}return d.set.call(this,v)}})};
      for(const m of ['appendChild','insertBefore','removeChild','replaceChild'])fn(Node.prototype,m,'child');for(const m of ['append','prepend','before','after','remove','replaceWith','replaceChildren','insertAdjacentHTML','insertAdjacentElement','insertAdjacentText'])fn(Element.prototype,m,'child');
      prop(Node.prototype,'textContent','child',function(v){return this.textContent===String(v)});prop(Node.prototype,'nodeValue','child',function(v){return this.nodeValue===String(v)});prop(Element.prototype,'innerHTML','child');prop(Element.prototype,'outerHTML','child');prop(HTMLElement.prototype,'innerText','child');prop(CharacterData.prototype,'data','child');
      fn(Element.prototype,'setAttribute','attr',function(k,v){return this.getAttribute(k)===String(v)});fn(Element.prototype,'removeAttribute','attr',function(k){return !this.hasAttribute(k)});fn(Element.prototype,'toggleAttribute','attr');fn(Element.prototype,'setAttributeNS','attr');
      prop(HTMLElement.prototype,'hidden','attr',function(v){return this.hidden===!!v});prop(HTMLElement.prototype,'title','attr',function(v){return this.title===String(v)});prop(Element.prototype,'id','attr',function(v){return this.id===String(v)});prop(HTMLElement.prototype,'tabIndex','attr');
      prop(Element.prototype,'className','class',function(v){return this.className===String(v)});
      {const TL=DOMTokenList.prototype,own=t=>{try{return t&&t.__el}catch(e){return null}},d=Object.getOwnPropertyDescriptor(Element.prototype,'classList');
        Object.defineProperty(Element.prototype,'classList',{configurable:true,get(){const l=d.get.call(this);try{l.__el=this}catch(e){}return l}});
        for(const m of ['add','remove','toggle','replace']){const b=TL[m];TL[m]=function(){const e=own(this);if(e&&live(e)){if(on('class')){cnt('class');return false}
            if(on('same')){const has=c=>b===TL.toggle||1?e.classList.contains(c):false;const a=[...arguments];const noop=m==='add'?a.every(c=>e.classList.contains(c)):m==='remove'?a.every(c=>!e.classList.contains(c)):m==='toggle'&&a.length>1?e.classList.contains(a[0])===!!a[1]:false;if(noop){cnt('same');return m==='toggle'?!!a[1]:undefined}}}return b.apply(this,arguments)}}}
      {const SD=CSSStyleDeclaration.prototype,d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'style')||Object.getOwnPropertyDescriptor(Element.prototype,'style');
        if(d&&d.get)for(const P of [HTMLElement.prototype,SVGElement.prototype]){const dd=Object.getOwnPropertyDescriptor(P,'style');if(!dd||!dd.get)continue;
          /* an inline style seen through a proxy, so that style.width = … can be dropped too */
          Object.defineProperty(P,'style',{configurable:true,get(){const s=dd.get.call(this),e=this;if(!window.__inR||!window.__skip)return s;
            return new Proxy(s,{get(t,k){const v=t[k];return typeof v==='function'?function(){if((k==='setProperty'||k==='removeProperty')&&live(e)){if(on('style')){cnt('style');return ''}if(on('same')&&k==='setProperty'&&t.getPropertyValue(arguments[0])===String(arguments[1])){cnt('same');return}}return v.apply(t,arguments)}:v},
              set(t,k,v){if(live(e)){if(on('style')){cnt('style');return true}if(on('same')&&t[k]===String(v)){cnt('same');return true}}t[k]=v;return true}})},set(v){if(live(this)&&on('style')){cnt('style');return}return dd.set?dd.set.call(this,v):undefined}})}}}
    {const IDS=['status','rosterHd','roster','board','npcPanel','turnInd'],el=id=>document.querySelector('[data-p469="'+id+'"]')||document.getElementById(id);let k=0;
      window.__T={num(){const e=el('board');return e&&[...e.querySelectorAll('.nums,.stat b,.badge')].find(q=>q.firstChild&&q.firstChild.nodeType===3)},
      boardColor(){const n=__T.num();if(n){__T.k=(__T.k||0)^1;n.style.color=__T.k?'rgb(250,240,220)':'rgb(251,240,220)'}},
      boardTxtOnly(){const n=__T.num();if(n){__T.k=(__T.k||0)^1;const s=n.firstChild.nodeValue;n.firstChild.nodeValue=__T.k?s+'\u200a':s.replace(/\u200a$/,'')}},
      bq(sel){const e=el('board');return e&&(sel?e.querySelector(sel):e)},at(x){if(x){__T.k=(__T.k||0)^1;x.setAttribute('data-x475',__T.k)}},
      boardQuiet(){window.__muteObs=true;__T.at(__T.bq('.pname'));Promise.resolve().then(()=>Promise.resolve()).then(()=>{window.__muteObs=false})},
      boardRoot(){__T.at(__T.bq(''))},boardLast(){const e=__T.bq('');const L=e&&e.querySelectorAll('*');__T.at(L&&L[L.length-1])},boardAv(){__T.at(__T.bq('svg path,svg'))},
      boardCls(){const x=__T.bq('.pname');if(x)x.classList.toggle('x475')},rosterAttr(){const e=el('roster');__T.at(e&&e.querySelector('*'))},sideAttr(){__T.at(document.querySelector('aside.side'))},
      boardHead(){__T.at(__T.bq('.pb-head'))},
      bar(){return document.querySelector('[data-p469="actions"],#actions')},
      twinIn(){const l=__T.bar(),c=l.cloneNode(true);c.removeAttribute('id');c.style.cssText+=';position:absolute;left:0;top:0;width:'+l.offsetWidth+'px;visibility:hidden;pointer-events:none';l.after(c);c.remove()},
      twinInNone(){const l=__T.bar(),c=l.cloneNode(true);c.removeAttribute('id');c.style.display='none';l.after(c);c.remove()},
      twinInBody(){const l=__T.bar(),c=l.cloneNode(true);c.removeAttribute('id');c.style.cssText+=';position:absolute;left:0;top:0;width:'+l.offsetWidth+'px;visibility:hidden;pointer-events:none';document.body.appendChild(c);c.remove()},
      twinInEmpty(){const l=__T.bar(),c=l.cloneNode(false);c.removeAttribute('id');c.style.cssText+=';position:absolute;left:0;top:0;width:'+l.offsetWidth+'px;visibility:hidden;pointer-events:none';l.after(c);c.remove()},
      barTxt(){const l=__T.bar(),e=l.querySelector('b,span');if(e){const s=e.textContent;e.textContent=s+'.';__T.undo=()=>{e.textContent=s}}},
      barAttr(){const l=__T.bar(),e=l.querySelector('button,span');if(e)e.setAttribute('data-x475',(__T.k=(__T.k||0)+1))},
      twinBoard(){const h=__T.h||(__T.h=(()=>{const d=document.createElement('div');document.getElementById('p107hold').appendChild(d);return d})());h.innerHTML=__T.src()},twinNoHas(){__T.twinBoard()},
      twinPlain(){const h=__T.h2||(__T.h2=(()=>{const d=document.createElement('div');document.getElementById('p107hold').appendChild(d);return d})());h.innerHTML=__T.src().replace(/\s(src|style|srcset|href)="[^"]*"/g,'')},
      looseBoard(){const d=__T.h3||(__T.h3=document.createElement('div'));d.innerHTML=__T.src()},
      src(){const b=document.querySelector('aside.side [data-p469="board"],aside.side #board');let s=b?b.innerHTML:'';return s.replace(/\sid="[^"]*"/g,'')+'<i>'+(__T.k=(__T.k||0)+1)+'</i>'},
      park(){const L=IDS.map(el).filter(Boolean);for(const e of L)e.removeAttribute('id');for(const e of L)e.id=e.dataset.p469},
        twin(){let H=document.getElementById('p107hold');if(!H){H=document.createElement('div');H.id='p107hold';H.hidden=true;document.body.insertBefore(H,document.body.firstChild)}const L=IDS.map(el).filter(Boolean).map(e=>{const f=e.cloneNode(true);e.removeAttribute('id');H.appendChild(f);return [e,f]});for(const [e,f] of L){f.remove();e.id=e.dataset.p469}},
        bodyCls(){document.body.className=document.body.className},bodyTog(){document.body.classList.add('x475');document.body.classList.remove('x475')},
        child(){const d=document.createElement('div');d.hidden=true;document.body.appendChild(d);d.remove()},draw(){draw()},layout(){return document.body.offsetHeight},
        boardTxt(){const e=el('board'),x=e&&e.querySelector('.pname');if(x){k^=1;x.setAttribute('data-x475',k)}const n=e&&[...e.querySelectorAll('.nums,.stat b,.badge')].find(q=>q.firstChild&&q.firstChild.nodeType===3);if(n){const s=n.firstChild.nodeValue;n.firstChild.nodeValue=k?s+'\u200a':s.replace(/\u200a$/,'')}},
        statusTxt(){const e=el('status'),n=e&&[...e.querySelectorAll('*')].find(q=>q.firstChild&&q.firstChild.nodeType===3&&q.childNodes.length===1);if(n){k^=1;const s=n.firstChild.nodeValue;n.firstChild.nodeValue=k?s+'\u200a':s.replace(/\u200a$/,'')}},
        same(){for(const id of ['btnDrawB','ctTog','btnTicket','btnZoom','btnHintsM','hintsSeg','hintDock','btnManager','btnBets','crowdPanel','standsPane','turnPane']){const e=document.getElementById(id);if(e){e.hidden=e.hidden;e.title=e.title;e.className=e.className}}}}}
    /* frz: ids are matched by the mark 469 leaves on the live panel, parts by their class */
    {const hit=o=>{const f=window.__frz;if(!f||!o||o.nodeType!==1)return false;if(f[0]==='!'){const id=o.dataset&&o.dataset.p469;return !!id&&!f.slice(1).split(',').includes('#'+id)}for(const s of f.split(','))if(s[0]==='#'?(o.dataset&&o.dataset.p469===s.slice(1)||o.id===s.slice(1)):o.classList&&o.classList.contains(s.slice(1)))return true;return false};
      const k0=morph95Kids;morph95Kids=function(o,n){if(hit(o))return;return k0.apply(this,arguments)};const n0=morph95Node;morph95Node=function(o,n){if(hit(o))return;return n0.apply(this,arguments)};
      const a0=morph95Attrs;morph95Attrs=function(o,n){if(hit(o))return;return a0.apply(this,arguments)}}
window.__tm=[];
    /* TIMING=1: a refresh that reached the panels is split into its script, the layout it leaves behind, and the time to the next two frames */
    /* the frame after a refresh, split: time inside the page's own frame callbacks (the board being drawn), and inside them the time in ctx.font = …,
       in measureText / fillText / strokeText and in drawImage; what is left of the frame is the engine's own work (style, layout, paint) */
    {const A=window.__acc={cb:0,font:0,text:0,img:0};let depth=0;const timed=cb=>typeof cb!=='function'?cb:function(){if(depth)return cb.apply(this,arguments);depth++;const a=performance.now();try{return cb.apply(this,arguments)}finally{A.cb+=performance.now()-a;depth--}};
      for(const m of ['requestAnimationFrame','setTimeout','setInterval']){const b=window[m].bind(window);window[m]=function(cb,...r){return b(timed(cb),...r)}}
      if(window.__timing){const C=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(C,'font');
        Object.defineProperty(C,'font',{configurable:true,enumerable:true,get:d.get,set(v){if(!depth)return d.set.call(this,v);const a=performance.now();d.set.call(this,v);A.font+=performance.now()-a}});
        for(const [m,k] of [['measureText','text'],['fillText','text'],['strokeText','text'],['drawImage','img']]){const b=C[m];C[m]=function(){if(!depth)return b.apply(this,arguments);const a=performance.now();try{return b.apply(this,arguments)}finally{A[k]+=performance.now()-a}}}}}
    render=function(){if(window.__noUpd)return;__n.render++;if(!window.__timing){window.__inR++;try{return r0.apply(this,arguments)}finally{window.__inR--}}
      const p0=P95.n.patched,t0=performance.now();window.__inR++;try{return r0.apply(this,arguments)}finally{window.__inR--;const t1=performance.now();if(P95.n.patched>p0){void document.body.offsetHeight;const t2=performance.now();{const O=__obs,m0=O.mo;requestAnimationFrame(()=>{const t3=performance.now(),A=__acc,c=[A.cb,A.font,A.text,A.img,O.ro,O.io,O.mo];requestAnimationFrame(()=>{__tm.push([t1-t0,t2-t1,t3-t2,performance.now()-t3,A.cb-c[0],A.font-c[1],A.text-c[2],A.img-c[3],O.ro-c[4],O.io-c[5],O.mo-c[6],c[6]-m0])})})}}}}},!!process.env.TIMING);
  const enter=async()=>{await p.click('#mainMenu [data-mm="play"]');await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();if(ARENA)await p.selectOption('#duel439arena',/night|stdN/.test(ARENA)?'night':'day');await p.locator('#mBtns button').filter({hasText:'Aulus'}).first().click();
    await p.waitForFunction(()=>typeof DUEL439!=='undefined'&&DUEL439.active()&&S&&S.players&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,{timeout:60000,polling:50});
    await p.evaluate(()=>{document.getElementById('evIntro')?.click();SPEED='normal';if(window.__arena){if(!S.players[0].cpu)seatToggle(S.players[0])}else{S.players[0].cpu=true;try{Object.defineProperty(ROT89,'k',{get:()=>3,set(){},configurable:true})}catch(e){}endTurn()}});await p.waitForTimeout(1500)};
  const leave=()=>p.evaluate(async()=>{try{await e94TestEnd()}catch(e){}for(let i=0;i<100&&(E94T.live||E94T.snap);i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,300))});
  await enter();
  console.log('SIDE '+JSON.stringify(await p.evaluate(()=>{const a=document.querySelector('aside.side'),r=e=>{const q=e.getBoundingClientRect();return [Math.round(q.width),Math.round(q.height)]};
    return {cv:cv.width+'x'+cv.height,side:a?r(a):null,kids:a?[...a.children].map(e=>(e.id||e.className)+' '+r(e)+' n'+e.querySelectorAll('*').length):[],webkit:typeof P107S!=='undefined'&&P107S.webkit,p469:typeof P469!=='undefined'&&P469.on}})));
  console.log('IDSTYLE '+JSON.stringify(await p.evaluate(()=>{const o={};for(const id of ['status','rosterHd','roster','board','npcPanel','turnInd','actions','btnDrawB','ctTog','btnTicket']){const B=document.getElementById(id);if(!B)continue;
      const snap=()=>[B,...B.querySelectorAll('*')].slice(0,500).map(e=>{const c=getComputedStyle(e);let s='';for(let i=0;i<c.length;i++)s+=c[i]+':'+c.getPropertyValue(c[i])+';';return s});
      const a=snap();B.removeAttribute('id');const b=snap();B.id=id;let d=0;const w={};a.forEach((s,i)=>{if(s!==b[i]){d++;const x=s.split(';'),y=b[i].split(';');for(let k=0;k<x.length;k++)if(x[k]!==y[k]){const pr=x[k].split(':')[0];w[pr]=(w[pr]||0)+1}}});o[id]=d?[d,a.length,Object.entries(w).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>x.join('×')).join(' ')]:0}
    o.failed=typeof P469!=='undefined'?P469.failed.slice(0,6):null;o.rules=typeof P469!=='undefined'?P469.rules:null;return o})));
  const R={};let matches=1;
  const block=async n=>{const v=VAR[n];if(await p.evaluate(()=>!S||S.over||!!CUR_MODAL)){await leave();await enter();matches++}
    const st=v.css?await p.addStyleTag({content:v.css}):null;
    const o=await p.evaluate(async([secs,flag,frz,tick,skip,bar])=>{window.__frz=frz||'';window.__skip=skip||'';window.__skipped={};window.__kinds={};const css0=P469.css;if(bar){P469.css=bar;P469.lazy=false}const tm=tick?setInterval(()=>{const t0=performance.now();try{__T[tick]()}catch(e){window.__tickErr=String(e)}const t1=performance.now();
        if(window.__timing)requestAnimationFrame(()=>{const t3=performance.now(),A=__acc,c=A.cb;requestAnimationFrame(()=>{__tm.push([t1-t0,0,t3-t1,performance.now()-t3,A.cb-c,0,0,0])})})},200):0;
      if(flag==='noHas'||tick==='twinNoHas'){const L=window.__hasCut=[];for(const s of document.styleSheets){let l=null;try{l=s.cssRules}catch(e){}if(!l)continue;for(let i=l.length-1;i>=0;i--){const r=l[i];if(r.selectorText&&r.selectorText.indexOf(':has(')>=0){L.push([s,i,r.cssText]);s.deleteRule(i)}}}window.__hasN=L.length}if(flag)window['__'+flag]=true;if(flag==='barOff')P469.barOff=true;if(flag==='faceOff')P469.face=false;if(flag==='lazyOff')P469.lazy=false;if(flag==='off477'&&typeof P477!=='undefined')P477.set(false);if(flag==='off475'&&typeof P475!=='undefined'){P475.set(false);render()}
      await new Promise(r=>setTimeout(r,250));__tm.length=0;const n0=__n.render,F=[];let last=performance.now();const t0=last;
      const G=[];let gr=__n.render,gd=__n.draw,gm=__n.drawMs||0;await new Promise(done=>{const f=()=>{const x=performance.now();F.push(x-last);G.push([x-last,__n.render-gr,__n.draw-gd,(__n.drawMs||0)-gm]);gr=__n.render;gd=__n.draw;gm=__n.drawMs||0;last=x;x-t0<secs*1000&&S&&!S.over?requestAnimationFrame(f):done()};requestAnimationFrame(f)});
      clearInterval(tm);window.__skip='';P469.barOff=false;P469.face=true;P469.lazy=true;P469.css=css0;if(flag==='off477'&&typeof P477!=='undefined'&&window.__p477was)P477.set(true);if(window.__hasCut){const L=window.__hasCut;window.__hasCut=null;for(let k=L.length-1;k>=0;k--){try{L[k][0].insertRule(L[k][2],L[k][1])}catch(e){window.__tickErr='has '+e}}}if(frz){window.__frz='';render()}if(flag){window['__'+flag]=false;if(flag==='off475'&&typeof P475!=='undefined')P475.set(true);render()}
      const big=F.filter(x=>x>50),s=(last-t0)/1000;return {skipped:JSON.stringify(window.__skipped)+' kinds '+JSON.stringify(window.__kinds),tm:__tm.slice(),G,roma:typeof ROMA471!=='undefined'&&ROMA471.active(),night:!!S.night,fans:(S.spect||[]).filter(x=>!x.gone).length,fps:F.length/s,over:big.reduce((a,b)=>a+b,0)/s,upd:(__n.render-n0)/s,secs:s}},[BLOCK,v.flag||'',v.frz||'',v.tick||'',v.skip||'',v.bar||'']);
    if(st)await st.evaluate(e=>e.remove());if(o.secs>BLOCK*.6)(R[n]=R[n]||[]).push(o)};
  /* OPS=1: instead of measuring, count what one refresh does besides page writes (canvas sizes, scroll positions, style sheets, drawing, reads) */
  /* TWINS=1: what is written into nodes that are not shown (the hidden twins, loose nodes) during a refresh: how much markup, how many pictures */
  if(process.env.TWINS){const o=await p.evaluate(async()=>{const K={};let n=0;const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
      const where=e=>!e.isConnected?'loose':e.closest('#p107hold')?'twin '+(e.closest('#p107hold>*')||e).id:(e.closest('[data-p469]')&&e.closest('[data-p469]').style.visibility==='hidden')?'twin469':'shown '+((e.closest('[id]')||{}).id||e.tagName);
      Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:d.get,set(v){if(window.__inR){const s=String(v),k=where(this),o=K[k]||(K[k]={writes:0,chars:0,img:0,blob:0,data:0,url:0,svg:0,canvas:0,style:0});
          o.writes++;o.chars+=s.length;o.img+=(s.match(/<img/g)||[]).length;o.blob+=(s.match(/blob:/g)||[]).length;o.data+=(s.match(/data:image/g)||[]).length;o.url+=(s.match(/url\(/g)||[]).length;o.svg+=(s.match(/<svg/g)||[]).length;o.canvas+=(s.match(/<canvas/g)||[]).length;o.style+=(s.match(/<style/g)||[]).length}
        return d.set.call(this,v)}});
      const r0=render;render=function(){n++;return r0.apply(this,arguments)};await new Promise(r=>setTimeout(r,8000));
      const imgs=[...document.querySelectorAll('aside.side img')].map(i=>(i.currentSrc||i.src).slice(0,5)+' '+i.naturalWidth+'x'+i.naturalHeight);const c={};for(const i of imgs)c[i]=(c[i]||0)+1;
      const bg={};for(const e of document.querySelectorAll('aside.side *')){const b=getComputedStyle(e).backgroundImage;if(b&&b!=='none'){const k=(b.match(/url\("?(blob|data|http)/g)||[]).join(',')||'gradient';bg[k]=(bg[k]||0)+1}}
      return {n,K,imgs:c,bg}});
    console.log('refreshes',o.n);for(const [k,v] of Object.entries(o.K))console.log('PER REFRESH',k,JSON.stringify(Object.fromEntries(Object.entries(v).map(([a,b])=>[a,+(b/o.n).toFixed(1)]))));console.log('SIDE IMGS',JSON.stringify(o.imgs));console.log('SIDE BG',JSON.stringify(o.bg));await b.close();process.exit(0)}
  /* BARREADS=1: does anything measure 469's unseen copy of the command bar while it is in the page? (sizes, positions, computed styles); and what is the copy made of */
  if(process.env.BARREADS){const o=await p.evaluate(async()=>{const K={},info={};const isT=e=>{try{const r=e&&e.closest&&e.closest('[data-p469="actions"]');return !!(r&&r.style.visibility==='hidden')}catch(x){return false}};const c=(k,e)=>{if(isT(e)){K[k]=(K[k]||0)+1}};
      for(const n of ['offsetWidth','offsetHeight','offsetLeft','offsetTop','offsetParent','innerText'])for(const P of [HTMLElement.prototype]){const d=Object.getOwnPropertyDescriptor(P,n);if(d&&d.get)Object.defineProperty(P,n,{configurable:true,get(){c(n,this);return d.get.call(this)},set:d.set})}
      for(const n of ['clientWidth','clientHeight','scrollWidth','scrollHeight','scrollLeft','scrollTop'])for(const P of [Element.prototype]){const d=Object.getOwnPropertyDescriptor(P,n);if(d&&d.get)Object.defineProperty(P,n,{configurable:true,get(){c(n,this);return d.get.call(this)},set:d.set})}
      for(const n of ['getBoundingClientRect','getClientRects','scrollIntoView','focus','animate','getAnimations'])for(const P of [Element.prototype,HTMLElement.prototype]){if(!Object.prototype.hasOwnProperty.call(P,n))continue;const b=P[n];P[n]=function(){c(n,this);return b.apply(this,arguments)}}
      {const b=window.getComputedStyle;window.getComputedStyle=function(e){c('getComputedStyle',e);return b.apply(this,arguments)}}
      let seen=0;const mo=new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.nodeType===1&&n.dataset&&n.dataset.p469==='actions'&&n.style.visibility==='hidden'){seen++;if(!info.cs){const s=getComputedStyle.call?document.defaultView.getComputedStyle(n):null;const g=k=>s.getPropertyValue(k);
            info.cs={position:g('position'),bf:g('backdrop-filter')||g('-webkit-backdrop-filter'),filter:g('filter'),shadow:g('box-shadow').slice(0,60),transform:g('transform'),wc:g('will-change'),anim:g('animation-name'),trans:g('transition-property').slice(0,40),z:g('z-index'),op:g('opacity'),contain:g('contain'),bg:g('background-image').slice(0,50),cls:n.className,parent:n.parentNode.tagName+'#'+n.parentNode.id+'.'+n.parentNode.className,w:n.style.width}}}});
      mo.observe(document.body,{subtree:true,childList:true});await new Promise(r=>setTimeout(r,12000));{const n=document.querySelector('[data-p469="actions"]'),s=getComputedStyle(n),g=k=>s.getPropertyValue(k);info.cs={position:g('position'),bf:g('backdrop-filter')||g('-webkit-backdrop-filter'),filter:g('filter'),shadow:g('box-shadow').slice(0,80),transform:g('transform'),wc:g('will-change'),anim:g('animation-name'),z:g('z-index'),op:g('opacity'),contain:g('contain'),cls:n.className,parent:n.parentNode.tagName+'#'+n.parentNode.id+'.'+n.parentNode.className,pcs:(()=>{const q=getComputedStyle(n.parentNode);return [q.position,q.display,q.overflow,q.transform,q.willChange,q.contain].join('|')})(),rect:JSON.stringify(n.getBoundingClientRect()),kids:n.querySelectorAll('*').length,
          kidfx:[...n.querySelectorAll('*')].filter(e=>{const q=getComputedStyle(e);return q.animationName!=='none'||q.willChange!=='auto'||q.transform!=='none'||q.filter!=='none'||(q.backdropFilter&&q.backdropFilter!=='none')}).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+':'+getComputedStyle(e).animationName+'/'+getComputedStyle(e).willChange+'/'+(getComputedStyle(e).transform!=='none')+'/'+getComputedStyle(e).filter.slice(0,30)).slice(0,12)}}return {K,seen,info,patched:P469.patched,whole:P469.whole}});
    console.log('BARREADS',JSON.stringify(o));await b.close();process.exit(0)}
  /* BARMUT=1: what really changes in the shown command bar per refresh (and in the rest of the page outside the side column) */
  if(process.env.BARMUT){const o=await p.evaluate(async()=>{const K={},ex={};let n=0;const r0=render;render=function(){n++;return r0.apply(this,arguments)};
      const nm=e=>{e=e.nodeType===1?e:e.parentElement;if(!e)return '?';const top=e.closest('[data-p469],aside.side,#p107hold,#log,#caption,canvas')||e.closest('[id]')||e;return (top.dataset&&top.dataset.p469?'P:'+top.dataset.p469:top.id?'#'+top.id:top.tagName+'.'+String(top.className).split(' ')[0])};
      const mo=new MutationObserver(L=>{for(const m of L){const k=nm(m.target)+' '+m.type+(m.type==='attributes'?' '+m.attributeName:'');K[k]=(K[k]||0)+1;if(!ex[k]||ex[k].length<3){const e=m.target.nodeType===1?m.target:m.target.parentElement;(ex[k]=ex[k]||[]).push((e?e.tagName+'.'+String(e.className).slice(0,24):'')+(m.type==='attributes'?' '+String(m.oldValue).slice(0,30)+'→'+String(e.getAttribute(m.attributeName)).slice(0,30):m.type==='childList'?' +'+m.addedNodes.length+' -'+m.removedNodes.length:''))}}});
      mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true});await new Promise(r=>setTimeout(r,10000));mo.disconnect();return {n,K,ex}});
    console.log('refreshes',o.n);for(const [k,v] of Object.entries(o.K).sort((a,b)=>b[1]-a[1]).slice(0,40))console.log((v/o.n).toFixed(2).padStart(7),k,'   ',JSON.stringify(o.ex[k]).slice(0,170));await b.close();process.exit(0)}
  /* AFTER=1: what does the page itself do after an unstyled attribute is set on the fighter board's name (.pname)? every change that follows, and which observer ran */
  if(process.env.AFTER){const o=await p.evaluate(async()=>{window.__noUpd=true;await new Promise(r=>setTimeout(r,1500));const out=[];
      const nm=e=>{e=e&&e.nodeType===1?e:e&&e.parentElement;return e?e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40):'?'};
      const K={};const c=k=>{K[k]=(K[k]||0)+1};const gcs=window.getComputedStyle;window.getComputedStyle=function(){c('getComputedStyle');return gcs.apply(this,arguments)};
      for(const m of ['insertRule','deleteRule','replaceSync']){const b=CSSStyleSheet.prototype[m];if(b)CSSStyleSheet.prototype[m]=function(){c('sheet.'+m);return b.apply(this,arguments)}}
      for(const n of ['offsetWidth','offsetHeight']){const d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,n);Object.defineProperty(HTMLElement.prototype,n,{configurable:true,get(){c(n);return d.get.call(this)}})}
      {const b=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){c('getBoundingClientRect');return b.apply(this,arguments)}}
      for(const sel of ['.pname','.pb-head']){const by0=JSON.parse(JSON.stringify(__obs.by));for(const k in K)delete K[k];const recs=[];
        const mo=new MutationObserver(L=>{for(const m of L)recs.push(m.type+' '+nm(m.target)+(m.attributeName?' ['+m.attributeName+'] '+String(m.oldValue).slice(0,40)+' → '+String(m.target.getAttribute(m.attributeName)).slice(0,40):'')+(m.type==='childList'?' +'+[...m.addedNodes].map(nm).join(',').slice(0,60)+' -'+m.removedNodes.length:''))});
        mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true});
        const x=document.querySelector('[data-p469="board"] '+sel+',#board '+sel);x.setAttribute('data-x475','1');await new Promise(r=>setTimeout(r,400));mo.disconnect();
        const ran=Object.entries(__obs.by).filter(([k,v])=>v.n>((by0[k]||{}).n||0)).map(([k,v])=>(v.n-((by0[k]||{}).n||0))+'× '+(v.ms-((by0[k]||{}).ms||0)).toFixed(1)+' ms '+k.slice(0,110));
        out.push({sel,target:nm(x),parent:nm(x.parentElement),recs:recs.slice(0,40),n:recs.length,calls:Object.assign({},K),ran})}
      return out});
    for(const r of o){console.log('AFTER',r.sel,r.target,'in',r.parent,'changes',r.n,'calls',JSON.stringify(r.calls));for(const l of r.recs)console.log('   CHANGE',l);for(const l of r.ran)console.log('   RAN',l)}await b.close();process.exit(0)}
  /* FX=1: the elements around the fighter's name that carry a group effect (filter, mask, clip, blend, opacity, shadow), with their size: a repaint inside one re-renders all of it */
  if(process.env.FX){const o=await p.evaluate(()=>{const out=[];const x=document.querySelector('[data-p469="board"] .pname,#board .pname');const d=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),f=[];
        if(s.filter!=='none')f.push('filter:'+s.filter.slice(0,70));if(s.backdropFilter&&s.backdropFilter!=='none')f.push('backdrop:'+s.backdropFilter);if(s.mixBlendMode!=='normal')f.push('blend:'+s.mixBlendMode);if(s.opacity!=='1')f.push('opacity:'+s.opacity);
        if(s.maskImage&&s.maskImage!=='none'||s.webkitMaskImage&&s.webkitMaskImage!=='none')f.push('mask');if(s.clipPath!=='none')f.push('clip-path');if(s.boxShadow!=='none')f.push('box-shadow:'+s.boxShadow.slice(0,150));if(s.textShadow!=='none')f.push('text-shadow:'+s.textShadow.slice(0,60));
        if(s.borderImageSource!=='none')f.push('border-image');if(s.transform!=='none')f.push('transform');if(s.willChange!=='auto')f.push('will-change:'+s.willChange);if(s.isolation!=='auto')f.push('isolation');if(s.overflow!=='visible')f.push('overflow:'+s.overflow);if(s.position!=='static')f.push(s.position+(s.zIndex!=='auto'?' z'+s.zIndex:''));
        if(s.backgroundImage!=='none')f.push('bg:'+s.backgroundImage.replace(/url\([^)]{20,}\)/g,'url(…)').slice(0,110));if(s.contain!=='none')f.push('contain:'+s.contain);if(s.animationName!=='none')f.push('anim:'+s.animationName);
        return e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,34)+' '+Math.round(r.width)+'x'+Math.round(r.height)+'  '+f.join(' | ')};
      out.push('NAME: '+d(x)+' style='+x.getAttribute('style'));for(let e=x.parentElement;e;e=e.parentElement)out.push('UP: '+d(e));
      const side=document.querySelector('aside.side');const L=[...side.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return e.offsetParent&&(s.filter!=='none'||s.mixBlendMode!=='normal'||(s.maskImage&&s.maskImage!=='none')||s.clipPath!=='none'||(s.backdropFilter&&s.backdropFilter!=='none')||/\d+px \d+px (1[0-9]|[2-9][0-9])px/.test(s.boxShadow))});
      for(const e of L.sort((a,b)=>b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight).slice(0,25))out.push('FX: '+d(e));
      const pe=s=>{try{return getComputedStyle(side,s)}catch(e){return null}};for(const e of [side,...side.querySelectorAll('*')]){if(!e.offsetParent)continue;for(const ps of ['::before','::after']){const s=getComputedStyle(e,ps);if(s.content!=='none'&&(s.filter!=='none'||s.mixBlendMode!=='normal'||(s.maskImage&&s.maskImage!=='none')||/(1[0-9]|[2-9][0-9])px/.test(s.boxShadow)||s.backgroundImage!=='none'))out.push('PSEUDO '+ps+' of '+e.tagName+'.'+String(e.className).slice(0,30)+' '+s.width+'x'+s.height+' pos:'+s.position+' inset:'+s.inset+' filter:'+s.filter.slice(0,40)+' blend:'+s.mixBlendMode+' op:'+s.opacity+' shadow:'+s.boxShadow.slice(0,60)+' bg:'+s.backgroundImage.replace(/url\([^)]{20,}\)/g,'url(…)').slice(0,90))}}
      return out});
    for(const l of o)console.log(l);await b.close();process.exit(0)}
  if(process.env.OBSLIST){for(const l of await p.evaluate(()=>__obs.attr||[]))console.log('ATTROBS '+l);await b.close();process.exit(0)}
  /* IDLE=1: two refreshes straight after one another, with nothing able to happen between them: whatever the second one changes in the SHOWN page is waste */
  if(process.env.IDLE){const o=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,2000));const r0=render;const out={};
      const nm=e=>{e=e&&e.nodeType===1?e:e&&e.parentElement;return e?e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,34):'?'};
      const shown=n=>{const e=n.nodeType===1?n:n.parentElement;return !!(e&&e.isConnected&&!e.closest('#p107hold')&&!(e.closest('[data-p469]')&&e.closest('[data-p469]').style.visibility==='hidden'))};
      const top=e=>{e=e.nodeType===1?e:e.parentElement;const t=e.closest('[data-p469]')||e.closest('aside.side>*')||e.closest('[id]');return t?(t.dataset.p469||t.id||t.className):'?'};
      let N=0;for(let k=0;k<24;k++){await new Promise(r=>setTimeout(r,450));if(P95.noPatch||!S||S.over)continue;r0();
        const mo=new MutationObserver(()=>{});mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true,characterDataOldValue:true});
        const p0=P95.n.patched;r0();const recs=mo.takeRecords();mo.disconnect();if(P95.n.patched===p0)continue;N++;
        for(const m of recs){if(!shown(m.target))continue;if(m.type==='attributes'&&m.attributeName==='id')continue;
          const same=m.type==='attributes'&&m.oldValue===m.target.getAttribute(m.attributeName);
          if(same)continue;const path=e=>{const o=[];e=e.nodeType===1?e:e.parentElement;for(let i=0;e&&i<4;i++,e=e.parentElement)o.push(e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''));return o.join(' < ')};
          const key=top(m.target)+' | '+m.type+(m.attributeName?' '+m.attributeName:'')+' | '+path(m.target);const e=out[key]||(out[key]={n:0,ex:''});e.n++;
          if(!e.ex)e.ex=m.type==='attributes'?String(m.oldValue).slice(0,50)+' → '+String(m.target.getAttribute(m.attributeName)).slice(0,50):m.type==='characterData'?JSON.stringify(m.oldValue).slice(0,40)+' → '+JSON.stringify(m.target.nodeValue).slice(0,40):'+'+[...m.addedNodes].map(n=>nm(n)+':'+String(n.textContent).slice(0,16)).join(',').slice(0,80)+' -'+[...m.removedNodes].map(n=>nm(n)+':'+String(n.textContent).slice(0,16)).join(',').slice(0,80)}}
      return {N,out}});
    console.log('IDLE pairs',o.N);for(const [k,v] of Object.entries(o.out).sort((a,b)=>b[1].n-a[1].n))console.log('  '+(v.n/o.N).toFixed(1).padStart(5)+'  '+k+'   e.g. '+v.ex);await b.close();process.exit(0)}
  if(process.env.OPS){const oo=await p.evaluate(async()=>{const K={},in_=()=>window.__in>0,c=(k,x)=>{if(in_()){const key=k+(x?' '+x:'');K[key]=(K[key]||0)+1}};
  const nm=e=>{try{return e&&e.nodeType===1?(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')):String(e)}catch(x){return '?'}};
  const prop=(P,n,lab)=>{const d=Object.getOwnPropertyDescriptor(P,n);if(!d||!d.set)return;Object.defineProperty(P,n,{configurable:true,get:d.get,set(v){c(lab||n,nm(this)+(n==='width'||n==='height'?(' same='+(d.get.call(this)===v)+' conn='+this.isConnected):''));return d.set.call(this,v)}})};
  const fn=(P,n,lab,f)=>{const b=P[n];if(!b)return;P[n]=function(){c(lab||n,f?f.apply(this,arguments):nm(this));return b.apply(this,arguments)}};
  prop(HTMLCanvasElement.prototype,'width');prop(HTMLCanvasElement.prototype,'height');prop(Element.prototype,'scrollTop');prop(Element.prototype,'scrollLeft');prop(HTMLImageElement.prototype,'src','img.src');
  fn(Element.prototype,'scrollIntoView');fn(Element.prototype,'scrollTo');fn(HTMLElement.prototype,'focus');fn(HTMLElement.prototype,'blur');fn(CSSStyleSheet.prototype,'insertRule','insertRule',()=>'');fn(CSSStyleSheet.prototype,'deleteRule','deleteRule',()=>'');
  fn(HTMLCanvasElement.prototype,'getContext','getContext',function(){return nm(this)+' conn='+this.isConnected});fn(HTMLCanvasElement.prototype,'toDataURL');fn(HTMLCanvasElement.prototype,'toBlob');
  for(const m of ['drawImage','fillRect','clearRect','putImageData','getImageData','fillText'])fn(CanvasRenderingContext2D.prototype,m,'ctx.'+m,function(){const cv=this.canvas;return nm(cv)+' conn='+cv.isConnected+' '+cv.width+'x'+cv.height});
  fn(window,'getComputedStyle','getComputedStyle',e=>'');fn(Element.prototype,'getBoundingClientRect','getBoundingClientRect',()=>'');fn(Element.prototype,'animate');
  const sd=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');Object.defineProperty(Node.prototype,'textContent',{configurable:true,get:sd.get,set(v){if(this.nodeType===1&&this.tagName==='STYLE')c('style.textContent',(this.id||'')+' same='+(sd.get.call(this)===v));return sd.set.call(this,v)}});
  window.__in=0;let n=0;const r0=render;render=function(){window.__in++;n++;try{return r0.apply(this,arguments)}finally{window.__in--}};
  await new Promise(r=>setTimeout(r,8000));return {n,K}});
 console.log('refreshes',oo.n);for(const [k,v] of Object.entries(oo.K).sort((a,b)=>b[1]-a[1]).slice(0,60))console.log((v/oo.n).toFixed(1).padStart(7),k);
await b.close();process.exit(0)}
  for(let r=0;r<ROUNDS;r++)for(const n of r%2?names.slice().reverse():names)await block(n);
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.floor((s.length-1)/2)]:0};
  for(const n of names){const a=R[n]||[];if(process.env.TIMING){const M=[].concat(...a.map(o=>o.tm));console.log('TIME '+n.padEnd(12)+' refreshes '+String(M.length).padStart(3)+'  script / layout / to next frame / frame after, median ms: '+[0,1,2,3].map(k=>med(M.map(x=>x[k])).toFixed(0)).join(' / ')+'   of the frame after: drawing script '+med(M.map(x=>x[4])).toFixed(0)+' (font '+med(M.map(x=>x[5])).toFixed(0)+', text '+med(M.map(x=>x[6])).toFixed(0)+', images '+med(M.map(x=>x[7])).toFixed(0)+'), observers resize '+med(M.map(x=>x[8]||0)).toFixed(0)+' intersect '+med(M.map(x=>x[9]||0)).toFixed(0)+' mutation '+med(M.map(x=>x[10]||0)).toFixed(0)+' (mutation before the frame '+med(M.map(x=>x[11]||0)).toFixed(0)+'), engine '+med(M.map(x=>x[3]-x[4]-(x[8]||0)-(x[9]||0)-(x[10]||0))).toFixed(0)+'   95th: '+[0,1,2,3].map(k=>{const s=M.map(x=>x[k]).sort((x,y)=>x-y);return s.length?s[Math.floor(.95*(s.length-1))].toFixed(0):'-'}).join(' / '))}if(VAR[n].skip)console.log('SKIPPED '+n+' '+(a[0]?a.map(o=>o.skipped).join(' '):''));{const G=[].concat(...a.map(o=>o.G||[])),secs=a.reduce((x,o)=>x+o.secs,0)||1,D=G.map(g=>g[0]).sort((x,y)=>x-y),q=k=>D.length?D[Math.floor(k*(D.length-1))]:0,cls={refresh:0,draw:0,other:0};
      /* a long frame is put down to a refresh when one ran in it or in the frame before (the engine paints one frame late), else to board drawing when the board was drawn, else other */
      G.forEach((g,i)=>{if(g[0]<=33)return;const ex=g[0]-16.7,k=(g[1]||i&&G[i-1][1])?'refresh':g[2]?'draw':'other';cls[k]+=ex});
      console.log('FRAMES '+n.padEnd(12)+' fps '+(G.length/secs).toFixed(1).padStart(5)+'  frame ms median '+q(.5).toFixed(0)+' p95 '+q(.95).toFixed(0)+' max '+q(1).toFixed(0)+'  a second: over 33 ms '+(D.filter(x=>x>33).length/secs).toFixed(1)+', over 50 '+(D.filter(x=>x>50).length/secs).toFixed(1)+', over 100 '+(D.filter(x=>x>100).length/secs).toFixed(1)+
        '  time lost in long frames, ms a second: after a refresh '+Math.round(cls.refresh/secs)+', board drawing '+Math.round(cls.draw/secs)+', other '+Math.round(cls.other/secs)+'  board draws a second '+(G.reduce((x,g)=>x+g[2],0)/secs).toFixed(1)+' ('+(G.reduce((x,g)=>x+g[3],0)/secs).toFixed(0)+' ms)'+(a[0]?'  roma '+a[0].roma+' night '+a[0].night+' fans '+a[0].fans:''))}
    console.log('VAR '+n.padEnd(12)+' fps '+med(a.map(o=>o.fps)).toFixed(1).padStart(5)+'  ['+a.map(o=>o.fps.toFixed(0)).join(' ')+']  ms of a second in frames over 50 ms '+Math.round(med(a.map(o=>o.over)))+'  updates a second '+med(a.map(o=>o.upd)).toFixed(1))}
  {const by=await p.evaluate(()=>Object.entries(__obs.by).sort((a,b)=>b[1].ms-a[1].ms).slice(0,8).map(([k,v])=>v.ms.toFixed(0)+' ms in '+v.n+' calls: '+k));for(const l of by)console.log('OBSERVER '+l)}
  console.log('TICKERR',await p.evaluate(()=>window.__tickErr||''));console.log('MATCHES',matches,'ERRS',JSON.stringify(errs));await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
