// Local proof sheet only. All figures are rendered by the rig, never scaled
// relative to one another. The reference medallions are the existing tokens.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),source=path.resolve(process.argv[2]);
const out=path.resolve(process.argv[3]);
const roles=require('./roles.json');
const names=['Varinius Gracchi','Thraex Murmillo','Cato Quirinus','Trajan Falto','Damnatio'];
const kit=['Pugio','Sica & Thracian shield','Wooden rudis','Hasta','Stone sling'];
const accent=['#4f94d2','#5bb572','#d6b78e','#b992df','#aaa099'];
const uri=(p,type)=>'data:'+type+';base64,'+fs.readFileSync(p).toString('base64');
const font=f=>uri(path.join(root,'assets',f+'.woff2'),'font/woff2');
async function run(){
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:1800,height:982}});
    const columns=roles.map(({id,cls},i)=>{
      const token=uri(path.join(root,'tools/art/ptokens81',cls+'_figure.webp'),'image/webp');
      const sheet=uri(path.join(source,id,'detail/0.png'),'image/png');
      const face=[1,0,0,0,1][i];
      return `<section style="--ink:${accent[i]}">
        <div class="art"><img style="left:${-204-744*face}px" src="${sheet}"></div>
        <div class="stripe"></div><img class="token" src="${token}">
        <small>${cls}</small><h2>${names[i]}</h2><div class="kit">${kit[i]}</div></section>`;
    });
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:marc;src:url(${font('marcellus-sc-latin-400-normal')})}
      @font-face{font-family:aleg;src:url(${font('alegreya-sans-latin-500-normal')})}
      *{box-sizing:border-box}body{margin:0;background:#0c1819;color:#f3ddb0;text-align:center;font:26px aleg}
      main{position:relative;margin:34px;border:1px solid #856743;height:914px;outline:1px solid #433a2a;outline-offset:7px;background:linear-gradient(#172221,#111919 60%,#171a16)}
      small{display:block;text-transform:uppercase;letter-spacing:.19em;font:21px aleg;line-height:1.2;color:#deb16c}
      header{height:154px;padding:29px 20px 19px}
      header small{display:flex;align-items:center;gap:26px;justify-content:center}
      header small:before,header small:after{content:"";height:1px;width:139px;background:linear-gradient(to right,transparent,#a98550)}
      header small:after{transform:scaleX(-1)}
      h1,h2{font:56px marc;letter-spacing:.025em;margin:6px 0}
      article{margin:0 22px;display:grid;grid-template-columns:repeat(5,1fr);border-block:1px solid #725b39}
      section{position:relative;isolation:isolate;height:673px}
      section+section{border-left:1px solid #624e35}
      .art{width:100%;height:459px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 64%,#8563485c,transparent 70%),linear-gradient(#1d201d,#34281f 67%,#80603b 97%,#5c4126)}
      .art:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--ink) 20%,transparent),transparent 70%)}
      .art img{position:absolute;top:-182px;width:5952px;height:744px;filter:drop-shadow(7px 10px 7px #0009)}
      .stripe{height:3px;background:linear-gradient(to right,#493521,var(--ink),#493521)}
      .token{display:block;position:relative;width:99px;height:99px;margin:-29px auto 12px;filter:drop-shadow(3px 4px 4px #090607)}
      section small{color:var(--ink);font-size:19px}
      h2{margin:4px 1px 0;font-size:32px;letter-spacing:0}
      .kit{color:#d1c9b5;font-size:23px;margin-top:5px}
      footer{height:82px;display:flex;align-items:center;justify-content:center;font-size:22px;color:#cdbf9f;gap:28px}
      i{display:block;width:7px;height:7px;background:#ba8b51;transform:rotate(45deg)}
    </style><main><header><small>Flavius Rule</small><h1>Fighters of the Arena</h1></header>
    <article>${columns.join('')}</article><footer>Enhanced board models<i></i>Original printed tokens<i></i>Digital starting equipment</footer></main>`);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
    await p.screenshot({path:path.join(out,'lineup.jpg'),type:'jpeg',quality:95});
    if(!fs.existsSync(path.join(source,roles[0].id,'strips/52.png')))return;
    const poses=[['Guard',0,[0,1,1,1,0]],['Block',20,[7,0,7,0,7]],['Contact',52,[1,1,1,1,1]]];
    const rows=poses.map(([caption,key,angles])=>{
      const cells=roles.map(({id},i)=>{
        const src=uri(path.join(source,id,'strips',key+'.png'),'image/png');
        return `<div><img style="left:${-47-480*angles[i]}px" src="${src}"></div>`;
      }).join('');
      return `<article><label>${caption}</label>${cells}</article>`;
    }).join('');
    await p.setViewportSize({width:2128,height:1288});
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:marc;src:url(${font('marcellus-sc-latin-400-normal')})}
      @font-face{font-family:aleg;src:url(${font('alegreya-sans-latin-500-normal')})}
      *{box-sizing:border-box}body{margin:32px;background:#0d1718;color:#f3ddb0;text-align:center;font:30px marc}
      main{border:1px solid #856743;outline:1px solid #433a2a;outline-offset:7px}
      article,header{display:grid;grid-template-columns:132px repeat(5,1fr);align-items:center}
      header{height:81px} label{font:24px aleg;text-transform:uppercase;color:#cda673;letter-spacing:.1em}
      article{border-top:1px solid #725b39}
      div{position:relative;isolation:isolate;overflow:hidden;height:378px;border-left:1px solid #554334;
          background:radial-gradient(ellipse at 50% 65%,#6a523d66,transparent 72%),linear-gradient(#192221,#372a20 70%,#5c4126)}
      img{position:absolute;top:-41px;filter:drop-shadow(7px 10px 7px #0008)}
    </style><main><header><label>Pose</label>${names.map(n=>'<span>'+n+'</span>').join('')}</header>${rows}</main>`);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
    await p.screenshot({path:path.join(out,'poses.jpg'),type:'jpeg',quality:95});
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
