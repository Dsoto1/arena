/* One name for the WebKit job (tests="../ci/a13/real"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'real',WHO:'familia',SCREEN:'retina',SECS:'3',N:'24',OWN:'9',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
