"use strict";const gap=2,max=2048;
// Maximal free rectangles. Search both axes and several stable orders.
// Each node includes transparent margins on all four sides.
function place(list,W,flip,method,limit){
  let free=[{x:0,y:0,r:W,b:max}],rw=0,rh=0;
  const xy=[];
  for(const item of list){
    const w=(flip?item.h:item.w)+gap*2,h=(flip?item.w:item.h)+gap*2;
    let target,score=Infinity;
    for(const box of free){
      const dw=box.r-box.x-w,dh=box.b-box.y-h;
      if(dw<0||dh<0)continue;
      const d=method?Math.min(dw,dh)*4096+Math.max(dw,dh):box.y*4096+box.x;
      if(d<score){score=d;target=box}
    }
    if(!target)return;
    const {x,y}=target,r=x+w,b=y+h;
    rw=Math.max(rw,r);rh=Math.max(rh,b);
    if(rw*rh>=limit)return;
    xy[item.id]=flip?[y+gap,x+gap]:[x+gap,y+gap];
    const next=[];
    for(const f of free){
      if(x>=f.r||y>=f.b||r<=f.x||b<=f.y){next.push(f);continue}
      if(x>f.x)next.push({...f,r:x});
      if(y>f.y)next.push({...f,b:y});
      if(r<f.r)next.push({...f,x:r});
      if(b<f.b)next.push({...f,y:b});
    }
    free=next.filter((a,i)=>!next.some((z,j)=>i!==j&&a.x>=z.x&&a.y>=z.y&&a.r<=z.r&&a.b<=z.b&&
      (j<i||a.x!==z.x||a.y!==z.y||a.r!==z.r||a.b!==z.b)));
  }
  return {width:flip?rh:rw,height:flip?rw:rh,xy,area:rw*rh};
}
function layout(cells){
  let best;
  const side=Math.sqrt(cells.reduce((s,a)=>s+(a.w+gap*2)*(a.h+gap*2),0));
  for(const sort of [a=>a.h,a=>a.w,a=>a.w*a.h,a=>Math.max(a.w,a.h)]){
    const list=[...cells].sort((a,b)=>sort(b)-sort(a));
    for(const flip of [false,true]){
      const min=Math.max(Math.ceil(side*.60),...list.map(t=>(flip?t.h:t.w)+gap*2));
      const end=Math.min(max,Math.ceil(side*1.72));
      for(let cap=min;cap<=end;cap+=Math.ceil((end-min+1)/32)){
        for(const method of [0,1]){
          const trial=place(list,cap,flip,method,best?.area||Infinity);
          if(trial)best=trial;
        }
      }
    }
  }
  if(!best)throw Error('No packing under '+max+' pixels');
  return best;
}
module.exports=layout;
