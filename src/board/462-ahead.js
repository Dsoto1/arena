/* 462-ahead: fighter files fetched before they are needed (28 Dec 2026). One file at a time, low priority, kept COMPRESSED (nothing is decoded
   here, so the picture budgets of 436 are untouched). 437-fitted chooses what is likely next (its scout()) and its decoder takes a file from
   here when it has it. Stops at the cap, on a data-saver or 2G/3G connection, in a hidden tab, and with the match.
   Kill switch: localStorage flavius_aheadoff=1. */
const Ahead462=(()=>{
  const off=(()=>{try{return localStorage.getItem('flavius_aheadoff')==='1'}catch{return false}})();
  const cap=10*1024*1024;
  function thrifty(){
    const c=typeof navigator!=='undefined'&&navigator.connection;
    return !!c&&(c.saveData===true||/2g|3g/.test(c.effectiveType||''));
  }
  // idle() is false while the board waits for a file of its own or zooms.
  function store(signal,idle){
    const files=new Map();
    let queue=[],bytes=0,running=false;
    async function run(){
      if(running)return;
      running=true;
      try{
        while(queue.length&&!signal.aborted&&bytes<cap){
          if(document.hidden||!idle()){await new Promise(r=>setTimeout(r,120));continue}
          const url=queue.shift();
          if(files.has(url))continue;
          const load=fetch(url,{signal,priority:'low'}).then(r=>{
            if(!r.ok)throw Error('Missing '+url);
            return r.blob();
          });
          files.set(url,load);
          try{bytes+=(await load).size}
          catch{files.delete(url)}
        }
      }finally{running=false}
    }
    return {
      // The newest wish list replaces the old one. Files already here stay.
      wish(urls){
        if(off||signal.aborted||thrifty())return;
        queue=[...new Set(urls)].filter(u=>!files.has(u));
        run();
      },
      take:url=>files.get(url)||null,
      stats:()=>({files:files.size,bytes,queued:queue.length})
    };
  }
  return {store,off,cap};
})();
