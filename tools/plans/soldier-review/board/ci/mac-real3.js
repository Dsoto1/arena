// Familia with eight computer players (part D of the device check): does the set of experiments proposed first (E7, E12, E13) bring a match with the new panels up to one with the old ones?
// The old panels are a switch at the start of the page, so the four matches take turns: new, old, old, new. WHERE=retina (default) or ipad, see mac-real3-ipad.js.
const {seq}=require('./_seq.js'),where=process.env.WHERE||'retina',env={EV:'familia',SECS:'4',ROUNDS:'4',WARM:'12'},OLD='flavius_panel440off=1;flavius_ui443off=1';
const now=['new panels','panel-cost.cjs',[where],{...env,ONLY:'as it ships,E7 E12 E13,no updates at all'}],old=['old panels','panel-cost.cjs',[where],{...env,LS:OLD,ONLY:'as it ships,no updates at all'}];
seq(`Familia with eight, new and old panels, ${where==='ipad'?'iPad':'Mac'} size`,[now,old,old,now]);
