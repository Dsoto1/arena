/* 477-panelbox.js — in Safari's engine each match panel paints inside its own box (C18, the owner's Safari brief of 2026-12-31).
   Evidence: the owner's Web Inspector timeline from a real Mac (v1.19 beta, 1903x736): in 22 of 73 screen updates Safari painted the WHOLE page again,
   2,400 px of it with 736 on screen, median 62 ms, up to 150. A refresh changes small things in many places (top bar, fighter board, command bar, log);
   Safari joins changed spots that lie far apart into one area, so the costly panels between them were painted again although nothing in them changed.
   With `contain:layout paint` a panel is a box of its own for layout and painting: a change inside stays inside, a change outside does not reach in.
   GitHub's virtual Mac (Apple's WebKit, 1920x990@2, the full interface, the computer playing): 25-35 → 38-47 frames a second in all four scenes
   (Standard and Roma, day and night; run 53031074245). No physical device figure yet.
   WHERE: only in Safari's engine (P107S.webkit, as 406 / 445 decide), only on the wide layout (over 1000 px: the phone layouts move panels and already
   run at 45-57). Chromium and Firefox are untouched: there the same rule moves a few rows by one pixel (half-pixel panel positions get rounded), so
   it is not switched on where it is not needed.
   WHAT IT MUST NOT DO: clip something that reaches out of a panel, or re-anchor a fixed-position child (test tbox477 walks the panels in play).
   The panel's own shadow and border are drawn by the panel and are not clipped.
   Kill switch: localStorage flavius_box477off=1. Try it in another engine: flavius_box477force=1. P477.set(true|false) switches at runtime. */
const P477={on:false,sel:'main.layout>*>*',
  css(){return '@media (min-width:1001px){'+P477.sel+'{contain:layout paint}}'},
  set(on){on=!!on;let st=document.getElementById('p477');if(on&&!st){st=document.createElement('style');st.id='p477';st.textContent=P477.css();document.head.appendChild(st)}else if(!on&&st)st.remove();P477.on=on;return on}};
{let off=false,force=false;try{off=localStorage.getItem('flavius_box477off')==='1';force=localStorage.getItem('flavius_box477force')==='1'}catch(e){}
  const wk=typeof P107S!=='undefined'&&P107S.webkit&&!P107S.off;
  if(!off&&(force||wk))P477.set(true)}
