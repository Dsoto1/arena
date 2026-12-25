// Zooming in at four moments of a match, phone size (REPORT 3.6): drawn = your own turn, nothing moves · choice = the start of your turn, before coin or card · aim = an attack chosen,
// its targets lit · other = a computer player's turn. As it ships, with the small fix E14 alone, and with the zoom experiments and E15.
const {seq,ALL15}=require('./_seq.js'),e=x=>({KINDS:'drawn,choice,aim,other',ROUNDS:'2',EXP:x});
seq('zooming at four moments, phone size',[['as it ships','first-zoom.cjs',['phone'],e('')],['with E14','first-zoom.cjs',['phone'],e('e14-first.js')],['with the experiments and E15','first-zoom.cjs',['phone'],e(ALL15)]]);
