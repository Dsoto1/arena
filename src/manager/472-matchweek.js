/* A30 · Match Week. Decorate 360's finished sheet, after travel, fee,
   verdict and entry handlers have identified each bout. No match setup,
   entry, wagers or career writes here. flavius_match472off=1 opts out. */
(()=>{
  if(typeof document==='undefined'||!window.PAINT461)return;
  try{if(localStorage.getItem('flavius_match472off')==='1')return}catch{}
  const odds=new WeakSet();
  function node(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  }
  // House dies for automatic flags only. The host SVG supplies the foil gradient.
  // All coordinates in a 100-square, with heavy engraved cuts for the small parma.
  /* i18n:skip-begin · drawing paths */
  function device472(shape){
    const gold=d=>`<path fill="url(#foil)" d="${d}"/>`;
    const cut=d=>`<path fill="#39220d" d="${d}"/>`;
    const incise=(d,w=2)=>`<path fill="none" stroke="#39220d" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
    const mirror=s=>s+'<g transform="translate(100 0) scale(-1 1)">'+s+'</g>';
    const radial=(n,s)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n} 50 50)">${s}</g>`).join('');
    const star=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/10})">`+
      gold('M0 -10 2 -3 8 -7 4 -1 10 1 3 3 6 9 0 5 -6 9 -3 3 -10 1 -4 -1 -8 -7 -2 -3Z')+'</g>';
    switch(shape){
    case 'eagle':
      return mirror(gold('M45 39Q39 32 34 30C20 26 11 20 4 9Q3 25 23 34L4 26Q8 38 25 41L5 40Q11 50 27 49L9 54Q18 61 32 55L18 65Q28 68 39 57L44 52Z')+
        cut('M13 25Q27 34 34 34L40 40Q35 36 29 37ZM18 40L33 40 38 45 31 43ZM23 51L35 46 38 49Z')+
        gold('M46 59 40 69 31 69 27 75 33 72 32 78 37 73 42 78 41 72 49 67Z'))+
        gold('M40 85 46 66C35 54 36 43 43 34L44 26 37 24 31 26Q32 18 40 18Q45 12 57 17L64 16 58 22 63 23 57 28 61 30 56 34C65 45 62 55 54 66L61 85 54 82 50 94 46 82Z')+
        cut('M40 20 50 19 45 23Z M42 35 50 39 57 33 50 44ZM42 46 50 52 58 46 50 57ZM49 70 51 70 50 84Z');
    case 'horse':
      return gold('M25 84Q34 76 31 63L17 73 22 57 6 62Q19 50 22 40L9 44Q16 28 39 23L25 18Q41 12 55 19L51 6 65 17 69 7 73 24 83 29 78 33 92 54Q95 60 89 64L80 68 75 61 56 52Q51 60 63 69L81 78 69 81 77 90Q49 82 36 94L41 81Z')+
        cut('M27 30Q43 20 55 26Q32 28 24 50Q23 40 36 30ZM65 36 75 33 70 39 65 39ZM84 56Q84 51 89 56L86 59ZM48 31Q35 44 37 63Q29 42 48 31ZM48 55Q43 72 64 77Q36 77 48 55ZM57 16 63 22 59 22Z')+
        incise('M51 39Q47 47 56 52M77 59L84 63M32 80Q42 74 41 64M74 40L80 49',2.2);
    case 'mount':
      return gold('M4 77 25 40 33 48 47 20 60 43 69 33 95 77 75 74 82 83 57 80 51 90 40 80 17 83 25 74Z')+
        cut('M47 25 43 50 50 45 58 65 44 56 33 71ZM25 45 22 62 29 54 35 58ZM69 39 60 54 77 71 68 50 75 54ZM13 73 26 65 30 67ZM51 72 59 77 48 76 40 71Z')+
        star(49,10,7)+star(23,25,7)+star(73,19,7);
    case 'tri':
      // Triskeles, three knees and winged heels around a solar boss.
      return radial(3,gold('M41 48 31 31Q27 24 35 20L58 13 60 8 75 11 82 17 71 19 65 17 60 24 43 30 57 43 54 51Z M56 14 44 12 37 6Q51 5 56 14Z')+
        cut('M37 24 57 18 49 23 39 26 44 36Z'))+
        '<circle cx="50" cy="50" r="13" fill="url(#foil)" stroke="#39220d" stroke-width="3"/>'+
        cut('M50 40 53 47 59 50 53 53 50 60 47 53 41 50 47 47Z');
    case 'olive':
      return gold('M11 87Q47 68 74 23Q58 61 15 93Z M32 75Q13 78 6 58Q25 58 32 75Z M43 65Q20 60 18 40Q39 45 43 65Z M56 50Q36 40 40 18Q58 30 56 50Z M66 32Q53 19 64 6Q72 20 66 32Z M70 31Q70 12 90 10Q87 26 70 31Z M64 42Q76 25 95 34Q82 47 64 42Z M53 57Q71 45 87 57Q68 68 53 57Z M41 70Q64 62 76 78Q57 83 41 70Z M27 81Q46 76 55 94Q33 96 27 81Z')+
        incise('M14 64 28 72M26 49 39 61M45 28 53 44M74 26 83 17M70 40 85 36M61 57 78 57M48 71 66 75M34 83 48 90',1.8)+
        '<g fill="url(#foil)" stroke="#39220d" stroke-width="2"><ellipse cx="33" cy="35" rx="5" ry="7" transform="rotate(-25 33 35)"/><ellipse cx="81" cy="47" rx="6" ry="4.5"/><ellipse cx="23" cy="54" rx="5.5" ry="6.5"/></g>';
    case 'croc':
      return gold('M7 69Q3 51 18 43L16 37 23 40 27 32 30 37 37 30 40 36 46 29 50 34 58 25 65 27 82 15Q92 8 95 17L91 22 86 21 85 26 80 25 79 30 74 29 72 34 66 36 70 40 74 35 77 39 82 34 84 38 90 34 95 36Q93 45 65 50L53 58 60 68 54 78 59 83 51 81 44 84 47 77 50 69 42 62 29 63 24 72 16 74 12 82 11 74 5 72 10 69 18 67 20 60Q16 58 7 69Z')+
        gold('M17 44C-5 56 1 91 35 90Q46 89 52 86Q16 86 19 60Z M38 38 29 24 35 19 31 12 41 17 39 24 49 33Z')+
        cut('M55 31 64 29 61 34 56 35ZM19 49 23 43 26 47 32 40 36 45 41 38 46 42 52 35 51 44 46 47 40 44 36 50 30 46 26 52Z M64 46 85 41 65 48 54 51ZM30 57 37 53 41 57Z')+incise('M84 21 89 18M14 57Q6 70 17 79');
    case 'tower':
      return gold('M21 14H34V24H43V14H57V24H66V14H79V35L71 43 74 76 83 82V89H17V82L26 76 29 43 21 35Z')+
        cut('M41 90V72Q50 56 59 72V90Z M35 57V47L39 44 43 47V57Z M57 57V47L61 44 65 47V57Z M25 35H75L70 40H30Z M49 39H67L69 70 59 62 49 60 64 59 67 43Z')+
        incise('M28 30H72M28 76H36M64 76H72M23 83H37M63 83H77M30 61H40M60 61H69M50 43V50M36 66H29')+star(50,8,5);
    case 'goat':
      return mirror(gold('M45 41C23 39 12 19 27 14Q40 10 38 23Q32 12 27 23Q27 32 44 31C51 10 32 -1 17 10C-1 24 14 49 36 50L20 48 8 45Q15 64 35 57L40 69 34 73 42 75 42 85 50 95V35Z')+
        cut('M21 14Q8 31 32 40Q13 30 21 14ZM16 51 32 53 25 55ZM33 48 46 52 42 56 37 55Z M39 59 46 68 44 62Z'))+
        gold('M37 37 50 29 63 37 55 64 58 75 50 85 42 75 45 64Z')+
        cut('M34 47 47 51 42 55ZM66 47 53 51 58 55ZM43 69Q50 65 57 69L50 75ZM48 81 50 90 52 81Z')+incise('M43 77Q50 80 57 77M47 36 50 46 53 36');
    case 'sun':
      return radial(8,gold('M44 22 50 2 56 22 50 26ZM56 23Q64 20 67 9Q70 22 63 27Z'))+
        '<circle cx="50" cy="50" r="24" fill="url(#foil)"/>'+
        cut('M30 43Q40 39 48 45L44 47 36 47ZM70 43Q60 39 52 45L56 47 64 47ZM48 47 45 58 54 58 50 55 51 47ZM42 62 50 61 58 62 50 65Z')+incise('M37 50Q41 53 45 50M55 50Q59 53 63 50M47 68H53');
    case 'lion':
      return gold('M79 84 69 80 73 92Q54 89 47 80L45 92Q33 84 31 74L22 84 23 73 13 69Q18 64 19 58L7 54 12 45 24 38 28 27 38 24 29 20Q36 13 50 14L43 8Q63 6 74 19L81 16 80 26Q91 34 94 50L85 46 91 68 81 62Z')+
        cut('M28 34 45 31 38 37 32 37ZM10 48 21 47 17 53ZM18 59 36 53 42 46Q41 57 30 59L27 66 25 60 17 65Z M47 26Q55 16 64 24L54 34 60 25Z M50 37Q65 48 42 66Q56 49 50 37Z M65 26Q82 38 79 53Q75 40 65 26Z M65 41Q74 64 51 70Q65 57 65 41ZM72 58 69 70 73 76 63 70ZM38 64Q43 74 58 81Q39 80 38 64Z')+
        incise('M24 44 34 41M32 66 23 69M51 15 65 18M44 23 35 27');
    case 'wave':
      return gold('M4 72Q24 74 28 45C32 9 80 4 91 36L82 33 87 44 75 40 67 48 65 38Q53 39 54 53Q61 71 96 61Q77 90 49 75Q27 89 4 72Z')+
        cut('M20 72Q38 66 37 43Q44 18 67 22Q44 24 42 46Q40 68 20 72Z M41 69Q48 62 47 49Q52 70 78 71Q57 76 49 66Z M68 30Q76 26 81 33Z')+
        gold('M18 82Q36 88 49 80Q62 88 83 81Q68 94 49 88Q35 95 18 82Z M17 46Q9 36 18 31Q24 38 17 46ZM82 54Q80 45 91 48Q90 55 82 54Z')+star(23,20,7);
    case 'moon':
      return gold('M71 11C32 5 20 68 68 77Q82 79 93 68C75 105 13 100 8 52C4 19 40 -4 71 11Z')+
        cut('M30 23Q20 40 35 48L27 52Q26 62 40 66Q22 64 20 50L26 47 19 39 28 40Q24 33 30 23Z M20 62Q37 87 64 84Q37 94 20 62Z')+
        star(66,42,23)+star(87,19,7)+star(78,68,5);
    default:return '';
    }
  }
  /* i18n:skip-end */
  // Same device and tinctures as the generated banner, with larger engraving
  // on a bronze shield. Custom designs continue through the Studio renderer.
  function stamped(flag,large){
    const die=device472(flag.shape);
    if(!die)return '';
    const {c1,fg}=ins100Norm(flag),tone=ins100Shade;
    const metal=['#8b5120','#fff2b4','#b5732c','#ffdb83','#7d4718'];
    function ramp(id,colors,angle=''){
      const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('');
      return `<linearGradient id="${id}" ${angle}>${stops}</linearGradient>`;
    }
    const defs=ramp('foil',[tone(fg,.55),fg,tone(fg,-.17),tone(fg,.34)],'x2=".35" y2="1"')+
      ramp('rim',metal,'x2=".22" y2="1"')+
      ramp('field',(large?[-.42,.12,-.23,.02,-.13,.13,-.27,.03,-.54]:[.16,-.08,-.52]).map(k=>tone(c1,k)),large?'':'x2=".25" y2="1"');
    const banner=`
      <path fill="url(#field)" stroke="#6e411e" stroke-width="3" d="M23 14H137V134Q80 159 23 134Z"/>
      <path fill="none" stroke="url(#rim)" stroke-width="3" d="M26 15V132Q80 155 134 132V15M32 18V127Q80 147 128 127V18"/>
      <path stroke="url(#rim)" stroke-width="10" stroke-dasharray="1.8 1" fill="none" d="M24 140Q80 165 136 140"/>
      <g transform="translate(32 24) scale(.96)">${die}</g>
      <path d="M8 12H152" stroke="url(#rim)" stroke-width="8"/>
      <g fill="url(#rim)"><circle cx="9" cy="12" r="7"/><circle cx="151" cy="12" r="7"/>
      <path d="M23 6H31V24H23ZM129 6H137V24H129ZM76 6H84V21H76Z"/></g>
      ${[16,144].map(x=>`<g transform="translate(${x} 13)"><path d="M0 0V120" stroke="#ad7936" stroke-width="2"/><path d="M0 116L-6 140H6Z" fill="url(#rim)"/><circle cy="120" r="4" fill="url(#rim)"/></g>`).join('')}`;
    const medal=`<circle r="50" cx="50" cy="50" fill="url(#rim)"/>
      <circle r="46" cx="50" cy="50" fill="url(#field)" stroke="#43260f" stroke-width="2"/>
      <circle r="42" cx="50" cy="50" fill="none" stroke="url(#rim)" stroke-width="1.5"/>
      <g transform="translate(11 11) scale(.78)">${die}</g>`;
    return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${large?'160 166':'100 100'}"><defs>${defs}</defs>${large?banner:medal}</svg>`);
  }
  // The actual house design, including imported or hand-sculpted layers.
  // A free agent competes under family arms.
  function arms(house,g,large=false){
    const flag=house?mgrFlagOf(house):famFlagOf(g);
    const kind=large?'vexillum':'parma';
    const image=node('img','arms472');
    image.alt='';
    const stamp=ins100On()&&!house?.flag&&stamped(flag,large);
    image.src=stamp||(ins100On()?insignia100(flag,kind,large?240:96):houseFlagURI(flag));
    const frame=node('span',large?'flag472':'crest472');
    if(stamp)frame.classList.add('stamp472');
    frame.append(image);
    if(!large&&ins100On()){
      const d=ins100Norm(flag);
      if(d?.emb==='none'&&d.ins&&!flag.layers?.length&&!flag.baked?.length){
        const initials=node('b','',d.ins.slice(0,3));
        initials.style.color=d.fg;
        frame.append(initials);
      }
    }
    return frame;
  }
  function banner(hd,w){
    const title=hd.querySelector('.roomttl');
    if(!title)return;
    hd.classList.add('games472');
    const mark=arms(me(),null,true);
    mark.title=me().ludus;
    hd.prepend(mark);
    const city=title.querySelector('b');
    if(city){
      city.textContent=LANG_DICT?mw105City(w):_T`The Games of ${mw105City(w)}`;
      city.title=city.textContent;
    }
    // Retain the calendar, event chips, map, travel button and week ledger.
    // Use the actual booked count in the ledger, including special events.
    const week=title.querySelector('span');
    // 348 supplies the Superbus round and season on playoff nights.
    if(week&&!w.night.po104&&!w.night.bouts.some(b=>b.po104)){
      week.title=week.textContent;
      week.textContent=_T('Week')+' '+wkOf(w.week)+'  ·  '+_T('Match Week');
    }
  }
  function entrant(g,own,house,route){
    const frame=node('div','entry472'+(own?' owned472':''));
    frame.dataset.fighter472=g.id;
    const arch=node('span','arch472');
    const inset=node('span','bust472');
    inset.innerHTML=gArt(g,'lg');
    arch.append(inset,arms(house,g));
    if(own)arch.append(node('span','tag472',_T('You')));
    const name=node('b','name472',g.name);
    if(route){
      route.classList.add('profile472');
      route.replaceChildren(arch,name);
      frame.append(route);
    }else frame.append(arch,name);
    const label=house?.ludus||_T('free agent');
    frame.append(node('span','school472',label));
    if(own){
      const band=fatBand90(gFat(g));
      const condition=node('span','status472 band'+band,FB90_TXT()[band][0]);
      frame.append(condition);
    }
    return frame;
  }
  function card(art,w,b,i,mine){
    const body=art.querySelector('.mw105bd'),card=body.querySelector('.card2.bout');
    if(!card)return;
    const team=body.querySelector('.team442');
    const profiles=new Map(Array.from(body.querySelectorAll('[data-room442="roster"]'),el=>[el.dataset.who442,el]));
    const gear=[...body.querySelectorAll('[data-room442="armory"]')];
    const stage=node('div','field472');
    if(art.querySelector('.a1chips .nt91'))stage.classList.add('night472');
    // Keep actual booking order and show the two sides of a team event.
    const sides=mw105Sp(b)&&any100Team(b);
    const ids=sides?['A','B'].map(side=>b.ents.filter(id=>(any100SideOf(b,id)==='B'?'B':'A')===side)):[b.ents];
    if(sides)stage.classList.add('sides472');
    for(const group of ids){
      const row=node('div','row472');
      const count=group.length;
      row.style.setProperty('--cols472',Math.max(1,count>5?Math.ceil(count/2):count));
      if(count>4||sides&&count>2)row.classList.add('many472');
      for(const id of group){
        const g=gById(id);
        if(!g)continue;
        const own=mw105Own(w,b,id,mine);
        const school=own?me():g.contract?mgrById(g.contract.mgr):null;
        row.append(entrant(g,own,school,profiles.get(id)));
      }
      if(sides&&stage.childElementCount)stage.append(node('span','vs472',_T('vs')));
      if(!row.childElementCount&&sides)row.append(node('span','vacant472',_T('open')));
      stage.append(row);
    }
    const bar=node('div','bar472');
    for(const button of gear){
      if(gear.length>1){
        const g=gById(button.dataset.who442);
        if(g)button.textContent=g.name+' · '+_T('Armory');
      }
      bar.append(button);
    }
    const table=card.querySelector('.mw105tb');
    if(table){
      const panel=node('div','market472'),toggle=node('button','btn odds472',_T('Odds')+' & '+_T('Wagers'));
      panel.id='market472-'+i;
      panel.hidden=!odds.has(b);
      toggle.type='button';
      toggle.dataset.odds472=i;
      toggle.setAttribute('aria-controls',panel.id);
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      table.before(panel);panel.append(table);bar.append(toggle);
    }
    // Move listeners' original elements intact. Never manufacture an action
    // for a pending bout, remove a seat fee or lift a road lock.
    const actions=card.querySelector('.mw105acts');
    if(actions){
      const other=node('div','other472');
      for(const el of actions.querySelectorAll('[data-mg="rig"],[data-mg="withdraw"]'))other.append(el);
      if(other.childElementCount)card.append(other);
      bar.append(actions);
    }
    const cast=team||node('div','');
    cast.classList.add('cast472');
    cast.replaceChildren();
    if(stage.querySelector('.entry472'))cast.append(stage);
    if(bar.childElementCount)cast.append(bar);
    card.prepend(cast);
    const why=card.querySelector('details.nofit101');
    if(why)why.open=false;
  }
  // The printed card belongs to the booking, not necessarily the arena
  // currently on screen. Keep the city's map and the row toggle independent.
  function eventButton(head){
    const slot=head.querySelector('.a1art'),name=head.querySelector('.a1nm');
    const ref=slot?.querySelector('[data-card]')?.dataset.card;
    slot?.remove();
    if(!name||!ref?.startsWith('e:'))return;
    const line=node('span','event472'),info=node('button','info472');
    info.type='button';
    info.dataset.info472=ref;
    info.setAttribute('aria-haspopup','dialog');
    info.setAttribute('aria-label',cardLabel(ref)||name.textContent);
    name.replaceWith(line);
    line.append(name,info);
  }
  function showEvent(button){
    const ref=button.dataset.info472,key=ref.slice(2),ev=EVENTS[key],w=W_();
    if(!w?.night||!ev)return;
    const dialog=node('dialog','folio472'),page=node('div','leaf472');
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-label',ev.n);
    const image=node('div','print472');
    image.innerHTML=cardHTML(ref,'xl');
    // In this viewer the full card is already visible. Suppress the
    // delegated hover / touch preview, which would duplicate it.
    image.querySelector('[data-card]')?.removeAttribute('data-card');
    const heading=node('header',''),title=node('div',''),close=node('button','','×');
    const tier=button.closest('.a1tt').querySelector('.a1tier')?.textContent;
    const city=mw105City(w),host=city&&(LANG_DICT?_T`Your week at ${city}`:'Hosted in '+city);
    title.append(node('small','',[host,tier].filter(Boolean).join(' · ')),node('h2','',ev.n));
    close.type='button';
    close.setAttribute('aria-label',_T('Close'));
    close.onclick=()=>dialog.close();
    heading.append(title,close);
    const detail=node('div','brief472');
    if(ev.blurb)detail.append(node('p','',ev.blurb));
    if(ev.rounds?.length){
      detail.append(node('h3','',_T('The rounds')));
      const list=node('ol','');
      for(const [i,r] of ev.rounds.entries()){
        const line=node('li',''),end=BF100_END[key+'|'+r.end]||END_TXT[r.end];
        line.append(node('span','',RN(i+1)),node('b','',r.n));
        if(end)line.append(node('small','',bf100Cap(end)));
        list.append(line);
      }
      detail.append(list);
    }
    page.append(heading,image,detail);
    dialog.append(page);
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    dialog.onkeydown=e=>e.stopPropagation(); // Escape belongs to the card, not Manager.
    dialog.onclose=()=>{
      dialog.remove();
      a11ySync93();
      if(button.isConnected)button.focus({preventScroll:true});
    };
    document.body.append(dialog);
    dialog.showModal();
  }
  const compose=mw105Shape;
  mw105Shape=function(T,w){
    const shaped=compose.apply(this,arguments);
    if(!shaped||!document.documentElement.classList.contains('fr452')||mw105banOff())return shaped;
    const C=T.content,hd=C.querySelector('.mw105ban'),list=C.querySelector('.mw105list');
    if(!hd||!list)return shaped;
    banner(hd,w);
    const chip=C.firstElementChild?.querySelector(':scope > img.flagchip.ins100c');
    if(chip&&ins100On()&&!me().flag)chip.src=stamped(mgrFlagOf(me()),false);
    list.classList.add('bill472');
    for(const head of list.querySelectorAll('.mw105b > .a1ev'))eventButton(head);
    const mine=new Set(rosterOf(me()).map(g=>g.id));
    for(const finished of list.querySelectorAll('.mw105b.done:not(.open) .mw105tg')){
      finished.prepend(document.createTextNode((LANG_DICT?_T('Result'):'Results')+' '));
    }
    for(const art of list.querySelectorAll('article.mw105b.open:not(.done)')){
      const i=Number(art.dataset.mw105b),b=w.night.bouts[i];
      if(b&&!b.done)card(art,w,b,i,mine);
    }
    return shaped;
  };
  // Only transient disclosure state. A wager redraw reopens the same table
  // and a new week's objects naturally begin closed.
  document.addEventListener('click',event=>{
    const info=event.target.closest?.('#mgrBody .bill472 [data-info472]');
    if(info)return showEvent(info);
    const button=event.target.closest?.('#mgrBody .bill472 [data-odds472]');
    if(!button)return;
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    const b=W_()?.night?.bouts?.[+button.dataset.odds472];
    if(!panel||!b)return;
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
    if(panel.hidden)odds.delete(b);else odds.add(b);
  });
  const css=node('style','');css.id='match472';
  const art=key=>'url("'+assetURL('ludus456_'+key+'.webp')+'")';
  const hero='html.fr452 #mgrBody .roomhd.b73-night.mw105ban.games472',bill='html.fr452 #mgrBody #mgrPane .bill472';
  css.textContent=`
/* A compact city panorama. Only Match Week requests these two paintings. */
${hero}{
  isolation:isolate;position:relative;overflow:hidden;border:1px solid #b9955b;
  border-radius:6px;background:#10231f;padding:4px 9px 4px 128px;gap:12px
}
${hero}::before{
  content:"";position:absolute;inset:0;width:auto;height:auto;opacity:1;z-index:-1;
  background:linear-gradient(90deg,#100e0a45,#061b18f5 11%,#0a201ded 26%,#05161366 42%,#07171417 61%,#05171588),
    ${art('promote')} center 49%/cover no-repeat;
  mask-image:none;-webkit-mask-image:none
}
${hero}::after,${hero}>svg{display:none}
${hero} .flag472{position:absolute;z-index:2;top:0;bottom:0;left:2px;width:120px;pointer-events:none}
${hero} .flag472 img{display:block;height:151%;position:absolute;top:-10%;left:50%;transform:translateX(-50%);max-width:none;width:auto;filter:drop-shadow(1px 3px 3px #150d08bf)}
${hero} .mw105L{position:relative;min-width:0;gap:6px;z-index:1;flex:1 1 385px}
${hero} .mw105wk .mw105ba :is(.btn,.mw105sb){min-height:26px;height:26px}
${hero} .mw105wk .mw105ba{gap:4px}
${hero} .mw105r1{display:flex;flex-wrap:nowrap;gap:12px;align-items:center}
${hero} .roomttl{display:flex;flex-direction:column;align-items:start;gap:1px;min-width:0;flex:0 1 auto}
${hero} .roomttl b{font:400 clamp(26px,2.55vw,44px)/1.1 var(--display);letter-spacing:.025em;color:#fff0c6;text-shadow:0 2px 6px #0d0804,0 1px 1px #000;white-space:normal}
${hero} .roomttl span{order:-1;font:600 13px/1.15 var(--fr-body,serif);letter-spacing:.16em;text-transform:uppercase;color:#ffe3a3}
${hero} .mw105chips{flex:1 1 0}
${hero} .mw105row{min-width:0;flex-wrap:wrap;gap:6px}
${hero} .mw105row .bt85w .bt85{padding:0 6px;gap:3px;height:32px;font-size:12px;min-width:0}
${hero} .mw105row .bt85w .bt85 b{font-size:12px}
${hero} .mw105row .bt85w .bt85d{font-size:11px}
${hero} .mw105row .mi100tr{--mw:47px!important;--mh:30px!important}
${hero} .mw105row .bt85w{min-width:0;flex-wrap:wrap;gap:4px}
${hero} .mw105row .bt85w .bt85a{display:none}
${hero} .mw105row .bt85{opacity:1;color:#f7e5c2;background:#0c231fee;border:1px solid #c7a46f96}
${hero} .mw105row .bt85.next{border-color:#f5cb74;background:#55331bef}
${hero} .walk96{min-width:0;flex:0 1 auto}
${hero} .walk96 .btn.walk96b{width:auto;max-width:180px;padding:2px 9px}
${hero} .walk96 .city90n{display:none}
${hero} .walk96 .walk96b{opacity:1;background:#112724f2;color:#ffebbc}
${hero} .mw105wk{background:#0b211fee;border-color:#c5a160aa;align-self:center;padding:4px 7px;gap:3px 8px;flex:0 1 394px}
${hero} .mw105wk .mw105ti div{background:#051614a6;border-color:#b9935d47}
${bill}{gap:8px}
${bill} .mw105b{border:1px solid #987847;border-radius:6px;background:#102420;box-shadow:0 2px 6px #0004;min-width:0}
${bill} .mw105b.open{border-color:#e6bb71;box-shadow:0 0 0 1px #a17940,0 4px 10px #0006}
${bill} .mw105b.vd{border-color:#cf704d}
${bill} .mw105b>.a1ev{
  display:grid;grid-template-columns:minmax(50px,6%) minmax(155px,1fr) auto auto minmax(165px,22%);
  gap:12px;padding:6px 48px 6px 14px;align-items:center;min-height:49px;
  background:linear-gradient(110deg,#19332d,#0b211e 95%);border-radius:5px;color:#ffedc8
}
${bill} .mw105b.done:not(.open)>.a1ev{grid-template-columns:54px minmax(0,1fr);padding:5px 122px 5px 14px}
${bill} .mw105b.done:not(.open)>.a1ev>:not(.a1day,.a1tt,.a1act),
${bill} .mw105b.done:not(.open,.mine)>.a1ev>.a1act,${bill} .mw105b.done:not(.open) .a1chips{display:none}
${bill} .mw105b.done.mine:not(.open)>.a1ev{grid-template-columns:54px minmax(0,1fr) minmax(150px,30%)}
${bill} .mw105b.done.mine:not(.open) .mw105rt{padding:3px 7px}
${bill} .mw105b.done.mine:not(.open) .mw398f>span{min-width:0}
${bill} .mw105b.done.mine:not(.open) .mw398f small{flex-wrap:wrap}
${bill} .mw105b.done:not(.open) .a1day::before{content:"✓ ";color:#aedf83;font:17px/1 sans-serif}
${bill} .mw105b.done:not(.open) .a1day{white-space:nowrap}
${bill} .mw105b.done:not(.open) .mw105tg{width:auto;padding:0 7px;font:16px var(--display);color:#ffedc8}
${bill} .mw105b.done:not(.open) .mw105tg span{margin-left:5px}
${bill} .mw105g:has(+.done:not(.open)){display:none}
${bill} .mw105b>.a1ev:hover{filter:brightness(1.09)}
${bill} .mw105tg{right:6px;top:6px;width:36px;height:36px;background:#0b211ed9;border:1px solid #cca87177;font-size:20px}
${bill} .mw105b>.a1ev>*{min-width:0;grid-row:auto;grid-column:auto}
${bill} .a1day{font:400 20px/1.05 var(--display);color:#ffdf9c;border:0;background:none;padding:0;text-align:center}
${bill} .a1day small{display:none}
/* A31 · A small ink mark inside a full touch target. */
${bill} .event472{display:flex;align-items:center;min-width:0}
${bill} .event472 .a1nm{min-width:0;margin:0}
${bill} .info472{display:grid;place-items:center;flex:0 0 44px;height:44px;margin:-4px 0;padding:0;
  border:0;background:none;box-shadow:none;cursor:pointer;color:#ebc887;border-radius:50%}
${bill} .open:not(.done) .info472{color:#7b401c}
${bill} .info472::before{content:"i";display:grid;place-items:center;box-sizing:border-box;
  width:21px;height:21px;border:1.5px solid currentColor;border-radius:50%;font:italic bold 16px/1 Georgia,serif}
${bill} .info472:is(:hover,:focus-visible)::before{color:#26170b;background:#f3d193;border-color:#a57842}
${bill} .info472:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
dialog.folio472{margin:auto;box-sizing:border-box;max-width:calc(100vw - 24px);max-height:94vh;max-height:94dvh;
  padding:0;border:1px solid #d1a45e;border-radius:10px;background:#112924;color:#fff1cc;
  box-shadow:0 20px 64px #000b,0 0 0 3px #24190d;overscroll-behavior:contain;overflow:auto}
.folio472::backdrop{background:rgba(2,10,9,.78)}
.folio472 .leaf472{display:grid;grid-template-columns:min(45vw,55vh,450px) minmax(220px,345px);
  grid-template-rows:auto 1fr;gap:16px 24px;padding:19px 24px 19px 19px;
  background:radial-gradient(ellipse at 0 0,#3d4938,#18342e 48%,#0b201d);
  box-shadow:inset 0 0 0 4px #151e16,inset 0 0 0 5px #cc9c554d}
.folio472 .print472{grid-area:1/1/3/2;align-self:center;box-shadow:0 6px 16px #0009;border-radius:6px}
.folio472 .print472>.cimg{display:block;width:100%;height:auto;max-width:none;margin:0;border:0}
.folio472 header{display:flex;align-items:start;justify-content:space-between;gap:8px;padding:9px 0 16px;
  border-bottom:1px solid #bf995f8a}
.folio472 header small,.folio472 h3{display:block;font:600 13px/1.35 var(--fr-body,serif);
  text-transform:uppercase;letter-spacing:.12em;color:#e0b779}
.folio472 h2{margin:6px 0 0;color:#fff0c8;font:400 clamp(23px,2.3vw,34px)/1.08 var(--display);overflow-wrap:anywhere}
.folio472 header button{flex:none;width:44px;height:44px;padding:0;border-radius:50%;cursor:pointer;
  color:#f5d595;background:#081d19;border:1px solid #be995c9c;font:24px/1 sans-serif}
.folio472 header button:is(:hover,:focus-visible){background:#3f3420;outline:2px solid #f2d28c;outline-offset:2px}
.folio472 .brief472{font:17px/1.4 var(--fr-body,serif);color:#efe4ce;overflow-wrap:anywhere}
.folio472 p{margin:0 0 25px}
.folio472 h3{margin:0 0 6px}
.folio472 ol{padding:0;margin:0;list-style:none}
.folio472 li{display:grid;grid-template-columns:34px 1fr;align-items:baseline;border-top:1px solid #c9a46540;padding:12px 0}
.folio472 li span,.folio472 li b{color:#ffebbf;font:400 20px/1.25 var(--display)}
.folio472 li span{color:#d7ac6e}
.folio472 li small{grid-column:2;color:#dacfb8;font-size:15px}
@media(max-width:690px) and (orientation:portrait), (max-width:590px){
  .folio472 .leaf472{display:flex;flex-direction:column;gap:12px;padding:0 16px 15px;width:min(86vw,410px)}
  .folio472 header{position:sticky;top:0;z-index:1;background:#142f29;align-items:center;padding:12px 0}
  .folio472 header small{font-size:11px}
  .folio472 h2{font-size:22px;margin-top:2px}
  .folio472 .print472{width:min(100%,44vh)}
  .folio472 .brief472{font-size:16px}
  .folio472 p{margin-bottom:10px}
  .folio472 li{padding:6px 0}
  .folio472 li span,.folio472 li b{font-size:18px}
}
${bill} .a1tt{display:grid;grid-template-columns:minmax(80px,auto) minmax(0,1fr);gap:1px 15px;align-items:center}
${bill} .a1tier{font:400 16px/1.16 var(--display);letter-spacing:.03em;color:#f7d595;min-width:0}
${bill} .a1nm{font:400 clamp(17px,1.28vw,23px)/1.12 var(--display);white-space:normal;color:#fff2d8;overflow-wrap:anywhere}
${bill} .a1chips{grid-column:2;margin:0;gap:4px}
${bill} .a1chips .a1c:only-child{display:none}
/* A special event also shows its seats: type above name, as on narrow screens, or the name is squeezed to a letter a line. */
${bill} .spc .a1tt{grid-template-columns:minmax(0,1fr)}
${bill} .spc .a1tt .a1chips{grid-column:1}
${bill} .a1st{display:block;text-align:center;font-size:12px}
${bill} .a1st .a1seats{display:none}
${bill} .spc .a1st .a1seats{display:flex;flex-wrap:wrap;max-width:168px}
${bill} .spc .a1st{max-width:200px}
${bill} .a1mon{display:flex;flex-direction:row;align-items:center;gap:16px}
${bill} .a1mon>div{display:flex;align-items:center;gap:6px;white-space:nowrap}
${bill} .mw105b.spc>.a1ev .a1mon{flex-direction:column;align-items:flex-end;gap:2px}
${bill} .a1mon b{font-size:17px}
${bill} .mw105b.open:not(.done)>.a1ev{
  background:linear-gradient(96deg,#ead0a1,#fff2d1 24%,#eddbb3 75%,#fff1ca);
  color:#352313;border-radius:5px 5px 0 0;box-shadow:inset 0 -2px 0 #bd9054;text-shadow:none
}
${bill} .open:not(.done)>.a1ev :is(.a1nm,.a1tier,.a1mon b,.a1mon span,.a1sn,.a1note,.a1ef b,.a1ef small,.a1nm .gt84){color:#402816;text-shadow:none}
${bill} .open:not(.done) .a1day{color:#852b1d}
${bill} .open:not(.done) .a1tier{color:#68391f}
${bill} .open:not(.done) .a1ent{background:#7141190f;border-color:#9a7334a8}
${bill} .open:not(.done) .a1ef .portrait{display:none}
${bill} .open:not(.done) .a1act .a1go{background:#253b32;color:#fff1c5}
${bill} .open:not(.done) .a1ef .mw105c{color:#4d3724}
${bill} .open:not(.done) .a1ef .mw105c>span{background:#293730;color:#ffefcb;padding:1px 4px;border-radius:4px}
${bill} .mw105b:not(.done)>.mw105bd{padding:0 13px 10px;border:0}
${bill} .mw105b:not(.done) .card2.bout{display:block}
${bill} .cast472{display:block;min-width:0;padding:0;margin:0 -13px 9px;background:none;border:0}
${bill} .field472{
  display:flex;align-items:center;justify-content:center;gap:10px;
  padding:15px clamp(15px,3%,50px) 10px;
  background:linear-gradient(0deg,#111c19 2%,#140e09ba 26%,#0d141359 71%,#180e0a70),${art('night')} center 50%/cover no-repeat
}
${bill} .field472.night472{
  background:linear-gradient(0deg,#121c1a 2%,#181415a6 29%,#38254812 61%,#111f39b0),
    radial-gradient(ellipse at 50% 74%,#e4843044,transparent 67%),linear-gradient(#151b35a3,#41170666),${art('night')} center 50%/cover no-repeat
}
${bill} .row472{display:grid;flex:1;min-width:0;grid-template-columns:repeat(var(--cols472),minmax(0,1fr));gap:16px 2%;align-items:start}
${bill} .vs472,${bill} .vacant472{color:#f9d391;text-align:center;font:20px var(--display)}
${bill} .entry472{display:flex;flex-direction:column;min-width:0;align-items:center;text-align:center;gap:0;color:#fff2d5;text-shadow:0 2px 4px #060806;overflow-wrap:anywhere}
${bill} .entry472 .profile472{
  display:flex;flex-direction:column;align-items:center;width:100%;padding:0;margin:0;
  background:none;border:0;box-shadow:none;cursor:pointer;color:inherit;text-align:center;text-shadow:inherit;min-height:0;white-space:normal
}
${bill} .arch472{position:relative;isolation:isolate;display:block;width:83%;max-width:clamp(142px,21vh,248px);aspect-ratio:1 / 1.035;
  background:linear-gradient(126deg,#a5703a,#ffe2a1 24%,#75421c 50%,#f5c888 76%,#764928);border-radius:50% 50% 1px 1px;
  box-shadow:0 0 0 2px #372009,0 5px 10px #0009;margin:1px auto 0}
${bill} .arch472::after{content:"";position:absolute;inset:auto -2% -3px;height:5px;background:linear-gradient(#ffe4a7,#ae7841);border:1px solid #523217;z-index:1}
${bill} .bust472{position:absolute;inset:2.2% 2.2% 0;display:block;border:1px solid #503515;background:#24180e;border-radius:inherit;overflow:hidden}
${bill} .bust472>.portrait{display:block;position:absolute!important;bottom:0;left:0;width:100%!important;height:auto!important;aspect-ratio:1;max-width:none;max-height:none;border:none!important;border-radius:0!important;box-shadow:none!important;background:none!important;transform:none!important}
${bill} .bust472 fr-paint461{inset:0!important;width:100%!important;height:100%!important;transform:none!important}
${bill} .owned472 .arch472{background:linear-gradient(105deg,#ffcd65,#fff0b4,#e09d3e);box-shadow:0 0 0 1px #fff3b9,0 0 15px #ffbc4baf,0 5px 10px #0009}
${bill} .profile472:hover .arch472{filter:brightness(1.1)}
${bill} .crest472{position:absolute;z-index:3;bottom:-4%;right:-8%;width:32%;aspect-ratio:1;border-radius:100%;background:#493318;border:1px solid #f4d28a;box-shadow:0 0 0 2px #291608,0 3px 6px #0008;overflow:hidden}
${bill} .crest472 img{display:block;width:100%;height:100%;object-fit:contain}
${bill} .crest472 b{position:absolute;inset:0;display:grid;place-items:center;font:600 14px var(--display)}
${bill} .tag472{position:absolute;z-index:2;bottom:-2%;left:50%;transform:translateX(-50%);border:1px solid #551e09;border-radius:4px;color:#451a08;background:linear-gradient(#fff5bf,#e6aa43);font:700 12px/1.2 var(--fr-body,sans-serif);letter-spacing:.08em;text-shadow:none;text-transform:uppercase;padding:2px 8%;max-width:56%}
${bill} .name472{display:block;margin:13px 0 1px;font:400 clamp(17px,1.35vw,24px)/1.1 var(--display);color:#ffedca}
${bill} .school472{color:#efd6a7;font:italic clamp(14px,1vw,18px)/1.3 Georgia,serif}
${bill} .status472{margin-top:3px;font-weight:600;font-size:15px;color:#bce39a;line-height:1.05}
${bill} .status472::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:currentColor;margin-right:5px}
${bill} .bandtired{color:#f1c370}
${bill} .bandworn{color:#ff9477}
${bill} .bar472{padding:11px 18px;display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;border-block:1px solid #aa8751a6;background:linear-gradient(90deg,#102623,#132a26)}
${bill} .bar472 .mw105acts{flex:1 1 auto;margin:0 0 0 auto!important;padding:0;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:flex-end;gap:8px;border:none}
${bill} .bar472 :is(button,.btn){margin:0;min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:normal;border:1px solid #c09b64;border-radius:5px;box-shadow:inset 0 1px 0 #fbebc01a;background:linear-gradient(#1c3832,#0b201d);padding:6px clamp(10px,1vw,22px);color:#ffefc9;font:400 17px/1.15 var(--display)}
${bill} .other472{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;margin-top:10px}
${bill} .other472 .btn{min-height:36px;padding:4px 10px;font-size:14px}
${bill} .bar472 .mw105sp{display:none}
${bill} .bar472 .mw105acts [data-mg=sim]{order:0}
${bill} .bar472 .mw105acts :is([data-mg=watch],[data-mg=spect]){order:1}
${bill} .bar472 .mw105acts [data-mg=fight]{order:2;background:linear-gradient(#ac3e22,#70130d);border:2px solid #f7c76d;box-shadow:inset 0 1px 3px #f39551,0 2px 5px #0007;color:#ffefd4;font-size:20px;min-width:155px}
${bill} .bar472 button:hover{filter:brightness(1.18)}
${bill} .bar472 .bt106l{opacity:.75}
${bill} .odds472::after{content:"▾";color:#efcf8d}
${bill} .odds472[aria-expanded=true]::after{transform:rotate(180deg)}
${bill} .market472{margin-bottom:8px}
${bill} .market472[hidden]{display:none!important}
${bill} .bouthead .boutstats{gap:7px}
${bill} .bouthead .boutstats .bstat{background:#091b17;border-color:#95724b63}
${bill} .mw105bd>.card2.bout .bouthead{margin:0}
@media(max-width:1530px){
  ${hero} .mw105row .mi100tr{display:none}
  ${hero} .mw105row .bt85w .bt85{padding-inline:4px}
}
@media(max-width:1350px){
  ${hero}{padding-left:102px}
  ${hero} .flag472{width:96px}
  ${hero} .flag472 img{height:140%;top:-7%}
  ${bill} .mw105b>.a1ev{grid-template-columns:48px minmax(150px,1fr) auto auto minmax(145px,23%);gap:9px}
  ${bill} .a1tt{grid-template-columns:1fr}
  ${bill} .a1tt .a1tier{font-size:13px}
  ${bill} .a1chips{grid-column:1}
  ${bill} .a1mon{flex-direction:column;gap:1px}
}
@media(max-width:1110px){
  ${hero} .roomttl b{font-size:24px;overflow-wrap:anywhere}
  ${bill} .mw105b>.a1ev{grid-template-columns:48px minmax(120px,1fr) auto minmax(134px,28%)}
  ${bill} .mw105b>.a1ev .a1st{display:none}
  ${bill} .mw105b.spc>.a1ev .a1st{display:block;max-width:none;grid-row:2;grid-column:2/-1;text-align:left}
  ${bill} .mw105b.spc>.a1ev .a1seats{display:none}
  ${bill} .mw105b.open>.a1ev .a1sn b{color:#355220}
  ${bill} .entry472 .name472{font-size:16px}
  ${bill} .bar472{gap:6px;padding:8px}
  ${bill} .bar472 :is(button,.btn){font-size:15px;padding:6px 10px}
  ${bill} .bar472 .mw105acts{gap:6px}
  ${bill} .bar472 .mw105acts [data-mg=fight]{min-width:105px}
}
@media(max-width:950px){
  ${hero}{display:flex;flex-flow:column nowrap;padding:9px;align-items:stretch}
  ${hero} .mw105L{flex:none;width:calc(100% - 96px);min-height:106px;margin-left:96px}
  ${hero} .mw105wk{flex:none;width:100%;max-width:100%;margin:0}
  ${hero} .flag472{height:118px;width:98px;left:2px;top:2px}
  ${hero} .mw105r1{flex-wrap:wrap;gap:4px}
  ${hero} .mw105chips{flex:1 1 100%;max-width:100%}
  ${hero} .roomttl{flex:auto}
  ${hero} .roomttl span{font-size:11px}
  ${bill} .row472.many472{grid-template-columns:repeat(3,minmax(0,1fr))}
  ${bill} .sides472 .row472.many472{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:760px){
  ${hero} .mw105wk .mw105ba :is(.btn,.mw105sb){min-height:36px;height:36px}
  ${hero} .mw105L{margin:0;min-height:0;width:100%}
  ${hero} .mw105r1{margin-left:86px;min-height:81px;max-width:calc(100% - 86px)}
  ${hero} .mw105row .mi100tr{display:none}
  ${hero} .flag472{height:101px;width:79px}
  ${hero} .mw105row{flex-wrap:wrap;gap:6px}
  ${hero} .mw105row .bt85w{flex:auto;max-width:100%;flex-wrap:wrap}
  ${hero} .mw105row .bt85w .bt85{height:auto;flex:1 1 65px;padding:5px;flex-direction:column}
  ${hero} .mw105row .bt85w .bt85 b{display:block;font-size:11px;white-space:normal}
  ${hero} .walk96 .btn.walk96b{max-width:none;width:100%}
  ${hero} .walk96{flex:auto;width:100%}
  ${hero} .walk96b{width:100%}
  ${bill} .mw105b>.a1ev{grid-template-columns:43px minmax(0,1fr) auto;gap:4px 9px;padding:8px 42px 8px 7px}
  ${bill} .mw105b>.a1ev .a1act{grid-column:1/-1;justify-content:center;align-items:center;flex-direction:row;flex-wrap:wrap}
  ${bill} .mw105b.done.mine:not(.open)>.a1ev{grid-template-columns:54px minmax(0,1fr)}
  ${bill} .mw105b>.a1ev .a1act:empty{display:none}
  ${bill} .mw105b>.a1ev .a1ef{align-items:center}
  ${bill} .mw105b>.a1ev .a1act .a1ent{flex-wrap:wrap;max-width:100%}
  ${bill} .mw105tg{right:3px}
  ${bill} .a1day{font-size:16px}
  ${bill} .mw105b.spc>.a1ev .a1st{grid-column:1/-1;text-align:center}
  ${bill} .a1nm{font-size:16px}
  ${bill} .a1mon>div{gap:4px;font-size:12px}
  ${bill} .a1mon b{font-size:14px}
  ${bill} .field472{padding:13px 10px;gap:8px}
  ${bill} .row472{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 5px}
  ${bill} .row472:has(>.entry472:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}
  ${bill} .field472.sides472{flex-direction:column}
  ${bill} .sides472 .row472{width:100%}
  ${bill} .entry472 .name472{font-size:15px;margin:10px 0 1px;line-height:1.1}
  ${bill} .school472{font-size:13px}
  ${bill} .entry472 .arch472{max-width:165px}
  ${bill} .bar472>.btn,${bill} .bar472>.route442{flex:1 1 auto}
  ${bill} .bar472>.mw105acts{width:100%}
  ${bill} .other472{justify-content:center}
  ${bill} .bar472 .mw105acts .btn{flex:1 1 auto;min-width:0}
  ${bill} .tag472{font-size:10px;padding:2px 4px}
  ${bill} .mw105bd>.card2.bout .boutstats .bstat{flex:1 1 42%;min-width:0}
}
/* Give the week totals room for translations, stakes and pending verdicts.
   Keep 374's compact layout and phone order. The ledger fills a wrapped row. */
${hero}.mw105slim .mw105L{flex-grow:20;gap:4px}
${hero}.mw105slim .mw105wk{flex:1 1 414px;gap:5px 8px}
${hero}.mw105slim .mw105wh :is(b,span),${hero}.mw105slim .mw105nt,${hero}.mw105slim .mw105ti :is(i,b){
  white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere
}
${hero}.mw105slim .mw105wh span{text-align:right}
${hero}.mw105slim .mw105ti{grid-template-columns:repeat(6,auto);gap:1px;border:1px solid #b9935d47;border-radius:5px;overflow:hidden;background:#95774466}
${hero}.mw105slim .mw105ti div{display:grid;grid-template-rows:1fr auto;align-items:end;text-align:center;padding:3px;border:0;border-radius:0;background:#091b19}
${hero}.mw105slim .mw105ti i{font:600 11px/1.1 var(--fr-body,sans-serif);letter-spacing:.025em;color:#e2c68f;text-transform:none}
${hero}.mw105slim .mw105ti b{font-size:14px;font-variant-numeric:tabular-nums}
${hero}.mw105slim .mw105ba :is(.btn,.mw105sb),${hero}.mw105slim .mw105off{
  display:flex;align-items:center;text-align:center;height:auto;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.1;padding:3px 9px
}
${hero}.mw105slim span.mw105chip:only-child{
  white-space:normal;height:auto;line-height:1.15;padding:2px 6px;border-radius:6px;overflow-wrap:anywhere
}
${hero}.mw105slim .walk96 .btn.walk96b{
  flex:0 1 auto;max-width:100%;white-space:normal;height:auto;min-height:34px;line-height:1.1;overflow-wrap:anywhere
}
@media(min-width:761px){
  ${hero}.mw105slim .mw105r1:has(.mw105chip:only-child){display:grid;grid-template-columns:auto minmax(0,1fr);gap:1px 8px}
  ${hero}.mw105slim .mw105r1:has(.mw105chip:only-child) .roomttl{display:contents}
  ${hero}.mw105slim .mw105r1:has(.mw105chip:only-child) .roomttl b{grid-area:2/1/3/-1}
  ${hero}.mw105slim .mw105r1:has(.mw105chip:only-child) .mw105chips{grid-area:1/2;justify-content:flex-end}
}
@media(min-width:951px){
  ${hero}.mw105slim{padding-block:3px}
  ${hero}.mw105slim .mw105row{row-gap:3px}
  ${hero}.mw105slim .roomttl b{font-size:clamp(24px,2.25vw,44px)}
}
@media(max-width:950px){
  ${hero}.mw105slim .mw105L,${hero}.mw105slim .mw105wk{flex:none}
}
@media(max-width:760px){
  ${hero}.mw105slim .mw105row .bt85w{align-items:stretch}
  ${hero}.mw105slim .mw105row .bt85w .bt85{justify-content:center}
  ${hero}.mw105slim .mw105ti{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:480px){
  ${hero}.mw105slim .mw105wh{align-items:start;flex-direction:column;gap:1px}
  ${hero}.mw105slim .mw105wh span{text-align:left}
}
${hero} .flag472.stamp472 img{height:100%;width:100%;top:0;object-fit:contain}
@media(max-width:500px){
  ${bill} .mw105b:is(:not(.done),.open)>.a1ev .a1tt{grid-column:2/-1}
  ${bill} .mw105b:is(.spc,*)>.a1ev .a1mon{grid-column:1/-1;flex-direction:row;justify-content:center;align-items:center;gap:4px 20px;flex-wrap:wrap}
  ${bill} .mw105b.done:not(.open)>.a1ev{padding-right:95px;gap:4px;padding-left:5px}
  ${bill} .mw105b.done:not(.open) .mw105tg{font-size:14px}
  ${bill} .row472:has(>.entry472:only-child){grid-template-columns:1fr}
  ${bill} .row472.many472{grid-template-columns:repeat(2,minmax(0,1fr))}
  ${bill} .row472:has(>.entry472:nth-child(3):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
  ${bill} .row472>.entry472:nth-child(3):last-child{grid-column:1/-1;width:50%;justify-self:center}
}
`;
  document.head.append(css);
})();
