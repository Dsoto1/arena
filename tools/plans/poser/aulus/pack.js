// Pack only generated renders into a portable, network-free review.
const fs = require('node:fs');
const path = require('node:path');
function pack(dir) {
  const {angles,board}=JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
  if(!board || board.length!==4 || angles.length!==8) throw Error('Run render.js in full mode first');
  const images={};
  function image(key,file) {
    if (!/^[a-z0-9.-]+\.png$/.test(file)) throw Error(file);
    images[key]='data:image/png;base64,'+fs.readFileSync(path.join(dir,file)).toString('base64');
  }
  for(const angle of angles) for(const k of ['stock','view']) image(k+angle,k+angle+'.png');
  image('sheet','sheet.png');
  for(const pair of board) for(const k of ['soldier','aulus']) image(pair[k],pair[k]);
  const source=fs.readFileSync(path.join(__dirname,'review.html'),'utf8');
  const html=source.replace('/*ASSETS*/{}',JSON.stringify({angles,images,board}));
  const site=path.join(dir,'review');
  fs.mkdirSync(site,{recursive:true});
  fs.writeFileSync(path.join(site,'index.html'),html);
}
if(require.main===module) pack(process.argv[2]);
module.exports=pack;
