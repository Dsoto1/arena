/* One name for the WebKit job (tests="../ci/a13/match-ipad"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'match',WHO:'familia',SCREEN:'ipad',ROUNDS:'3',SECS:'4',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
