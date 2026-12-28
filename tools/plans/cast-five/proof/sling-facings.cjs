// Run with both packed fighters. The two halves use their own common scale.
// The base stays fixed in a column from wind-up through the empty pouch.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const asset=path.resolve(__dirname,'../../../../assets');
const dir=path.resolve(__dirname,'../packs');
const output=path.resolve(process.argv[2]);
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const labels=['Front','45°','90°','135°','Back','225°','270°','315°'];
const width=2998,height=300,col=342,loaded={},sockets={},rows=[];
for(const [role,poses] of [
  ['damnatio',{'Guard':0,'Wind-up':47,'Snap':51,'Release':52,'Open sling':53,'Follow-through':56}],
  ['trajan',{'Guard':0,'One tile':53,'Two tiles':52}]
]){
  const name=role==='trajan'?'Trajan':'Damnatio';
  const table=require(path.join(dir,'cast1',role+'-ultra.json'));
  sockets[role]=require(path.join(dir,'grips1',role+'-sockets.json'));
  for(const [label,key] of Object.entries(poses)){
    const id=String(key);
    rows.push({role,name,label,id,cells:table.cells[role][id].map(([page,x,y,w,h,ax,ay,u])=>{
      if(!loaded[page])loaded[page]=data(path.join(dir,'cast1',table.pages[page].file),'image/webp');
      return {page,x,y,w,h,ax,ay,u};
    })});
  }
}
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({viewport:{width,height:height*rows.length+240}});
  await p.setContent(`<!doctype html><meta charset="utf-8">
  <style>
  @font-face{font-family:m;src:url(${data(asset+'/marcellus-sc-latin-400-normal.woff2','font/woff2')})}
  @font-face{font-family:a;src:url(${data(asset+'/alegreya-sans-latin-500-normal.woff2','font/woff2')})}
  *{box-sizing:border-box}
  body{margin:0;padding:28px;background:#111516;color:#f2d8a9;font:24px a}
  main{border:1px solid #856743;outline:1px solid #423726;outline-offset:7px}
  nav{display:flex;justify-content:space-between;align-items:baseline;padding:17px 25px 13px;border-bottom:1px solid #735a36}
  h1{font:47px m;margin:0}
  nav span{font:23px a;text-transform:uppercase;letter-spacing:.12em;color:#d1b079}
  header,section{display:grid;grid-template-columns:204px repeat(8,${col}px);align-items:center;text-align:center}
  header{height:49px;background:#242525;font-size:24px}
  section{border-top:1px solid #534639}
  section:nth-of-type(1),section:nth-of-type(7){border-top:2px solid #ad8247}
  strong{display:block;margin-bottom:4px;letter-spacing:.02em;text-transform:none;font:29px m;color:#efdab3}
  label{font:19px a;text-transform:uppercase;letter-spacing:.075em;color:#d5ac6d}
  canvas{display:block;box-shadow:inset 1px 0 #75614d;background:radial-gradient(ellipse at 48% 50%,#87664259,transparent 74%),linear-gradient(#232727,#3a2e22 75%,#674929)}
  </style>
  <main>
   <nav><h1>Damnatio &amp; Trajan &nbsp; · &nbsp; Sling and spear</h1><span>Flavius Rule &nbsp; / &nbsp; Ultra &nbsp; / &nbsp; Eight facings</span></nav>
   <header><span>Pose</span>${labels.map(v=>'<span>'+v+'</span>').join('')}</header>
   ${rows.map(r=>'<section><label><strong>'+r.name+'</strong>'+r.label+'</label>'+r.cells.map(()=>'<canvas width="'+col+'" height="'+height+'"></canvas>').join('')+'</section>').join('')}
  </main>`);
  for(const name of ['sling','hasta'])await p.addScriptTag({path:path.resolve(__dirname,'../'+name+'.js')});
  await p.evaluate(async({rows,sockets,loaded,col,height})=>{
   await document.fonts.ready;
   const art=Object.fromEntries(await Promise.all(Object.entries(loaded).map(async([k,url])=>{
     const i=new Image();i.src=url;await i.decode();return [k,i];
   })));
   const canvases=document.querySelectorAll('canvas');
   for(const role of ['damnatio','trajan']){
     const thrower=role==='damnatio',lib=thrower?Sling:Hasta;
     const boxes=Array.from({length:8},()=>({l:0,r:0,t:0,b:0})),cells=[];
     rows.forEach(({id,role:fighter,cells:views},j)=>{
       if(fighter!==role)return;
       views.forEach((cell,face)=>{
         const socket=sockets[role][id];
         const pose=thrower?lib.pose(socket,face,id):lib.pose(socket,face,id,id==='53'?1:2);
         const ext=(thrower?[pose.grip,pose.pouch,pose.loose,pose.stone]:[pose.tip,pose.butt]).filter(Boolean);
         const box=boxes[face],{ax,ay,w,h,u}=cell;
         box.l=Math.max(box.l,ax/u,...ext.map(pt=>.07-pt.x));
         box.r=Math.max(box.r,(w-ax)/u,...ext.map(pt=>.07+pt.x));
         box.t=Math.max(box.t,ay/u,...ext.map(pt=>.07-pt.y));
         box.b=Math.max(box.b,(h-ay)/u,...ext.map(pt=>.07+pt.y));
         cells.push({cell,pose,box,canvas:canvases[j*8+face]});
       });
     });
     const tile=Math.min(206,...boxes.map(v=>Math.min((col-18)/(v.l+v.r),(height-18)/(v.t+v.b))));
     for(const {cell,pose,box,canvas} of cells){
       const {page,x,y,w,h,ax,ay,u}=cell,s=tile/u,g=canvas.getContext('2d');
       const X=col/2+tile*(box.l-box.r)/2,Y=height/2+tile*(box.t-box.b)/2;
       g.imageSmoothingQuality='high';
       lib.paint(g,pose,X,Y,tile,false);
       g.drawImage(art[page],x,y,w,h,X-ax*s,Y-ay*s,w*s,h*s);
       lib.paint(g,pose,X,Y,tile,true);
       const pixels=g.getImageData(0,0,col,height).data;
       for(let i=3;i<pixels.length;i+=4){
         if(!pixels[i])continue;
         const u=(i>>2)%col,v=Math.floor((i>>2)/col);
         if(!u||!v||u===col-1||v===height-1)throw Error('Clipped '+page);
       }
     }
   }
  },{rows,sockets,loaded,col,height});
  const size=await p.evaluate(()=>Math.ceil(document.querySelector('main').getBoundingClientRect().bottom+28));
  await p.setViewportSize({width,height:size});
  await p.screenshot({path:output,type:'jpeg',quality:94});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
