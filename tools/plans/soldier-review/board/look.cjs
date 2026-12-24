// What a zoom step shows, against a full sharp draw of the same view. Zoom in to 2.4x, rest, zoom out step by step; at each step keep the
// canvas, then draw the same view sharp, and compare. Prints the mean difference (0-255) and the share of pixels that differ by more than 40.
//   node look.cjs <page> [screens] [out dir]     EXP=… as in frames.js; without it: the shipped path. PW_BROWSER=webkit
const L=require('./_lib.cjs');
const {path,fs,SCREENS,engine}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone').split(','),out=process.argv[4];
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);if(out)fs.mkdirSync(out,{recursive:true});
  try{for(const sk of only){
    const {cx,p}=await L.open(browser,url,SCREENS[sk],{safari:process.env.PATHX!=='own',init:[[L.GESTURES]]});await L.duel(p);
    const r=await p.evaluate(async shots=>{
      const G=__G,rows=[],keep=[],hole={n:0,max:0,px:0};const px=()=>ctx.getImageData(0,0,cv.width,cv.height).data;
      const small=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c};
      const at=async(name,pos)=>{
        if(pos){const p=cur();p.r=pos[0];p.c=pos[1]}
        await G.home();await G.idle(2500);
        for(let i=0;i<10;i++){G.wheel(-100);await G.frame()}await G.quiet(5000);await G.idle(2500);
        for(let i=0;i<9;i++){
          G.wheel(100);await G.frame();if(!CAM.z)break;
          const a=small(),da=a.getContext('2d').getImageData(0,0,a.width,a.height).data,z=CAM.z;
          // E3 leaves out what the picture on top hides: the same step with everything painted
          if(window.E3&&E3.holes!==false){const n=E3.stats.steps;E3.holes=false;draw();E3.holes=true;
            if(E3.stats.steps===n+1){const dc=px();let far=0,px8=0;for(let k=0;k<da.length;k+=4){const d=Math.max(Math.abs(da[k]-dc[k]),Math.abs(da[k+1]-dc[k+1]),Math.abs(da[k+2]-dc[k+2]));if(d>far)far=d;if(d>8)px8++}hole.n++;hole.max=Math.max(hole.max,far);hole.px=Math.max(hole.px,px8)}}
          // the same view, every layer repainted at this scale
          let b,db;const sharp=()=>{Z100.force=true;Z101.budget=99;try{draw()}finally{Z100.force=false}b=small();db=px()};if(window.E3)E3.hold(sharp);else sharp();
          let s=0,n=0;for(let k=0;k<da.length;k+=4){const d=Math.max(Math.abs(da[k]-db[k]),Math.abs(da[k+1]-db[k+1]),Math.abs(da[k+2]-db[k+2]));s+=d;if(d>40)n++}
          rows.push({name,z:+z.toFixed(2),mean:+(s/(da.length/4)).toFixed(2),off:+(n/(da.length/4)*100).toFixed(2)});
          if(shots&&[2,4,5,6].includes(i)){const c=document.createElement('canvas');c.width=a.width*2+8;c.height=a.height;const q=c.getContext('2d');q.drawImage(a,0,0);q.drawImage(b,a.width+8,0);keep.push([name+'-'+z.toFixed(2),c.toDataURL('image/png')])}
          // put the gesture back as it was: the composed picture is what the next step would have started from
          ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(a,0,0);ctx.restore();
        }
        await G.quiet(4000);
      };
      const pos=[cur().r,cur().c];await at('start '+pos.join(','));await at('corner 11,1',[11,1]);await at('corner 1,11',[1,11]);
      return {rows,keep,hole,E3:window.E3?{...E3.stats,state:E3.state()}:null};
    },!!out);
    console.log(`\n== ${engine} · ${SCREENS[sk].name}${L.EXP.length?' · EXP '+L.EXP.map(f=>path.basename(f)).join('+'):' · as shipped'}`);
    for(const n of [...new Set(r.rows.map(v=>v.name))])console.log('  '+n.padEnd(14)+r.rows.filter(v=>v.name===n).map(v=>`${v.z}x ${v.mean}/${v.off}%`).join('  '));
    if(r.E3)console.log('  E3',JSON.stringify(r.E3)),console.log(`  hidden parts left out against painted, ${r.hole.n} steps: largest difference ${r.hole.max}/255, at most ${r.hole.px} pixels off by more than 8`);
    if(p.errors.length)console.log('  PAGE ERRORS',JSON.stringify(p.errors.slice(0,3)));
    if(out)for(const [n,d] of r.keep)fs.writeFileSync(path.join(out,`${sk}-${L.EXP.length?'exp':'ship'}-${n.replace(/[ ,]/g,'_')}.png`),Buffer.from(d.split(',')[1],'base64'));
    await cx.close();
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
