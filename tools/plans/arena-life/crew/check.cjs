// Smoke test the shipped module and actual WebP cells without starting a match.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {join,resolve}=require('node:path');
const root=resolve(__dirname,'../../../..');
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage();
    await page.route('http://crew.invalid/**',r=>{
      const path=new URL(r.request().url()).pathname;
      if(path==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Test</title>'});
      if(!/^\/assets\/crewLife_(slave|guard|charun)\.webp$/.test(path))return r.abort();
      return r.fulfill({contentType:'image/webp',body:fs.readFileSync(join(root,path))});
    });
    await page.goto('http://crew.invalid/');
    await page.addScriptTag({content:`
      let HEADLESS=false, TW=127, S=null, SETTINGS={}, SPEED='normal';
      let legacy=0;
      function draw(){} function drawPillar(){} function startCleanCrew(){}
      function drawSlave9(){legacy++} function drawCleanCrew(){legacy++}
      const CLEAN_PH={}, ctx=document.createElement('canvas').getContext('2d');
      const L106={spr:new Map()},center=(r,c)=>({x:(c-r)*TW*.5,y:(c+r)*TW*.25});
    `});
    await page.addScriptTag({path:join(root,'src/board/238-v96clean.js')});
    // Exercise the same lighting predicate used by the static and tiled paths.
    const light=fs.readFileSync(join(root,'src/board/399-v106light.js'),'utf8');
    await page.addScriptTag({content:
      light.slice(light.indexOf('const l106Q='),light.indexOf('function l106Solid('))+
      light.slice(light.indexOf('const l106PilMoving='),light.indexOf('function l106Items('))});
    const report=await page.evaluate(async()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      drawSlave9({x:5,y:0},false);
      drawCleanCrew();
      check(!legacy,'legacy flash');
      cl96Ready();
      await Promise.all(Object.values(CL96.img).map(im=>im.decode()));
      check(cl96Ready(),'sheet decode');
      check(cl96Mode()==='full','full');
      SETTINGS.calm=true;check(cl96Mode()==='static','static');
      SETTINGS.calm=false;SPEED='fast';check(cl96Mode()==='fast','fast');
      const pillar={r:3,c:4,pots:[]},proxy={r:1,c:2,pots:[],cl96:{fig:'guard'}};
      S={pillars:[pillar]};
      const key=l106Key('full',false,1);
      S.pillars.push(proxy);
      check(l106PilOK(pillar)&&!l106PilOK(proxy),'crew casting a pillar shadow');
      check(key===l106Key('full',false,1),'crew invalidates static lighting');
      cl96Contact(50,50,.16);
      const alpha=x=>ctx.getImageData(x,51,1,1).data[3];
      check(alpha(53)<110&&alpha(53)>alpha(68)&&alpha(68)>alpha(85),'feathered contact');
      check(ctx.globalAlpha===1,'contact leaks opacity');
      drawSlave9({x:150,y:110},true);
      let views=0,pixels=0;
      for(const [fig,rows] of Object.entries(CREW96_ROWS)){
        const im=CL96.img[fig],table=CREW96_META[fig];
        pixels+=im.naturalWidth*im.naturalHeight;
        check(rows.length===table.length,fig);
        rows.forEach((name,j)=>{
          check(table[j].length===48,name);
          for(let i=0;i<8;i++){
            const [x,y,w,h,ax,ay]=table[j].slice(6*i);
            const label=fig+'/'+name+'/'+i;
            check(x>=0&&y>=0&&x+w<=im.naturalWidth&&y+h<=im.naturalHeight,label);
            check(ax>0&&ay>0&&ax<w&&ay<h,label+' anchor');
            ctx.canvas.width=w;ctx.canvas.height=h;
            ctx.scale(1/cl96Scale(),1/cl96Scale());
            check(cl96Spr(fig,name,i,ax*cl96Scale(),ay*cl96Scale()),label);
            const a=ctx.getImageData(0,0,w,h).data;
            let ink=0;
            for(let p=0;p<w*h;p++){
              if(!a[4*p+3])continue;
              check(p%w>0&&p%w<w-1&&p>=w&&p<w*(h-1),label+' clipped');
              ink++;
            }
            check(ink>1200,label+' blank');views++;
          }
        });
      }
      return {views,pixels,legacy};
    });
    assert.equal(report.views,160);
    assert.equal(report.legacy,0);
    console.log(report);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
