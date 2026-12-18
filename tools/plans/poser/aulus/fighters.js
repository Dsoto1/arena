// The match roster is independent of seat, colour and weapon. A profile
// binds a legal Studio build to its fitted artwork and rig92 hand sockets.
// Slot selects the paired choreography in duel.js, never the turn order.
const FIGHTERS = [
  {id:'aulus', slot:0, name:'Aulus', title:'Axeman', color:'#c0433a',
    style:'axe', weapon:'axe', shield:'thracian', armor:{head:null,legL:'greaves',chest:'lorica'},
    res:.0045, grip:{radius:23.5,tilt:80}, pad:.063, beard:true,
    look:{skin:'#bd8059',hair:'#291811',cloth:'#65140e'},
    recovery:{attack:1.38,block:1.14,hit:1.55}},
  {id:'cassius', slot:1, name:'Cassius', title:'Swordsman', color:'#4f7fc4',
    style:'sword', weapon:'gladius', shield:'achilles', armor:{chest:'pectorale'},
    res:.005, grip:{radius:14.5,tilt:60}, pad:0, beard:false,
    look:{skin:'#a86642',hair:'#23170e',cloth:'#184474'},
    recovery:{attack:1.16,block:1.31,hit:1.48}}
];
// These two studies share the same contact and footfall schedule. Plan it
// once so the baker, packager and board always agree on the exact files.
function fighterClips(fighter,opponent){
  const cycle=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
  const loop=(key,n)=>[0,...cycle(n-2,i=>key+(i+1)),0];
  // The 72-frame pair in duel.js defines both halves of each contact.
  // Sample the same timeline for a cut and its corresponding block.
  const strikes={
    axe:[0,11,15,17,18,19,20,21,22,24,27,29,31,33,0],
    sword:[0,42,45,47,49,51,52,53,54,56,59,61,63,66,0]
  };
  return {
    idle:[0],launch:[0,...cycle(5,i=>'l'+(i+1))],walk:cycle(8,i=>'w'+i),
    plant:[...cycle(7,i=>'p'+i),0],stop:[...cycle(7,i=>'s'+i),0],
    stance:loop('g',11),attack:strikes[fighter.style],block:strikes[opponent.style],hit:loop('h',8)
  };
}

for(const p of FIGHTERS){
  if(!/^[a-z][a-z0-9]*$/.test(p.id)||FIGHTERS.filter(f=>f.id===p.id).length!==1)
    throw Error('Invalid fighter ID '+p.id);
  p.cls='cc_'+p.id+'Study';
  p.contact=6;
  p.clips=fighterClips(p,FIGHTERS.find(other=>other!==p));
}
if(typeof module!=='undefined' && module.exports)module.exports=FIGHTERS;
