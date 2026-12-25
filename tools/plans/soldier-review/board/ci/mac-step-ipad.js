// As mac-step.js at the size of an iPad held upright, where the player board lies below the window's lower edge (E12).
const {seq}=require('./_seq.js'),env={N:'3',ROUNDS:'4',WARM:'15'},OLD='flavius_panel440off=1;flavius_ui443off=1';
seq('one update, iPad size',[['new panels','panel-step.cjs',['ipad'],{...env,ONLY:'as it ships,E7 styles stay,E13 bar patched,E11 own layers,E12 unseen waits,E7 E11 E13,all four,no shadows,none of the three'}],
  ['old panels','panel-step.cjs',['ipad'],{...env,LS:OLD,ONLY:'as it ships,E13 bar patched,all four'}]]);
