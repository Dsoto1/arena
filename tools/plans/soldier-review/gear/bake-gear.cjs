// Astra's Soldier bake with the body left out: each rigid piece alone, in every pose and facing, whole (no hand or torso in front of it).
// It runs her bake.js as it is, with two lines replaced in memory. Input for reuse.py. Nothing here is art for the game.
//   node bake-gear.cjs <built study folder> <Aulus studio at 35522d4> <raster executable> <out dir>
const fs=require('node:fs'),path=require('node:path');
const [study,studio,raster,out]=process.argv.slice(2).map(p=>path.resolve(p)),PIECES=(process.env.PIECES||'gladius,pugio,helmet,shield').split(',');
let s=fs.readFileSync(path.join(study,'bake.js'),'utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('bake.js changed: '+a.slice(0,60));s=s.replace(a,()=>b)};
rep("const run=spawnSync(raster,['-',join(out,frame),size,ppm,ay,...layers],{\n        env:{...process.env,OMP_NUM_THREADS:'2'},input:mesh,stdio:['pipe','inherit','inherit']});\n      if(run.status!==0)throw run.error||Error('Raster failed on '+frame);",
`for(const piece of ${JSON.stringify(PIECES)}){
        const want=layers.indexOf(piece),u=new Uint8Array(mesh),nv=new Uint32Array(u.buffer,0,2)[0],nf=new Uint32Array(u.buffer,0,2)[1];
        const v=new Float32Array(u.buffer,8,nv*11),f=new Uint32Array(u.buffer,8+nv*44,nf*3),keep=[];
        for(let k=0;k<nf;k++)if(Math.floor(v[f[3*k]*11+9]/2)===want)keep.push(f[3*k],f[3*k+1],f[3*k+2]);
        const head=new Uint32Array([nv,keep.length/3]),input=Buffer.concat([Buffer.from(head.buffer),Buffer.from(u.buffer,8,nv*44),Buffer.from(new Uint32Array(keep).buffer),Buffer.from(u.buffer,8+nv*44+nf*12)]);
        const run=spawnSync(raster,['-',join(out,frame+'@'+piece),size,ppm,ay,...layers],{env:{...process.env,OMP_NUM_THREADS:'4'},input,stdio:['pipe','inherit','inherit']});
        if(run.status!==0)throw run.error||Error('Raster failed on '+frame+' '+piece);
        for(const l of layers)if(l!==piece)fs.rmSync(join(out,frame+'@'+piece+'-'+l+'.png'),{force:true});
        fs.rmSync(join(out,frame+'@'+piece+'-depth.txt'),{force:true});
      }`);
process.argv=[process.argv[0],path.join(study,'bake.js'),studio,raster,out];
const m=new module.constructor(path.join(study,'bake.js'),module);m.filename=path.join(study,'bake.js');m.paths=module.paths;m._compile(s,m.filename);
