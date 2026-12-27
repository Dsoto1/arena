// Exercise both scars before and after the actual feature transforms.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:3976/tools/plans/portraits/';
(async()=>{
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch();
    try{
      const p=await browser.newPage();
      await p.goto(url);
      const cases=await p.evaluate(async()=>{
        const {details}=await import('./details.js');
        const {models,normalize,SIZE}=await import('./catalog.js');
        const {sculpt}=await import('./form.js');
        const c=document.createElement('canvas');
        c.width=c.height=SIZE;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        let tested=0;
        for(const m of models)for(const mark of ['scar','scarX']){
          ctx.fillStyle='#000';ctx.fillRect(0,0,SIZE,SIZE);
          details(ctx,m,normalize({id:m.id,mark}));
          const source=ctx.getImageData(0,0,SIZE,SIZE);
          const ink=(pixels,x,y)=>pixels.data[4*(x+y*SIZE)];
          for(let y=m.eyeY-10;y<m.eyeY+10;y++)for(let x=m.rightEye-23;x<m.rightEye+23;x++){
            if(ink(source,x,y))throw Error(m.id+' '+mark+' touches unwarped eye');
          }
          for(let ey=0;ey<6;ey++)for(const [es,offset] of [0,5,-5].entries()){
            const draft=normalize({id:m.id,mark,ey,es,ag:3,fs:1,style:2});
            const image=sculpt(source,m,draft);
            let upper=0,lower=0;
            for(let y=-43;y<=56;y++)for(let x=-24;x<=24;x++){
              const red=ink(image,m.rightEye+offset+x,m.eyeY+y);
              if(!red)continue;
              if(Math.abs(x)<=17&&Math.abs(y)<=6)throw Error(m.id+' '+mark+' touches eye '+ey+'/'+es);
              if(y<0)upper++;else lower++;
            }
            if(lower<15||(mark==='scar'&&upper<15))throw Error(m.id+' missing scar segment');
            tested++;
          }
        }
        return tested;
      });
      assert.equal(cases,144);
      console.log('PASS',engine.name(),cases,'scar and eye combinations');
    }finally{await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
