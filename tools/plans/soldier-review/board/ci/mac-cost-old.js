// The same measure with the panels of v1.17 (the kill switches of v1.18's new look), Mac and iPad size, and the new panels at phone size.
const {seq}=require('./_seq.js'),env={SECS:'4',ROUNDS:'4',WARM:'15'},OLD='flavius_panel440off=1;flavius_ui443off=1',few='as it ships,E13 bar patched,no updates at all';
seq('panel updates, old panels and phone size',[['old panels, Mac size','panel-cost.cjs',['retina'],{...env,LS:OLD,ONLY:few}],['old panels, iPad size','panel-cost.cjs',['ipad'],{...env,LS:OLD,ONLY:few}],
  ['new panels, phone size','panel-cost.cjs',['phone'],{...env,SECS:'3',ONLY:'as it ships,E7 styles stay,E11 own layers,all four,no updates at all'}]]);
