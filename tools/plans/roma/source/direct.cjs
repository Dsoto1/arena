const vm=require('vm'),fs=require('fs'),path=require('path'),{spawnSync}=require('node:child_process'),sharp=require('sharp');
const {createCanvas}=require('@napi-rs/canvas');
const {T}=process.env, root=path.resolve(T,'../../../..');
const ink=(s,f)=>vm.runInThisContext(s,{filename:f||'script.js'});
const source=(file)=>ink(fs.readFileSync(file,'utf8'),file);
globalThis.window=globalThis;globalThis.document={createElement(){return createCanvas(256,256)}};

const ppm=139,w=600,h=w,ay=450;
const plans={attack2:21,idle:16,attack:21,block:21,hit:11,walk:12,catch:13,taunt:15,launch:6,stop:8};
const mode=process.argv[2]||'check',pos=process.argv[3];

(async()=>{
const start=performance.now();
for(const f of ['three93','tok93'])source(path.join(root,'assets',f+'.js'));
const game=fs.readFileSync(path.join(root,'src/board/311-v100anim.js'),'utf8');
ink(game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END')));
for(const f of ['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','motion','match-mesh','match-walk','match-stride','match-cape'])source(path.join(T,f+'.js'));
source(path.join(__dirname,'poses.js'));
globalThis.duel=await arenaDuel(THREE93);
console.log('ready',performance.now()-start);
   const hit=([x,y,z],side)=>xyzXY(new THREE93.Vector3(x+(side?-1:1)*.5/DUEL.scale,y,z));
   const imp={spacing:1/(DUEL.scale*unit),attack:[hit(duel.pose(20).cut.at,0),hit(duel.pose(52).counter.at,1)]};
   fs.writeFileSync('imp.json',JSON.stringify(imp));
   fs.mkdirSync('frames',{recursive:true});
   const reports=[];
   for(const side of [0,1])for(const [name,n] of Object.entries(plans)){
     if(pos&&!pos.split(',').includes(name))continue;
     const dat=[];
     for(let i=0;i<n;i++){
       const file='frames/'+side+'-'+name+'-'+i+'.png';
       const exportMesh=mode==='all';
       let point,stats,mesh;
       try{({point,stats,mesh}=await frameAct({name,i,n,side,exportMesh}))}
       catch(e){throw Error([side,name,i].join(':')+' '+e.message)}
       if(mode==='check'&&i===Math.floor(n/2))console.log(name,side,JSON.stringify(point));
       const rhs=Object.values(stats.wrists);
       if(!stats.elbow||stats.clash>.015||rhs.some(w=>Math.abs(w.flex)>15.1||Math.abs(w.dev)>10.1)||stats.cloth<.01||Math.abs(Math.min(...point.feet.map(v=>v[2])))>.003)throw Error('Failed geometry checks for '+[side,name,i].join('/')+' '+JSON.stringify({...stats,feet:point.feet}));
       reports.push({name,i,side,...stats});
       if(exportMesh){
         const cmd=spawnSync('./raster',[w,ppm,ay],{input:mesh,maxBuffer:8*1024*1024});
         mesh=null;
         if(cmd.status!==0)throw Error(name+' '+i+' '+cmd.stderr);
         const img=sharp(cmd.stdout,{raw:{width:w,height:h,channels:4}});const info=await img.trim({threshold:0}).png({compressionLevel:2}).toFile(file);
         const {trimOffsetLeft:l,trimOffsetTop:t,width,height}=info;
         dat[i]={file,w:width,h:height,ax:w/2+l,ay:ay+t,unit:unit*ppm,...point};
         console.log('rendered',side,name,i,width,height,dat[i].ax,dat[i].ay);
       }
     }
     if(mode!=='check')fs.writeFileSync('frames/'+side+'-'+name+'.json',JSON.stringify(dat));
   }
   fs.writeFileSync('report.json',JSON.stringify(reports));
})().catch(e=>{console.error(e);process.exitCode=1})
