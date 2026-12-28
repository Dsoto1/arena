/* The Practice picker's second portrait sheet (439): the five printed fighters of 28 Dec 2026, cut from their own idle frames at the size of the
   first sheet (menu452_duel.webp), with the live-drawn spear and sling of 460. No art is made here. node tools/practice-sheet.js [out.webp] */
const path=require('node:path'),fs=require('node:fs'),serve=require('./perf95/serve'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),F=require('../src/board/436-fighterpages');
const WHO=[['varinius',7],['thraex',1],['cato',7],['trajan',1],['damnatio',7]];
(async()=>{
  const url=new URL('.',await serve(path.join(root,'flavius-arena.html'))).href,browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    await page.route(url+'blank',r=>r.fulfill({contentType:'text/html',body:'<canvas></canvas>'}));
    await page.goto(url+'blank');
    await page.addScriptTag({content:fs.readFileSync(path.join(root,'src/board/460-castgear.js'),'utf8')+';window.G=CastGear460'});
    const cells=WHO.map(([id,face])=>{
      const dir='assets/fighters/'+F.cast.find(f=>f.id===id).pack+'/cast1/',t=require(path.join(root,dir,id+'-ultra.json'));
      const [key,...rect]=t.cells[id][0][face];return {id,face,rect,src:url+dir+t.pages[key].file};
    });
    const data=await page.evaluate(async cells=>{
      const W=152,H=204,k=118/150,cv=document.querySelector('canvas'),g=cv.getContext('2d');cv.width=W*cells.length;cv.height=H;
      g.imageSmoothingQuality='high';
      for(const [i,{id,face,rect:[x,y,w,h,ax,ay,unit],src}] of cells.entries()){
        const im=new Image();im.src=src;await im.decode();
        /* the base sits where the first sheet's bases sit: centre 76, lower edge 201 */
        const X=i*W+76,Y=201-(h-2-ay)*k,tw=unit*k,pad=v=>[0,0,0,...(v.length===6?v.slice(0,3):[0,0,0]),0,0,0,...v.slice(-3)];
        const held=id==='trajan'?['Hasta',{R:pad(G.hastaGrips[0])}]:id==='damnatio'?['Sling',{R:pad(G.slingGrips[0])}]:null;
        const p=held&&G[held[0]].pose(held[1],face,held[0]==='Sling'?'0':0);
        g.save();g.beginPath();g.rect(i*W,0,W,H);g.clip();
        if(p)G[held[0]].paint(g,p,X,Y,tw,false);
        g.drawImage(im,x,y,w,h,X-ax*k,Y-ay*k,w*k,h*k);
        if(p)G[held[0]].paint(g,p,X,Y,tw,true);
        g.restore();
      }
      return cv.toDataURL('image/webp',.92);
    },cells);
    fs.writeFileSync(process.argv[2]||path.join(root,'assets/menu452_duel2.webp'),Buffer.from(data.split(',')[1],'base64'));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
