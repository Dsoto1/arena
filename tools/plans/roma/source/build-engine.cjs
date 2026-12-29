'use strict';
// node build-engine.cjs /path/to/flavius-arena.html /path/to/engine.js [out/engine.bin]
// Build from trusted local source only. The rules script is included byte for byte.
// Reuse the same in-memory DOM, virtual clock and game bootstrap as tools/node/sim.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const [game, recorder, destination='engine.bin'] = process.argv.slice(2);
if (!game || !recorder) throw Error('Expected game page and recorder file');
const helper = path.resolve(path.dirname(game), 'tools/node');
const read = file => fs.readFileSync(file,'utf8');
const {markup,code} = require(path.join(helper,'page.js')).splitPage(read(game));
const dom = read(path.join(helper,'dom.js'));
const host = read(path.join(helper,'page.js'));
const hook = read(recorder);
// Same markup-only projection as tools/node/mkbundle.js. Nothing is added to a real DOM.
const shell = markup.replace(/<style\b[\s\S]*?<\/style>/gi,'')
    .replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*>/gi,'');
function between(a,b) {
  const i=host.indexOf(a), j=host.indexOf(b,i+1);
  if(i<0 || j<=i) throw Error('Update the worker adapter for tools/node/page.js at '+a);
  return host.slice(i,j);
}
const setup = between('  const T0=', '  const fileOf=');
const windowShim = between('  class Image{','  const ctx=vm.createContext')
    .replace('crypto:crypto.webcrypto','crypto:globalThis.crypto');
const pageGlobals = between('(function(T,R){','globalThis.window=globalThis.self');
const timers = between('  async function step()', '  const ev=src=>');
const bootstrap = between("  doc.readyState='interactive'",'  return {G,ev,until');
const source = `
// Generated locally by build-engine.cjs. No parent DOM, real canvas, disk reads or network.
const __startRomaWorker = (() => {
  'use strict';
  const {makeDOM}=(()=>{
    const module={exports:{}};
    ${dom}
    return module.exports;
  })();
  const o={ls:{flavius_firstrun:'shown',flavius_first100off:'1'}}, pageFile=null;
  ${setup}
  const fileOf=()=>null;
  const fetchFn=()=>new Promise(resolve=>add(()=>resolve(new Response(null,{status:404})),1));
  ${windowShim}
  const receive=globalThis.addEventListener.bind(globalThis);
  // Native task boundary drains promise jobs before the next virtual timer.
  const jobs=new MessageChannel();
  const flush=()=>new Promise(resolve=>{
    jobs.port1.onmessage=()=>resolve();
    jobs.port2.postMessage(0);
  });
  let steps=0;
  const TRACE=false;
  ${timers}
  const shadow=(key,value)=>Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  for(const key of ['indexedDB','caches','XMLHttpRequest','WebSocket','EventSource','importScripts','Worker','SharedWorker','WebTransport']) {
    shadow(key,undefined);
  }
  for(const [key,value] of Object.entries(win)) {
    if(key!=='location') shadow(key,value);
  }
  // In the browser the worker itself is the page realm. Its URL is a local blob.
  globalThis.window=globalThis.top=globalThis.parent=globalThis.frames=globalThis;
  ${pageGlobals}
  })(()=>T0+read(),mrand);
  D.loadMarkup(${JSON.stringify(shell)});
  globalThis.FLAVIUS_NODE=true;
  return ()=>{
    ${bootstrap}
    receive('message',async event=>{
      const port=event.ports[0];
      if(!port)return;
      const seed=event.data;
      try{
        if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff)throw Error('Invalid seed');
        if(!await until(()=>globalThis.FLAVIUS_READY,60000))throw Error('Game boot failed');
        menuHide();if(CUR_MODAL)CUR_MODAL.done(null);
        let result,failure;
        runRomaGame(seed,32).then(data=>{result=data},err=>{failure=err});
        if(!await until(()=>result||failure,150000))throw Error('Match simulation timed out');
        if(failure)throw failure;
        port.postMessage({seed,result});
      } catch(err) {
        port.postMessage({seed,error:String(err.message||err)});
      } finally {port.close();jobs.port1.close();jobs.port2.close();}
    },{once:true});
  };
})();
${code}
;
${hook}
;
__startRomaWorker();
`;
const packed=zlib.gzipSync(source,{level:9});
fs.writeFileSync(destination,packed);
console.log(JSON.stringify({destination,gameBytes:Buffer.byteLength(code),workerBytes:Buffer.byteLength(source),compressedBytes:packed.length}));
