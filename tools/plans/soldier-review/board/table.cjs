// The gesture matrix as Markdown: one line a configuration, median / 95th percentile / worst frame in ms and the share of frames over 50 ms.
//   node table.cjs <results dir> [filter]            node table.cjs <results dir> <filter> <second dir>   = before → after
const fs=require('node:fs'),path=require('node:path');
const [dir,filter='',second]=process.argv.slice(2);
const load=d=>Object.fromEntries(fs.readdirSync(d).filter(f=>f.endsWith('.json')).map(f=>{const j=JSON.parse(fs.readFileSync(path.join(d,f),'utf8'));return [f.slice(0,-5).replace(/^(safari|webkit|own)-(\w+)-(\d)/,'$1-$2-enhanced-$3'),j]}));
const A=load(dir),B=second?load(second):null,G=['in','out','flip','pinch'],N={in:'zoom in',out:'zoom out',flip:'reversals',pinch:'pinch out'};
const P={safari:'Chromium, Safari path',webkit:'WebKit',own:'Chromium, own path'},S={phone:'phone',ipad:'iPad',retina:'Mac 1440',big:'Mac 2560'};
const order=['safari','webkit','own'],so=['phone','ipad','retina','big'];
const keys=Object.keys(A).filter(k=>k.includes(filter)&&(!B||B[k])).sort((a,b)=>{const [p,s,d,n]=a.split('-'),[q,t,e,m]=b.split('-');return order.indexOf(p)-order.indexOf(q)||d.localeCompare(e)*-1||so.indexOf(s)-so.indexOf(t)||n.localeCompare(m)});
const f=v=>Math.round(v),cell=r=>`${f(r.frame.med)} / ${f(r.frame.p95)} / ${f(r.frame.max)}`,pct=r=>Math.round(100*r.over50/r.n)+' %';
console.log('| Engine | Screen | Figures | Fighters | '+G.map(g=>N[g]).join(' | ')+' | Settle after zoom in, worst |');console.log('|---|---|---|---|'+G.map(()=>'---').join('|')+'|---|');
for(const k of keys){const [p,s,d,n]=k.split('-'),r=A[k].rows?.[0];if(!r)continue;const b=B?.[k]?.rows?.[0];
  console.log(`| ${P[p]} | ${S[s]} | ${d==='classic'?'Classic':'Enhanced'} | ${parseInt(n)} + 11 | `+G.map(g=>b?`${cell(r.g[g])} → **${cell(b.g[g])}** (${pct(r.g[g])} → ${pct(b.g[g])})`:`${cell(r.g[g])} (${pct(r.g[g])})`).join(' | ')+` | ${f(Math.max(...r.g.in.settleMax))}${b?' → **'+f(Math.max(...b.g.in.settleMax))+'**':''} |`)}
