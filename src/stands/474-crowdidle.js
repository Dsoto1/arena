/* 474 • The hidden crowd list is no longer built (C15, the performance pass).
   Since the side tabs (89-stands) the old crowd panel #crowdPanel is always out of sight (class sidehide): the Stands
   tab shows its own pane. render() (07-ui) still wrote its full HTML on every refresh: one row a spectator with face,
   colours and bet, plus the stands log, and the page's scanners (93's lifts, 87's coin glyphs, 84's glossary) then
   worked through all of it. Measured with 32 spectators (tools/ci/roma471j.js, tools/ci/roma471.js): about 3,400
   page changes in 8 s of play for a list nobody can see.
   Now, while the panel carries sidehide, render() leaves it empty and marked hidden (the three lines are in 07-ui's
   render: a wrapper could not tell render's own call from the Stands pane's). The Stands pane and the stands drawer
   (16-crowd standsDrawerHTML) already build the list themselves when the panel is marked hidden: same content.
   No rule, text, picture or save changes.  localStorage flavius_crowd474off=1 before load = as before. */
const CROWD474={on:true,skipped:0};
try{if(localStorage.getItem('flavius_crowd474off')==='1')CROWD474.on=false}catch{}
