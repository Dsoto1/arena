/* Changed hands: the same printed fighter with nothing, a borrowed, a second or his own weapon and shield, for three pairs of the cast
   (Astra's cast-hands, 28 Dec 2026). */
const {chromium,engine}=require('./_browser');
const assert = require('node:assert/strict'), path = require('node:path');
const root = path.resolve(__dirname,'../..');
const T = require('./_wait'), serve = require('../perf95/serve');
const file=path.resolve(process.argv[2]||'flavius-arena.html');
let damnatio,trajan,cato,player,opponent;
const hunter=['venatore','hasta',null,'trajan',false];
function pair(name){
  damnatio=name==='damnatio';trajan=damnatio||name==='trajan';cato=trajan||name==='cato';
  player=damnatio?['damnatio','sling',null,'damnatio',false]:trajan?hunter:['hero','sica','thracian','thraex',false];
  opponent=damnatio?hunter:cato?['veteranus','rudis',null,'cato',false]:['royalty','pugio',null,'varinius',false];
}

async function run(){
  const url = await serve(file);
  assert(url.startsWith('http://127.0.0.1:'));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:1050,height:770},serviceWorkers:'block'});
    const errors=[], files=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*', r=>{
      const u=new URL(r.request().url());
      if (u.origin!==new URL(url).origin||r.request().method()!=='GET') return r.abort();
      if (u.pathname.includes('/fighters/')) files.push(u.pathname);
      return r.continue();
    });
    page.setDefaultTimeout(90000);
    await T.boot(page,{seed:439});
    await page.goto(url,{timeout:150000});
    await T.ready(page,90000);
    const prior=await page.evaluate(async()=>{
      while(CUR_MODAL){CUR_MODAL.done(null);await __W.frames(2)}
      window.snapshot=()=>[localStorage.getItem(MSAVE_KEY('auto')),localStorage.getItem(MSAVE_KEY('table')),
        localStorage.getItem(R102.KEY),localStorage.getItem('flavius_seedOpen'),JSON.stringify(CUSTOM.chars)];
      SETTINGS.briefing=SETTINGS.rulePops=false;
      menuShow();playNowMenu();return snapshot();
    });
    await page.locator('#mBtns button').filter({hasText:'Aulus vs Cassius'}).click();
    await page.selectOption('#duel439cpu',opponent[0]);
    await page.selectOption('#mBody #fighterDetail','enhanced');
    await page.locator('#mBtns button').filter({hasText:damnatio?'Damnatio':trajan?'Trajan':'Thraex'}).click();
    await page.waitForFunction(()=>DUEL439.active()&&humanTurn()&&!S.busy&&!CUR_MODAL&&
      ['choice','action'].includes(S.phase)&&!Fitted437.stats().loading&&!Fitted437.stats().pending);
    const start=await page.evaluate(()=>{
      draw();return S.players.map(p=>[p.cls,p.wR?.key,p.wL?.key??null,Fitted437.sample(p)?.role,Fitted437.sample(p)?.changed]);
    });
    assert.deepEqual(start,[player,opponent]);
    // The resting set may be fetched ahead (462), never the hands' own attacks and walks.
    assert(!files.some(x=>x.includes('/grips1/')&&!/(-enhanced|-sockets)\.json$|-idle\.webp$/.test(x)),'changed hands loaded at stock');
    const rows=await page.evaluate(async trajan=>{
      const initial=S.players.map(p=>[p.wR,p.wL]),paint=Hand446.paint,rows=[];
      const painted=new Set();
      try {
        S.players[0].wR=null;S.players[1].wR=null;draw();
        if(!await __W.until(()=>S.players.every(p=>an100SrcFor(p,tokenForP(p))?.body),'hands ready',60000))throw Error('cold hands');
        S.players.forEach((p,i)=>[p.wR,p.wL]=initial[i]);
        Hand446.paint=function(g,socket,face,key,hand,role){
          painted.add(role+'/'+hand+'/'+key);return paint.apply(this,arguments);
        };
        for(const [i,p] of S.players.entries()){
          const [r,l]=initial[i],other=initial[1-i];
          // Two unshielded starters would otherwise repeat empty and
          // stock hands. Exercise a second shield and an off-hand weapon.
          const first=trajan?[[r,mkW('thracian')],[null,mkW('scutum')],[null,null],[null,r],[mkW('gladius'),r]]:
            [[r,null],[null,l],[null,null],[null,r],[l,r]];
          for(const [right,left] of [...first,other,
              [mkW('gladius'),mkW('achilles')],[mkW('axe'),mkW('thracian')],[r,mkW('scutum')],[r,l]]){
            p.wR=right;p.wL=left;painted.clear();draw();
            const {role,changed}=Fitted437.sample(p);
            rows.push({i,right:right?.key??null,left:left?.key??null,role,changed,painted:[...painted].sort()});
          }
        }
      }finally{
        Hand446.paint=paint;S.players.forEach((p,i)=>[p.wR,p.wL]=initial[i]);draw();
      }
      return rows;
    },trajan);
    assert.equal(rows.length,20);
    for(const {i,right,left,role,changed,painted} of rows){
      const [,r,l,expected]=start[i];
      assert.equal(role,expected);
      assert.equal(changed,right!==r||left!==l);
      // Trajan's right-hand spear and Damnatio's right-hand sling have
      // dedicated painters. Borrowed and left-hand variants still use 446.
      const gear=[left&&role+'/L/'+left,right&&role+'/R/'+right];
      assert.deepEqual(painted,changed?gear.filter(k=>k&&k!=='trajan/R/hasta'&&k!=='damnatio/R/sling'):[]);
    }
    for(const role of [opponent[3],player[3]])for(const name of [role+'-enhanced.json',role+'-sockets.json','enhanced-'+role+'-idle.webp']){
      assert.equal(files.filter(f=>f.endsWith('/grips1/'+name)).length,1,name);
    }
    // Render with explicit screen-facing weapon planes to check the exact
    // item's silhouette independently of the game camera and lighting.
    const item=await page.evaluate(({cato,damnatio})=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
      const g=canvas.getContext('2d',{willReadFrequently:true}),m=[1,0,0,0,1,0,0,0,1,0,0,0];
      function pixels(role,key,hand='R'){
        g.clearRect(0,0,512,512);
        const shield=key==='scutum'||key==='thracian',y=shield?330:key==='sling'?300:468;
        const unit=key==='hasta'?590:770;
        for(const front of [false,true])Hand446.paint(g,{L:m,R:m,shield:m},0,key,shield?'L':hand,role,256,y,unit,front);
        const data=g.getImageData(0,0,512,512).data;
        let green=0,red=0,xTip=0,yTip=512,n=0;
        for(let i=0;i<data.length;i+=4){
          if(data[i+3]<160)continue;
          n++;
          if(data[i+1]>data[i]*1.6&&data[i+1]>data[i+2]*1.15)green++;
          if(data[i]>data[i+1]*1.6)red++;
          const y=Math.floor(i/2048);
          if(y<yTip){yTip=y;xTip=i/4%512}
        }
        return {n,green,red,xTip,yTip};
      }
      // A borrowed weapon should also render in its original owner's
      // off hand. The special right-hand painter stays out of this path.
      if(damnatio)return {
        sling:pixels('trajan','sling'),leftSling:pixels('damnatio','sling','L'),
        spear:pixels('damnatio','hasta'),leftSpear:pixels('trajan','hasta','L')
      };
      const rival=cato?'cato':'varinius',key=cato?'rudis':'pugio';
      const generic=pixels(rival,'thracian'),hero=pixels('thraex','thracian'),
        retained=pixels('thraex','sica'),swapped=pixels(rival,'sica');
      return {generic,hero,retained,swapped,[key]:pixels(rival,key),normal:pixels('thraex',key),
        genericAfter:pixels(rival,'thracian'),upgrade:pixels('thraex','scutum')};
    },{cato,damnatio});
    if(damnatio){
      assert.deepEqual(item.sling,item.leftSling);
      assert.deepEqual(item.spear,item.leftSpear);
      // Both objects use a screen-facing test socket. The hanging sling
      // begins below its fist, the spear point ends well above it.
      assert(item.sling.n>250&&item.sling.yTip>232&&item.sling.yTip<280,JSON.stringify(item));
      assert(item.spear.n>500&&item.spear.yTip>5&&item.spear.yTip<100,JSON.stringify(item));
    }else{
      assert(item.hero.green>item.hero.n*.3&&item.generic.green<item.generic.n*.1&&item.upgrade.red>item.upgrade.n*.3,JSON.stringify(item));
      assert.deepEqual(item.genericAfter,item.generic);
      assert(item.retained.xTip>320&&item.swapped.xTip<255,JSON.stringify(item));
      assert(item.normal.yTip-item[opponent[1]].yTip>45,JSON.stringify(item));
      if(cato){
        // The printed wood blade reaches 733 mm from the fist. A generic
        // rudis ends at 570 mm even when it is painted after Cato's.
        const y=mm=>468-770*26/(1.85*25.4)*Math.sqrt(.75)*(mm/1000+3.2*1.85/32.5);
        assert(Math.abs(item.rudis.yTip-y(733))<5,JSON.stringify(item.rudis));
        assert(Math.abs(item.normal.yTip-y(570))<5,JSON.stringify(item.normal));
      }
    }
    const stats=await page.evaluate(()=>Fitted437.stats());
    assert(stats.peak<=stats.limit&&!stats.errors&&!stats.failures,JSON.stringify(stats));
    await page.evaluate(()=>{menuAsk()});
    await page.waitForFunction(()=>!E94T.live&&!E94T.snap&&!document.querySelector('#mainMenu').hidden);
    assert.deepEqual(await page.evaluate(()=>snapshot()),prior);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine,version:browser.version(),start,rows,item,stats}));
  } finally { await browser.close() }
}
(async()=>{for(const name of ['damnatio','trajan','cato']){pair(name);await run()}})().catch(e=>{console.error(e);process.exitCode=1});
