// node engine.js /path/to/arena 6 32 3 | node featured.cjs > featured.json
'use strict';
const game=JSON.parse(require('fs').readFileSync(0,'utf8'));
let prev=game.initial;
game.events=game.events.map(({before,after,...e})=>{
  const changes=after.spect.filter((s,i)=>JSON.stringify(s)!==JSON.stringify(prev.spect[i]));
  prev=after;
  return {...e,after:{turn:after.turn,players:after.players,changes}};
});
process.stdout.write(JSON.stringify(game));
