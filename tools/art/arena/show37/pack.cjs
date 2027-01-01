// Assemble pre-rendered game cells and their registration points. A file
// swap keeps existing checkouts intact, including hard-linked worktrees.
'use strict';
const {join,resolve}=require('node:path'),fs=require('node:fs');
const {loadImage,createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
const [tmp,champions]=process.argv.slice(2).map(f=>resolve(f));
const root=resolve(__dirname,'../../../..'),assets=join(root,'assets');
const sheets=join(tmp,'sheets');
const groups=['soldier','hero','veteranus','venatore','royalty','damnatio','slave','amazonia'];
const walk=Array.from({length:8},(_,i)=>'walk'+i);
const parade=['idle0','idle1','lift','flex','hit0','hit1',...walk];
const duel=['atk0','atk1','atk2','atk3','atk4','kneel'];
const names={lion:'leo',bear:'ursa',wolf:'valencia',snake:'glykon',tholo:'tholo',commodus:'commodus',zora:'zora'};
const menu={},city={},crowd={};
const atomic=(file,data)=>{fs.writeFileSync(file+'.new',data);fs.renameSync(file+'.new',file)};
const cache=new Map();
const canvas=(w,h)=>createCanvas(w,h).getContext('2d');
async function load(f){
  if(!cache.has(f))cache.set(f,await loadImage(f));
  return cache.get(f);
}
function crop(im,x,y,w,h){
  const g=canvas(w,h);g.drawImage(im,x,y,w,h,0,0,w,h);return g.canvas;
}
function rect(cv){
  const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data;
  let l=w,t=h,r=0,b=0;
  for(let i=3;i<d.length;i+=4)if(d[i]){
    const x=(i>>2)%w,y=Math.floor((i>>2)/w);
    l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);
  }
  if(l>=r||t>=b)throw Error('Empty cell');
  return [l,t,r,b];
}
const round=x=>Math.round(x*10)/10;
function trim(im,ax,ay,k=1){
  const [l,t,r,b]=rect(im),w=Math.ceil((r-l)*k)+4,h=Math.ceil((b-t)*k)+4;
  const g=canvas(w,h);
  g.imageSmoothingQuality='high';g.drawImage(im,2-l*k,2-t*k,im.width*k,im.height*k);
  return {im:g.canvas,ax:round(2+(ax-l)*k),ay:round(2+(ay-t)*k),w,h};
}
async function save(key,im,quality){
  if(im.width>3072||im.height>2048)throw Error(key+' too large');
  const webp=await sharp(im.toBuffer('image/png')).webp({quality,effort:5}).toBuffer();
  atomic(join(assets,key+'.webp'),webp);
  console.log(key,im.width,im.height,webp.length);
}
async function strip(key,list,meta={}){
  const w=list.reduce((n,c)=>n+c.w+1,-1),h=Math.max(...list.map(c=>c.h)),g=canvas(w,h);
  const m=menu[key]={w,h,c:{},...meta};let x=0;
  for(const {name,im,w,h,ax,ay} of list){
    g.drawImage(im,x,0);m.c[name]=[x,w,h,ax,ay];x+=w+1;
  }
  await save('mm100_'+key,g.canvas,85);
}
function mini(frame){
  const [x,y,r,b]=rect(frame),w=r-x+4,h=b-y+4;
  return {im:crop(frame,x-2,y-2,w,h),ax:114-x,ay:157-y,w,h};
}
async function people(cls){
  // In the line-up reserve headroom for the two tall shafts.
  const k=cls==='slave'||cls==='venatore'?.837:.897;
  for(const [prefix,keys] of [['g_',parade],['d_',duel]]){
    const list=[];
    for(const name of keys){
      const im=await load(join(sheets,cls+'-'+name+'.png'));
      list.push({name,...trim(crop(im,0,0,452,452),226,327,k)});
    }
    await strip(prefix+cls,list,{px:4.714});
  }
  const m=city[cls]={rows:{idle:[],walk:[]}},items=[],fallback={};
  for(const name of ['idle0',...walk]){
    const file=await load(join(sheets,cls+'-'+name+'-city.png'));
    const views=[];
    m.rows[name==='idle0'?'idle':'walk'].push(views);
    for(let i=0;i<8;i++){
      const sprite=mini(crop(file,224*i,0,224,224));
      const cell=[];views.push(cell);items.push({...sprite,cell});
      if(i%2&&['idle0','walk0','walk2','walk4','walk6'].includes(name)){
        const row=name==='idle0'?'stand':'walk'+(+name[4]/2);
        (fallback[row]||=[]).push({...sprite,hx:sprite.ax,hy:sprite.ay-64,kind:'u'});
      }
    }
  }
  if(cls==='hero'||cls==='soldier'){
    m.yard={};
    for(const key of [...duel.slice(0,5),'brace','give']){
      const raw=await load(join(sheets,cls+'-'+key+'-city.png'));
      const cell=[];m.yard[key]=cell;
      items.push({...mini(crop(raw,0,0,224,224)),cell});
    }
  }
  // Only the opaque extents plus a two-pixel guard are decoded. A wide
  // spear should not pad every facing, nor every row of the training pair.
  items.sort((a,b)=>b.h-a.h||b.w-a.w);
  let best;
  for(let limit=216;limit<=852;limit+=12){
    let width=0,height=0;
    const shelves=[],positions=[];
    for(const {w,h} of items){
      let row=shelves.find(r=>r.x+w<=limit);
      if(!row){row={x:0,y:height};shelves.push(row);height+=h+1}
      positions.push([row.x,row.y]);width=Math.max(width,row.x+w);row.x+=w+1;
    }
    if(!best||width*height<best.width*best.height)best={width,height,positions};
  }
  const g=canvas(best.width,best.height);
  items.forEach(({im,w,h,ax,ay,cell},i)=>{
    const [x,y]=best.positions[i];g.drawImage(im,x,y);cell.push(x,y,w,h,ax,ay);
  });
  await save('city107_'+cls,g.canvas,81);
  await crowdSheet('c_'+cls,fallback,43,false);
  cache.clear();
}
async function crowdSheet(key,rows,ppm,mask){
  const width=Math.max(...Object.values(rows).map(row=>row.reduce((x,c)=>x+c.im.width+1,-1)));
  const ht=row=>Math.max(...row.map(c=>c.im.height));
  const height=Object.values(rows).reduce((y,row)=>y+ht(row)+1,-1);
  const mx=mask?width+1:0,g=canvas(width+mx,height);
  const m=crowd[key]={w:width+mx,h:height,mx,ppm,k:{},r:{}};
  let y=0;
  for(const [name,row] of Object.entries(rows)){
    let x=0;m.r[name]=[];m.k[name]=row[0].kind;
    // 321 reverses this physical +45, +135, -135, -45 order on load.
    for(const {im,cloth,ax,ay,hx,hy} of row){
      g.drawImage(im,x,y);
      if(mask)g.drawImage(cloth,x+mx,y);
      m.r[name].push([x,y,im.width,im.height,...[ax,ay,hx,hy].map(round)]);
      x+=im.width+1;
    }
    y+=ht(row)+1;
  }
  await save('crowd100_'+key,g.canvas,81);
}
async function townsfolk(key){
  const rows={},files=join(sheets,key+'-');
  for(const [name,{anchor,head,kind}] of Object.entries(require(files+'anchors.json'))){
    rows[name]=[];
    const frame=await load(files+name+'-city.png'),tint=await load(files+name+'-city-cloth.png');
    for(let i=0;i<4;i++){
      const body=crop(frame,i*224,0,224,224),cloth=crop(tint,i*224,0,224,224);
      body.getContext('2d').drawImage(cloth,0,0);
      const [l,t,r,b]=rect(body),left=l-2,top=t-2,w=r-l+4,h=b-t+4;
      const angle=(2*i+1)*Math.PI/4,s=Math.sin(angle),c=Math.cos(angle);
      const project=([x,y,z])=>[112+62*(c*x+s*z)-left,155+62*(.5*(c*z-s*x)-Math.sqrt(.75)*y)-top];
      const [ax,ay]=project(anchor),[hx,hy]=project(head);
      const g=cloth.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,224,224);
      rows[name].push({im:crop(body,left,top,w,h),cloth:crop(cloth,left,top,w,h),ax,ay,hx,hy,kind});
    }
  }
  await crowdSheet(key,rows,62,true);
  cache.clear();
}
async function fauna(key){
  const name=names[key],isPerson=key==='commodus'||key==='tholo';
  const fauna=join(assets,'fighters',fs.readdirSync(join(assets,'fighters')).find(f=>/^fauna-[0-9a-f]{8}$/.test(f)));
  const table=require(join(fauna,'index.json'));
  const viper=JSON.parse(fs.readFileSync(join(root,'src/board/468-cells.js'),'utf8').split('const Cells468=')[1].split(';')[0]).glykon;
  const px=key==='bear'?2.1952:key==='lion'?2.2866:4.714;
  const list=[],meta={px,k:name};
  const cols=key==='zora'?[]:[['idle','idle0']];
  cols.push(...walk.slice(0,6).map(w=>[w,w]));
  if(key!=='zora')cols.push(['atk0','attack1'],['atk1','attack3']);
  if(key==='commodus')cols.push(['raise','attack1'],['hit','hit1'],['die0','die2'],['die1','die4']);
  for(const [cell,pose] of cols){
    let sprite;
    if(isPerson||key==='zora'){
      const angle=key==='zora'?6:key==='tholo'?1:cell==='raise'||cell==='idle'||cell.startsWith('walk')?0:6;
      const file=await load(join(champions,name+'-'+pose+'.webp'));
      const im=crop(file,416*angle,0,416,416);
      const factor=key==='zora'?1:px/5;
      sprite=trim(im,208,key==='zora'?218:Math.round(416*.64)-14,factor);
      // Computed by the Commodus sculpt, facing the camera.
      if(cell==='raise')meta.tip=[round((165-208)*factor),round((51-252)*factor)];
    }else if(key==='snake'){
      const row=pose==='idle0'?0:pose.startsWith('attack')?7+(+pose.at(-1)):1+(+pose.at(-1));
      const [x,y,w,h,ax,ay]=viper.list[row*8+2];
      sprite=trim(crop(await load(join(assets,'glykon468-01.webp')),x,y,w,h),ax,ay);
    }else{
      const [page,x,y,w,h,ax,ay,u]=table.cells[name][pose][2];
      const f=await load(join(fauna,table.pages[page].file));
      sprite=trim(crop(f,x,y,w,h),ax,ay-u*2.77,px/u);
    }
    // The arena camera uses the middle of a tile. The title sequence
    // needs the near paws/feet on its common stage line instead. Use a
    // fixed registration offset over the entire stride to avoid bobbing.
    const near={lion:13,bear:16,tholo:10,commodus:11,wolf:5}[key]||0;
    sprite.ay=round(sprite.ay+near);
    if(cell==='raise')meta.tip[1]=round(meta.tip[1]-near);
    list.push({name:cell,...sprite});
  }
  await strip(key,list,meta);
  cache.clear();
}
function update(path,identifier,object,keys){
  const file=join(root,path),text=fs.readFileSync(file,'utf8');
  const start=text.indexOf('const '+identifier+'='),end=text.indexOf('/* '+identifier+':END',start);
  if(start<0||end<0)throw Error('Missing '+identifier);
  const rows=Object.keys(object).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(object[k]));
  const json='{\n'+rows.join(',\n')+'\n}';
  const result=keys?JSON.stringify(keys).slice(0,-1)+',"a":'+json+'}':json;
  atomic(file,text.slice(0,start)+'const '+identifier+'='+result+';\n'+text.slice(end));
}
(async()=>{
  for(const cls of groups)await people(cls);
  for(let i=0;i<6;i++)await townsfolk('s'+i);
  for(const key in names)await fauna(key);
  update('src/ui/282-v100menu.js','MM100_META',menu,{v:3,nb:1,h:186,px:4.714});
  update('src/city/402-v107city.js','CITY107_META',city);
  update('src/stands/313-v100crowd.js','CROWD100_META',crowd,{v:2});
})().catch(e=>{console.error(e.stack);process.exitCode=1});
