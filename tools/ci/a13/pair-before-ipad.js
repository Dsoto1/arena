/* One name for the WebKit job (tests="../ci/a13/pair-before-ipad"), under 420 s. the old page and the combined page WITHOUT the repair: does pair see the loss at all. See ../a13perf.js. */
Object.assign(process.env,{PART:'pair',ORDER:'base,comb',WHO:'familia',SCREEN:'ipad',SECS:'3',N:'44',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
