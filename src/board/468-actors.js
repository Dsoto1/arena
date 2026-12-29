// 468 · Event-scoped WebP pages. One per serpent, one shared by the
// eight fallen fighters. The studio, menu backdrop and simulation stay cold.
// null delegates to the previous painter, false waits for this page.
const Pages468=(()=>{
  const pages=new Map();
  let off=false;
  try{off=localStorage.getItem('flavius_props468off')==='1'}catch(e){}
  function ready(k){
    if(off||HEADLESS||!S||S.sim||S.phase==='setup'&&!S.ed94&&!S.turnNo)return null;
    if(pages.has(k))return pages.get(k).ready;
    const image=new Image(),entry={image,ready:false};
    const {width,height}=Cells468[k];
    pages.set(k,entry);image.decoding='async';
    const finish=()=>{
      if(pages.get(k)!==entry)return;
      entry.ready=image.naturalWidth===width&&image.naturalHeight===height?true:null;
      // Safari can hold a static copy of the decals through a zoom.
      if(typeof S1_111!=='undefined')S1_111.D.tok=null;
      if(an100On())Fitted437.refresh();
      else if(S?.players)requestAnimationFrame(()=>{if(!HEADLESS&&S?.players)draw()});
    };
    image.onload=image.onerror=finish;
    image.src=assetURL(k+'468-01.webp');
    return false;
  }
  const image=k=>pages.get(k)?.ready?pages.get(k).image:null;
  // A frame that cuts a big sheet anew costs a software canvas about 6 ms a
  // piece while the camera moves (tv100z). Each crop is cut once, at its own
  // size, so the pixels are the same.
  const cuts=new Map();
  function cell(k,im,[x,y,w,h]){
    const id=k+x+'_'+y;let c=cuts.get(id);
    if(c&&c.of===im)return c;
    c=document.createElement('canvas');c.width=w;c.height=h;c.of=im;
    c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);
    cuts.delete(id);cuts.set(id,c);
    if(cuts.size>96)cuts.delete(cuts.keys().next().value);
    return c;
  }
  return {ready,image,cell,clear:()=>{pages.clear();cuts.clear()}};
})();
const Snakes468=(()=>{
  const row={idle0:0,walk0:1,walk1:2,walk2:3,walk3:4,walk4:5,walk5:6,
    attack0:7,attack1:8,attack2:9,attack3:10,attack4:11,hit0:12,hit1:13,hit2:14,
    die0:15,die1:16,die2:17,die3:18,die4:19};
  const ready=k=>k==='glykon'||k==='arenosus'?Pages468.ready(k):null;
  const rect=(k,pose,face)=>Cells468[k].list[(row[pose]??0)*8+(face||0)];
  function paint(im,k,dir,P,x,y,opt){
    const at=rect(k,P.name,dir),[,,w,h,ax,ay]=at;
    const s=TW/112,base=y-TW*.0926;
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha*=opt.dim;
      if(opt?.alpha!=null)ctx.globalAlpha*=opt.alpha;
      if(opt?.filter)ctx.filter=opt.filter;
      if(!P.corpse&&P.name!=='die4')Foot437.ground(x,base,TW*.8);
      ctx.drawImage(Pages468.cell(k,im,at),0,0,w,h,x-ax*s,base-ay*s,w*s,h*s);
    }finally{ctx.restore();Foot437.aim.cut=null}
    return base-rect(k,'idle0',dir)[5]*s;
  }
  return {ready,rect,image:Pages468.image,paint};
})();
const Fallen468=(()=>{
  const ready=()=>Pages468.ready('fallen');
  const index=new Map(FighterPages.cast.map((f,i)=>[f.cls,i]));
  // Only the resting frame changes. The original loss-specific sets
  // still depict missing limbs. The pile, facing, fade and cart stay live.
  function paint(cls,face,x,y,opt,shadow){
    const id=index.get(cls);
    if(id===undefined||!ready())return null;
    const i=id*8+(face||0),[sx,sy,w,h,ax,ay]=Cells468.fallen.list[i];
    const s=TW/132,dx=x-ax*s,dy=y-ay*s,im=Pages468.image('fallen');
    if(shadow)cv107Contact('fallen:'+i,im,sx,sy,w,h,dx,dy,w*s,h*s);
    ctx.save();
    try{
      if(opt?.dim)ctx.globalAlpha*=opt.dim;
      if(opt?.filter)ctx.filter=opt.filter;
      ctx.drawImage(Pages468.cell('fallen',im,[sx,sy,w,h]),0,0,w,h,dx,dy,w*s,h*s);
    }finally{ctx.restore()}
    return dy;
  }
  function pile(cls,face,m){
    if(!index.has(cls)||!ready()||CV107.bad.has('g:plate:'+cls))return false;
    const cell=Cells468.fallen.list[index.get(cls)*8+(face||0)];
    const sz=cv107Size(()=>paint(cls,face,m.x,m.y,null,true));
    return sz.r!=null&&!cv107Check('g:plate:'+cls,sz,cell[2]*TW/132*cv107DS());
  }
  return {ready,paint,pile};
})();
