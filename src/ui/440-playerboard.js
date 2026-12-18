/* 440-playerboard · Frame the owner's printed avatar and pair it with its
   six location rows. Equipment feedback is derived from what was rendered.
   No rules, state, commands, artwork or armor transforms change.
   Kill switch: localStorage flavius_panel440off=1 before loading. */
(()=>{
  if(typeof document==='undefined')return;
  try{if(localStorage.getItem('flavius_panel440off')==='1')return}catch{}
  const board=document.getElementById('board');
  if(!board)return;

  /* Inline the two pieces of frame trim so the standalone game works offline. */
  const ornament=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  const arch=ornament(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 350" preserveAspectRatio="none">
 <defs>
  <linearGradient id="metal" x2=".85" y2="1"><stop stop-color="#ffdf95"/><stop offset=".29" stop-color="#996237"/><stop offset=".55" stop-color="#d8a855"/><stop offset=".8" stop-color="#794420"/><stop offset="1" stop-color="#d19b53"/></linearGradient>
  <radialGradient id="wall" cx=".53" cy=".45" r=".61" gradientTransform="translate(.5 0) scale(1.12 1.13) translate(-.5 0)">
   <stop stop-color="#d7af72"/><stop offset=".38" stop-color="#a87a48"/><stop offset=".78" stop-color="#795032"/><stop offset="1" stop-color="#39251c"/>
  </radialGradient>
  <linearGradient id="shaft"><stop stop-color="#39241c"/><stop offset=".28" stop-color="#9b7041"/><stop offset=".53" stop-color="#614329"/><stop offset=".9" stop-color="#362017"/><stop offset="1" stop-color="#1c1410"/></linearGradient>
  <radialGradient id="shadow"><stop stop-color="#170c07" stop-opacity=".76"/><stop offset="1" stop-color="#1f130d" stop-opacity="0"/></radialGradient>
  <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#37241b"/><stop offset=".55" stop-color="#946237"/><stop offset=".59" stop-color="#b38753"/><stop offset="1" stop-color="#412816"/></linearGradient>
  <pattern id="stone" width="102" height="46" patternUnits="userSpaceOnUse">
   <path d="M0 0H102M0 23H102M27 0V23M78 23V46" fill="none" stroke="#392817" opacity=".32"/>
   <path d="M0 1H102M0 24H102M28 1V23M79 24V46" fill="none" stroke="#ffe1aa" opacity=".2"/>
  </pattern>
  <path id="niche" d="M9 281V80a71 71 0 1 1 142 0v201Z"/>
  <g id="edge">
    <path fill="url(#shaft)" stroke="#301b11" d="M2 83H12V272H2z"/>
    <path stroke="#2e1d14" stroke-width="1.6" d="M5 84V270M8 84V270M11 84V270" opacity=".63"/>
    <path stroke="#c79b57" stroke-width=".6" d="M3 85V268M6 85V268M9 85V268" opacity=".6"/>
    <path fill="#48301e" stroke="url(#metal)" d="M1 74H17V77H15L12 84H2ZM1 281V275H2V271H13V275H15V281Z"/>
    <path stroke="#c39257" d="M2 78H15M3 82H13M2 273H12M2 278H15"/>
    <path d="M5 38V6H34L26 9H9V27ZM8 12L14 18L8 24" fill="url(#metal)"/>
    <path d="M5 313V344H34L25 340H9V322Z" fill="url(#metal)"/>
    <g transform="translate(15 16)" fill="url(#metal)"><path d="M0 8Q-3 2 0-7Q3 2 0 8M-5-3Q-6 5 0 8L5-3Q4 6 0 8"/></g>
  </g>
 </defs>
 <rect width="160" height="350" fill="#261a14"/>
 <use href="#niche" fill="url(#wall)"/><use href="#niche" fill="url(#stone)" opacity=".74"/>
 <path d="M0 80a80 80 0 0 1 160 0h-11A69 69 0 0 0 11 80Z" fill="#66462c"/>
 <g fill="none">
  <path d="M6 80a74 74 0 0 1 148 0" stroke="#281912" stroke-width="9" stroke-dasharray="1.1 9.9"/>
  <path d="M1 80a79 79 0 0 1 158 0M10 80a70 70 0 0 1 140 0" stroke="url(#metal)" stroke-width="1.4"/>
  <path d="M14 80a66 66 0 0 1 132 0" stroke="#e6c18a" stroke-width=".6" opacity=".5"/>
  <circle cx="80" cy="79" r="59" stroke="#efca8c" stroke-width="2.6" stroke-dasharray=".6 5" opacity=".48"/>
 </g>
 <path d="M70 1H90L86 15H74Z" fill="#654126" stroke="#dfad60"/>
 <path d="M80 3L84 8 80 13 76 8Z" fill="#e8b66e"/>
 <rect y="281" width="160" height="69" fill="url(#floor)"/>
 <path fill="none" stroke="#3c2818" opacity=".7" d="M0 287H160M0 299H160M0 320H160M40 281L0 307M57 281L12 350M103 281L148 350M120 281L160 307"/>
 <path d="M11 306Q80 293 149 306L160 313V321Q80 338 0 321V313Z" fill="#352116" stroke="#392317"/>
 <ellipse cx="80" cy="312" rx="80" ry="12" fill="#916839" stroke="#d6a366"/>
 <ellipse cx="80" cy="312" rx="74" ry="10" fill="none" stroke="#3a2112"/>
 <ellipse cx="80" cy="311" rx="57" ry="10" fill="url(#shadow)"/>
 <use href="#edge"/><use href="#edge" transform="translate(160 0) scale(-1 1)"/>
 <rect x=".8" y=".8" width="158.4" height="348.4" fill="none" stroke="url(#metal)" stroke-width="1.6"/>
 <path d="M12 338H70L80 333 90 338H148M12 341H70L80 346 90 341H148" stroke="url(#metal)" stroke-width=".8" fill="none"/>
 <path d="M75 339L80 335 85 339 80 343Z" fill="#d9ab63"/>
</svg>`);
  const wreath=ornament(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 68">
<defs>
 <linearGradient id="leaf" x2=".12" y2="1"><stop stop-color="#ffe4a0"/><stop offset=".44" stop-color="#d6a354"/><stop offset="1" stop-color="#865523"/></linearGradient>
 <path id="pair" fill="url(#leaf)" d="M0 1Q-8-2-8-12Q-1-8 0 1M.2 1Q1-7 6-9Q5-2 .2 1"/>
 <g id="left">
  <path d="M46 64C4 58 2 22 19 7" stroke="#c79546" fill="none" stroke-width="1.1"/>
  <use href="#pair" transform="translate(34 61) rotate(-67)"/>
  <use href="#pair" transform="translate(25 56) rotate(-53)"/>
  <use href="#pair" transform="translate(17 49) rotate(-32)"/>
  <use href="#pair" transform="translate(12 40) rotate(-15)"/>
  <use href="#pair" transform="translate(10 30) rotate(9)"/>
  <use href="#pair" transform="translate(12 21) rotate(23)"/>
  <path d="M14 15Q16 6 25 3Q24 10 14 15" fill="url(#leaf)"/>
 </g>
</defs>
<use href="#left"/><use href="#left" transform="translate(80 0) scale(-1 1)"/>
<path d="M35 63 40 59 45 63 40 67Z" fill="#fce0a4"/>
</svg>`);
  const style=document.createElement('style');
  style.id='panel440';
  style.textContent=`
/* Shared field and Manager ornamentation. */
:root.bronze440{
  --arch440:${arch};
  --wreath440:${wreath};
}
/* Isolated to the equipment panel. The parent game controls visibility,
   turn actions, text, colors for damage, armor placement and hit testing. */
:where(.bronze440) #board.panel {
  --paper440:url("${assetURL('parchment.webp')}");
  --rim:#916b40;
  --etch:#b89053;
  --light:#f8e8bd;
  --muted-panel:#d5bea0;
  --hairline:rgba(213,171,101,.2);
  container:player / inline-size;
  background:linear-gradient(100deg,#30231bdb,#1e1916e8 56%,#29201ce3),var(--paper440) center / 530px;
  background-color:#1b1511;
  border:1px solid var(--rim);
  box-shadow:0 0 0 2px #110d0c, inset 0 0 0 3px #211813, inset 0 0 0 4px #795333, inset 0 0 35px #0e0807db,0 6px 16px #0006;
  color:#f3ead8;
  border-radius:6px;
  padding:6px 12px 13px;
}
:where(.bronze440) #board .pb-head {
  position:relative;
  min-height:66px;gap:8px;
  padding:6px 9px 6px 5px;
  margin:0 -6px 0;
  border-radius:2px 2px 0 0;
  border:1px solid #1b100d;
  border-bottom-color:var(--etch);
  background:linear-gradient(105deg,#6e211b,#421510 85%);
  background:linear-gradient(90deg,#190e0b44,#ffffff03 35%,#160c09aa),
    linear-gradient(0deg,#14090770,transparent 34%,#ffc37315),
    linear-gradient(105deg,color-mix(in srgb,var(--pc) 68%,#280705) 5%,color-mix(in srgb,var(--pc) 42%,#241615) 94%),
    var(--paper440) center / cover;
  background-blend-mode:normal,normal,multiply,normal;
  box-shadow:inset 0 1px #ffd7906e, inset 0 -2px #301510;
}
:where(.bronze440) #board .pb-head::before,:where(.bronze440) #board .pb-head::after {
  content:"";position:absolute;z-index:1;pointer-events:none;width:12px;height:12px;top:3px;
  background:linear-gradient(135deg,#eed69d 4px,transparent 4px);
  border-top:1px solid #d4ab65;border-left:1px solid #d4ab65;left:3px;
}
:where(.bronze440) #board .pb-head::after{left:auto;right:3px;transform:scaleX(-1)}
:where(.bronze440) #board .pb-head>.tkfig {
  position:relative;isolation:isolate;flex:none;
  margin:0 15px 0 13px;align-self:center;
}
:where(.bronze440) #board .pb-head>.tkfig::before {
  content:"";position:absolute;z-index:-1;inset:1px -17px -1px;
  background:var(--wreath440) center / contain no-repeat,radial-gradient(circle at center,#7e5234,#352018 46%,#bc8d47 47%,#c69854 48%,transparent 49%);
}
:where(.bronze440) #board .pb-head>.tkfig svg{filter:drop-shadow(0 2px 2px #160f0b)}
:where(.bronze440) #board .pb-head>div{min-width:0}
:where(.bronze440) #board .pb-head .pname{
  font:400 1.5625rem/1.06 var(--display);
  color:#ffe6a8;letter-spacing:.045em;text-shadow:0 2px 1px #210b05;
  overflow-wrap:anywhere;
}
:where(.bronze440) #board .pb-head .pcls{color:#f1d8b6;font-size:0.8125rem;line-height:1.16;overflow-wrap:anywhere;margin-top:3px}
:where(.bronze440) #board .pb-head>.statrow{align-self:center;margin:0 0 0 auto;flex-shrink:0;min-width:0;max-width:40%}
:where(.bronze440) #board .pb-head .seatchip{
  color:#fae5bd;background:#231311b0;border:1px solid #b48b51a3;border-radius:3px;
  padding:6px 8px;min-height:30px;font-size:0.8125rem;max-width:100%;overflow-wrap:anywhere;white-space:normal;
}
:where(.bronze440) #board .seatchip:hover{background:#593a27;border-color:#e5bf81}
:where(.bronze440) #board .econ{
  margin:0 -6px;border-bottom:1px solid #805a38;
  background:linear-gradient(#110e0dbb,#221a14e0);
  display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;
}
:where(.bronze440) #board .econ>.stat{
  padding:6px 2px 5px;gap:0;border:0;justify-content:flex-start;align-items:center;
  border-radius:0;color:var(--light);min-width:0;
  border-inline-end:1px solid #b490613f;
  background:transparent;
  box-shadow:inset 0 1px 4px #0e0c0a45;
}
:where(.bronze440) #board .econ>.stat:last-child{border-inline-end:0}
:where(.bronze440) #board .econ>.stat>span{font:500 0.6875rem/1.1 var(--body);color:#cfaf7e;letter-spacing:.105em;overflow-wrap:anywhere}
:where(.bronze440) #board .econ>.stat>b{font:500 1.0625rem/1.25 var(--body);align-items:center;justify-content:center;display:flex;flex-wrap:wrap;gap:4px}
:where(.bronze440) #board .econ>.stat>b span{color:#c9ad7c;font-size:0.6875rem}
:where(.bronze440) #board .econ>.stat>small{color:#edc873;font:500 0.6875rem/1.1 var(--body);margin:0}
:where(.bronze440) #board .econ .stat:is(:hover,:focus-visible){background:#c692421c}
:where(.bronze440) #board .boardgrid{
  display:grid;grid-template-columns:minmax(0,39%) minmax(0,1fr);
  gap:9px;align-items:stretch;margin:10px 0 0;
}
:where(.bronze440) #board .boardgrid .avatar{
  position:relative;isolation:isolate;display:grid;place-items:center;
  margin:0;padding:0;align-self:stretch;min-width:0;
  background:var(--arch440) 50% / 100% 100% no-repeat;
  border:1px solid #140c08;
  box-shadow:inset 0 0 11px #150f097a,0 1px #f2c37436,0 0 0 1px #120c08;
  border-radius:2px;
}
:where(.bronze440) #board .avatar::before{
  position:absolute;pointer-events:none;inset:0;content:"";z-index:-1;
  background:var(--paper440) 44% center / cover;mix-blend-mode:soft-light;opacity:.62
}
:where(.bronze440) #board .boardgrid .avatar>svg {
  position:relative;display:block;width:100%;height:auto;max-width:175px;
  /* The sole line in the original 332px viewBox is near y=306.
     Keep it at the center of the base when the stats column grows. */
  margin:15px 0 0;overflow:visible;
  top:calc(39.6% - 7.5px);transform:translateY(-42.2%);
  filter:drop-shadow(1px 3px 1.6px #1a0d09bc);
}

/* Keep the printed labels. Move only the UI text off the original leg art. */
:where(.bronze440) #board .avatar text[y="196"]{
  transform:translateY(124px);
  font:600 10px var(--body);fill:#fff0c1;stroke:#231607;stroke-width:2.8px;paint-order:stroke;
}
:where(.bronze440) #board .avatar text[y="196"][text-anchor=start]{transform:translate(5px,124px)}
:where(.bronze440) #board .avatar text[y="196"][text-anchor=end]{transform:translate(-5px,124px)}
:where(.bronze440) #board .avatar text[y="60"]{
  font:700 12px var(--body);stroke:#21110c;stroke-width:3px;paint-order:stroke;
}
:where(.bronze440) #board .avatar [data-avloc].linked440{fill:#ffda77;fill-opacity:.18;stroke:#ffd57b;stroke-width:1.15}
:where(.bronze440) #board .locs{
  display:flex;flex-direction:column;gap:0;justify-content:space-between;
  min-width:0;background:#1a120db3;
  border:1px solid #744f32;
  box-shadow:inset 0 1px 5px #0008,0 1px #f8d49620;
}
:where(.bronze440) #board .locs .loc{
  position:relative;align-content:center;flex:1 0 auto;
  grid-template-columns:fit-content(50%) minmax(0,1fr);gap:3px 4px;
  padding:5px 8px;border-bottom:1px solid var(--hairline);min-width:0;
  font:500 0.9375rem/1.08 var(--body);
  background:linear-gradient(90deg,#edba7510,transparent 88%);
}
:where(.bronze440) #board .locs .loc:last-child{border-bottom:none}
:where(.bronze440) #board .locs .loc:is(:hover,:focus-visible,.linked440) {
  background:linear-gradient(90deg,#98622260,#e3b05621);
  box-shadow:inset 2px 0 0 var(--gold2);
}
:where(.bronze440) #board .ln{min-width:0;overflow-wrap:anywhere;color:#fff0ce;gap:5px}
:where(.bronze440) #board .ln .side-badge{
  display:inline-grid;place-items:center;flex:none;width:15px;height:15px;
  font:700 0.6875rem/1 var(--body);border-radius:50%;color:#1e1610;
  border:1px solid #efd08b;box-shadow:0 1px 2px #0007;
  background:linear-gradient(#f6d88b,#bb883e)
}
:where(.bronze440) #board .ln .side-badge.L{background:linear-gradient(#bcdae9,#80a7c3);border-color:#b2d2e6}
:where(.bronze440) #board .locs .loc .nums{
  min-width:0;color:#e6d2ab;font:500 0.6875rem/1.2 var(--mono);align-self:center;overflow-wrap:anywhere;
}
:where(.bronze440) #board .loc .bars{gap:2px}
:where(.bronze440) #board .loc .seg7{gap:2px}
:where(.bronze440) #board .loc .seg7 i{
  height:6px;box-shadow:inset 0 1px 2px #0a0604c9, 0 1px #e2b47124;
  border-radius:1px;background-color:#403328;
}
:where(.bronze440) #board .loc .seg7 .h,:where(.bronze440) #board .loc .seg7 .a{
  box-shadow:inset 0 1px #fff6, inset 0 -1px #0006,0 1px 1px #0005;
  background-image:linear-gradient(#ffffff26,transparent 58%,#0002);
  background-color:var(--hp)
}
:where(.bronze440) #board .loc .seg7 .low{background-color:var(--hplow)}
:where(.bronze440) #board .loc .seg7.ap i{height:5px}
:where(.bronze440) #board .loc .seg7 .a{background-color:var(--ap)}
:where(.bronze440) #board .loc .pieces{
  color:var(--muted-panel);font:400 0.8125rem/1.06 var(--body);
  gap:1px 7px;overflow-wrap:anywhere;
}
:where(.bronze440) #board .loc .pieces>span{min-width:0}
:where(.bronze440) #board .pieces [data-card]:hover{color:#ffdc95;text-decoration:underline dotted}
:where(.bronze440) #board>.badges{margin:7px 0 0}
:where(.bronze440) #board>.badges .badge{border-radius:3px;font-size:0.6875rem}
:where(.bronze440) #board>.badges .badge.good{border-color:#82904f90;background:#363b21;color:#d3eab3}
:where(.bronze440) #board>.sect{
  display:flex;align-items:center;gap:8px;margin:8px 0 6px;
  color:#efce8a;font:400 0.875rem/1.15 var(--display);letter-spacing:.12em
}
:where(.bronze440) #board>.sect::after{content:"";height:1px;flex:1;background:linear-gradient(90deg,#a7814a88,#cda96928)}
:where(.bronze440) #board .warms{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}
:where(.bronze440) #board .warms .warm{
  display:flex;gap:7px;align-items:center;margin:0;
  position:relative;min-width:0;padding:9px 7px;
  background:linear-gradient(120deg,#59402a59,#18110f82),#231912;
  border:1px solid #745433;
  border-radius:3px;box-shadow:inset 0 0 0 2px #251a11,inset 0 0 0 3px #84633b47;
}
:where(.bronze440) #board .warms .warm:hover{border-color:#bc8e4f}
:where(.bronze440) #board .warms .warm.used{opacity:1;background:#1d1612}
:where(.bronze440) #board .warms .warm.used .wart{opacity:.72}
:where(.bronze440) #board .warms .warm.used .wspent{color:#e7b789;font-size:0.75rem}
:where(.bronze440) #board .warms .wart{min-width:0;align-self:center;flex:0 0 56px;margin:0;filter:drop-shadow(0 2px 2px #100a07)}
:where(.bronze440) #board .warms .winfo{min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:3px}
:where(.bronze440) #board .warms .winfo .whand{font:500 0.6875rem/1.12 var(--body);text-transform:uppercase;letter-spacing:.01em;text-wrap:balance;color:#eac070}
:where(.bronze440) #board .warms .warm:nth-child(2) .whand{color:#a7cce1}
:where(.bronze440) #board .warms .wrole{display:inline-block;margin-inline-start:.22em;color:var(--muted-panel);font-size:0.625rem;letter-spacing:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}
:where(.bronze440) #board .warms .winfo>b{font:700 1.0rem/1.02 var(--body);overflow-wrap:anywhere;color:#f9eacd}
:where(.bronze440) #board .warms .wchips{display:flex;flex-wrap:wrap;gap:2px;margin:0}
:where(.bronze440) #board .warms .wchip{font-size:0.75rem;padding:1px;line-height:1.3;background:#150e0a;border-color:#70523686}
:where(.bronze440) #board .warms .wchip img{width:13px;height:13px}
:where(.bronze440) #board .warms .wchips .qi{font:0.8125rem/1.4 var(--body);margin:0 0 0 1px}
:where(.bronze440) #board .mvtrack{gap:3px}
:where(.bronze440) #board .mvtrack i{border-radius:1px;height:11px}
:where(.bronze440) #board .mvtrack i.f{background-image:linear-gradient(#ffffff40,transparent 65%,#0002);box-shadow:inset 0 1px #ffdc8b}
:where(.bronze440) #board>.hint{color:var(--muted-panel);font:400 0.8125rem/1.2 var(--body);margin-top:8px}
:where(.bronze440) #board :focus-visible{outline:2px solid #ffd889;outline-offset:1px}
@container player (max-width:365px){
  :where(.bronze440) #board .warms{grid-template-columns:minmax(0,1fr)}
  :where(.bronze440) #board .pb-head .pname{font-size:1.3125rem}
  :where(.bronze440) #board .pb-head .pcls{font-size:0.75rem}
  :where(.bronze440) #board .pb-head .seatchip{font-size:0.75rem;padding:5px}
  :where(.bronze440) #board .pb-head{gap:5px}
  :where(.bronze440) #board .locs .loc{padding:5px}
  :where(.bronze440) #board .boardgrid{gap:6px;grid-template-columns:minmax(0,37%) minmax(0,1fr)}
  :where(.bronze440) #board .loc .pieces{font-size:0.75rem}
  :where(.bronze440) #board .locs .loc .nums{font-size:0.625rem}
}
@container player (max-width:305px){
  :where(.bronze440) #board .econ{grid-template-columns:repeat(2,minmax(0,1fr))}
  :where(.bronze440) #board .pb-head{flex-wrap:wrap}
  :where(.bronze440) #board .pb-head>.statrow{flex:1 1 100%;max-width:none}
  :where(.bronze440) #board .boardgrid{grid-template-columns:minmax(0,36%) minmax(0,1fr)}
}
@container player (max-width:266px){
  :where(.bronze440) #board .boardgrid{grid-template-columns:1fr}
  :where(.bronze440) #board .boardgrid .avatar{width:145px;justify-self:center}
  :where(.bronze440) #board .locs .loc .nums{font-size:0.6875rem}
}
/* The portrait Fighter drawer shares the screen with the arena. Let the
   complete figure and all six rows fit above the fold on a 390×844 phone. */
:where(.bronze440) body.phoneP2 #board .pb-head{padding-block:3px;min-height:60px}
:where(.bronze440) body.phoneP2 #board .econ>.stat{padding-block:2px}
:where(.bronze440) body.phoneP2 #board .boardgrid{margin-top:5px}
:where(.bronze440) body.phoneP2 #board .boardgrid .avatar>svg{max-width:118px}
:where(.bronze440) body.phoneP2 #board .locs .loc{padding:2px 5px;gap:1px 4px}
:where(.bronze440) body.phoneP2 #board .loc .bars{gap:1px}
:where(.bronze440) body.phoneP2 #board .locs .pieces{font-size:0.75rem}
@container player (min-width:306px){
  :where(.bronze440) body.phoneP2 #board .boardgrid{grid-template-columns:minmax(0,35%) minmax(0,1fr)}
}
:where(.bronze440) #board .boardback{margin-top:5px;overflow-wrap:anywhere}
:where(.bronze440) #board .boardback button{flex-shrink:0}
:where(.bronze440) #board .econ>.stat>*{max-width:100%;overflow-wrap:anywhere}
:where(.bronze440) #board .avatar text[y="196"]{pointer-events:none}
:where(.bronze440) #board .avatar text.wide440{display:none}
:where(.bronze440) #board.still440 .avatar .armfall{display:none}
:where(.bronze440) #board.still440 .avatar .avhit{animation:none;fill-opacity:.35}
@media (prefers-reduced-motion:reduce){
  :where(.bronze440) #board .avatar .armfall{display:none}
  :where(.bronze440) #board .avatar .avhit{animation:none;fill-opacity:.35}
}
@media (forced-colors:active){
  :where(.bronze440) #board .loc.linked440{outline:2px solid Highlight}
  :where(.bronze440) #board .loc .seg7 i,:where(.bronze440) #board .mvtrack i{border:1px solid GrayText}
  :where(.bronze440) #board .loc .seg7 i:is(.a,.h),:where(.bronze440) #board .mvtrack i.f{forced-color-adjust:none;background:CanvasText}
  :where(.bronze440) #board .avatar [data-avloc].linked440{stroke:Highlight}
}
`;
  document.head.appendChild(style);

  /* Keep 98's native hover/tap tips. Its second zone sits above the armor. */
  function clear(){
    for(const el of board.querySelectorAll('.linked440'))el.classList.remove('linked440');
  }
  const enabled=()=>document.documentElement.classList.contains('bronze440');
  function pair(e){
    if(!enabled())return;
    const row=e.target.closest('.loc');
    const rows=board.querySelectorAll('.boardgrid .loc');
    const loc=row?LOCS[Array.prototype.indexOf.call(rows,row)]:e.target.closest('[data-avloc]')?.dataset.avloc;
    clear();
    const i=LOCS.indexOf(loc);
    if(i<0)return;
    rows[i]?.classList.add('linked440');
    const zones=board.querySelectorAll('.avatar [data-avloc="'+loc+'"]');
    zones[zones.length-1]?.classList.add('linked440');
  }
  board.addEventListener('pointerover',pair);
  board.addEventListener('focusin',pair);
  board.addEventListener('pointerleave',clear);
  board.addEventListener('focusout',clear);
  board.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});

  function animate(node,frames,ms){
    return node.animate(frames,{duration:ANIM88()==='quick'?Math.round(ms/2):ms,easing:'cubic-bezier(.21,.68,.27,1)'});
  }

  /* A removed group can be reused immediately by morph95. Put its old
     appearance in a temporary SVG with a private clip id, outside #board.
     Only a removal needs a layout read. Never double up the native fall. */
  let serial=0;
  function lift(svg,old){
    const box=svg.getBoundingClientRect();
    if(!box.width||!box.height||box.bottom<0||box.top>innerHeight)return;
    const ghost=svg.cloneNode(false),piece=old.copy,uid='lift440_'+(++serial);
    ghost.removeAttribute('id');
    ghost.removeAttribute('data-h100');
    ghost.setAttribute('aria-hidden','true');
    piece.querySelector('clipPath').id=uid;
    piece.querySelector('[clip-path]').setAttribute('clip-path','url(#'+uid+')');
    Object.assign(ghost.style,{position:'fixed',left:box.left+'px',top:box.top+'px',
      width:box.width+'px',height:box.height+'px',overflow:'visible',pointerEvents:'none',zIndex:40});
    ghost.append(piece);
    document.body.append(ghost);
    const remove=()=>ghost.remove();
    try{
      animate(ghost,[{opacity:1,transform:'translateY(0)'},{offset:.38,opacity:.95,
        transform:'translateY(-5px) scale(1.03)'},{opacity:0,transform:'translateY(-18px) scale(1.055)'}],205)
        .finished.then(remove,remove);
    }catch(e){remove();throw e}
  }

  /* The renderer gives printed pieces a stable clip id per seat, location
     and armor key. A repeated key can occur with stacked padded pieces. */
  function worn(svg,id){
    const pieces=new Map();
    for(const g of svg.querySelectorAll('g.armpc')){
      if(g.closest('.armfall'))continue;
      const clip=g.querySelector('clipPath')?.id;
      const loc=LOCS.find(l=>clip?.startsWith('acp'+id+l));
      if(!loc)continue;
      let key=clip,n=1;
      while(pieces.has(key))key=clip+'#'+(++n);
      pieces.set(key,{g,loc,copy:g.cloneNode(true)});
    }
    return pieces;
  }

  let previous=null;
  function refresh(){
    if(!enabled()){
      if(previous||board.classList.contains('still440')){
        clear();
        board.classList.remove('still440');
        for(const el of board.querySelectorAll('.loc[data-tab440]')){
          el.removeAttribute('tabindex');
          el.removeAttribute('data-tab440');
        }
      }
      previous=null;
      return;
    }
    const svg=board.querySelector('.boardgrid .avatar>svg');
    if(!svg||!S?.players){previous=null;return}
    const rows=board.querySelectorAll('.boardgrid .loc');
    for(const row of rows)if(!row.hasAttribute('tabindex')){
      row.tabIndex=0;
      row.dataset.tab440='';
    }
    /* Names too wide for the base remain in full on the weapon cards. */
    for(const text of svg.querySelectorAll('text[y="196"]'))
      text.classList.toggle('wide440',text.textContent.length>15);
    const still=reduceMotion()||!animOn();
    board.classList.toggle('still440',still);
    if(still||document.hidden||!svg.animate){previous=null;return}

    /* 277's hit overlay can be disabled. The trophies button also names the
       displayed seat. Never assume the active gladiator is the one inspected. */
    const id=svg.dataset.h100??board.querySelector('.econ [data-pid]')?.dataset.pid;
    const player=S.players.find(p=>String(p.id)===id);
    if(!player?.pieces){previous=null;return}
    const same=previous?.player===player;
    const before=same?previous:null;
    /* Images can finish loading after the first turn. Baseline their new
       groups without replaying the whole kit as a new purchase. */
    const stamp=LOCS.map(l=>player.ap[l]+':'+player.pieces[l].map(pc=>pc.key).join(','));
    const count=svg.getElementsByClassName('armpc').length;
    if(before&&before.count===count&&stamp.every((v,i)=>v===before.stamp[i]))return;
    const pieces=worn(svg,id);
    previous={player,stamp,count,pieces,ap:{...player.ap}};
    if(!same)return;
    const changed=new Set();
    const dirty=loc=>stamp[LOCS.indexOf(loc)]!==before.stamp[LOCS.indexOf(loc)];
    for(const [key,piece] of pieces)if(!before.pieces.has(key)&&dirty(piece.loc)){
      changed.add(piece.loc);
      /* Independent translate preserves all native rotations and mirrors. */
      animate(piece.g,[{translate:'0 -15px',opacity:.24},{offset:.68,translate:'0 2px',opacity:1},
        {offset:.85,translate:'0 -1px'},{translate:'0 0'}],230);
    }
    const falling=svg.querySelector('.armfall');
    for(const [key,piece] of before.pieces)if(!pieces.has(key)&&dirty(piece.loc)){
      changed.add(piece.loc);
      if(!falling)lift(svg,piece);
    }
    rows.forEach((row,i)=>{
      const l=LOCS[i];
      if(changed.has(l))animate(row,[{backgroundColor:'#ad813975'},{backgroundColor:'transparent'}],250);
      else if(player.ap[l]<before.ap[l])animate(row,[{backgroundColor:'#ae42347a',translate:'-2px'},
        {translate:'2px'},{backgroundColor:'transparent',translate:'0'}],215);
    });
    if(changed.size&&!falling)sfx('click');
  }

  /* 230 patches #board after the render bus fires. Wait for that patch,
     coalesce synchronous renders and stay off the canvas draw path. */
  let queued=false;
  BUS.on('render',()=>{
    if(queued||HEADLESS||S?.sim)return;
    queued=true;
    queueMicrotask(()=>{
      queued=false;
      try{refresh()}catch(error){previous=null;console.error(error)}
    });
  });
})();
