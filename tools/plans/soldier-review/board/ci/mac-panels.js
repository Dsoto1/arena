// What do the new panels of v1.18 cost in a match (REPORT 4.6), and what does E7 give back? Eight computer players at iPad and Mac size: the page as it
// ships (as it is, without shadows, with the panels left alone), with E7, and with the old panels, then once more in the other order as far as the time goes.
const {seq}=require('./_seq.js'),one=(s,name,env)=>[s+' · '+name,'page-cost.cjs',[s,1],{SECS:'5',...env}],
  ship=s=>one(s,'as it ships',{ONLY:'shadows,left alone',ROUNDS:'2'}),e7=s=>one(s,'with E7',{ONLY:'nothing else',ROUNDS:'3',EXP:'e7-panels.js'}),
  old=s=>one(s,'old panels',{ONLY:'nothing else',ROUNDS:'3',LS:'flavius_panel440off=1;flavius_ui443off=1'}),plain=s=>one(s,'as it ships again',{ONLY:'nothing else',ROUNDS:'3'});
seq('panels',[ship('retina'),e7('retina'),old('retina'),ship('ipad'),e7('ipad'),old('ipad'),e7('retina'),plain('retina'),e7('ipad'),plain('ipad')]);
