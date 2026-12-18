// Optional silent MP4. The review page also runs without ffmpeg.
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {pipeline}=require('node:stream/promises');
const {chromium}=require('playwright');

async function film(out){
  const manifest=path.join(out,'motion.json');
  const meta=JSON.parse(fs.readFileSync(manifest,'utf8'));
  // Open on the cut at half speed. Show it in the exchange at game
  // scale, then finish with the same attack at quarter speed.
  const shots=[
    ['shield','close',2,meta.swordStart],
    ['shield','wide',1,0],
    ['axe','close',1,0],
    ['shield','arena',1,0],
    ['shield','close',4,meta.swordStart]
  ];
  const browser=await chromium.launch({args:['--disable-accelerated-2d-canvas']});
  try{
    const page=await browser.newPage();
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      const file=path.resolve(out,'.'+decodeURIComponent(url.pathname));
      if(url.origin!=='http://study.local'||!file.startsWith(out+path.sep))return route.abort();
      return route.fulfill({path:file});
    });
    page.on('pageerror',e=>console.error(e.message));
    await page.goto('http://study.local/index.html?export');
    await page.waitForFunction(()=>window.captureFrame!==undefined,null,{timeout:120000});
    const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y',
      '-f','image2pipe','-c:v','mjpeg','-framerate',String(meta.fps),'-i','pipe:0',
      '-an','-c:v','libx264','-threads','3','-preset','fast','-crf','16','-pix_fmt','yuv420p',
      '-movflags','+faststart',path.join(out,'Aulus.mp4')],{stdio:['pipe','ignore','inherit']});
    async function* frames(){
      for(const [angle,zoom,repeat,start] of shots){
        for(let t=start;t<meta.length;t++){
          const url=await page.evaluate(args=>window.captureFrame(...args),[t,angle,zoom]);
          const jpeg=Buffer.from(url.split(',')[1],'base64');
          for(let i=0;i<repeat;i++)yield jpeg;
        }
        console.log(angle,zoom,'complete');
      }
    }
    const [[code]]=await Promise.all([once(child,'close'),pipeline(frames(),child.stdin)]);
    if(code!==0)throw Error('ffmpeg failed with '+code);
    fs.writeFileSync(manifest,JSON.stringify({...meta,movie:true}));
  }finally{await browser.close()}
}
if(require.main===module){
  const out=path.resolve(process.argv[2]||path.join(__dirname,'out','combat'));
  film(out).catch(e=>{console.error(e);process.exitCode=1});
}
