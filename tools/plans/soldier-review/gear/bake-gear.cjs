// Astra's Soldier bake with the body left out: each rigid piece alone, in every pose and facing, whole (no hand or torso in front of it).
// It runs her bake.js as it is, with two lines replaced in memory. Input for reuse.py. Nothing here is art for the game.
//   node bake-gear.cjs <built study folder> <Aulus studio at 35522d4> <raster executable> <out dir>
const fs=require('node:fs'),path=require('node:path');
const [study,studio,raster,out]=process.argv.slice(2).map(p=>path.resolve(p)),PIECES=(process.env.PIECES||'gladius,pugio,helmet,shield').split(',');
let s=fs.readFileSync(path.join(study,'bake.js'),'utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('bake.js changed: '+a.slice(0,60));s=s.replace(a,()=>b)};
rep("const run=spawnSync(raster,['-',join(out,frame),size,ppm,ay,...layers],{\n        env:{...process.env,OMP_NUM_THREADS:'2'},input:mesh,stdio:['pipe','inherit','inherit']});\n      if(run.status!==0)throw run.error||Error('Raster failed on '+frame);",
`for(const piece of ${JSON.stringify(PIECES)}){
        const half=/^greave([LR])$/.exec(piece),real=half?'greaves':piece,want=layers.indexOf(real),u=new Uint8Array(mesh),nv=new Uint32Array(u.buffer,0,2)[0],nf=new Uint32Array(u.buffer,0,2)[1];
        const v=new Float32Array(u.buffer,8,nv*11),f=new Uint32Array(u.buffer,8+nv*44,nf*3),keep=[];
        // one shin at a time: every triangle belongs to the shin it is nearest to in the first pose (the order of the mesh never changes)
        if(half&&!main.side)main.side=(()=>{const shin=sockets[frame].legs.map(m=>{let a=null,low=0;for(let c=0;c<3;c++)for(const g of [1,-1])if(g*m[3*c+1]<low){low=g*m[3*c+1];a=[g*m[3*c],g*m[3*c+1],g*m[3*c+2]]}return {o:m.slice(9),a}});
          const far=(p,q)=>{const d=p.map((x,i)=>x-q.o[i]),t=Math.max(0,Math.min(.45,d[0]*q.a[0]+d[1]*q.a[1]+d[2]*q.a[2]));return Math.hypot(...d.map((x,i)=>x-t*q.a[i]))},side=[];
          for(let k=0;k<nf;k++)if(Math.floor(v[f[3*k]*11+9]/2)===want){const p=[0,1,2].map(i=>v[f[3*k]*11+i]);side.push(far(p,shin[0])<far(p,shin[1])?'L':'R')}
          console.log('greave triangles',side.length,'left',side.filter(x=>x==='L').length);return side})();
        let nth=0;
        for(let k=0;k<nf;k++)if(Math.floor(v[f[3*k]*11+9]/2)===want){if(half&&main.side[nth++]!==half[1])continue;keep.push(f[3*k],f[3*k+1],f[3*k+2])}
        const head=new Uint32Array([nv,keep.length/3]),input=Buffer.concat([Buffer.from(head.buffer),Buffer.from(u.buffer,8,nv*44),Buffer.from(new Uint32Array(keep).buffer),Buffer.from(u.buffer,8+nv*44+nf*12)]);
        const run=spawnSync(raster,['-',join(out,frame+'@'+piece),size,ppm,ay,...layers],{env:{...process.env,OMP_NUM_THREADS:'4'},input,stdio:['pipe','inherit','inherit']});
        if(run.status!==0)throw run.error||Error('Raster failed on '+frame+' '+piece);
        for(const l of layers)if(l!==real)fs.rmSync(join(out,frame+'@'+piece+'-'+l+'.png'),{force:true});
        if(half)fs.renameSync(join(out,frame+'@'+piece+'-greaves.png'),join(out,frame+'@'+piece+'-'+piece+'.png'));
        fs.rmSync(join(out,frame+'@'+piece+'-depth.txt'),{force:true});
      }`);
process.argv=[process.argv[0],path.join(study,'bake.js'),studio,raster,out];
const m=new module.constructor(path.join(study,'bake.js'),module);m.filename=path.join(study,'bake.js');m.paths=module.paths;m._compile(s,m.filename);
