// Shared by the offline packager and the browser. A cell is identified by
// fighter, pose key and facing. Never use a seat number as an asset key.
const FighterPages=(()=>{
  const limits={standard:10,enhanced:20,ultra:36};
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

  // Explicitly release decoded pages on eviction. Reserve space before
  // starting a decode, including in-flight pages in the same byte budget.
  function cache(name,tier,decode){
    const limit=limits[name]*1024*1024, live=new Map(), pending=new Map(), queue=[], retry=new Map();
    const controller=new AbortController();
    let bytes=0,peak=0,reserved=0,active=0,closed=false,evictions=0,errors=0,requests=0;
    const release=image=>image?.close?.();
    function get(key){
      const item=live.get(key);
      if(!item)return null;
      live.delete(key);
      live.set(key,item);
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
      const info=tier.pages[key],task={key,size:4*info.w*info.h,pinned:key.endsWith('-idle')};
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
    return {get,request,dispose,stats,tier};
  }
  return {validate,limits,cache,pageName};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FighterPages;
