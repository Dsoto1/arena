// Where does Safari's engine spend its time in a match of eight computer players (REPORT 4.6)? Only on a Mac: `sample`, Apple's own profiler, looks at the
// page's process and at the graphics process while the match runs. Printed: frames a second, how busy the main threads are, and the functions that hold most of the
// time (inclusive: with everything they call; and alone).
//   PW_BROWSER=webkit node mac-sample.cjs <page> [screen]      LS='flavius_panel440off=1;flavius_ui443off=1' · EXP=e7-panels.js · FROZEN=1 (render() does nothing) · SECS=8 · TOP=22
const L=require('./_lib.cjs'),{spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os');
const {path,SCREENS,engine}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),sk=process.argv[3]||'retina',SECS=+(E.SECS||8),TOP=+(E.TOP||22);
const ls=Object.fromEntries((E.LS||'').split(';').filter(Boolean).map(s=>s.split('=')));
const START=async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await wait(120)}try{menuHide()}catch{}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch{}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore','amazonia','veteranus','slave','damnatio'].map(c=>({cls:c,cpu:true})),opts:{}});for(let i=0;i<200;i++){await wait(100);close();if(S&&S.phase!=='setup'&&i>6)break}window.__closer=setInterval(close,300);SPEED='normal';await wait(2500)};
const sum=a=>a.reduce((x,y)=>x+y,0);
/* the processes of this browser: the busiest page process, and the graphics process */
const procs=()=>{const o=spawnSync('ps',['-axo','pid=,pcpu=,comm='],{encoding:'utf8'}).stdout||'';const r=o.split('\n').map(l=>l.trim().match(/^(\d+)\s+([\d.,]+)\s+(.*)$/)).filter(Boolean).map(m=>({pid:+m[1],cpu:parseFloat(m[2].replace(',','.')),name:m[3].split('/').pop()}));
  const top=re=>r.filter(p=>re.test(p.name)).sort((a,b)=>b.cpu-a.cpu)[0];return {page:top(/WebContent/),gpu:top(/WebKit\.GPU/),all:r.filter(p=>/WebKit|Playwright/.test(p.name))}};
const sample=(pid,file)=>new Promise(res=>{const run=(cmd,args,next)=>{const c=spawn(cmd,args,{stdio:['ignore','pipe','pipe']});let e='';c.stderr.on('data',d=>e+=d);c.stdout.on('data',d=>e+=d);c.on('error',x=>next?next():res(String(x)));c.on('close',code=>code===0&&fs.existsSync(file)?res(''):next?next():res('exit '+code+' '+e.slice(-300)))};
  const args=[String(pid),String(SECS),'2','-file',file];run('sample',args,()=>run('sudo',['-n','sample',...args]))});
/* the call graph: "    + ! 123 name  (in Library) + 45  [0x…]", the deeper the call the further right the number */
const parse=txt=>{const T=[],i=txt.indexOf('Call graph:'),j=txt.indexOf('\nTotal number in stack',i);if(i<0)return T;let th=null,st=[];
  for(const l of txt.slice(i,j<0?undefined:j).split('\n').slice(1)){const t=l.match(/^ {4}(\d+) (Thread_\S+.*)$/);if(t){th={n:+t[1],name:t[2].trim(),inc:new Map(),self:new Map(),lib:new Map()};T.push(th);st=[];continue}
    const m=l.match(/^([ +!:|]*)(\d+) (.+?)(?:  \(in ([^)]*)\).*)?$/);if(!m||!th)continue;const d=m[1].length,n=+m[2],f=m[3].trim().replace(/<[^<>]{25,}>/g,'<…>').replace(/\((?:[^()]|\([^()]*\))*\)( const)?$/,'')+(m[4]&&!/WebCore|WebKit|JavaScriptCore/.test(m[4])?' ['+m[4]+']':'');
    while(st.length&&st[st.length-1].d>=d)st.pop();const up=st[st.length-1];if(up)up.left-=n;
    if(!st.some(s=>s.f===f))th.inc.set(f,(th.inc.get(f)||0)+n);const o={d,f,n,left:n,lib:m[4]||'no name (compiled script)'};st.push(o);(th.nodes||(th.nodes=[])).push(o)}
  for(const t of T)for(const o of t.nodes||[])if(o.left>0){t.self.set(o.f,(t.self.get(o.f)||0)+o.left);if(!IDLE.test(o.f))t.lib.set(o.lib,(t.lib.get(o.lib)||0)+o.left)}return T};
const IDLE=/mach_msg|__psynch|__workq|kevent|semaphore_wait|__ulock_wait|start_wqthread|^start\b|thread_start|_pthread_start|poll\b|__select/;
const show=(title,T)=>{for(const t of T.map(t=>({...t,idle:sum([...t.self].filter(([f])=>IDLE.test(f)).map(x=>x[1]))})).map(t=>({...t,busy:t.n-t.idle})).filter(t=>t.busy>t.n*.04).sort((a,b)=>b.busy-a.busy).slice(0,4)){
    const pc=n=>(100*n/t.n).toFixed(1).padStart(5)+' %';console.log(`  ${title} · ${t.name.replace(/^Thread_\S+\s*/,'').slice(0,80)||'thread'} · busy ${pc(t.busy).trim()} of the time`);
    console.log('    by library: '+[...t.lib].sort((a,b)=>b[1]-a[1]).slice(0,9).map(([f,n])=>f+' '+pc(n).trim()).join(' · '));
    const dull=/^(start|main|NSApplicationMain|-\[NSApplication|CFRunLoop|__CFRunLoop|__CFRUNLOOP|_dispatch|RunCurrentEventLoop|ReceiveNextEvent|_BlockUntil|_DPS|WTF::RunLoop|WTF::Detail::Callable|xpc|_xpc|IPC::|WebKit::WebPage::platform|decltype|invocation|void WTF|std::)/;
    console.log('    with everything they call: '+[...t.inc].filter(([f,n])=>!dull.test(f)&&!IDLE.test(f)&&n>=t.n*.015).sort((a,b)=>b[1]-a[1]).slice(0,TOP*2).map(([f,n])=>pc(n).trim()+' '+f.slice(0,86)).join('\n                               '));
    console.log('    alone: '+[...t.self].filter(([f,n])=>!IDLE.test(f)&&n>=t.n*.006).sort((a,b)=>b[1]-a[1]).slice(0,TOP).map(([f,n])=>pc(n).trim()+' '+f.slice(0,86)).join('\n           '))}};
module.exports={parse,show};
if(require.main===module)(async()=>{if(process.platform!=='darwin'){console.log('needs a Mac');return}
  const browser=await L.chromium.launch(),url=await L.serve(page),dir=fs.mkdtempSync(path.join(os.tmpdir(),'sample-'));
  try{const {cx,p}=await L.open(browser,url,SCREENS[sk],{ls,init:[[L.GESTURES]]});await p.evaluate(START);if(E.FROZEN)await p.evaluate(()=>{render=function(){}});await new Promise(r=>setTimeout(r,1200));
    const P=procs(),A=path.join(dir,'page.txt'),B=path.join(dir,'gpu.txt');
    const [f,ea,eb]=await Promise.all([p.evaluate(async ms=>{const a=[];let t=performance.now(),n=0,r=0;const t0=t,b=draw,q=render;draw=function(){n++;return b.apply(this,arguments)};render=function(){r++;return q.apply(this,arguments)};while(performance.now()-t0<ms){await new Promise(requestAnimationFrame);const u=performance.now();a.push(u-t);t=u}draw=b;render=q;return {a,n,r}},SECS*1000),
      P.page?sample(P.page.pid,A):'no page process',P.gpu?sample(P.gpu.pid,B):'no graphics process']);
    const s=L.sum(f.a);console.log(`== ${engine} ${browser.version()} · ${SCREENS[sk].name}${E.LS?' · '+E.LS:''}${E.EXP?' · EXP '+E.EXP:''}${E.FROZEN?' · panels left alone':''}: ${(1000*f.a.length/sum(f.a)).toFixed(1)} frames a second while being watched · median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} ms · ${f.n} board draws, ${f.r} render()`);
    if(ea||eb)console.log('  sample said: '+[ea,eb].filter(Boolean).join(' | ')+' · processes '+P.all.map(x=>x.name+' '+x.pid).join(', '));
    if(fs.existsSync(A))show('page',parse(fs.readFileSync(A,'utf8')));if(fs.existsSync(B))show('graphics',parse(fs.readFileSync(B,'utf8')));
    if(p.errors.length)console.log('PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
