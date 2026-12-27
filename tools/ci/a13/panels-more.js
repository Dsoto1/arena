/* One name for the WebKit job (tests="../ci/a13/panels-more"), under 420 s: panels.js with more values. See ../a13perf.js. */
Object.assign(process.env,{PART:'panels',WHO:'familia',SCREEN:'retina',N:'8',SECS:'3',STILL:'5',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
