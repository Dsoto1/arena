/* xdie477: probe only, never merge. Does the page die more often on Linux WebKit with 477's boxes? The Roma part of tfauna120 (six beasts, day and
   night, one page) again and again for about five minutes, the switch changing each time; always exits 0 and prints one RESULT line per try. */
const {spawnSync,execSync}=require('child_process'),path=require('path');
const VAR={off:{flavius_box477off:'1'},on:{},layout:{flavius_box477what:'layout'},paint:{flavius_box477what:'paint'}};
const order=(process.env.DIE477||'off,on,layout,paint').split(','),k0=+(process.env.DIE477K||4),t0=Date.now(),res={};
const mem=()=>{try{return execSync("free -m | awk 'NR==2{print $3\"/\"$2}'").toString().trim()}catch(e){return '?'}};
for(let i=0;Date.now()-t0<300000;i++){const v=order[(i+k0)%order.length],a=Date.now();
  const r=spawnSync(process.execPath,[path.join(__dirname,'tfauna120.js'),process.argv[2]],{env:{...process.env,FAUNA120:'roma',LS477:JSON.stringify(VAR[v])},encoding:'utf8',timeout:170000});
  const out=(r.stdout||'')+(r.stderr||''),dead=/has been closed|PAGECRASH|crash/i.test(out),ok=r.status===0;
  (res[v]=res[v]||{n:0,dead:0,fail:0}).n++;if(dead)res[v].dead++;else if(!ok)res[v].fail++;
  console.log('RESULT '+v+' '+(ok?'pass':dead?'DEAD':'fail')+' '+Math.round((Date.now()-a)/1000)+'s mem '+mem()+(ok?'':' :: '+out.replace(/\s+/g,' ').slice(-260)));
  if(dead){try{console.log('OOM '+execSync("sudo -n dmesg 2>/dev/null | grep -i 'killed process\\|out of memory\\|oom' | tail -3").toString().replace(/\s+/g,' ').slice(0,400))}catch(e){console.log('OOM none found')}}}
console.log('TALLY '+JSON.stringify(res));
