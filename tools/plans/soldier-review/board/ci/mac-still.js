// Familia with eight computer players and no panel update at all: what do the panels cost while they stand still, new against old (REPORT 3.3, the lead's question of 25 December)?
// new, old, old, new; each page as it is, with the log and the captions stopped, and with everything beside the board invisible. WHERE=retina (default) or ipad, see mac-still-ipad.js.
const {seq}=require('./_seq.js'),where=process.env.WHERE||'retina',env={EV:'familia',SECS:'4',ROUNDS:'3',WARM:'12',ONLY:'as it is,log and captions stopped,board only'};
const now=['new panels','panel-idle.cjs',[where],env],old=['old panels','panel-idle.cjs',[where],{...env,LS:'flavius_panel440off=1;flavius_ui443off=1'}];
seq(`Familia with eight, no panel update, new and old panels, ${where==='ipad'?'iPad':'Mac'} size`,[now,old,old,now]);
