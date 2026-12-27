/* One name for the WebKit job (tests="../ci/a13/paint"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'paint',WHO:'familia',SCREEN:'retina',N:'8',PASSES:'8',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
