// Pack only generated renders into a portable, network-free review.
const fs = require('node:fs');
const path = require('node:path');
function pack(dir,human=false,web=false) {
  const {angles,board}=JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
  if(!board || board.length!==4 || angles.length!==8) throw Error('Run render.js in full mode first');
  const images={};
  function image(key,file,base=dir) {
    if (!/^[a-z0-9.-]+\.png$/.test(file)) throw Error(file);
    images[key]='data:image/png;base64,'+fs.readFileSync(path.join(base,file)).toString('base64');
  }
  for(const angle of angles) for(const k of human?['body','view']:['stock','view']) image(k+angle,k+angle+'.png');
  image('sheet','sheet.png');
  for(const pair of board) for(const k of ['soldier','aulus']) image(pair[k],pair[k]);
  if(human){
    for(const name of ['cover','face0','face10','face-30','face45']) image(name,name+'.png');
    for(const yaw of [-45,0,39,79])for(const k of ['edge','fist'])image(k+yaw,k+yaw+'.png');
    const prior=process.env.AULUS_PREVIOUS, ref=process.env.AULUS_REFERENCE;
    if(prior)for(const angle of angles)image('old'+angle,'view'+angle+'.png',prior);
    // Optional local art board. Never include this in a build or commit it.
    if(ref)images.art='data:image/png;base64,'+fs.readFileSync(ref).toString('base64');
  }
  const source=fs.readFileSync(path.join(__dirname,human?'gallery.html':'review.html'),'utf8');
  const html=source.replace('/*ASSETS*/{}',JSON.stringify({angles,images,board}));
  const site=path.join(dir,'review');
  fs.mkdirSync(site,{recursive:true});
  fs.writeFileSync(path.join(site,'index.html'),html);
  // Serve the first view without transferring every rotation and both boards.
  // Keep a complete one-file download beside it.
  if(human && web){
    const root=path.join(dir,'web');
    fs.mkdirSync(path.join(root,'images'),{recursive:true});
    const urls={};
    for(const [name,url] of Object.entries(images)){
      const dest='images/'+(name.endsWith('.png')?name:name+'.png');
      fs.writeFileSync(path.join(root,dest),Buffer.from(url.split(',')[1],'base64'));
      urls[name]=dest;
    }
    fs.writeFileSync(path.join(root,'Aulus-Studio.html'),html);
    const index=source.replace('/*ASSETS*/{}',JSON.stringify({angles,images:urls,board}))
      .replace('href="index.html"','href="Aulus-Studio.html"');
    fs.writeFileSync(path.join(root,'index.html'),index);
  }
}
if(require.main===module) pack(process.argv[2],process.argv.includes('--human'),process.argv.includes('--web'));
module.exports=pack;
