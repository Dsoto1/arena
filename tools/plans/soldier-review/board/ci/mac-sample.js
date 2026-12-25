// Where does Safari's engine spend its time in a match with the new panels (REPORT 4.6)? Apple's profiler on the page's and the graphics process, Mac size, then iPad
// size as far as the time goes, eight computer players, after a warm-up: as it ships, with E7, E11 and E13, without any update; and the old panels on a page of their own.
// (Run 51728395493 used the first version, commit 5861d18d: a new browser for every variant and no warm-up.)
const {seq}=require('./_seq.js'),one=(s,name,env)=>[s+' · '+name,'mac-sample.cjs',[s],{SECS:'8',TOP:'12',TREE:'1',...env}],OLD='flavius_panel440off=1;flavius_ui443off=1';
const both=s=>[one(s,'new panels',{VARS:'as it ships,E7 E11 E13,no updates at all'}),one(s,'old panels',{LS:OLD,VARS:'as it ships'})];
seq('profile',[...both('retina'),...both('ipad')]);
