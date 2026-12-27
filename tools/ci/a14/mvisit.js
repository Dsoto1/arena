// C11-market-perf on a hosted Mac: first visit, card, all portraits, revisits, desktop size (tools/ci/a14perf.js)
Object.assign(process.env,{PART:'visit',SCREEN:'retina',ORDER:'base,cand,cand,base,base,cand,cand,base'});require('../a14perf.js');
