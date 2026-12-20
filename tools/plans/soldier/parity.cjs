// node parity.cjs [baseline] [candidate] [chromium|webkit] [idle|walk|attack|block|detail]
// Both viewers run on one loopback origin. Only aggregate results leave the browser.
const assert=require('node:assert/strict');
const [before='http://127.0.0.1:3000/soldier/',after='http://127.0.0.1:3000/soldier-fast/',
  engine='chromium',only]=process.argv.slice(2);
const origin=new URL(before).origin;
assert.equal(new URL(before).hostname,'127.0.0.1');
assert.equal(new URL(after).origin,origin);
assert(!only||['idle','walk','attack','block','detail'].includes(only));

async function compare(only){
  const [a,b]=[window.reference,document.querySelector('#candidate').contentWindow.reference];
  const variants=[
    {who:0,gear:{weapon:'gladius',helmet:true,belt:true,wraps:true,tassets:true,greaves:false,shield:false}},
    {who:1,gear:{weapon:'pugio',helmet:false,belt:true,wraps:true,tassets:true,greaves:true,shield:true}},
    {who:2,gear:{weapon:'gladius',helmet:false,belt:false,wraps:false,tassets:false,greaves:false,shield:false}}
  ];
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  let views=0,frames=0,changed=0,pixels=0,different=0,totalError=0,maxChannel=0,large=0;
  const worst=[];
  let maxCoverage=0,detailPeak=0;
  for(const clip of only?[only]:['idle','walk','attack','block','detail']){
    const action=clip==='detail'?'idle':clip;
    const {size,ppm,ay,scale,clips}=a.set(clip);
    const ids=[...new Set(clips[action])].filter(id=>action==='idle'||id!=='0');
    const side=ctx.canvas.width=ctx.canvas.height=size*scale;

    const render=({c,x,y,ppm:resolution})=>{
      if(resolution!==ppm*scale)throw Error('Unexpected raster resolution');
      // Offset the floor by exactly the bake anchor, including fractional Y.
      ctx.clearRect(0,0,side,side);
      ctx.drawImage(c,side/2+x,ay*scale+y);
      return ctx.getImageData(0,0,side,side).data;
    };
    for(let dir=0;dir<8;dir++){
      views+=ids.length;
      for(const variant of variants){
        const u={...variant,dir,action};
        await Promise.all([a.load(clip,u),b.load(clip,u)]);
        for(const id of ids){
          const left=render(a.pose(clip,u,id)),right=render(b.pose(clip,u,id));
          let count=0,delta=0,sum=0,high=0,peak=0;
          for(let i=0;i<left.length;i+=4){
            const la=left[i+3],ra=right[i+3];
            if(!(la||ra))continue;
            count++;
            // Evaluate visible RGB against sand, plus actual coverage. Ignore
            // hidden RGB in transparent texels and do not count blank margins.
            let m=Math.abs(la-ra);sum+=m;maxCoverage=Math.max(maxCoverage,m);
            for(let j=0;j<3;j++){
              const bg=j===0?203:j===1?179:143;
              const diff=Math.abs(Math.round((left[i+j]-bg)*la/255)-Math.round((right[i+j]-bg)*ra/255));
              m=Math.max(m,diff);sum+=diff;
            }
            if(m)delta++;
            if(m>32)high++;
            peak=Math.max(peak,m);
          }
          if(!count)throw Error('Both poses blank');
          const mean=sum/(4*count);
          frames++;pixels+=count;different+=delta;totalError+=sum;maxChannel=Math.max(maxChannel,peak);
          if(clip==='detail')detailPeak=Math.max(detailPeak,peak);
          if(mean>3||high>count*.02)large++;
          if(delta){
            changed++;
            worst.push({clip,dir,who:u.who,id,mean:+mean.toFixed(5),peak,delta,count,high});
            worst.sort((x,y)=>y.mean-x.mean);worst.length=Math.min(5,worst.length);
          }
        }
      }
    }
  }
  return {views,frames,changed,pixels,different,meanAbsRGBA:+(totalError/(4*pixels)).toFixed(6),
    maxChannel,maxCoverage,detailPeak,large,worst};
}

async function run(){
  const browser=await require('playwright')[engine].launch();
  try{
    const page=await browser.newPage(),errors=[];
    await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(before);
    await page.evaluate(url=>new Promise((resolve,reject)=>{
      const node=document.createElement('iframe');
      node.id='candidate';node.src=url;node.onload=()=>resolve();node.onerror=reject;
      document.body.append(node);
    }),after);
    assert.equal(page.frames().length,2);
    for(const frame of page.frames()){
      await frame.waitForFunction(()=>enabled&&current&&current.units.length===1);
      await frame.evaluate(()=>{
        const set=clip=>clip==='detail'?detail:art;
        window.reference={set,load:(clip,u)=>prepare(set(clip),[u],sequence),
          pose:(clip,u,id)=>compose(set(clip),u,id)};
      });
    }
    const result=await page.evaluate(compare,only);
    console.log(JSON.stringify({engine,version:browser.version(),...result}));
    assert.deepEqual(errors,[]);
    if(!only)assert.equal(result.views,288);
    assert.ok(result.maxCoverage<=1,'Layer coverage changed');
    assert.equal(result.large,0,'Large visual change detected');
    if(process.env.EXACT==='1')assert.equal(result.different,0,'Pixel parity required');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
