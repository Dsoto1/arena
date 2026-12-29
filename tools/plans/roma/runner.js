/* Roma exhibition only. Load a local, trusted simulation worker on demand.
 * A new worker and private channel are destroyed after each match. */
(() => {
  'use strict';
  const url = new URL('engine.bin',document.currentScript.src);
  async function workerBlob(signal) {
    if (typeof DecompressionStream !== 'function') throw Error('This browser needs gzip stream support to run a new match.');
    // The static preview host can require its session cookie. Only this same-origin
    // bundle request can carry it. The engine runs on an in-memory page in a worker.
    const res=await fetch(url,{credentials:'same-origin',mode:'same-origin',redirect:'error',signal});
    if (!res.ok || !res.body) throw Error('Could not load the local match engine');
    const raw=res.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(raw,{headers:{'Content-Type':'text/javascript'}}).blob();
  }
  window.playRoma = async function playRoma(seed) {
    if (!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff) throw Error('Invalid match seed');
    const stop=new AbortController();
    const timer=setTimeout(()=>stop.abort(),90000);
    let worker, channel, script;
    try {
      script=URL.createObjectURL(await workerBlob(stop.signal));
      if(stop.signal.aborted)throw Error('Match engine load timed out');
      worker=new Worker(script);
      channel=new MessageChannel();
      return await new Promise((resolve,reject)=>{
        const fail=msg=>reject(Error(msg));
        stop.signal.addEventListener('abort',()=>fail('The match took too long'),{once:true});
        worker.onerror=e=>fail(e.message||'Could not run match engine');
        worker.onmessageerror=channel.port1.onmessageerror=()=>fail('Could not read match data');
        channel.port1.onmessage=({data})=>{
          if (data?.seed!==seed) return fail('Seed mismatch');
          if (data.error) return fail(data.error);
          if (data.result?.seed!==seed||!Array.isArray(data.result.events)) return fail('Invalid match data');
          resolve(data.result);
        };
        worker.postMessage(seed,[channel.port2]);
      });
    } finally {
      clearTimeout(timer);
      worker?.terminate();
      channel?.port1.close();
      channel?.port2.close();
      if (script) URL.revokeObjectURL(script);
    }
  };
})();
