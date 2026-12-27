/* One name for the WebKit job (tests="../ci/a13/mix"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'mix',WHO:'familia',SCREEN:'retina',ROUNDS:'4',SECS:'2.8',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
