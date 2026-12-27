/* One name for the WebKit job (tests="../ci/a13/panels-cure-ipad"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'panels',ORDER:'comb,cure,base,cure,comb',WHO:'familia',SCREEN:'ipad',N:'8',SECS:'3',STILL:'5',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
