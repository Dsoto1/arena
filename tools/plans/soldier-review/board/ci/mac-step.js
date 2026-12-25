// The cost of one update of the panels, always the same one, in a stopped match (REPORT 4.6), Mac size: every variant in turn, then the old panels.
const {seq}=require('./_seq.js'),env={N:'3',ROUNDS:'4',WARM:'15'},OLD='flavius_panel440off=1;flavius_ui443off=1';
seq('one update, Mac size',[['new panels','panel-step.cjs',['retina'],{...env,ONLY:'as it ships,E7 styles stay,E13 bar patched,E11 own layers,E7 E11 E13,no filters,no shadows,no gradients or pictures,none of the three'}],
  ['old panels','panel-step.cjs',['retina'],{...env,LS:OLD,ONLY:'as it ships,E13 bar patched,E7 E11 E13'}]]);
