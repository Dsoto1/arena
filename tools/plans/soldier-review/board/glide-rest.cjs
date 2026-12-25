// The gliding camera and the rest rule of the stored board pictures (420 rg111Hist, 423 Z1). For every painted frame of a glide: was each picture
// used, built, set aside or resting? The same glides then run with a rule that counts a build only when nobody used the picture before it.
//   node glide-rest.cjs <page> [screens] [zooms]      PW_BROWSER=webkit · EXP=… · COUNT=2|4|8 · ROUNDS=3
//   two lines a rule: to the computer's fighter (no move tiles lit) and back to yours (lit from the first frame on)
//   WHY=1: which drawing call made a picture unusable (first call that differs from the frame before), with the functions that made it. Slow: no times
//   letters: h used · b built · v drawn live (reason counted) · f broken off · r resting after three misses in four · . range not begun
//   ship = the shipped rule · used = a build counts as a miss only when the picture before it was never used · never = no resting at all
const L=require('./_lib.cjs');const {path,SCREENS,engine,sum}=L,E=process.env,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'ipad').split(','),ZOOMS=(process.argv[4]||'1.6').split(',').map(Number),COUNT=+(E.COUNT||2),WHY=!!E.WHY,ROUNDS=WHY?1:+(E.ROUNDS||3);
(async()=>{const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sk of only){const {cx,p}=await L.open(browser,url,SCREENS[sk],{init:[[L.GESTURES]]});await L.duel(p);await L.crowd(p,COUNT,true);
    console.log(`\n== ${engine} ${browser.version()} · ${SCREENS[sk].name} · ${COUNT} fighters + 11 NPCs${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const z of ZOOMS){
      const r=await p.evaluate(async([z,rounds,WHY])=>{const why={};
        if(WHY){const tb=v111cTok,eb=v111cEnd;v111cTok=function(C,k){(C.src=C.src||[]).push([C.tok.length,k,(new Error().stack||'').split('\n').map(l=>(l.match(/at (?:[\w$]+\.)?([\w$]+)/)||l.match(/^([\w$]+)@/)||[])[1]||'').filter(n=>n&&!/^(rg111|v111c|s111)/.test(n)&&n!=='Error').slice(1,5).join(' < ')]);return tb.apply(this,arguments)};
          v111cEnd=function(C){const E=C.ent,old=E.tok,r0=E.r;const res=eb.apply(this,arguments);if(old&&E.tok===C.tok&&old!==C.tok){let i=0;const n=Math.min(old.length,C.tok.length);while(i<n&&old[i]===C.tok[i])i++;
              let key;if(i===n&&old.length===C.tok.length)key='same calls, the view left the picture';else{let q=null;for(const s of C.src||[]){if(s[0]>i)break;q=s}key=(q?q[1]+' by '+q[2]:'opening')+(old.length!==C.tok.length?' (another number of calls)':'')}
              const o=why[C.name]=why[C.name]||{};const w=o[key]=o[key]||{n:0,eg:''};w.n++;if(!w.eg)w.eg=`token ${i} of ${C.tok.length}: ${String(old[i]).slice(0,60)} -> ${String(C.tok[i]).slice(0,60)}`}return res}}const G=__G,ship=rg111Hist,Es=S1Z_111C,names=Object.keys(Es),out={};
        const reset=E=>{E.until=0;E.h=0;if(E.rest0!=null)E.rest=E.rest0;E.w10=false};
        const RULE={ship,used:function(E,hit){if(hit){E.w10=true;return ship(E,true)}if(E.w10){E.w10=false;return}return ship(E,false)},never:function(){}};
        G.glide(0);G.apart();await G.home();await G.idle(900);let n=0;while((CAM.z||1)<z-.01&&n++<12){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
        const base=draw;let log=null;draw=function(){const a=names.map(k=>{const s=Es[k].st;return [s.hit,s.miss,s.vol,s.flush,!rg111Ready(Es[k])]});const t=performance.now();
          try{return base.apply(this,arguments)}finally{if(log)log.push(names.map((k,i)=>{const s=Es[k].st,b=a[i];return s.hit>b[0]?'h':s.miss>b[1]?'b':s.vol>b[2]?'v':s.flush>b[3]?'f':b[4]?'r':'.'}))}};
        try{for(let q=0;q<rounds;q++)for(const m of WHY?['never']:(q%2?['never','used','ship']:['ship','used','never'])){rg111Hist=RULE[m];for(const k of names)reset(Es[k]);const o=out[m]=out[m]||{frames:[],lines:[],why:{}};
          for(let k=0;k<2;k++){const w0={...(V111C.st.vol||{})};log=[];const fr=[];await G.frame();let t=performance.now();G.glide(1-k);
            for(let i=0;i<200;i++){await G.frame();const u=performance.now();fr.push(u-t);t=u;if(!CAM.raf&&!Z100.st&&!Z101.raf&&i>3)break}
            o.frames.push(...fr);o.lines.push((k?'back  ':'there ')+names.map((n,i)=>n+' '+log.map(x=>x[i]).join('')).join(' · '));for(const y in V111C.st.vol||{}){const v=V111C.st.vol[y]-(w0[y]||0);if(v)o.why[y]=(o.why[y]||0)+v}log=null;await G.quiet(4000);await G.idle(900)}}
        }finally{draw=base;rg111Hist=ship}
        return {out,why,z:+(CAM.z||1).toFixed(2),cv:cv.width+'x'+cv.height}},[z,ROUNDS,WHY]);
      console.log(`  at ${r.z}× (${r.cv})`);
      for(const k in r.why){console.log('    '+k+' rebuilt because of');for(const [c,w] of Object.entries(r.why[k]).sort((a,b)=>b[1].n-a[1].n).slice(0,8))console.log(`      ${w.n} x ${c}  [${w.eg}]`)}
      for(const m of ['ship','used','never']){const o=r.out[m];if(!o)continue;const s=sum(o.frames);console.log(`    ${m.padEnd(5)} ${o.frames.length} frames · median ${s.med.toFixed(0)} · 95th ${s.p95.toFixed(0)} · worst ${s.max.toFixed(0)} ms · over 50 ms ${o.frames.filter(v=>v>50).length} · set aside ${JSON.stringify(o.why)}`);for(const l of o.lines)console.log('      '+l)}}
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));await cx.close()}
  }finally{await browser.close()}console.log('ERRS []')
})().catch(e=>{console.error(e);process.exitCode=1});
