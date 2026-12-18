// Local art review only. Run with the repo's Playwright installation after build.sh.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { boot } = require('../../../tests/_wait');
const root = path.resolve(__dirname, '../../../..');
const output = path.resolve(process.argv[2] || path.join(__dirname, 'out'));
const human = process.argv.includes('--human');
const quick = process.argv.includes('--quick');

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  // A private origin even when running with PW_HTTP. Serve only the built game and its assets.
  await page.route('**/*', r => {
    const url = new URL(r.request().url());
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (url.origin !== 'http://arena.local' || !(file === path.join(root, 'flavius-arena.html') ||
        file.startsWith(path.join(root, 'assets') + path.sep))) return r.abort();
    return fs.existsSync(file) ? r.fulfill({path:file}) : r.fulfill({status:404});
  });
  await boot(page, {menu:false, seed:false});
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'webdriver',{get:()=>false});
    localStorage.setItem('flavius_firstrun','shown');
  });
  page.on('pageerror', e => console.error(e.message));
  page.on('console', m => { if (m.type()==='error' && /shader|WebGL/.test(m.text())) console.error(m.text()); });
  await page.goto('http://arena.local/flavius-arena.html',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>window.FLAVIUS_READY, null, {timeout:60000});
  await page.evaluate(async()=>{
    for(let i=0;i<6 && CUR_MODAL;i++){ CUR_MODAL.done(null); await new Promise(r=>setTimeout(r,250)); }
    menuHide();
  });
  return page;
}

async function main() {
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch();
  try {
    const page = await open(browser);
    const files=['figure','arms','lighting','head','grip-check'];
    if(human) files.push('fighters','build-human','stance','visage','cuirass','boots','attire');
    for(const file of files.map(n=>n+'.js'))
      await page.addScriptTag({path:path.join(__dirname,file)});
    const data = await page.evaluate(async ({quick,human}) => {
      const stockApi=await t93Load(), api=human?await newHuman(THREE93):stockApi;
      const {B,turn}=api;
      const images={};
      const angles=quick?[0,45,-45,180]:[0,45,90,135,180,-135,-90,-45];
      let mounts,gear,body;
      if(human){
        const T=THREE93;
        body={...checkSkin(api,T),stats:B.stats};
        // Validate skinning on other poses before adding pose-specific gear.
        body.bends=[];
        for(const [name,spec] of [
          ['guard',{p:[0,-73,0],f:{L:[203,124,17],R:[-210,-144,-22]},
            h:{R:[-252,1420,320],L:[233,1316,310]}}],
          ['lunge',{p:[0,-170,31],f:{L:[177,359,9],R:[-187,-342,-24]},
            h:{R:[-122,1233,494],L:[300,991,244]}}]
        ]){
          api.setPose(api.specPose(spec));
          turn.updateMatrixWorld(true);
          body.bends.push({name,...checkSkin(api,T)});
        }
        aulusStance(api);
        const kilt=trainingKit(T,api);
        humanLights(T,api);
        const off=[];
        B.group.traverseVisible(m=>{
          if(m.isMesh && m!==B.body && m.name!=='Aulus portrait' && m.parent!==kilt) off.push(m);
        });
        off.forEach(m=>m.visible=false);
        const study=aulusInspection(T,api,quick);
        for(const yaw of angles) images['body'+yaw]=study.view(yaw);
        study.dispose();
        kilt.removeFromParent();
        off.forEach(m=>m.visible=true);
        const pad=.063;
        mounts=aulusArms(T,api,.107,pad);
        checkMount(T,api,'R',mounts.axe,80);
        body.axe=checkAxe(T,api,mounts.axe,'R');
        body.shield=checkSol(T,api,mounts.shield,pad);
        aulusCuirass(T,api);
        aulusBoots(T,api);
        body.clothAdjustments=attire(T,api,mounts.shield,pad);
        finishBronze(T,mounts);
      }else{
        const stock=CLASSES.soldier;
        const kit=an100GearOf(stock.armor,stock.R,stock.L);
        api.apply({look:{...AN100_LOOK.soldier,cloth:CLOTH100.soldier},gear:kit,pose:api.standFor(kit)});
        // Same camera and anchor for the two Studio figures. Keep the stock lighting.
        if(!quick) for(const yaw of angles) images['stock'+yaw]=api.hero({
          w:640,h:781,span:2.58,cy:.87,el:12.17,yaw,outlinePx:1.1
        }).toDataURL();
        const design={name:'Vesper',art:{type:'axe'}};
        const chr={R:design.art.type,L:'achilles',portrait:{hs:'curly',bs:'full',skin:'#c1845b',hair:'#301c17'},color:'#a61917',
          arm:{belt:true,chest:'musculata',legL:'greaves'}};
        const {look,gear:kitGear}=t93Parts(chr);
        gear=kitGear;
        api.apply({look,gear,pose:api.standFor(gear)});
        aulusDress(THREE93,api);
        mounts=aulusArms(THREE93,api);
        aulusHead(THREE93,api);
      }
      aulusPatina(api,human);
      turn.updateMatrixWorld(true);
      const info={body,held:api.holds(),pose:api.pose(),gear,scale:B.group.scale.x,angles,
        wrists:api.wrists(),triangles:0,ankles:[],mounted:{},cached:!!(api.bodyBaked&&api.baked)};
      for(const side of ['L','R']){
        const a=B.rig.bones['a'+side].getWorldPosition(new THREE93.Vector3());
        info.ankles.push(a.toArray().map(v=>+v.toFixed(4)));
      }
      for(const [key,m] of Object.entries(mounts)) info.mounted[key]=m.parent.name;
      turn.traverseVisible(m=>{if(m.isMesh) info.triangles+=(m.geometry.index||m.geometry.attributes.position).count/3;});
      const studio=aulusInspection(THREE93,api,quick);
      for(const yaw of angles) images['view'+yaw]=studio.view(yaw);
      if(human){
        images.cover=studio.view(10);
        for(const yaw of [-45,0,39,79]){
          images['edge'+yaw]=studio.view(yaw,{target:mounts.axe,offset:[.01,.20,0],radius:.43});
          images['fist'+yaw]=studio.view(yaw,{target:mounts.axe,offset:[0,.015,0],radius:.194});
        }
        for(const yaw of [0,10,-30,45]) images['face'+yaw]=studio.view(yaw,'face');
      }
      studio.dispose();
      const pxmm=2*3.143;
      const {canvas,meta,tile,ms}=api.sheet({pxmm,ss:2});
      images.sheet=canvas.toDataURL();
      const g=canvas.getContext('2d');
      const [w,h]=meta;
      const margins=[];
      for(let i=0;i<8;i++){
        const a=g.getImageData(i*w,0,w,h).data;
        let x0=w,y0=h,x1=0,y1=0;
        for(let p=0;p<w*h;p++) if(a[p*4+3]>8) {
          const x=p%w,y=Math.floor(p/w);
          x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
        }
        margins.push([x0,w-1-x1,y0,h-1-y1]);
      }
      Object.assign(info,{meta,tile,ms,pxmm,margins});
      return {info,images};
    },{quick,human});
    for(const [name,url] of Object.entries(data.images))
      fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
    const info=data.info;
    console.log(JSON.stringify(info));
    fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(info,null,2));
    assert.deepEqual(info.held,{R:'axe',L:'shield'});
    assert.deepEqual(info.mounted,{axe:'wrist_R',shield:'wrist_L'});
    assert.equal(info.scale,1);
    assert(info.tile.half<=info.tile.limH && info.tile.below<=info.tile.limD, 'Figure extends past its cell');
    for(const wrist of Object.values(info.wrists)) assert(Math.abs(wrist.flex)<=15 && Math.abs(wrist.dev)<=10);
    assert.equal(info.cached,!human);
    if(human)assert(info.body.vertices>0 && !info.body.stats.baked);
    assert(info.ankles.every(([x,y,z])=>Math.abs(y-.095)<.002 && Math.hypot(x,z)<.55));
    assert(info.margins.every(cell=>cell.every(n=>n>=1)&&cell[0]+cell[1]<info.meta[0]*.6));
    if(!quick){
      const {compareBoard}=require('./board');
      const board=await open(browser);
      info.board=await compareBoard(board,{url:data.images.sheet,meta:info.meta,pxmm:info.pxmm},output);
      assert.equal(info.board.length,4);
    }
    fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(info,null,2));
    if(!quick) require('./pack')(output,human);
  } finally {await browser.close();}
}
if(require.main===module) main().catch(e=>{ console.error(e); process.exitCode=1; });
module.exports={open};
