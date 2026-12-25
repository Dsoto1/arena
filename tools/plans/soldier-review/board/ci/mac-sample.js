// Where does Safari's engine spend its time in a match with the new panels (REPORT 4.6)? Apple's profiler on the page's and the graphics process, Mac size, eight
// computer players: as it ships, with the old panels, with the panels left alone, with E7; then iPad size as far as the time goes.
const {seq}=require('./_seq.js'),one=(s,name,env)=>[s+' · '+name,'mac-sample.cjs',[s],{SECS:'8',TOP:'16',...env}],OLD='flavius_panel440off=1;flavius_ui443off=1';
seq('profile',[one('retina','as it ships',{}),one('retina','old panels',{LS:OLD}),one('retina','panels left alone',{FROZEN:'1'}),one('retina','with E7',{EXP:'e7-panels.js'}),
  one('ipad','as it ships',{}),one('ipad','old panels',{LS:OLD})]);
