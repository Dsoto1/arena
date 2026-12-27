/* One name for the WebKit job (tests="../ci/a13/zoom"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'zoom',WHO:'four',SCREEN:'retina',ROUNDS:'2',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
