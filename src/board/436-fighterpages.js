// Shared by the offline packager and the browser. A cell is identified by
// fighter, pose key and facing. Never use a seat number as an asset key.
const FighterPages=(()=>{
  const FIGHTERS=[
    {id:'aulus',weapon:'axe',shield:'thracian',style:'axe',recovery:{attack:1.38,block:1.14,hit:1.55}},
    {id:'cassius',weapon:'gladius',shield:'achilles',style:'sword',recovery:{attack:1.16,block:1.31,hit:1.48}}
  ];
  function fighterClips(fighter,opponent){
    const cycle=(count,fn)=>Array.from({length:count},(_,i)=>fn(i));
    const loop=(key,n)=>[0,...cycle(n-2,i=>key+(i+1)),0];
    // The 72-frame pair in duel.js defines both halves of each contact.
    // Sample the same timeline for a cut and its corresponding block.
    const strikes={
      axe:[0,11,15,17,18,19,20,21,22,24,27,29,31,33,0],
      sword:[0,42,45,47,49,51,52,53,54,56,59,61,63,66,0]
    };
    return {
      idle:[0],launch:[0,...cycle(5,i=>'l'+(i+1))],walk:cycle(8,i=>'w'+i),
      plant:[...cycle(7,i=>'p'+i),0],stop:[...cycle(7,i=>'s'+i),0],
      stance:loop('g',11),attack:strikes[fighter.style],block:strikes[opponent.style],hit:loop('h',8)
    };
  }

  for(const p of FIGHTERS){
    if(!/^[a-z][a-z0-9]*$/.test(p.id)||FIGHTERS.filter(f=>f.id===p.id).length!==1)
      throw Error('Invalid fighter ID '+p.id);

    p.contact=6;
    p.clips=fighterClips(p,FIGHTERS.find(other=>other!==p));
  }
  // The legacy two-actor bundles remain immutable. The eight printed classes
  // have one versioned folder each (tools/fighter-packs.js names it after its
  // content), with the attack and response keys of their studio rig.
  const cast=[
    {id:'decimus',pack:'decimus-0828553e',cls:'soldier',weapon:'gladius',rig:'cassius'},
    {id:'tullia',pack:'tullia-d041e939',cls:'amazonia',weapon:'axe',rig:'aulus'},
    {id:'don',pack:'don-3d65349a',cls:'slave',weapon:'trident',rig:'cassius'},
    {id:'varinius',pack:'varinius-8396b746',cls:'royalty',weapon:'pugio',rig:'cassius'},
    {id:'thraex',pack:'thraex-e16f2226',cls:'hero',weapon:'sica',shield:'thracian',rig:'cassius'},
    {id:'cato',pack:'cato-056e8705',cls:'veteranus',weapon:'rudis',rig:'cassius'},
    {id:'trajan',pack:'trajan-20c0ff5e',cls:'venatore',weapon:'hasta',rig:'cassius'},
    {id:'damnatio',pack:'damnatio-0fd26ac3',cls:'damnatio',weapon:'sling',rig:'cassius'}
  ].map(f=>({...FIGHTERS.find(r=>r.id===f.rig),shield:null,...f}));
  // Each art pass owns only its own pages. The newest index carries
  // forward every unchanged entry for a single fetch on a cold board.
  const fauna={id:'fauna',pack:'fauna-bec0920f',
    keys:['leo','leaena','ursa','brutum','valencia','moechus']};
  const champions={id:'champions',pack:'champions-92b21dc1',keys:['tholo','commodus','zora']};
  const wounds={id:'wounds',pack:'wounds-1f0b7404'};
  const limits={standard:10,enhanced:20,ultra:36};
  // Separate from the selectable human quality tiers.
  const wildLimit=14*1024*1024;
  const group={idle:'idle',launch:'stride',walk:'stride',plant:'stride',stop:'stride',
    attack:'attack',block:'block',stance:'recover',hit:'recover'};
  function pageName(id,clip,angle){
    return id+'-'+group[clip]+(clip==='idle'?'':'-'+angle);
  }
  function validate(name,tier,profiles){
    if(!Object.hasOwn(limits,name)||!tier?.cells||!tier.pages)throw Error('Unknown fighter quality');
    const files=new Set();
    let pinned=0,largest=0;
    for(const {id,clips} of profiles){
      for(const [clip,keys] of Object.entries(clips))for(const key of keys){
        const faces=tier.cells[id]?.[key];
        if(!Array.isArray(faces)||faces.length!==8)throw Error('Missing '+id+' pose '+key);
        for(const [i,face] of faces.entries()){
          if(!Array.isArray(face)||face.length!==8)throw Error('Invalid fighter cell');
          const [page,x,y,w,h,ax,ay,unit]=face,info=tier.pages[page];
          const expected=pageName(id,key===0?'idle':clip,i);
          if(page!==expected||info?.file!==name+'-'+expected+'.webp')throw Error('Wrong page for '+id+' '+clip);
          if(![x,y,w,h,info.w,info.h].every(Number.isInteger)||x<0||y<0||w<=0||h<=0||
             x+w>info.w||y+h>info.h||info.w>2048||info.h>2048||!(unit>0)||![unit,ax,ay].every(Number.isFinite))
            throw Error('Invalid cell bounds in '+page);
          if(!files.has(info.file)){
            const size=4*info.w*info.h;
            if(page.endsWith('-idle'))pinned+=size;
            else largest=Math.max(largest,size);
            files.add(info.file);
          }
        }
      }
    }
    // A page must be able to load even when every idle page is pinned.
    if(pinned+largest>limits[name]*1024*1024)throw Error('Fighter pages exceed '+name+' cache');
    return files;
  }

  // The budget applies to the union of the current roster, including any
  // changed-hand bodies. Never pin so much that a moving page cannot load.
  function checkBudget(name,pages,guards){
    let pinned=0,largest=0;
    for(const [key,page] of Object.entries(pages)){
      const bytes=4*page.w*page.h;
      if(key.endsWith('-idle'))pinned+=bytes;else largest=Math.max(largest,bytes);
    }
    const cap=limits[name]*1024*1024;
    if(pinned+largest>cap&&pinned<=cap&&typeof guards==='function'){
      const idle=Object.entries(pages).filter(([key])=>key.endsWith('-idle'))
        .map(([,p])=>4*p.w*p.h).sort((a,b)=>b-a);
      // At most eight occupied seats plus room for one incoming kit.
      if(idle.slice(0,9).reduce((n,b)=>n+b,0)+largest<=cap)return;
    }
    if(pinned+largest>cap)throw Error('Combined actor pages exceed '+name+' cache');
  }
  function single(name,profile,data){
    const files=validate(name,data,[profile]);
    if(Object.keys(data.pages).length!==files.size||Object.keys(data.cells).length!==1)
      throw Error('Unexpected cast pages for '+profile.id);
  }
  function withCast(name,tier,profile,data){
    single(name,profile,data);
    const pages={...tier.pages};
    for(const [key,page] of Object.entries(data.pages))pages[key]={...page,cast:true,bare:false,pack:profile.pack};
    checkBudget(name,pages,tier.guards);
    return {...tier,pages,cells:{...tier.cells,[profile.id]:data.cells[profile.id]}};
  }

  // Shared resolution for changed hands. Prefix keys to keep the original
  // kit available immediately when a fighter recovers a dropped weapon.
  function withHands(name,tier,bodies,sockets,profile){
    if(profile)single('enhanced',profile,bodies);
    else validate('enhanced',bodies,FIGHTERS);
    const pages={...tier.pages},cells={...tier.hands?.cells};
    for(const [key,page] of Object.entries(bodies.pages))pages['bare-'+key]={...page,bare:true,cast:!!profile,pack:profile?.pack};
    checkBudget(name,pages,tier.guards);
    const mounts={...tier.hands?.sockets};
    for(const {id,clips} of profile?[profile]:FIGHTERS){
      const frames=cells[id]={};
      mounts[id]=sockets[id];
      for(const frame of new Set(Object.values(clips).flat())){
        const pose=sockets[id]?.[frame];
        for(const key of ['R','L','shield']){
          const m=pose?.[key];
          if(!Array.isArray(m)||m.length!==12||!m.every(n=>Number.isFinite(n)&&Math.abs(n)<5))
            throw Error('Invalid hand mount '+id+' '+frame);
        }
        frames[frame]=bodies.cells[id][frame].map(([key,...rect])=>['bare-'+key,...rect]);
      }
    }
    return {...tier,pages,hands:{cells,sockets:mounts}};
  }

  // Explicitly release decoded pages on eviction. Reserve space before
  // starting a decode, including in-flight pages in the same byte budget.
  function cache(name,tier,decode){
    const limit=name==='wild'?wildLimit:limits[name]*1024*1024;
    const live=new Map(), pending=new Map(), queue=[], retry=new Map();
    const controller=new AbortController();
    let bytes=0,peak=0,reserved=0,active=0,closed=false,evictions=0,errors=0,requests=0;
    const release=image=>image?.close?.();
    function get(key,touch=true){
      const item=live.get(key);
      if(!item)return null;
      if(touch){
        live.delete(key);
        live.set(key,item);
      }
      return item.image;
    }
    function reserve(size){
      if(size>limit)throw Error('Oversize fighter page');
      for(const [key,item] of live){
        if(bytes+reserved+size<=limit)break;
        if(item.pinned)continue;
        live.delete(key);
        bytes-=item.size;
        evictions++;
        release(item.image);
      }
      // Wait for in-flight decodes. Only if a single page still cannot
      // fit may we release a guard that nobody on the board is wearing.
      if(!reserved&&bytes+size>limit&&tier.guards){
        const inUse=tier.guards();
        for(const [key,item] of live){
          if(bytes+size<=limit)break;
          if(inUse.has(key))continue;
          live.delete(key);
          bytes-=item.size;
          evictions++;
          release(item.image);
        }
      }
      if(bytes+reserved+size>limit)return false;
      reserved+=size;
      peak=Math.max(peak,bytes+reserved);
      return true;
    }
    async function run(task){
      const {key,size}=task;
      let image;
      try{
        requests++;
        image=await decode(tier.pages[key],controller.signal);
        if(closed){release(image);return}
        live.set(key,{image,size,pinned:task.pinned});
        bytes+=size;
        retry.delete(key);
        task.resolve(image);
      }catch(error){
        if(!closed){
          errors++;
          retry.set(key,Date.now()+3000);
          task.reject(error);
        }
      }finally{
        pending.delete(key);
        reserved-=size;
        active--;
        pump();
      }
    }
    function pump(){
      while(!closed&&active<2&&queue.length){
        const task=queue[0];
        if(!reserve(task.size))return;
        queue.shift();
        active++;
        run(task);
      }
    }
    function request(key,urgent=false){
      if(closed)return Promise.resolve(null);
      const image=get(key);
      if(image)return Promise.resolve(image);
      if(retry.get(key)>Date.now())return Promise.resolve(null);
      const existing=pending.get(key);
      if(existing){
        const i=queue.indexOf(existing);
        if(urgent&&i>0)queue.unshift(queue.splice(i,1)[0]);
        return existing.promise;
      }
      const info=tier.pages[key],task={key,size:4*info.w*info.h,pinned:key.endsWith(name==='wild'?'-rest':'-idle')};
      task.promise=new Promise((resolve,reject)=>Object.assign(task,{resolve,reject}));
      pending.set(key,task);
      if(urgent)queue.unshift(task);else queue.push(task);
      pump();
      return task.promise;
    }
    function dispose(){
      closed=true;
      controller.abort();
      queue.length=0;
      for(const task of pending.values())task.resolve(null);
      pending.clear();
      for(const item of live.values())release(item.image);
      live.clear();
      bytes=0;
    }
    const stats=()=>({quality:name,bytes,peak,limit,reserved,pages:live.size,pending:pending.size,
      evictions,errors,requests});
    return {get,request,dispose,stats,tier,signal:controller.signal};
  }
  return {validate,withHands,withCast,cast,fauna,champions,wounds,limits,wildLimit,cache,pageName,profiles:FIGHTERS};
})();
if(typeof module!=='undefined'&&module.exports && typeof window==='undefined')module.exports=FighterPages;
