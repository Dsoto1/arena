/* One name for the WebKit job (tests="../ci/a13/why-kind"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'why',BY:'kind',WHO:'familia',SCREEN:'retina',ROUNDS:'3',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
