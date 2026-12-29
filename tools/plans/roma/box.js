/* Flavius, prepainted from box-vector.js by bake-box.cjs. The source
 * remains anchored to the balcony lip in both renderer paths. */
window.RomaBox=(()=>{
  'use strict';
  const atlas={"w":225,"h":126,"pad":3,"columns":8,"count":54,"actions":["idle","hail","favor","surprise"],"indices":[[0,1,2,3,4,5,6,7,8,7,9,5,4,3,2,1,0],[0,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,0],[0,10,25,26,27,28,29,30,31,32,33,34,35,36,37,38,0],[0,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,0]]};
  const src=new URL('box.webp',document.currentScript.src).href;
  let frames,ready;
  async function load(){
    const {w,h,pad,columns,count,actions,indices}=atlas;
    const image=await loadImage(src);
    const cells=Array.from({length:count},(_,i)=>({
      x:i%columns*(w+2*pad)+pad,y:Math.floor(i/columns)*(h+2*pad)+pad,w,h
    }));
    splitCells(image,cells);
    frames=Object.create(null);
    actions.forEach((name,i)=>{frames[name]=indices[i].map(k=>cells[k].sprite)});
  }
  function init(){return ready||(ready=load())}
  function draw(g,x,y,h,action='idle',t=0){
    if(!frames||!(h>0))return;
    const clip=frames[action]||frames.idle;
    const i=Math.round(Math.max(0,Math.min(t,1))*(clip.length-1));
    g.drawImage(clip[i],x-h,y-h*1.12,h*2,h*1.12);
  }
  return {init,get ready(){return init()},draw};
})();
