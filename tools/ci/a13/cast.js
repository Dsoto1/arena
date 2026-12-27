/* One name for the WebKit job (tests="../ci/a13/cast"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'cast',SCREEN:'ipad',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
