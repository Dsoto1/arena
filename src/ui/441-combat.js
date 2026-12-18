/* Match controls. Keep the game's actual phase rail, buttons, shortcut keys,
   board previews and online input targets. This sheet only dresses bar v2.
   The columns still share their row pitch so an action never shifts its peers. */
(()=>{
  if(typeof document==='undefined')return;
  const style=document.createElement('style');
  /* Single-color engraved marks for the three headings and remaining strikes. */
  const mark=path=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+path+'" stroke="black" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'")';
  const blade=mark('M5 19 2 22 M2 15l7 7 M5 16 17 4l5-2-2 5L8 19Z');
  style.textContent=`
:where(.bronze440) #actions.bar98 {
  --hd98:27px;--row98:36px;--rim441:#977044;--ink441:#f6e5c4;
  --target441:#ffb057;container:commands / inline-size;
  background:linear-gradient(105deg,#35251af7,#1f1814ed 54%,#32231bf2),url("assets/parchment.webp") center / 510px;
  color:var(--ink441);padding:6px 7px;border-radius:6px;border-color:var(--rim441);
  box-shadow:inset 0 0 0 2px #1b110d,inset 0 0 0 3px #946d3eaa,0 4px 15px #0006;
}
:where(.bronze440) #actions.bar98 .rail96{
  background:#170f0b;height:auto;min-height:28px;border:1px solid #8d663b;
  border-radius:3px;margin-bottom:5px;box-shadow:inset 0 1px 5px #0008
}
:where(.bronze440) #actions.bar98 .who96{
  padding:2px 12px 2px 5px;gap:7px;font-size:14px;color:#ffe6ad;
  background:linear-gradient(100deg,color-mix(in srgb,var(--pc) 40%,#241612),transparent)
}
:where(.bronze440) #actions.bar98 .who96 small{font:12px var(--body);color:#e7d3b6}
:where(.bronze440) #actions.bar98 .who96 .fslot96{display:flex}
:where(.bronze440) #actions.bar98 .who96 .f96{width:21px;height:21px;flex-basis:21px;border-color:#c29155}
:where(.bronze440) #actions.bar98 .ph96{
  min-width:0;white-space:normal;overflow-wrap:anywhere;text-align:center;gap:4px;
  font:400 13px/1.08 var(--display);letter-spacing:.055em;text-transform:none;
  background:linear-gradient(#ffffff08,transparent);color:#d3bfa3;opacity:1;
  border-right:1px solid #c7a77633;box-shadow:inset 0 -2px var(--pb);
}
:where(.bronze440) #actions.bar98 .ph96.done{color:var(--pc)}
:where(.bronze440) #actions.bar98 .ph96.done:hover{background:#503623}
:where(.bronze440) #actions.bar98 .ph96.done::before{font:700 11px var(--body)}
:where(.bronze440) #actions.bar98 .ph96.now{
  background:linear-gradient(#ffffff26,transparent 55%,#2a120c18),var(--pc);
  color:#281407;box-shadow:inset 0 1px #fff8,inset 0 -2px var(--pb);
  text-shadow:0 1px #fff4;letter-spacing:.08em
}
:where(.bronze440) #actions.bar98 .ph96.p3.now{
  color:#ffead0;text-shadow:0 1px #470c04;background:linear-gradient(#ad4433,#75201a);
  box-shadow:inset 0 1px #fa967b,inset 0 -2px #e67b56
}
:where(.bronze440) #actions.bar98 .ph96.now .ro96{font:700 12px var(--body);white-space:nowrap}
:where(.bronze440) #actions.bar98 .acts.grid96.grid98{
  background:linear-gradient(115deg,#2b1c12,#17100c);border-color:#765331;border-radius:3px;
}
:where(.bronze440) #actions.bar98 .grid98 .g96.g98{
  border-color:#896439;background:linear-gradient(#65411b1a,#120b0875);
  box-shadow:inset 0 0 9px #0b070579;
}
:where(.bronze440) #actions.bar98 .grid98 .g96 .hd96.hd98{
  padding:0 9px;gap:6px;border-radius:0;
  font:400 15px/1.08 var(--display);letter-spacing:.038em;
  color:#ffdfaa;text-shadow:0 1px 1px #150d08;
  background:linear-gradient(#ffdc9e12,transparent 52%,#110a0745),linear-gradient(105deg,#664324,#3b271a);
  box-shadow:inset 0 1px #ffcf814d;border-bottom:1px solid #b4854599
}
:where(.bronze440) #actions.bar98 .grid98 .g96.brass .hd98{background:linear-gradient(#ffdac617,transparent 52%,#16090545),linear-gradient(105deg,#742c1f,#431a15)}
:where(.bronze440) #actions.bar98 .grid98 .g96.forum .hd98{background:linear-gradient(#ffeac617,transparent 52%,#100c0945),linear-gradient(105deg,#4b4536,#2e2922)}
:where(.bronze440) #actions.bar98 .grid98 .forum .hd96::after{content:none}
:where(.bronze440) #actions.bar98 .grid98 .hd98 small{font:500 13px var(--body);opacity:1;color:#f7e5bb;letter-spacing:.025em}
:where(.bronze440) #actions.bar98 .grid98 .hd98 .sp98{height:1px;background:linear-gradient(90deg,#f5ce814d,#f5ce810a)}
:where(.bronze440) #actions.bar98 .grid98 .hd98 .ic98{font-size:0;flex:none;width:18px;height:18px;background:currentColor;mask:var(--mark441) center/contain no-repeat}
:where(.bronze440) #actions.bar98 .wood{--mark441:${mark('M12 20V4m-6 6 6-6 6 6M8 16H3V11m0 5 5-5m8 5h5v-5m0 5-5-5')}}
:where(.bronze440) #actions.bar98 .brass{--mark441:${mark('M5 19 2 22 M2 15l7 7 M5 16 17 4l5-2-2 5L8 19 M19 19l3 3m0-7-7 7m-5-6L4 7 2 2l5 2 5 5m2 6 3 4 2-2-3-4')}}
:where(.bronze440) #actions.bar98 .forum{--mark441:${mark('M2 8h20L12 2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20')}}
:where(.bronze440) #actions.bar98 .grid98 .hd98 .sw96{
  background:#ffdc93;mask:${blade} center/contain no-repeat;width:15px;height:15px;font-size:0
}
:where(.bronze440) #actions.bar98 .mv96 .pip96{width:7px;height:11px;border-radius:1px}
:where(.bronze440) #actions.bar98 .mv96 .on:not(.spend96){background:linear-gradient(#ffcb78,#dd731a)}
:where(.bronze440) #actions.bar98 .grid98 .n96{font:500 15px var(--mono);color:#ffdc91}
:where(.bronze440) #actions.bar98 .grid98 .bd98{padding:5px}
:where(.bronze440) #actions.bar98 .grid98 .g96 .btn.b96{
  font:500 15px/1.05 var(--body);color:var(--ink441);
  padding:0 7px;gap:5px;border-radius:3px;
  background:linear-gradient(#523a26,#392618);border-color:#a37947;
  box-shadow:inset 0 1px #ffe4b735,0 1px 1px #0a0705
}
:where(.bronze440) #actions.bar98 .b96 .c96{opacity:1;color:#f3c886;font-size:11px}
:where(.bronze440) #actions.bar98 .b96 .kb96{
  background:#160d097a;opacity:1;border-color:#f1d19e66;color:#f8deb4;
  font:500 11px/15px var(--mono);padding-inline:4px;border-radius:2px
}
:where(.bronze440) #actions.bar98 .grid98 .g96 .wpn98 .wb98{border-radius:3px 0 0 3px;font-weight:700;font-size:16px}
:where(.bronze440) #actions.bar98 .grid98 .g96 .dock98 .btn.b96{padding:0;border-radius:0;border-left-width:0}
:where(.bronze440) #actions.bar98 .grid98 .g96 .dock98 .btn.b96:last-child{border-radius:0 3px 3px 0}
:where(.bronze440) #actions.bar98 .grid98 .g96 .btn.b96:disabled{
  background:#211813;color:#b6a28b;border-color:#5e4634;box-shadow:inset 0 1px 3px #0006;opacity:1
}
:where(.bronze440) #actions.bar98 .grid98 .b96:disabled :is(.st98,.c96,.kb96,.th98i,.seal96,.amt87){opacity:.7}
:where(.bronze440) #actions.bar98 .grid98 .g96 .btn.b96:enabled:hover{border-color:#ffce76;background:linear-gradient(#73502a,#573718);color:#fff5db}
:where(.bronze440) #actions.bar98 .grid98 .g96 :is(.wpn98.on .wb98,.btn.b96.on):enabled:not(.fo98,.th98){
  border-color:#ffe4a4;background:linear-gradient(#ffdf97,#e5a849);color:#26190f;
  box-shadow:inset 0 0 0 1px #ab702a,inset 0 2px #fff4bf,0 1px 3px #110a08;font-weight:700
}
:where(.bronze440) #actions.bar98 .grid98 .g96 .btn.on:enabled .c96{color:#3c2310}
:where(.bronze440) #actions.bar98 .grid98 .btn:enabled:active{filter:brightness(.88)}
:where(.bronze440) #actions.bar98 .grid98 .end96 .btn.end96b{
  border-color:#d6ac69;border-radius:3px;white-space:normal;overflow-wrap:anywhere;
  background:linear-gradient(#ffcfa327,transparent 50%,#370c0766),linear-gradient(105deg,#9b2e23,#701d16);
  box-shadow:inset 0 0 0 2px #470f0a,inset 0 0 0 3px #c28246,0 1px 3px #0f0907;
  text-shadow:0 1px 1px #380c08;gap:4px
}
:where(.bronze440) #actions.bar98 .grid98 .end96 .btn.end96b.heartbeat{outline:2px solid #ffdb92}
:where(.bronze440) #actions.bar98 .grid98 .end96 .end96b .l96{font:400 16px/1.1 var(--display);color:#ffebba}
:where(.bronze440) #actions.bar98 .grid98 .end96 .u96{font:500 12px/1.12 var(--body);text-wrap:balance;opacity:1;color:#ffe1c2}
:where(.bronze440) #actions.bar98 .grid98 .end96 .btn.end96b:disabled{filter:saturate(.4);opacity:.72}
:where(.bronze440) #actions.bar98 .grid98 .chg98 .hd96.hd98{color:#311e0c;text-shadow:none;background:linear-gradient(#f4d58e,#c89b52)}
:where(.bronze440) #actions.bar98 .grid98 .chg98 .hd96.hd98 small{display:none}
:where(.bronze440) #actions.bar98 .grid98 .chg98 .hd96.hd98 .ic98{font:16px var(--body);background:none;mask:none}
:where(.bronze440) #actions.bar98 .grid98 .g96 .btn.b96.cb98{font:700 16px var(--body);white-space:normal;line-height:1.1}
:where(.bronze440) #actions.bar98 .grid98 .chs98{color:#b59c80;white-space:normal;text-align:center;font:500 12px var(--body)}
:where(.bronze440) #actions.bar98:has(.wpn98.on){--target441:#ff8670}
:where(.bronze440) #actions.bar98:has([data-act="m-tunnel"].on){--target441:#8cc4ff}
:where(.bronze440) #actions.bar98:has([data-act="m-rete"].on){--target441:#7cd7cc}
:where(.bronze440) #actions.bar98:has([data-act="m-push"].on){--target441:#f3d455}
:where(.bronze440) #actions.bar98 > .hint{font:400 14px/1.15 var(--body);color:#ebd4b6;margin:5px 4px 2px}
:where(.bronze440) #actions.bar98 > .hint:not(:empty)::before{
  content:"";display:inline-block;border:2px solid var(--target441);
  width:9px;height:9px;margin-right:8px;transform:rotate(45deg)
}
:where(.bronze440) #actions.bar98:has(.wpn98.on) > .hint::before{border-radius:50%}
:where(.bronze440) #actions.bar98 :focus-visible{outline:2px solid #fff5ce;outline-offset:-3px}
:where(.bronze440) #hintDock .hintbox{background:#201b18;border-color:#756047;color:#e9dbc7}
:where(.bronze440) #hintDock .hintbox h4{color:#fad58a;font:400 15px var(--display)}
:where(.bronze440) body.phoneP2 #ppTabs{background:linear-gradient(#3c2a1d,#231810);border-color:#956337}
:where(.bronze440) body.phoneP2 #ppTabs button{font:500 15px var(--body);color:#dfc8a8;min-height:40px}
:where(.bronze440) body.phoneP2 #ppTabs button.on{background:linear-gradient(#6b4524,#53351a);color:#fff0c6;box-shadow:inset 0 -3px #ecc473}
@container commands (max-width:875px){
  :where(.bronze440) #actions.bar98 .grid98 .g96 .btn.b96{padding-inline:4px;gap:3px;font-size:14px}
  :where(.bronze440) #actions.bar98 .grid98 .b96 .kb96{display:none}
  :where(.bronze440) #actions.bar98 .grid98 .wpn98 .wb98 .st98{font-size:12px;gap:2px}
  :where(.bronze440) #actions.bar98 .grid98 .wpn98 .wb98 .st98 i{width:15px;height:15px}
  :where(.bronze440) #actions.bar98 .who96{max-width:155px}
}
@container commands (min-width:561px) and (max-width:820px){
  :where(.bronze440) #actions.bar98 .acts.grid96.grid98:not(.ch98){grid-template-columns:1.1fr 1.32fr 1.4fr 94px}
  :where(.bronze440) #actions.bar98 .grid98 .g96 .m96 .btn.b96{
    flex-direction:column;align-items:center;justify-content:center;gap:1px
  }
  :where(.bronze440) #actions.bar98 .grid98 .g96 .m96 .l96{max-width:100%}
  :where(.bronze440) #actions.bar98 .grid98 .g96 .m96 .c96{font-size:10px}
  :where(.bronze440) #actions.bar98 .grid98 .g96 .wpn98 .wb98{
    flex-direction:column;justify-content:center;gap:1px;font-size:14px
  }
  :where(.bronze440) #actions.bar98 .grid98 .wpn98 .wb98 .l96{max-width:100%}
  :where(.bronze440) #actions.bar98 .grid98 .wpn98 .wb98 .st98 i{width:13px;height:13px}
  :where(.bronze440) #actions.bar98 .grid98 .g96 .hd96.hd98{padding-inline:5px;gap:3px;font-size:14px}
  :where(.bronze440) #actions.bar98 .grid98 .g96 .hd98 .pip96{width:5px}
}
@container commands (max-width:710px){
  :where(.bronze440) #actions.bar98 .who96 small,:where(.bronze440) #actions.bar98 .ro96{display:none}
  :where(.bronze440) #actions.bar98 .ph96{font-size:12px;letter-spacing:0}
  :where(.bronze440) #actions.bar98 .grid98 .forum .btn.b96{white-space:normal;overflow-wrap:anywhere}
  :where(.bronze440) #actions.bar98 .grid98 .end96 .btn.end96b .l96{font-size:14px}
}
@container commands (max-width:560px){
  :where(.bronze440) #actions.bar98 .acts.grid96.grid98{display:flex;overflow-x:auto;scroll-snap-type:x proximity;gap:4px}
  :where(.bronze440) #actions.bar98 .grid98 .g96.g98{flex:0 0 auto;width:min(248px,72cqi);scroll-snap-align:start}
  :where(.bronze440) #actions.bar98 .grid98 .end96{position:sticky;right:0;flex:0 0 78px;z-index:3;margin:0;padding:4px;background:#24170e}
  :where(.bronze440) #actions.bar98 .grid98 .chg98 .bd98.c98{padding:5px;gap:4px}
  :where(.bronze440) #actions.bar98 .grid98 .chg98 .btn.b96.cb98{font-size:15px;height:auto;min-height:52px}
  :where(.bronze440) #actions.bar98 .who96{padding-inline:2px}
  :where(.bronze440) #actions.bar98 .who96 b,:where(.bronze440) #actions.bar98 .grid98 .chs98{display:none}
}
@media (forced-colors:active){
  :where(.bronze440) #actions.bar98 .ph96.now,:where(.bronze440) #actions.bar98 .b96.on,:where(.bronze440) #ppTabs button.on{outline:2px solid Highlight;outline-offset:-3px}
  :where(.bronze440) #actions.bar98 .btn.b96:disabled{color:GrayText}
}
`;
  document.head.appendChild(style);
})();
