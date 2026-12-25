// The first zoom of a turn: the fighter has just walked, the view glides to it while it zooms in (REPORT 4.2). As it ships and with the zoom experiments, Mac and iPad size.
const {seq,ALL}=require('./_seq.js'),e=x=>({KINDS:'again,move',ROUNDS:'3',EXP:x});
seq('first zoom after a move, Mac and iPad size',[['Mac size · as it ships','first-zoom.cjs',['retina'],e('')],['Mac size · with the experiments','first-zoom.cjs',['retina'],e(ALL)],['iPad size · as it ships','first-zoom.cjs',['ipad'],e('')],['iPad size · with the experiments','first-zoom.cjs',['ipad'],e(ALL)]]);
