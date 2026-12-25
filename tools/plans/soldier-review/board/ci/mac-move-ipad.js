// The first zoom of a turn, iPad size (REPORT 4.2): again = nothing happened since the last zoom · action = the panels were rebuilt, as after an attack · move = the fighter has
// just walked and the view glides to it while it zooms in. As it ships, with the small fix E14 alone, and with the zoom experiments.
const {seq,ALL}=require('./_seq.js'),e=x=>({KINDS:'again,action,move',ROUNDS:'3',EXP:x});
seq('first zoom of a turn, iPad size',[['as it ships','first-zoom.cjs',['ipad'],e('')],['with E14','first-zoom.cjs',['ipad'],e('e14-first.js')],['with the experiments','first-zoom.cjs',['ipad'],e(ALL)]]);
