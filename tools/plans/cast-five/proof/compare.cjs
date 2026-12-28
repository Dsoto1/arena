// node compare.cjs /path/to/checkout/assets scratch
const fs=require('node:fs'),{join,resolve}=require('node:path'),{chromium}=require('playwright');
const [assets,out]=process.argv.slice(2).map(v=>resolve(v));
const rows=JSON.parse(fs.readFileSync(join(out,'round-review.json')));
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const faces=[0,2,5,6];
const names=['Front','Weapon side','Rear quarter','Shield side'];
async function compare(){
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1850,height:1680}});
 const images=rows.map(r=>data(join(out,r.name+(r.alt?'-study':'-base')+'.webp'),'image/webp'));
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 @font-face{font-family:m;src:url(${data(join(assets,'marcellus-sc-latin-400-normal.woff2'),'font/woff2')})}
 @font-face{font-family:a;src:url(${data(join(assets,'alegreya-sans-latin-500-normal.woff2'),'font/woff2')})}
 *{box-sizing:border-box}body{background:#101c1d;margin:0;padding:34px;color:#efd9b1;font:26px a}
 main{outline:1px solid #564a37;outline-offset:8px;border:1px solid #92744f}
 header{display:flex;justify-content:space-between;align-items:baseline;padding:16px 30px 13px;border-bottom:1px solid #654e32}
 h1{font:50px m;margin:0}
 small{letter-spacing:.12em;text-transform:uppercase;font:24px a;color:#d7b274}
 article,nav{display:grid;grid-template-columns:232px repeat(4,1fr);text-align:center;align-items:center}
 nav{height:54px;background:#192828;color:#dcc59b;letter-spacing:.025em}
 article{border-top:1px solid #54452e}
 article:nth-of-type(odd){border-top:2px solid #a48152}
 div{height:352px;border-left:1px solid #5c4b36;overflow:hidden;background:radial-gradient(ellipse at 50% 47%,#8b674040,transparent 78%),linear-gradient(#1d2423,#3a2d23 73%,#65462d)}
 label{font:23px a;color:#dfc9a3}
 b{font:36px m;display:block;color:#f6dfb8}
 span{font:21px a;letter-spacing:.12em;text-transform:uppercase;display:block;color:#d5ab71;margin:6px 0 24px}
 article:nth-of-type(even) span{color:#8fcdb8}
 i{font-style:normal;display:block;color:#bbae95;font-size:22px;margin-top:3px}
 footer{padding:17px 10px;text-align:center;color:#cec0a3;border-top:1px solid #876a47;font-size:24px}
 </style><main>
 <header><h1>Round shields &nbsp;·&nbsp; Block comparison</h1><small>Flavius Rule &nbsp; / &nbsp; Pose study</small></header>
 <nav><span style="margin:0">Brace</span>${names.map(x=>'<label>'+x+'</label>').join('')}</nav>
 ${rows.map(r=>`<article><label><b>${r.name}</b><span>${r.alt?'Proposed':'Current'}</span>${r.bend}° flexion<i>Elbow ${Math.round(r.drop)} mm</i><i>below shoulder</i></label>${faces.map(()=>'<div><canvas width="386" height="352"></canvas></div>').join('')}</article>`).join('')}
 <footer>One block pose per fighter. Both use the same strapped round shields and camera. Opponent contact and transitions still need testing.</footer></main>`);
 await page.evaluate(async({images,faces})=>{
  await document.fonts.ready;
  const art=await Promise.all(images.map(async uri=>{const pic=new Image();pic.src=uri;await pic.decode();return pic}));
  const canvas=Array.from(document.querySelectorAll('canvas'));
  for(const [i,image] of art.entries())for(const [j,face] of faces.entries()){
    let ctx=canvas[i*4+j].getContext('2d');
    ctx.shadowColor='#08060377';ctx.shadowBlur=7;ctx.shadowOffsetX=5;ctx.shadowOffsetY=6;
    const turn=[0,38,-31,-30][j];
    ctx.drawImage(image,736*face+175+turn,115,386,352,0,0,386,352);
  }
 },{images,faces});
 const height=Math.ceil(await page.evaluate(()=>document.querySelector('main').getBoundingClientRect().bottom+34));
 await page.setViewportSize({width:1850,height});
 await page.screenshot({path:join(out,'round-blocks.jpg'),type:'jpeg',quality:96});
 }finally{await browser.close()}
}
compare().catch(e=>{console.error(e);process.exitCode=1});
