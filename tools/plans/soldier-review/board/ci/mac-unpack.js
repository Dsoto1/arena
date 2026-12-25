// Which picture files are unpacked in the middle of a gesture (REPORT 4.7)? Classic and Enhanced at Mac size, Classic at iPad size, then with the experiments.
const {seq,ALL}=require('./_seq.js');
seq('unpacked files',[['Mac, Classic','unpack.cjs',['retina','classic',2]],['Mac, Enhanced','unpack.cjs',['retina','enhanced',2]],['iPad, Classic','unpack.cjs',['ipad','classic',2]],['Mac, Classic · with the experiments','unpack.cjs',['retina','classic',2],{EXP:ALL}]]);
