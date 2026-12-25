// Do the new panels of v1.18 slow a match down (REPORT 4.6)? Eight computer players, the page as it ships and with the old panels, in turn,
// and inside each page with and without shadows. iPad and Mac size.
const {seq}=require('./_seq.js'),old={LS:'flavius_panel440off=1;flavius_ui443off=1'},o={ONLY:'shadows',ROUNDS:'2',SECS:'5'};
seq('panels',['ipad','retina'].flatMap(s=>[[s+' · as it ships','page-cost.cjs',[s,1],o],[s+' · old panels','page-cost.cjs',[s,1],{...o,...old}],[s+' · old panels again','page-cost.cjs',[s,1],{...o,...old}],[s+' · as it ships again','page-cost.cjs',[s,1],o]]));
