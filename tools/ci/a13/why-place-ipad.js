/* One name for the WebKit job (tests="../ci/a13/why-place-ipad"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'why',BY:'place',WHO:'familia',SCREEN:'ipad',ROUNDS:'3',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
