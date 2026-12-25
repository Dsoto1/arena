/* canvasunit — what ONE whole-canvas drawing step costs on this engine and machine. A REPORT; a calibration, not a test.
   Why: on GitHub's Linux WebKit machine the light pass (v108Static) does not cost a little more or less from pass to pass: it costs
   one of a few fixed amounts, about 26 ms a megapixel apart (tools/ci/shadecost449x.js prints every pass). That looks like whole-canvas
   steps on a machine that has no graphics chip and emulates one. This probe measures plain canvas operations on an empty page, at the
   three layer sizes the cost probes use, so a figure from that machine can be read: "449 adds one or two steps there, a step is X ms".
   A canvas only records calls; each block is therefore closed by a 1 px read-back, which makes the browser paint, and the time to
   ISSUE the calls is printed beside the time with the painting.
   A = opaque fillRect · B = a gradient with alpha over the whole canvas · C = the same through an even-odd polygon clip (save / clip / fill /
   restore) · D = one path of 6 polygons and 12 holes, gradient, no clip · E = the way 449 paints: one clip, one large path, a second
   fill at half strength, 24 small quads at stepped strength. K ops a block, 3 blocks an operation, the middle one printed.
   Also prints the graphics renderer the browser reports for WebGL (the machine's "graphics chip", real or emulated).
   WebKit: workflow webkit.yml, tests="../ci/canvasunit". No game page is opened. Exit 0. */
const {chromium,engine}=require('../tests/_browser');
(async()=>{
  console.log('REPORT canvasunit · '+engine+' · plain canvas operations on an empty page, painted (1 px read back after each block)');
  const browser=await chromium.launch();
  try{const cx=await browser.newContext({viewport:{width:1200,height:800},deviceScaleFactor:1});const p=await cx.newPage();
    await p.setContent('<!doctype html><html><body></body></html>');
    const r=await p.evaluate(()=>{const out={gl:'',rows:[]};
      try{const c=document.createElement('canvas'),gl=c.getContext('webgl')||c.getContext('experimental-webgl');
        if(gl){const e=gl.getExtension('WEBGL_debug_renderer_info');out.gl=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))+' · '+String(gl.getParameter(e?e.UNMASKED_VENDOR_WEBGL:gl.VENDOR))}else out.gl='no WebGL'}catch(e){out.gl='WebGL: '+e.message}
      const K=8,med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
      for(const [W,H] of [[582,476],[1179,882],[1455,857]]){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
        const grad=()=>{const d=g.createLinearGradient(0,H*0.1,0,H*0.9);d.addColorStop(0,'rgba(30,20,12,0.22)');d.addColorStop(1,'rgba(30,20,12,0)');return d};
        const poly=(P)=>{g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath()};
        const sand=[[W*0.5,H*0.25],[W*0.9,H*0.55],[W*0.5,H*0.85],[W*0.1,H*0.55]];
        const big=k=>[[W*(0.02+0.16*k),H*0.05],[W*(0.16+0.16*k),H*0.12],[W*(0.15+0.16*k),H*0.9],[W*(0.03+0.16*k),H*0.8]];
        const hole=k=>[[W*(0.05+0.08*k),H*0.3],[W*(0.05+0.08*k),H*0.5],[W*(0.07+0.08*k),H*0.5],[W*(0.07+0.08*k),H*0.3]];
        const clip=()=>{g.beginPath();g.rect(-9,-9,W+18,H+18);poly(sand);g.clip('evenodd')};
        const path=()=>{g.beginPath();for(let k=0;k<6;k++)poly(big(k));for(let k=0;k<12;k++)poly(hole(k))};
        const OPS={
          A:i=>{g.fillStyle=i%2?'#7a6a55':'#6a7a55';g.fillRect(0,0,W,H)},
          B:()=>{g.fillStyle=grad();g.fillRect(0,0,W,H)},
          C:()=>{g.save();clip();g.fillStyle=grad();g.fillRect(0,0,W,H);g.restore()},
          D:()=>{g.fillStyle=grad();path();g.fill()},
          E:()=>{g.save();g.fillStyle=grad();clip();path();g.fill();g.globalAlpha=0.5;g.beginPath();for(let k=0;k<12;k++)poly(hole(k));g.fill();
            for(let s=0;s<24;s++){g.globalAlpha=(1+s%6)/7;g.beginPath();g.rect(W*(0.3+0.012*s),H*0.6,W*0.012,H*0.05);g.fill()}g.globalAlpha=1;g.restore()}};
        g.fillStyle='#806040';g.fillRect(0,0,W,H);g.getImageData(0,0,1,1);
        for(const name in OPS){const full=[],issue=[];
          for(let b=0;b<3;b++){g.getImageData(0,0,1,1);const t0=performance.now();for(let i=0;i<K;i++)OPS[name](i);const t1=performance.now();g.getImageData(0,0,1,1);const t2=performance.now();full.push((t2-t0)/K);issue.push((t1-t0)/K)}
          out.rows.push([W+'x'+H,name,med(full),med(issue),med(full)/(W*H/1e6)])}}
      return out});
    console.log('graphics renderer reported for WebGL: '+r.gl);
    const NAMES={A:'A opaque fillRect',B:'B gradient, whole canvas',C:'C gradient through a polygon clip',D:'D path of 6 polygons + 12 holes',E:'E as 449 paints (1 clip, 2 path fills, 24 quads)'};
    let last='';for(const [size,name,full,issue,perMp] of r.rows){if(size!==last){console.log('== canvas '+size);last=size}
      console.log(`   ${NAMES[name].padEnd(48)} ${full.toFixed(2).padStart(7)} ms an op painted · ${issue.toFixed(2).padStart(6)} ms to issue · ${perMp.toFixed(1).padStart(6)} ms a megapixel`)}
  }finally{await browser.close().catch(()=>{})}
  console.log('ERRS []');
})().catch(e=>{console.error(e);console.log('ERRS []')});
