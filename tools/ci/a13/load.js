/* One name for the WebKit job (tests="../ci/a13/load"), under 420 s. See ../a13perf.js. */
Object.assign(process.env,{PART:'load',ORDER:'base,comb,comb,base,base,comb',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
