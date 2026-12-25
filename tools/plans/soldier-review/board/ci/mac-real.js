// An eight-fighter match that the menu can start (Familia, two teams, all seats on CPU; part D of the device check): frames a second as shipped, with the panel
// experiments and without any update, with the new and the old panels in turn (REPORT 3.3). Two rounds a page, two pages each at Mac size, one each at iPad size.
const {seq}=require('./_seq.js'),env={EV:'familia',SECS:'4',ROUNDS:'2',WARM:'12'},OLD='flavius_panel440off=1;flavius_ui443off=1';
const mac=o=>[o?'old panels, Mac size':'new panels, Mac size','panel-cost.cjs',['retina'],{...env,...(o?{LS:OLD}:{}),ONLY:o?'as it ships,E13 bar patched,no updates at all':'as it ships,E7 E11 E13,no updates at all'}];
const pad=o=>[o?'old panels, iPad size':'new panels, iPad size','panel-cost.cjs',['ipad'],{...env,...(o?{LS:OLD}:{}),ONLY:o?'as it ships,all four,no updates at all':'as it ships,all four,no updates at all'}];
seq('Familia with eight',[mac(0),mac(1),pad(0),pad(1),mac(1),mac(0)]);
