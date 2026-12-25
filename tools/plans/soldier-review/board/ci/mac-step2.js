// One update of the panels again (see mac-step.js): E11 with layers for the six panels only, not for the figure, the weapons and the head inside the player board.
const {seq}=require('./_seq.js'),env={ROUNDS:'5',N:'3',WARM:'12'};
seq('one update, layers for the panels only',[['Mac size','panel-step.cjs',['retina'],{...env,ONLY:'as it ships,E13 bar patched,E7 E11 E13,E7 E11 outer E13'}],['iPad size','panel-step.cjs',['ipad'],{...env,ONLY:'as it ships,E13 bar patched,E7 E11 E13,E7 E11 outer E13,all four,all four E11 outer'}]]);
