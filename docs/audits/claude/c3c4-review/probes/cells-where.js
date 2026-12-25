/* cells-where.js — the lead's diagnostic for module 451 (review of wip/claude-zoom18a, section 10). Not a test of the game.
   tcells451 failed on WebKit as Apple builds it ("WebKit: the same pixels", run 51798975134): a beast scaled from 451's cell copy is not,
   pixel for pixel, the beast scaled from its picture file. This probe says WHERE the pixels differ and WHICH step makes the difference.
   The scene is tcells451's own (the specialist's): a Mac screen at 2, Safari's path, Classic, all eleven beasts and NPCs.
     1 every compared cell: how many pixels differ, by how much, and whether they lie on the cell's border or inside
     2 controls: the file cut twice, the copy twice (does either differ from itself?), and the copy against the file at 1:1 (is the copy exact?)
     3 the same cut by other routes, for the cells that differ most: a copy without margin, with a wide margin, an ImageBitmap of the cell
       instead of a canvas, a canvas that is not kept in main memory
     4 (added after the first Mac run, 51801523143: the three cells that differed were the only ones scaled by exactly the same factor in
       width and height) every zoom size at which a kind's cell has equal factors, and the size beside each, the file cut against the copy
   It fetches the commit under test by itself, so it can run from any tree of this repository:
     node cells-where.js            C9=<commit of wip/claude-zoom18a> (default: the commit named in c9.txt beside this file), or C9DIR=<an existing checkout of it>
     PW_BROWSER=webkit on a Mac is the run that counts; in Chromium the two scalers differ by design. */
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const SHA=process.env.C9||require('node:fs').readFileSync(__dirname+'/c9.txt','utf8').trim();
let DIR=process.env.C9DIR;
if(!DIR){DIR=path.join(os.tmpdir(),'c9-'+SHA.slice(0,8));
  if(!fs.existsSync(DIR+'/flavius-arena.html')){execSync(`git fetch -q --depth 1 origin ${SHA}`,{stdio:'inherit'});execSync(`git worktree add -q --detach "${DIR}" FETCH_HEAD`,{stdio:'inherit'})}}
const {chromium}=require(DIR+'/tools/tests/_browser'),T=require(DIR+'/tools/tests/_wait');
const page=DIR+'/flavius-arena.html';
(async()=>{
 console.log('REPORT cells-where · page of '+SHA.slice(0,8)+' · engine '+(process.env.PW_BROWSER||'chromium'));
 const browser=await chromium.launch(),errs=[];
 try{
  const url=await require(DIR+'/tools/perf95/serve')(page);
  const cx=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:2});const p=await cx.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>{localStorage.setItem('flavius_v107safariforce','1')});
  await T.boot(p,{seed:444});
  await p.goto(url,{timeout:120000});await T.ready(p);
  await p.evaluate(async()=>{
    while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
    SETTINGS.briefing=SETTINGS.rulePops=false;SETTINGS.quality110='high';SETTINGS.fighterDetail='classic';applySettings(false);
    menuShow();playNowMenu();
  });
  await p.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
  await p.locator('#mBtns button').filter({hasText:'Aulus'}).click();
  if(!await T.until(p,'live practice',()=>e94Testing()&&humanTurn()&&!S.busy&&!CUR_MODAL&&['choice','action'].includes(S.phase),null,60000))throw new Error('no practice match');
  await p.evaluate(()=>{
    SPEED='pause';
    const kinds=[['bear','Ursa'],['bear','Brutum'],['wolf','Valencia'],['wolf','Moechus'],['snake','Glykon'],['snake','Arenosus'],['lion','Leo'],['lion','Leaena'],
      ['tholo','Tholo'],['commodus','Commodus'],['zora','Zora']];
    S.npcs=kinds.map(([t,n],i)=>mkNPC(t,n,[3,5,8][Math.floor(i/4)],3+i%4*2));
    S.npcs[7].alive=false;draw();
  });
  if(!await T.until(p,'sheets',()=>{draw();const a=Object.values(BST100.img);return a.length>11&&a.every(im=>im._ok||im._bad)&&CV107.stats.d3>0},null,60000))throw new Error('the sheets did not load');
  const r=await p.evaluate(async()=>{
    const C=Cells451,mod=bst100Cut,o={on:C.on,webkitPath:!!P107S.webkit,ua:navigator.userAgent.replace(/^.*?(Version\/[\d.]+|Chrome\/[\d.]+).*$/,'$1'),
      ds:+ds103().toFixed(2),big:+Math.max(...Object.values(BST100.img).map(im=>(im.naturalWidth||0)*(im.naturalHeight||0)*4/2**20)).toFixed(1),rows:[],ctl:{},alt:[]};
    /* 346 would sharpen an enlarged cell later, by a worker; off for this comparison, so that only the cut is compared */
    const sharpOff=V103C.off;V103C.off=true;
    const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height);
    const tgt=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';return {c,g}};
    /* one cut through 312's own function, with the cut itself replaced */
    let seen=null;
    const via=(fn,im,me,face,row,s)=>{bst100Cut=function(g,im2,x,y,cw,ch,w,h,key){seen={x,y,cw,ch,w,h};return fn(g,im2,x,y,cw,ch,w,h,key)};BST100.cc.clear();
      try{const e=bst100CellCanvas(im,me,face,row,s);return e&&e.c?px(e.c):null}finally{bst100Cut=mod}};
    const fileCut=(g,im,x,y,cw,ch,w,h)=>g.drawImage(im,x,y,cw,ch,0,0,w,h);
    const modCut=(g,im,x,y,cw,ch,w,h,key)=>{C.on=true;return mod(g,im,x,y,cw,ch,w,h,key)};
    /* as it is laid on the board: colour times alpha, so that the colour of an almost clear pixel says nothing (the test's measure) */
    const cmp=(A,B)=>{const a=A.data,b=B.data,W=A.width,H=A.height,q={n:W*H,diff:0,over:0,max:0,edge:0,alpha:0,x0:W,y0:H,x1:-1,y1:-1};if(a.length!==b.length){q.odd=1;return q}
      for(let i=0;i<a.length;i+=4){const al=a[i+3],bl=b[i+3];let d=Math.abs(al-bl);const da=d;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(a[i+k]*al-b[i+k]*bl)/255);
        if(d){const x=i/4%W,y=Math.floor(i/4/W);q.diff++;if(d>q.max)q.max=d;if(d>24)q.over++;if(da)q.alpha++;if(x<2||y<2||x>W-3||y>H-3)q.edge++;
          if(x<q.x0)q.x0=x;if(y<q.y0)q.y0=y;if(x>q.x1)q.x1=x;if(y>q.y1)q.y1=y}}
      q.max=+q.max.toFixed(1);return q};
    const lo=v=>Math.max(0,(Math.floor(v/16)-1)*16),hi=(v,m)=>Math.min(m,(Math.ceil(v/16)+1)*16);
    const list=[];
    for(const k of Object.keys(BEAST100_META))for(const act of [0,1]){
      const im=BST100.img[k+(act?'_act':'')],M=BEAST100_META[k],me=act?M.aw:M.iw,rows=(act?M.ar:M.ir)?.length;
      if(!im?._ok||!(im.naturalWidth*im.naturalHeight>C.min))continue;
      for(const [face,row] of [[0,0],[3,rows-1],[7,4]])for(const z of [1,1.37,2.1])list.push({k,act,im,me,face,row,z,s:bst100Scale(M)*z});
    }
    /* 1 */
    for(const c of list){const a=via(fileCut,c.im,c.me,c.face,c.row,c.s),g=seen,b=via(modCut,c.im,c.me,c.face,c.row,c.s);if(!a||!b){o.rows.push({id:c.k+(c.act?'+':''),none:1});continue}
      const q=cmp(a,b);c.q=q;c.g=g;
      o.rows.push({id:c.k+(c.act?'+':'')+' f'+c.face+' r'+c.row+' z'+c.z,cell:g.cw+'x'+g.ch,to:g.w+'x'+g.h,k:+(g.w/g.cw).toFixed(3),eq:g.w*g.ch===g.h*g.cw,diff:q.diff,over:q.over,max:q.max,edge:q.edge,alpha:q.alpha,box:q.diff?[q.x0,q.y0,q.x1,q.y1]:null})}
    /* 2 */
    const worst=list.filter(c=>c.q&&c.q.diff).sort((x,y)=>y.q.diff-x.q.diff),pick=(worst.length?worst.slice(0,6):list.slice(0,3));
    const sum=q=>({diff:q.diff,over:q.over,max:q.max,edge:q.edge});let f2={diff:0,over:0,max:0,edge:0},c2={diff:0,over:0,max:0,edge:0},e1={diff:0,over:0,max:0,edge:0};
    const add=(t,q)=>{t.diff+=q.diff;t.over+=q.over;t.edge+=q.edge;if(q.max>t.max)t.max=q.max};
    for(const c of list.filter(c=>c.q)){
      add(f2,cmp(via(fileCut,c.im,c.me,c.face,c.row,c.s),via(fileCut,c.im,c.me,c.face,c.row,c.s)));
      add(c2,cmp(via(modCut,c.im,c.me,c.face,c.row,c.s),via(modCut,c.im,c.me,c.face,c.row,c.s)));
      /* the copy against the file, both at the sheet's own size: is the copy exact? */
      const g=c.g,A=tgt(g.cw,g.ch),B=tgt(g.cw,g.ch),l=lo(g.x),t=lo(g.y),W=hi(g.x+g.cw,c.im.naturalWidth)-l,H=hi(g.y+g.ch,c.im.naturalHeight)-t,K=tgt(W,H);
      A.g.drawImage(c.im,g.x,g.y,g.cw,g.ch,0,0,g.cw,g.ch);K.g.drawImage(c.im,l,t,W,H,0,0,W,H);B.g.drawImage(K.c,g.x-l,g.y-t,g.cw,g.ch,0,0,g.cw,g.ch);
      add(e1,cmp(px(A.c),px(B.c)));K.c.width=K.c.height=A.c.width=B.c.width=0;
    }
    o.ctl={fileTwice:f2,copyTwice:c2,copyAtFullSize:e1};
    /* 3 */
    for(const c of pick){const a=via(fileCut,c.im,c.me,c.face,c.row,c.s),g=seen,im=c.im,row={id:c.k+(c.act?'+':'')+' f'+c.face+' r'+c.row+' z'+c.z,module:sum(c.q||cmp(a,via(modCut,c.im,c.me,c.face,c.row,c.s)))};
      const copy=(m,opt)=>{const l=m<0?g.x:Math.max(0,(Math.floor(g.x/16))*16-m),t=m<0?g.y:Math.max(0,(Math.floor(g.y/16))*16-m),
          W=(m<0?g.x+g.cw:Math.min(im.naturalWidth,Math.ceil((g.x+g.cw)/16)*16+m))-l,H=(m<0?g.y+g.ch:Math.min(im.naturalHeight,Math.ceil((g.y+g.ch)/16)*16+m))-t;
        const k=document.createElement('canvas');k.width=W;k.height=H;k.getContext('2d',opt).drawImage(im,l,t,W,H,0,0,W,H);return {k,l,t}};
      const from=(src)=>(G,im2,x,y,cw,ch,w,h)=>G.drawImage(src.k,x-src.l,y-src.t,cw,ch,0,0,w,h);
      const tryIt=(name,mk)=>{try{const s=mk();row[name]=sum(cmp(a,via(from(s),c.im,c.me,c.face,c.row,c.s)));if(s.k.close)s.k.close();else s.k.width=s.k.height=0}catch(e){row[name]='failed: '+String(e&&e.message||e).slice(0,80)}};
      tryIt('noMargin',()=>copy(-1,{willReadFrequently:true}));
      tryIt('margin16',()=>copy(16,{willReadFrequently:true}));
      tryIt('margin64',()=>copy(64,{willReadFrequently:true}));
      tryIt('margin256',()=>copy(256,{willReadFrequently:true}));
      tryIt('notInMemory',()=>copy(16,{}));
      try{const l=lo(g.x),t=lo(g.y),W=hi(g.x+g.cw,im.naturalWidth)-l,H=hi(g.y+g.ch,im.naturalHeight)-t,bm=await createImageBitmap(im,l,t,W,H);
        row.bitmap=sum(cmp(a,via(from({k:bm,l,t}),c.im,c.me,c.face,c.row,c.s)));bm.close()}catch(e){row.bitmap='failed: '+String(e&&e.message||e).slice(0,80)}
      /* the whole sheet as a canvas, where it is small enough (under 24 MiB) */
      if(im.naturalWidth*im.naturalHeight*4<24*2**20)tryIt('wholeSheet',()=>{const k=document.createElement('canvas');k.width=im.naturalWidth;k.height=im.naturalHeight;k.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);return {k,l:0,t:0}});
      o.alt.push(row)}
    /* 4: 312 makes a copy at exp(q/33) of the cell (346 has multiplied the board's ratio in); sizes from a fifth of the cell to the cell itself */
    o.eq=[];const ds=ds103();
    for(const k of Object.keys(BEAST100_META))for(const act of [0,1]){
      const im=BST100.img[k+(act?'_act':'')],M=BEAST100_META[k],me=act?M.aw:M.iw;if(!im?._ok||!(im.naturalWidth*im.naturalHeight>C.min))continue;
      const size=q=>{const sq=Math.exp(q/33);return [Math.max(1,Math.round(me[0]*sq)),Math.max(1,Math.round(me[1]*sq))]},equal=q=>{const [w,h]=size(q);return w*me[1]===h*me[0]};
      const row={id:k+(act?'+':''),cell:me[0]+'x'+me[1],eqN:0,eqDiff:0,eqOver:0,eqMax:0,eqShare:0,nbN:0,nbDiff:0,sizes:[]};
      for(let q=Math.round(Math.log(0.2)*33);q<=0;q++){if(!equal(q))continue;
        const one=(qq)=>{const s=Math.exp(qq/33)/ds,a=via(fileCut,im,me,0,0,s),g=seen,b=via(modCut,im,me,0,0,s);return a&&b?{q:cmp(a,b),g}:null};
        const e=one(q);if(!e)continue;row.eqN++;if(e.q.diff){row.eqDiff++;row.eqOver+=e.q.over;if(e.q.max>row.eqMax)row.eqMax=e.q.max;row.eqShare=Math.max(row.eqShare,+(e.q.diff/e.q.n).toFixed(3))}
        if(row.sizes.length<6)row.sizes.push(e.g.w+'x'+e.g.h+(e.q.diff?'*':''));
        for(const nb of [q-1,q+1])if(nb<=0&&!equal(nb)){const n=one(nb);if(n){row.nbN++;if(n.q.diff)row.nbDiff++}}
      }
      o.eq.push(row)}
    V103C.off=sharpOff;C.on=true;BST100.cc.clear();draw();return o;
  });
  await cx.close();
  const rows=r.rows.filter(x=>!x.none),bad=rows.filter(x=>x.diff),all=rows.reduce((t,x)=>t+(+x.to.split('x')[0])*(+x.to.split('x')[1]),0);
  console.log(`451 on ${r.on} · Safari path ${r.webkitPath} · ${r.ua} · board ratio ${r.ds} · largest sheet ${r.big} MiB`);
  console.log(`cells compared ${rows.length} · with any differing pixel ${bad.length} · pixels ${all} · differ ${bad.reduce((t,x)=>t+x.diff,0)} (${(100*bad.reduce((t,x)=>t+x.diff,0)/all).toFixed(3)} %) · by more than 24: ${bad.reduce((t,x)=>t+x.over,0)} (${(100*bad.reduce((t,x)=>t+x.over,0)/all).toFixed(3)} %) · within 2 px of the cell's border: ${bad.reduce((t,x)=>t+x.edge,0)} · alpha differs: ${bad.reduce((t,x)=>t+x.alpha,0)}`);
  console.log('by scale (scaled size / cell size): '+['<0.25','0.25-0.5','0.5-1','>1'].map((n,i)=>{const f=x=>[x.k<0.25,x.k>=0.25&&x.k<0.5,x.k>=0.5&&x.k<=1,x.k>1][i],a=rows.filter(f),b=a.filter(x=>x.diff);return `${n}: ${b.length} of ${a.length} cells`}).join(' · '));
  console.log(`cells scaled by exactly the same factor in width and height: ${rows.filter(x=>x.eq).length}, of which differ ${rows.filter(x=>x.eq&&x.diff).length} · the other ${rows.filter(x=>!x.eq).length}: differ ${rows.filter(x=>!x.eq&&x.diff).length}`);
  console.log('the cells that differ (at most 24 lines):');
  for(const x of bad.sort((a,b)=>b.diff-a.diff).slice(0,24))console.log(`   ${x.id.padEnd(22)} cell ${x.cell} -> ${x.to} (x${x.k}) · differ ${x.diff} · >24: ${x.over} · max ${x.max} · border ${x.edge} · alpha ${x.alpha} · box ${JSON.stringify(x.box)}`);
  console.log('controls · the file cut twice '+JSON.stringify(r.ctl.fileTwice)+' · the copy twice '+JSON.stringify(r.ctl.copyTwice)+' · the copy against the file at the sheet\'s own size '+JSON.stringify(r.ctl.copyAtFullSize));
  console.log('other routes, each against the cut from the file:');
  for(const x of r.alt)console.log('   '+x.id+' '+Object.entries(x).filter(([k])=>k!=='id').map(([k,v])=>k+' '+(typeof v==='string'?v:`${v.diff}/${v.over}/${v.max}`)).join(' · ')+'   (differ / >24 / max)');
  console.log('every zoom size with equal factors (from a fifth of the cell to the cell itself), facing 0, row 0; * = differs:');
  for(const x of r.eq)console.log(`   ${x.id.padEnd(10)} cell ${x.cell} · sizes with equal factors ${x.eqN}, of which differ ${x.eqDiff} (largest share of a cell ${x.eqShare}, by more than 24: ${x.eqOver} pixels, max ${x.eqMax}) · the sizes beside them ${x.nbN}, of which differ ${x.nbDiff} · ${x.sizes.join(' ')}`);
  const E=r.eq.reduce((t,x)=>({n:t.n+x.eqN,d:t.d+x.eqDiff,nb:t.nb+x.nbN,nd:t.nd+x.nbDiff}),{n:0,d:0,nb:0,nd:0});
  console.log(`together: equal factors ${E.n} sizes, differ ${E.d} · beside them ${E.nb} sizes, differ ${E.nd}`);
  console.log('ERRS '+JSON.stringify(errs));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
