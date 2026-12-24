// The same camera path, the same paused match: how often are the stored board pictures of 423 used in a short glide and at rest?
// Tells a change of the rule from a change of the moment (tv111c looks at one moment).   node reuse-path.cjs <page>      EXP=… to compare
//   a line: camera place · in the glide, at rest: range:hit/miss/set aside/drawn live
const L=require('./_lib.cjs');const {path}=L,page=path.resolve(process.argv[2]);
const START=async()=>{const W8=ms=>new Promise(r=>setTimeout(r,ms));const close=()=>{if(CUR_MODAL)CUR_MODAL.done(CUR_MODAL.closeB?CUR_MODAL.closeB.value:null)};while(CUR_MODAL){close();await W8(120)}try{menuHide()}catch(e){}SETTINGS.briefing=false;try{POPPED.add('firstTurn');POPPED.add('mandata')}catch(e){}
  startEvent({ev:'democritus',loc:6,seed:4242,seats:['soldier','hero','royalty','venatore'].map(c=>({cls:c,cpu:true})),opts:{spect:'auto'}});SPEED='normal';for(let i=0;i<400;i++){await W8(100);close();if(S&&S.phase!=='setup'&&i>6)break}
  SPEED='pause';S.zoomIn=true;draw();await W8(6000)};
const RUN=async()=>{const T0=performance.now;let tt=T0.call(performance);performance.now=()=>tt;const pd=window.p95Defer,zf=Z100.force;window.p95Defer=()=>false;Z100.force=true;const out=[];
  const X=V111C.st,snap=()=>Object.fromEntries(Object.entries(S1Z_111C).map(([k,E])=>[k,[E.st.hit,E.st.miss,E.st.live,E.st.vol]])),diff=(a,b)=>Object.keys(a).map(k=>{const d=b[k].map((v,i)=>v-a[k][i]);return d.some(x=>x)?k+':'+d.join('/'):''}).filter(Boolean).join(' ');
  try{for(const [r,c] of [[6,6],[0,6],[6,0],[12,6],[6,12],[0,0],[12,12],[0,12],[12,0],[3,9],[9,3],[2,2]]){for(const k in S1Z_111C){S1Z_111C[k].until=0;S1Z_111C[k].h=0}
      const a=snap();for(let i=0;i<8;i++){const k=1.2*Math.pow(.82,i);CAM.fr=r+k;CAM.fc=c-k*.7;draw()}const b=snap();for(let i=0;i<4;i++){CAM.fr=r;CAM.fc=c;draw()}const d=snap();out.push(`${r},${c}  glide ${diff(a,b)}  |  rest ${diff(b,d)}`)}}
  finally{performance.now=T0;window.p95Defer=pd;Z100.force=zf}return out};
(async()=>{const b=await L.chromium.launch(),url=await L.serve(page);try{const {cx,p}=await L.open(b,url,L.SCREENS.retina,{init:[[L.GESTURES]]});await p.evaluate(START);const r=await p.evaluate(RUN);console.log('== '+(L.EXP.map(f=>path.basename(f)).join('+')||'as shipped')+'   hit/miss/rested/live a range');console.log(r.join('\n'));console.log('ERRS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
