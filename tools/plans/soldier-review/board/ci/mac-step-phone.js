// As mac-step.js at the size of a phone, where the player board has a tab of its own.
const {seq}=require('./_seq.js'),env={N:'3',ROUNDS:'4',WARM:'15'},OLD='flavius_panel440off=1;flavius_ui443off=1';
seq('one update, phone size',[['new panels','panel-step.cjs',['phone'],{...env,ONLY:'as it ships,E7 styles stay,E13 bar patched,E11 own layers,all four,no shadows,none of the three'}],
  ['old panels','panel-step.cjs',['phone'],{...env,LS:OLD,ONLY:'as it ships,E13 bar patched,all four'}]]);
