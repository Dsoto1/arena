const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../../../../assets');
const output=path.resolve(process.argv[2]);
const round=process.argv.includes('--round'),veteran=process.env.CATO==='1';
const hunter=!round&&process.env.TRAJAN==='1',width=hunter?2950:1970;
const assets=round?root+'/fighters/v1/':path.resolve(__dirname,'../packs/cast1')+'/';
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const faces=[0,1,2,3,4,5,6,7];
const names=['Front','45°','Profile','135°','Back','225°','Profile','315°'];
const zoom=1;
const loaded={};
const getCell=(id,k,f)=>{
 const table=require(assets+(round?'':id+'-')+'ultra.json');
 const [page,x,y,w,h,ax,ay,unit]=table.cells[id][k][f];
 if(!loaded[page])loaded[page]=data(assets+table.pages[page].file,'image/webp');
 return {page,x,y,w,h,ax,ay,unit};
};
const rows=(round?['aulus','cassius']:hunter?['trajan','cato']:['thraex',veteran?'cato':'varinius']).flatMap(id=>{
 const poses=id==='trajan'?{'Guard':0,'One tile':53,'Two tiles':52}:
   hunter?{Guard:0,Counter:52,Recovery:59}:id==='cato'?{Guard:0,Strike:52,Checked:54}:id==='varinius'?{Guard:0,Thrust:52,Recovery:59}:
   {Guard:0,Block:id==='aulus'?52:20,Strike:id==='aulus'?20:52};
 return Object.entries(poses).map(([tag,k])=>({id,k,tag,cells:faces.map(f=>getCell(id,k,f))}));
});
(async()=>{
 const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width,height:1880},deviceScaleFactor:zoom});
 await p.setContent(`<!doctype html>
 <meta charset="utf-8"><style>
 @font-face{font-family:m;src:url(${data(root+'/marcellus-sc-latin-400-normal.woff2','font/woff2')})}
 @font-face{font-family:a;src:url(${data(root+'/alegreya-sans-latin-500-normal.woff2','font/woff2')})}
 *{box-sizing:border-box}body{margin:0;padding:28px;background:#101c1d;color:#ecd8ae;font:24px a}
 main{border:1px solid #856743;outline:1px solid #423726;outline-offset:7px}
 header,article{display:grid;grid-template-columns:148px repeat(8,1fr);align-items:center;text-align:center}
 h1{font:46px m;margin:15px 0 0 28px;letter-spacing:.015em}
 nav{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #735a36;padding-bottom:13px}
 nav span{color:#c5b593;font:21px a;letter-spacing:.08em;text-transform:uppercase;padding-right:29px}
 header{height:45px;background:#172526;font-size:21px}
 article{border-top:1px solid #57432e}
 article:nth-of-type(3n+1){border-top:2px solid #997446}
 label{font:20px a;color:#d2bc98;letter-spacing:.09em;text-transform:uppercase}
 b{font:28px m;display:block;margin-bottom:2px;color:#eed7b4;letter-spacing:0;text-transform:none}
 div{height:278px;border-left:1px solid #4c4132;position:relative;background:radial-gradient(ellipse at 50% 52%,#8b67404a,transparent 74%),linear-gradient(#202523,#382c21 73%,#644529)}
 canvas{position:absolute;top:0;left:0;width:100%;height:100%}
 </style>
 <main><nav><h1>${round?'Shield arm &nbsp;·&nbsp; Aulus &amp; Cassius':hunter?'Trajan &amp; Cato &nbsp;·&nbsp; Spear reach and counter':veteran?'Cato &amp; Thraex &nbsp;·&nbsp; Guard and contact':'Thraex &amp; Varinius &nbsp;·&nbsp; Guard and contact'}</h1><span>Flavius Rule &nbsp; / &nbsp; Ultra &nbsp; / &nbsp; Eight board facings</span></nav>
 <header><span>Pose</span>${names.map(x=>'<span>'+x+'</span>').join('')}</header>
 ${rows.map(r=>'<article><label><b>'+r.id[0].toUpperCase()+r.id.slice(1)+'</b>'+r.tag+'</label>'+r.cells.map(()=>'<div><canvas width="'+(hunter?342:220)+'" height="278"></canvas></div>').join('')+'</article>').join('')}</main>`);
 const sockets=hunter?require('../packs/grips1/trajan-sockets.json'):null;
 if(hunter)await p.addScriptTag({path:path.resolve(__dirname,'../hasta.js')});
 await p.evaluate(async({rows,loaded,sockets})=>{
  await document.fonts.ready;
  const art=Object.fromEntries(await Promise.all(Object.entries(loaded).map(async([k,url])=>{const i=new Image;i.src=url;await i.decode();return [k,i]})));
  const canvases=Array.from(document.querySelectorAll('canvas'));
  const cells=rows.flatMap(r=>r.cells);
  if(sockets){
    const tile=139;
    cells.forEach(({page,x,y,w,h,ax,ay,unit},i)=>{
      const ctx=canvases[i].getContext('2d'),row=rows[Math.floor(i/8)],f=i%8;
      const s=tile/unit;
      const spear=row.id==='trajan'&&Hasta.pose(sockets[row.k],f,row.k,row.k===53?1:2);
      const ext=spear?[spear.tip,spear.butt]:[];
      const left=Math.min(-ax*s,...ext.map(pt=>pt.x*tile));
      const right=Math.max((w-ax)*s,...ext.map(pt=>pt.x*tile));
      const top=Math.min(-ay*s,...ext.map(pt=>pt.y*tile));
      const bottom=Math.max((h-ay)*s,...ext.map(pt=>pt.y*tile));
      const X=171-(left+right)/2,Y=139-(top+bottom)/2;
      if(right-left>332||bottom-top>268)throw Error('Framing '+i);
      ctx.imageSmoothingQuality='high';
      if(spear)Hasta.paint(ctx,spear,X,Y,tile,false);
      ctx.drawImage(art[page],x,y,w,h,X-ax*s,Y-ay*s,w*s,h*s);
      if(spear)Hasta.paint(ctx,spear,X,Y,tile,true);
    });
    return;
  }
  const scale=Math.min(1,...cells.map(s=>Math.min(206/s.w,223/s.ay,41/(s.h-s.ay))));
  cells.forEach(({page,x,y,w,h,ax,ay},i)=>{
    let ctx=canvases[i].getContext('2d');
    ctx.shadowColor='#0006';ctx.shadowBlur=4;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;
    const left=Math.max(7,Math.min(213-w*scale,110-ax*scale));
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(art[page],x,y,w,h,left,230-ay*scale,w*scale,h*scale);
  });
 },{rows,loaded,sockets});
 const height=Math.ceil(await p.evaluate(()=>document.querySelector('main').getBoundingClientRect().bottom+28));
 await p.setViewportSize({width,height});
 await p.screenshot({path:output,type:'jpeg',quality:96});
 }finally{await b.close()}
})();
