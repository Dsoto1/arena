// C11-market-perf on a hosted Mac: visits at iPhone size (tools/ci/a14perf.js)
Object.assign(process.env,{PART:'visit',SCREEN:'phone',ORDER:'base,cand,cand,base,base,cand,cand,base'});require('../a14perf.js');
