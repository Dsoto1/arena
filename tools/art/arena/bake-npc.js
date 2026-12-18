// Offline only. Pose the native rigs in Three, then rasterize all eight
// directions from each posed mesh. Only a private loopback socket carries the triangles.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../..'),out=path.resolve(process.argv[2]),raster=path.resolve(process.argv[3]);
const roster=['valencia','moechus','leo','leaena','ursa','brutum','glykon','arenosus','zora','tholo','commodus'];
async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>console.error(e.message));
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,140))});
    let current,px;
    const srv=require('node:http').createServer(async(req,res)=>{
      const fail=()=>{res.statusCode=400;res.end('Invalid request '+req.url)};
      if(req.headers.host!==new URL(origin).host)return fail();
      const url=new URL(req.url,origin);
      if(url.pathname==='/favicon.ico'){res.statusCode=204;return res.end()}
      if(req.method==='POST'){
        const frame=url.pathname.slice(1);
        if(req.headers.origin!==origin||!/^(?:idle|walk|attack|hit|die)\d$/.test(frame))return fail();
        const data=[];
        for await(const chunk of req)data.push(chunk);
        const file=path.join(out,current+'-'+frame+'.webp'),bytes=Buffer.concat(data);
        for(const w of [420,544,728]){
          const ready=spawnSync(raster,['-',file,w,px*32.5/1.85,Math.round(.64*w)],{
            env:{...process.env,OMP_NUM_THREADS:process.env.OMP_NUM_THREADS||'2'},input:bytes});
          if(ready.status===0)return res.end('ok');
          if(!String(ready.stderr).includes('Sprite clipped')){
            console.error(current,frame,ready.error||String(ready.stderr));break;
          }
        }
        return fail();
      }
      const file=path.resolve(root,'.'+url.pathname);
      if(!file.startsWith(root+'/tools/')||!/^\/tools\/(plans\/look100|art\/(rig92|anim100b))\//.test(url.pathname)||
        !/\.(?:html|js)$/.test(file)||!fs.existsSync(file))return fail();
      res.setHeader('Content-Type',file.endsWith('.html')?'text/html':'text/javascript');
      fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+srv.address().port;
    browser.on('disconnected',()=>srv.close());
    for(const key of process.argv.length>4?process.argv.slice(4):roster){
      if(!roster.includes(key))throw Error('Invalid key');
      current=key;
      const human=key==='tholo'||key==='commodus';
      px=['leo','leaena','ursa','brutum'].includes(key)?2.45:5;
      console.log(new Date().toISOString(),key);
      await page.goto(origin+'/tools/plans/look100/beast5_'+(human?'hum':'rig')+'.html');
      await page.waitForFunction(()=>window.__err||window.BEAST300_READY||window.LOOK100_R5);
      await page.addScriptTag({path:path.join(__dirname,'match-mesh.js')});
      await page.evaluate(async({human,key,only})=>{
        if(window.__err)throw Error(window.__err);
        const T=await import('three'),mm=1.85/32.5;
        const turn=new T.Group(),baseG=new T.Group();
        turn.add(baseG);
        function base({base:[length,width],rim}){
          // The rim, inset brass ring and sand-colored top turn with the model.
          function disc(y,h,inset,c,metal,top=1){
            const g=new T.CylinderGeometry(top,1,h*mm,64);
            g.scale((width/2-inset)*mm,1,(length/2-inset)*mm);
            const mat=new T.MeshStandardMaterial({color:c,roughness:metal ? .38 : .86,metalness:metal ? .48 : 0});
            const mesh=new T.Mesh(g,mat);
            mesh.position.y=y*mm; baseG.add(mesh);
          }
          disc(-1.72,2.96,0,rim,false,.964);
          disc(-2.72,.27,.02,0xc7964c,true);
          disc(-.36,.48,.4,0xc89e60,true);
          disc(-.11,.22,1.02,0xb89970,false);
        }
        const consume=async(name,actor,model)=>{
          if(!baseG.children.length)base(model);
          if(!human){actor.scale.multiplyScalar(mm);turn.add(actor)}
          else{
            actor.updateWorldMatrix(true,true);
            // Use the rig group directly without the ink pass or the old plinth.
            const old=actor.parent;
            turn.add(actor);
            actor.userData.oldParent=old;
          }
          const data=matchMesh(T,{turn,baseG});
          turn.remove(actor);
          if(human)actor.userData.oldParent.add(actor);
          const r=await fetch('/'+name,{method:'POST',body:data});
          if(!r.ok)throw Error(await r.text());
        };
        if(human){
          await LOOK100.init(.0065);
          await LOOK100.humanoid3(key,{only,consume});
        }else await BEAST300.render(key,{only,consume});
      },{human,key,only:process.env.NPC_ONLY?.split(',')||['idle0',...['walk','attack','hit','die'].flatMap((k,i)=>Array.from({length:[6,5,3,5][i]},(_,j)=>k+j))]});
      fs.writeFileSync(path.join(out,key+'.json'),JSON.stringify({px}));
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
