// The camera on its way to the next fighter while zoomed in (REPORT 3.2 and 4.5): as it ships and with E10. Then what this machine needs at least to show a
// changed canvas.
const {seq}=require('./_seq.js'),pan=['pan.cjs',['ipad,retina','1.4,2.4']],E10={EXP:'e10-glide.js'};
seq('camera and floor',[['camera · as it ships',...pan],['camera · with E10',...pan,E10],['floor','floor.cjs',['phone,ipad,retina,big']]]);
