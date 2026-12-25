// The zoom gestures at phone size (REPORT 3.1 and 6.1): as it ships, then with all experiments, Classic and Enhanced, two fighters and eleven NPC kinds.
const {seq,ALL}=require('./_seq.js'),e=(d,x)=>({SCREEN:'phone',DETAIL:d,COUNTS:'2n',RUNS:'3',EXP:x});
seq('zoom phone',[['Classic · as it ships','frames.js',[],e('classic','')],['Classic · with the experiments','frames.js',[],e('classic',ALL)],['Enhanced · as it ships','frames.js',[],e('enhanced','')],['Enhanced · with the experiments','frames.js',[],e('enhanced',ALL)]]);
