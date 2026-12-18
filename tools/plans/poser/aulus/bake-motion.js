const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../../../..');
async function setup(pg){
  for(const f of ['assets/three93.js','assets/tok93.js'])await pg.addScriptTag({path:path.join(root,f)});
  const game=fs.readFileSync(path.join(root,'src/board/311-v100anim.js'),'utf8');
  await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
  for(const f of ['figure','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','motion'])
    await pg.addScriptTag({path:path.join(__dirname,f+'.js')});
  await pg.evaluate(async()=>{window.duel=await arenaDuel(THREE93)});
}
// Sample the blade itself, including between frames. The short trail ends
// at the point of contact and uses the same world points in both cameras.
async function describe(pg){
  return pg.evaluate(()=>{
    const sword=duel.fighters[1].sword;
    const sample=y=>sword.localToWorld(new THREE93.Vector3(0,y,0)).toArray().map(x=>+x.toFixed(5));
    const trail=[];
    for(let quarter=-20;quarter<=0;quarter++){
      duel.pose(DUEL.guard+quarter/4);
      trail.push([sample(.19),sample(.565)]);
    }
    return {...DUEL,trail,points:[duel.pose(DUEL.strike).cut.at,duel.pose(DUEL.guard).counter.at]};
  });
}
module.exports={setup,describe};

// Match the two stock impact poses to the same beats. Sample the original
// 120 ms cells on the 30 fps timeline, without interpolating the stock rig.
function original(t,{fps,strike,guard}){
  for(const beat of [strike,guard]){
    const k=2+Math.floor((t-beat)*1000/fps/120);
    if(k<0||k>3)continue;
    const defence=k===0?['idle',0]:['block',k-1];
    return beat===strike?[['slash',k],defence]:[defence,['slash',k]];
  }
  return [['idle',0],['idle',0]];
}

async function main(){
  const output=path.resolve(process.argv[2]||path.join(__dirname,'out','combat'));
  const frames=path.join(output,'frames');
  fs.mkdirSync(frames,{recursive:true});
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
  const write=(name,x)=>fs.writeFileSync(path.join(output,name),JSON.stringify(x));
  try{
    const pg=await browser.newPage();
    pg.on('pageerror',e=>console.error(e.message));
    await setup(pg);
    const report=await require('./check-motion')(pg);
    write('checks.json',report);
    if(process.argv.includes('--check'))return;
    const meta=await describe(pg);
    const width=process.argv.includes('--draft')?512:960;
    const timeline=Array.from({length:meta.length},(_,t)=>t);
    const keys=new Map();
    const fitted=timeline.map(t=>{
      const i=t<=6||t>=69||t>=35&&t<=38?0:t;
      keys.set('a'+i,{frame:i});
      return 'a'+i;
    });
    const stock=timeline.map(t=>{
      const row=original(t,meta);
      const id='g'+row.flat().join('');
      keys.set(id,{frame:t,stock:row});
      return id;
    });
    // Start with the contact frames so a reviewer can inspect them early.
    const ordered=[...new Set([fitted[0],fitted[meta.strike],fitted[meta.guard],...keys.keys()])];
    const resume=process.argv.includes('--resume');
    const manifest=path.join(output,'motion.json');
    const cached=resume&&fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest,'utf8')):null;
    if(cached&&cached.w!==width)
      throw Error('Resume requires the same resolution');
    const saveProjection=({w,h,anchor})=>write('motion.json',{...meta,w,h,anchor,fitted,stock});
    if(cached)saveProjection(cached);
    let haveProjection=!!cached;
    await pg.evaluate(w=>{window.camera=duelCamera(THREE93,duel,w)},width);
    for(const side of ['shield','axe']){
      for(const key of ordered){
        const target=path.join(frames,side+'-'+key+'.webp');
        if(resume&&haveProjection&&fs.existsSync(target)&&fs.statSync(target).size)continue;
        const {url,...view}=await pg.evaluate(({frame,stock,reverse})=>{
          duel.pose(frame,stock);
          return camera.view(reverse);
        },{...keys.get(key),reverse:side==='shield'});
        if(!url.startsWith('data:image/webp;'))throw Error('WebP render failed');
        fs.writeFileSync(target+'.tmp',Buffer.from(url.split(',')[1],'base64'));
        fs.renameSync(target+'.tmp',target);
        if(!haveProjection){
          saveProjection(view);
          haveProjection=true;
        }
        console.log(new Date().toISOString(),side,key);
      }
    }
    await pg.evaluate(()=>camera.dispose());
    await pg.close();
    const page=await require('./render').open(browser);
    write('stage.json',await require('./stage').stage(page,output));
    fs.copyFileSync(path.join(__dirname,'motion.html'),path.join(output,'index.html'));
  }finally{await browser.close()}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
