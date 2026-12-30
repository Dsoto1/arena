/* A sheet lives as one WebGL texture with its compressed recovery data,
 * or as one set of cut Canvas sprites. Match transitions keep shared sheets.
 * Page selection only affects rendering, never combat or equipment state. */
'use strict';
const sprites=(()=>{
  const resident=new Map(),groups=new Map();
  let atlas=null,active=new Set(),generation=0;
  async function decode(blob,fn){
    const url=URL.createObjectURL(blob);
    try{
      const image=await loadImage(url);
      try{return fn(image)}
      finally{image.removeAttribute('src')}
    }finally{URL.revokeObjectURL(url)}
  }
  async function fetchPage(path){
    const response=await fetch(path);
    if(!response.ok)throw Error('Unavailable art '+path);
    return response.blob();
  }
  function release(path){
    const page=resident.get(path);
    if(!page)return;
    if(ctx.gpu)ctx.drop(page);
    for(const f of page.cells){
      if(!ctx.gpu&&f.sprite){f.sprite.width=1;f.sprite.height=1}
      delete f.sprite;
    }
    resident.delete(path);
  }
  // Use a short-lived decoder. Never keep a DOM image alongside a texture.
  async function bind(path,cells,blob,dims){
    const ticket=generation;
    return decode(blob,image=>{
      const {width,height}=image;
      if(ticket!==generation||lost)throw Error('Interrupted art load');
      if(dims&&(width!==dims[0]||height!==dims[1]))throw Error('Unexpected art size '+path);
      const page={path,width,height,cells};
      if(ctx.gpu){
        page.blob=blob;
        ctx.upload(page,image);
        splitCells(page,cells);
      }else splitCells(image,cells);
      resident.set(path,page);
      return page;
    });
  }
  async function fixed(path,cells){
    return bind(path,cells,await fetchPage(path));
  }
  // Overlap only compressed downloads. Use one decoder at a time and
  // don't keep a new texture if a later sheet fails to decode.
  async function fixedGroup(pages){
    const ticket=generation,added=[];
    const blobs=await Promise.all(pages.map(p=>fetchPage(p.image)));
    try{
      for(const [i,page] of pages.entries()){
        if(lost||ticket!==generation)throw Error('Graphics reset');
        if(resident.has(page.image))throw Error('Duplicate art '+page.image);
        await bind(page.image,Object.values(page.clips).flat(),blobs[i],[page.width,page.height]);
        added.push(page.image);
      }
    }catch(error){
      for(const path of added)release(path);
      throw error;
    }
  }
  async function init(){
    const response=await fetch('atlas.json');
    if(!response.ok)throw Error('Missing fighter coordinates');
    atlas=await response.json();
    for(const rig of [atlas.duel,atlas.guards,atlas.bare]){
      for(const id of ['aulus','cassius']){
        for(const clip of Object.values(rig[id].clips)){
          for(const f of clip){
            if(!groups.has(f.page))groups.set(f.page,[]);
            groups.get(f.page).push(f);
          }
        }
      }
    }
    return atlas;
  }
  async function choose(seed){
    const list=atlas.pages[seed];
    if(!list?.length||list.some(path=>!groups.has(path)))throw Error('Missing loadout');
    const wanted=new Set(list),incoming=list.filter(path=>!resident.has(path));
    const ticket=generation;
    const blobs=await Promise.all(incoming.map(fetchPage));
    try{
      // Decode one sheet at a time. The previous bout stays playable until
      // every needed page succeeds. New pages enter the GPU before the bell.
      for(const [i,path] of incoming.entries()){
        if(ticket!==generation||lost)throw Error('Graphics reset');
        await bind(path,groups.get(path),blobs[i],atlas.sizes[path]);
      }
      if(lost||ticket!==generation)throw Error('Graphics reset');
      for(const path of active)if(!wanted.has(path))release(path);
      active=wanted;
    }catch(err){
      for(const path of incoming)release(path);
      throw err;
    }
  }
  async function restore(){
    const ticket=++generation;
    for(const page of resident.values()){
      await decode(page.blob,image=>{
        if(ticket!==generation)throw Error('Graphics reset');
        if(resident.get(page.path)===page)ctx.upload(page,image);
      });
    }
  }
  function stats(){
    let bytes=0,source=0;
    const pages=[];
    for(const page of resident.values()){
      pages.push(page.path.split('/').pop());
      if(ctx.gpu)bytes+=page.width*page.height*4;
      else for(const s of new Set(page.cells.map(f=>f.sprite)))bytes+=s.width*s.height*4;
      source+=page.blob?.size||0;
    }
    return {bytes,source,pages};
  }
  return {init,fixed,fixedGroup,release,choose,stats,restore,invalidate(){generation++}};
})();
