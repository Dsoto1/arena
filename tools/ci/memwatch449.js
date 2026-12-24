/* memwatch449 — test tcover448 with the memory of the browser's page processes sampled while it runs. A REPORT; the test's own verdict stands.
   Why: on GitHub's Linux WebKit machine tcover448 sometimes loses its page, with 449 and without. "Lost or not" is one bit a try, so a
   difference between the two takes dozens of tries to show. The memory a page process reaches is a NUMBER a try: it shows after a few
   tries whether 449 changes anything a page loss could come from, and the level at the moment of a loss says what kind of loss it is.
   Entry scripts covermem449on.js (449 as built) and covermem449off.js (its kill switch flavius_shade449off=1, set before the page loads);
   workflow webkit.yml, tests="../ci/covermem449off ../ci/covermem449on ../ci/covermem449off ../ci/covermem449on …" (alternating).
   Every 250 ms, from /proc, for each page process of the engine (WebKit: …WebProcess; Chromium: --type=renderer): VmRSS (memory in use),
   RssAnon (the part that is the page's own, not shared files) and VmHWM (the kernel's own high-water mark, so a peak between two samples
   is not missed). At exit one line "MEM449 …" and a line a page process; for a process that was gone before the end, its last samples.
   Then the kernel's out-of-memory lines, if any (sudo -n dmesg; the log is the machine's, so a line can belong to an earlier try: read its time). */
const fs=require('fs');const B=require('../tests/_browser');
module.exports=function(off){
  const tag=off?'OFF':'ON',t0=Date.now(),P=new Map(),re=B.engine==='chromium'?/--type=renderer/:/WebProcess/;
  let minAvail=Infinity,total=0,peakSum=0,samples=0;
  const kb=(s,k)=>{const m=new RegExp('^'+k+':\\s+(\\d+) kB','m').exec(s);return m?+m[1]:0};
  const tick=()=>{samples++;let sum=0;
    try{const mi=fs.readFileSync('/proc/meminfo','utf8');minAvail=Math.min(minAvail,kb(mi,'MemAvailable'));total=kb(mi,'MemTotal')}catch(e){}
    let pids=[];try{pids=fs.readdirSync('/proc').filter(x=>x.charCodeAt(0)>=48&&x.charCodeAt(0)<=57)}catch(e){}
    for(const pid of pids){let e=P.get(pid);
      if(e===undefined||(e.no&&e.no<4)){let c='';try{c=fs.readFileSync('/proc/'+pid+'/cmdline','utf8')}catch(x){continue}
        /* a process shows its parent's command line between fork and exec: look again a few times before giving a pid up */
        e=re.test(c)?{rss:0,anon:0,hwm:0,first:Date.now(),last:0,tail:[]}:{no:((e&&e.no)||0)+1};P.set(pid,e)}
      if(e.no)continue;
      let s;try{s=fs.readFileSync('/proc/'+pid+'/status','utf8')}catch(x){continue}
      const rss=kb(s,'VmRSS'),anon=kb(s,'RssAnon');e.rss=Math.max(e.rss,rss);e.anon=Math.max(e.anon,anon);e.hwm=Math.max(e.hwm,kb(s,'VmHWM'));
      e.last=Date.now();e.tail.push(anon);if(e.tail.length>10)e.tail.shift();sum+=rss}
    peakSum=Math.max(peakSum,sum)};
  const iv=setInterval(()=>{try{tick()}catch(e){}},250);iv.unref();   /* unref: the sampler never keeps the test's process alive */
  process.on('exit',code=>{clearInterval(iv);try{tick()}catch(e){}
    const gb=k=>(k/1048576).toFixed(2),sec=t=>((t-t0)/1000).toFixed(0);
    const L=[...P.entries()].filter(([,e])=>!e.no).sort((a,b)=>a[1].first-b[1].first);
    const big=L.reduce((m,[,e])=>Math.max(m,e.hwm),0),own=L.reduce((m,[,e])=>Math.max(m,e.anon),0);
    console.log(`MEM449 ${tag} · exit ${code} · ${L.length} page processes · largest: peak ${gb(big)} GB, of it the page's own ${gb(own)} GB · all page processes at one moment: ${gb(peakSum)} GB · machine ${gb(total)} GB, least free ${isFinite(minAvail)?gb(minAvail):'-'} GB · ${samples} samples in ${sec(Date.now())} s`);
    const end=Date.now();
    for(const [pid,e] of L){const gone=end-e.last>1500;
      console.log(`  page process ${pid} · seen ${sec(e.first)}–${sec(e.last)} s · peak ${gb(e.hwm)} GB, own ${gb(e.anon)} GB${gone?' · gone before the end; its own memory in its last samples (GB): '+e.tail.map(gb).join(' '):''}`)}
    try{const o=require('child_process').execSync('sudo -n dmesg 2>/dev/null | grep -i -E "out of memory|oom-kill|killed process" | tail -3',{timeout:4000,encoding:'utf8'});
      console.log('  kernel: '+(o.trim()?o.trim().split('\n').map(x=>x.slice(0,200)).join(' | '):'no out-of-memory line'))}catch(e){console.log('  kernel log: not readable here')}
  });
  /* the kill switch (OFF) and the "449 on in the page" line, as tools/ci/cover449off.js does */
  const launch=B.chromium.launch.bind(B.chromium);
  B.chromium.launch=async(...a)=>{const b=await launch(...a);const nc=b.newContext.bind(b);
    b.newContext=async(...x)=>{const c=await nc(...x);if(off)await c.addInitScript(()=>{try{localStorage.setItem('flavius_shade449off','1')}catch(e){}});
      c.on('page',p=>p.once('load',async()=>{try{console.log('449 on in the page:',await p.evaluate(()=>typeof SHADE449!=='undefined'?SHADE449.on:'absent'))}catch(e){}}));return c};return b};
  console.log('REPORT covermem449 · '+B.engine+' · tcover448 with 449 '+tag+(off?' (flavius_shade449off=1)':' (as built)')+', page-process memory sampled');
  require('../tests/tcover448.js');
};
