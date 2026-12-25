// Familia with eight computer players (part D of the device check), iPad size: as shipped, the set of experiments proposed first, the same with E11, and no update at all.
const {seq}=require('./_seq.js'),env={EV:'familia',SECS:'4',ROUNDS:'4',WARM:'12',ONLY:'as it ships,E7 E12 E13,all four,no updates at all'};
seq('Familia with eight, iPad size',[['first match','panel-cost.cjs',['ipad'],env],['second match','panel-cost.cjs',['ipad'],env]]);
