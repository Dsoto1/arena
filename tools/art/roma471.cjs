// Offline export of the A26 Roma renderer for the human Practice camera.
// From the repo root with tools/plans/roma at ce236537, Playwright, sharp and
// @napi-rs/canvas installed, run node tools/art/roma471.cjs. No match baked in.
const fs=require('node:fs'), path=require('node:path'), sharp=require('sharp');
const {chromium}=require('playwright');
const src=path.resolve('tools/plans/roma'), out=path.resolve('assets/roma471-');
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const script=f=>JSON.parse(read(f).match(/const (?:sheet|atlas)=(\{.*?\});/)[1]);
const {size,steps,meta,dirs}=script('fans.js');
const box=script('box.js');
// Human practice starts in the western corner. rot89(k=3) puts section
// zero on the left of the painting. The uniforms of the actors travel too.
const dyes=['#317a50','#cb572a','#365a9c','#a4a4ae','#b83831','#4b495a','#d89b32','#8649a3'];
async function crowd(){
  const {createCanvas,Path2D}=require('@napi-rs/canvas');
  const {rig,paint}=new Function('window','Path2D',read('fans.js').split('  const sheet=')[0]+'return {rig,paint};})();return window.RomaFans;')({},Path2D);
  const atlas=createCanvas(1920,1731),g=atlas.getContext('2d'),s=size/200;
  for(const [n,row] of meta.entries())for(const [i,cell] of row.entries()){
    const [x,y,w,h,u,v]=cell,group=n>>2;
    const q=rig(n,dirs[group],i<3?'idle':'cheer',i<3?[0,2,6][i]:steps[i-3]);
    const cut=createCanvas(220,272),cc=cut.getContext('2d');
    cc.translate(96,206);paint(cc,q,dyes[group]);
    g.drawImage(cut,u+96,v+206,w/s,h/s,x,y,w,h);
    cell.push(...q.near.prop.map(Math.round));
  }
  await sharp(atlas.toBuffer('image/png')).webp({quality:89,alphaQuality:95,effort:5,smartSubsample:true}).toFile(out+'seats.webp');
}
async function exportScene(){
  const browser=await chromium.launch();
  try{
    const p=await browser.newPage();
    await p.goto(await require('../perf95/serve')(src+'/day.webp'));
    await p.addScriptTag({path:src+'/terraces.js'});
    // Only stage geometry and helpers. Do not start the viewer or its workers.
    const stage=read('stage.js').split('  async function setup()')[0];
    await p.addScriptTag({content:stage+'return {seats,position};})();'});
    const rails=await p.evaluate(()=>{
      const rails=[[[141,519],[701,234],[714,277],[140,559]],[[808,234],[1373,519],[1371,561],[805,278]]].map(points=>({points}));
      Terraces.foreground((points,between)=>rails.push({points,between}));
      return rails;
    });
    for(const light of ['day','night']){
      const png=await p.evaluate(async light=>{
        const img=await loadImage(light+'.webp');
        const cv=document.createElement('canvas');cv.width=WIDTH;cv.height=HEIGHT;
        const g=cv.getContext('2d');g.drawImage(img,0,0);
        Terraces.build(g,light==='night');
        // Replace the two painted scales with the turned table's coordinates.
        for(const side of [-1,1])for(let i=0;i<13;i++){
          if(i===6)continue;
          const x=(side<0?719:792)+side*i*50.1;
          g.save();g.translate(x,261+i*25.3);g.transform(1,side*.506,0,1,0,0);
          const bg=g.createLinearGradient(0,-16,0,16);bg.addColorStop(0,'#59130b');bg.addColorStop(1,'#81251a');
          g.fillStyle=bg;g.fillRect(-16,-16,32,32);g.strokeStyle='#deb269';g.lineWidth=1.8;g.strokeRect(-16,-16,32,32);
          g.fillStyle='#ffdf93';g.textAlign='center';g.textBaseline='middle';g.font='bold 23px Georgia,serif';
          g.fillText((side<0?[12,11,10,9,8,7,0,6,5,4,3,2,1]:'ABCDEF·GHIJKL')[i],0,2);
          g.restore();
        }
        return cv.toDataURL().split(',')[1];
      },light);
      await sharp(Buffer.from(png,'base64')).webp({quality:94,effort:5,smartSubsample:true}).toFile(out+light+'.webp');
    }
    fs.copyFileSync(src+'/box.webp',out+'box.webp');
    const places=await p.evaluate(()=>house.seats);
    fs.writeFileSync(out+'v1.json',JSON.stringify({size,meta,box,places,rails})+'\n');
  }finally{await browser.close()}
}
crowd().then(exportScene).catch(e=>{console.error(e);process.exitCode=1});
