// Validate the staged board sequence. No elapsed time claims.
const file=require('node:path').resolve(process.argv[2]||'sequence.json');
const rows=require(file), assert=require('node:assert/strict');
console.log(rows.length,'frames,',rows.at(-1).t,'ms on the game clock');
const failed=rows.filter(r=>r.waiting||r.acts.some(([a])=>a==='fail'));
if(failed.length)console.error('First interrupted frame',failed[0]);
assert.equal(failed.length,0);
for(const k of ['Ursa','Leaena','Moechus']){
 const active=rows.flatMap(r=>r.beasts).filter(v=>v[0]===k),tags=new Set(active.map(v=>v[3]));
 const moves=active.filter(v=>v[5].includes('-walk-')),attacks=active.filter(v=>v[5].includes('-act-'));
 console.log(k,Array.from(tags).join(', '),'pages',new Set(active.map(v=>v[5])),'hits',rows.flatMap(v=>v.hits).filter(v=>v[0]===k));
 for(let i=0;i<5;i++)assert.ok(attacks.some(v=>v[3]==="attack"+i),k+" missing attack pose "+i);
 assert.ok(moves.length&&attacks.length,k+' needs walk and attack both');
 assert.ok(rows.some(r=>r.acts.some(([kind,id])=>kind==='complete'&&id===k)),k+' activation did not resolve');
}
