/* How long until the page is ready, by the way it is opened: the job's shared server (PW_HTTP, or file://) against a server of our own,
   with and without the main menu (webdriver). Prints one line per load. node tools/ci/wkready.js <page> */
const {chromium}=require('../tests/_browser');const http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const page=path.resolve(process.argv[2]||'flavius-arena.html'),root=path.dirname(page);
  const T={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
  const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const own='http://127.0.0.1:'+srv.address().port+'/'+path.basename(page);
  let late=0;const b=await chromium.launch();
  for(let i=0;i<3;i++)for(const [name,url] of [['shared','file://'+page],['own',own]])for(const menu of [true,false]){
    const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();await p.route(/fonts\.g/,r=>r.abort());
    await p.addInitScript(m=>{if(m){Object.defineProperty(navigator,'webdriver',{get:()=>false});localStorage.setItem('flavius_firstrun','shown')}},menu);
    const t=Date.now();let load=null,ready=null;
    try{await p.goto(url,{timeout:60000});load=Date.now()-t;await p.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});ready=Date.now()-t}catch(e){late++}
    console.log('READY '+JSON.stringify({way:name,menu,load,ready}));await c.close()}
  await b.close();srv.close();process.exit(late?1:0)})();
