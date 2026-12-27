/* One name for the WebKit job (tests="../ci/a13/match-classic"), under 420 s: old page against new page, the same Classic fighters, ten stretches each. See ../a13perf.js. */
Object.assign(process.env,{PART:'match',WHO:'familia',SCREEN:'retina',DETAIL:'classic',ORDER:'base,comb,comb,base',ROUNDS:'5',SECS:'4',...(process.env.A13_KEEP?process.env:{})});require('../a13perf.js');
