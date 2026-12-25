// What do the new panels of v1.18 cost in a match (REPORT 4.6), and what would help? Eight computer players at iPad and Mac size, the page as it ships
// (as it is, without shadows, with the panels left alone) and with the old panels, then the same again in the other order.
const {seq}=require('./_seq.js'),ship=s=>[s+' · as it ships','page-cost.cjs',[s,1],{ONLY:'shadows,left alone',ROUNDS:'2',SECS:'5'}],
  old=s=>[s+' · old panels','page-cost.cjs',[s,1],{ONLY:'-',ROUNDS:'3',SECS:'5',LS:'flavius_panel440off=1;flavius_ui443off=1'}];
seq('panels',[ship('retina'),old('retina'),ship('ipad'),old('ipad'),old('retina'),ship('retina'),old('ipad'),ship('ipad')]);
