// How long until the picture is sharp after a zoom (REPORT 4.4 and 6.1), and what each layer of a painting step costs (4), at Mac and iPad size.
const {seq,ALL}=require('./_seq.js');
seq('sharp again, layers',[['as it ships','settle.cjs',['retina,ipad',3]],['with the experiments','settle.cjs',['retina,ipad',3],{EXP:ALL}],['layers','raster.cjs',['retina,ipad',2],{COUNT:'2',ALL:'1'}]]);
