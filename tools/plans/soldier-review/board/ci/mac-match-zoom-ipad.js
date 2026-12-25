// Zooming while the others act, iPad size (REPORT 3.6): Familia with eight at normal speed, your seat plays by itself after its first turn, the wheel turns ten notches in and twelve out
// again and again. As it ships, with the zoom experiments (E15 among them), and with the panel experiments on top. Then a match that nobody here plays, as it ships and with the experiments.
const {seq,ALL15,PANELS}=require('./_seq.js'),e=(x,more)=>({SECS:'24',EXP:x,...more}),W={WATCH:'1'};
seq('zooming in a running match, iPad size',[['as it ships','match-zoom.cjs',['ipad'],e('')],['with the experiments','match-zoom.cjs',['ipad'],e(ALL15)],['with the experiments and the panels','match-zoom.cjs',['ipad'],e(ALL15+','+PANELS)],
  ['nobody here plays, as it ships','match-zoom.cjs',['ipad'],e('',W)],['nobody here plays, with the experiments','match-zoom.cjs',['ipad'],e(ALL15,W)]]);
