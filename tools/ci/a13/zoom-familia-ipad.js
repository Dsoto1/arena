/* One name for the WebKit job (tests="../ci/a13/zoom-familia-ipad"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'zoom',WHO:'familia',SCREEN:'ipad',ROUNDS:'2',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
