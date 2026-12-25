// The same as mac-step3.js at iPad size, where the set proposed first is E7, E12 and E13.
const {seq}=require('./_seq.js'),env={N:'3',ROUNDS:'3',WARM:'12'},OLD='flavius_panel440off=1;flavius_ui443off=1';
const nu=['new panels','panel-step.cjs',['ipad'],{...env,ONLY:'as it ships,E7 E12 E13,all four'}],old=['old panels','panel-step.cjs',['ipad'],{...env,LS:OLD,ONLY:'as it ships,E7 E12 E13'}];
seq('one update, the same two fighters, iPad size',[nu,old,old,nu]);
