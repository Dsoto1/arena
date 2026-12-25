// The first zoom of a turn (see mac-move.js) at phone size, Enhanced and Classic.
const {seq,ALL}=require('./_seq.js'),e=(d,x)=>({KINDS:'again,move',ROUNDS:'3',DETAIL:d,EXP:x});
seq('first zoom after a move, phone size',[['Enhanced · as it ships','first-zoom.cjs',['phone'],e('enhanced','')],['Enhanced · with the experiments','first-zoom.cjs',['phone'],e('enhanced',ALL)],['Classic · as it ships','first-zoom.cjs',['phone'],e('classic','')],['Classic · with the experiments','first-zoom.cjs',['phone'],e('classic',ALL)]]);
