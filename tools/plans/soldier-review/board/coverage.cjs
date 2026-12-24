// When can a zoom step be drawn from the stored home picture (447's `wide`, 445's `view`), and what margin would always be enough?
// Geometry only, no timing: the page's own projection (07-ui draw, 444 focus, 86 camFocus) for all 169 tiles × every wheel step.
//   node coverage.cjs <page> [screens]
const L=require('./_lib.cjs');
const {path,SCREENS}=L,page=path.resolve(process.argv[2]||'flavius-arena.html'),only=(process.argv[3]||'phone,ipad,desktop,retina,big').split(',').map(k=>SCREENS[k]);
(async()=>{
  const browser=await L.chromium.launch(),url=await L.serve(page);
  try{for(const sc of only){
    const {cx,p}=await L.open(browser,url,sc,{init:[[L.GESTURES]]});
    await L.duel(p);
    const r=await p.evaluate(async()=>{
      await __G.home();
      const u={...Z100.u},d=devicePixelRatio,W=cv.width/d,H=cv.height/d,steps=[];for(let z=1.1;z<CAM_MAX;z*=1.1)steps.push(z);steps.push(CAM_MAX);
      const old=[TW,TH,OX,OY],rows=[];
      const mgn=(r,c,z)=>{ // home-view units: how far outside the home picture does this view look, as a share of the screen, per side
        TW=u.tw*z;TH=TW/2;let f={r,c,x:W/2,y:H*.5};if(z<FREE_ZOOM)f=Zoom444.focus(z,f,{ox:u.ox,oy:u.oy},W,H);
        const ox=f.x-(f.c-f.r)*TW/2,oy=f.y-(f.c+f.r)*TH/2,x=ox-z*u.ox,y=oy-z*u.oy; // home picture's corner on the screen
        return [x/(z*W),y/(z*H),(W-x-z*W)/(z*W),(H-y-z*H)/(z*H)].map(v=>Math.max(0,v))};
      const need=[0,0,0,0];let bad=0,all=0;const byZ={};
      for(const z of steps){let b=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const m=mgn(r,c,z);all++;if(Math.max(...m)>.002){b++;bad++}m.forEach((v,i)=>{need[i]=Math.max(need[i],v)})}byZ[z.toFixed(2)]=Math.round(b/169*100)}
      const share=m=>{let ok=0;for(const z of steps)for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(Math.max(...mgn(r,c,z))<=m)ok++;return Math.round(ok/all*100)};
      const start=S.players.map(q=>[q.name,q.r,q.c,steps.filter(z=>Math.max(...mgn(q.r,q.c,z))>.002).map(z=>+z.toFixed(2)).join(' ')]);
      [TW,TH,OX,OY]=old;
      return {cv:[cv.width,cv.height],mp:+(cv.width*cv.height/1e6).toFixed(2),bad:Math.round(bad/all*100),byZ,need:need.map(v=>+v.toFixed(3)),cover:Object.fromEntries([0,.06,.12,.2,.3,.36].map(m=>[m,share(m)])),start};
    });
    console.log(`\n${sc.name} · board ${r.cv.join('x')} (${r.mp} MP) · views the home picture cannot fill: ${r.bad}%  by zoom ${JSON.stringify(r.byZ)}`);
    console.log(`  margin needed left/top/right/bottom (share of the screen) ${r.need.join(' / ')} · views covered with a margin of ${JSON.stringify(r.cover)}`);
    console.log(`  at the start of the practice duel: ${r.start.map(s=>`${s[0]} on ${s[1]},${s[2]} uncovered at ${s[3]||'none'}`).join(' · ')}`);
    await cx.close();
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
