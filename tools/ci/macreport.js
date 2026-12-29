/* macreport.js — prints macOS crash reports written since this file was loaded (exception, faulting thread). Used by pagedeath.js and boardswap.js. */
const path=require('path'),fs=require('fs'),os=require('os');
const REP=path.join(os.homedir(),'Library/Logs/DiagnosticReports'),told=new Set(),reports=()=>{try{return fs.readdirSync(REP).filter(f=>/\.(ips|crash)$/.test(f))}catch{return []}};
reports().forEach(f=>told.add(f));
function tell(){let n=0;for(const f of reports())if(!told.has(f)){told.add(f);n++;console.log('REPORT FILE',f);
  try{const s=fs.readFileSync(path.join(REP,f),'utf8'),b=JSON.parse(s.slice(s.indexOf('\n')+1)),im=b.usedImages||[],t=(b.threads||[])[b.faultingThread]||{};
    console.log(' exception',JSON.stringify(b.exception),'termination',JSON.stringify(b.termination),'asi',JSON.stringify(b.asi||''));
    console.log(' thread',t.name||t.queue||'?');for(const x of (t.frames||[]).slice(0,28))console.log('  ',(im[x.imageIndex]||{}).name,x.symbol||('+0x'+(x.imageOffset||0).toString(16)))}
  catch(e){console.log(' unreadable: '+e.message)}}return n}
module.exports={tell};
