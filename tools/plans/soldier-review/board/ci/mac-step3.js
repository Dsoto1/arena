// One update of the panels, new panels against old with the same two fighters, twice in turn (REPORT 3.3 and 4.6), Mac size. And the set of experiments proposed first: E7 with E13.
const {seq}=require('./_seq.js'),env={N:'3',ROUNDS:'3',WARM:'12'},OLD='flavius_panel440off=1;flavius_ui443off=1';
const nu=['new panels','panel-step.cjs',['retina'],{...env,ONLY:'as it ships,E13 bar patched,E7 E11 E13'}],old=['old panels','panel-step.cjs',['retina'],{...env,LS:OLD,ONLY:'as it ships,E13 bar patched'}];
seq('one update, the same two fighters, Mac size',[nu,old,old,nu]);
