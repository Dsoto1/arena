// Zooming while the others act, Mac size (REPORT 3.6): Familia with eight at normal speed, your seat plays by itself after its first turn, the wheel turns ten notches in and twelve out
// again and again. As it ships, with the zoom experiments, with E15 as well, and with the panel experiments on top.
const {seq,ALL,ALL15,PANELS}=require('./_seq.js'),e=x=>({SECS:'24',EXP:x});
seq('zooming in a running match, Mac size',[['as it ships','match-zoom.cjs',['retina'],e('')],['with the zoom experiments','match-zoom.cjs',['retina'],e(ALL)],['with E15','match-zoom.cjs',['retina'],e(ALL15)],['with E15 and the panels','match-zoom.cjs',['retina'],e(ALL15+','+PANELS)]]);
