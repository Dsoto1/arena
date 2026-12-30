/* Zora's native south-east flight cycle from assets/fighters/wild1.
 * Crop above the plinth. Only the near wingtip extends below that line.
 * One resident sheet in WebGL, seven tiny sprites on Canvas. */
'use strict';
const zoraFlight=(()=>{
  const path='cast/zora-walk-1.webp';
  const cells=[
    // sheet top, width, height, horizontal anchor, talon height
    [0,132,114,66,111], [193,132,106,66,101], [559,138,75,72,70],
    [863,134,60,68,54], [714,137,70,71,69], [379,132,101,66,100],
    [922,24,8,68,-5]
  ].map(([y,w,h,ax,ay])=>({x:0,y,w,h,ax,ay}));
  async function load(){
    if(!cells[0].sprite)await sprites.fixed(path,cells);
  }
  function release(){sprites.release(path)}
  function blit(g,f){g.drawImage(f.sprite,-f.ax,-f.ay,f.w,f.h)}
  function draw(g,bird,night,age){
    if(!bird||!cells[0].sprite)return;
    const {x,y}=tile(bird),lift=bird.lift??89;
    const i=bird.strike?0:Math.floor(age/75)%6;
    const hover=bird.strike?0:2.4*Math.sin(age*.01396);
    haze(g,x+(night?4:9),y+2,27,8,night?'#2e173d88':'#46271379');
    g.save();
    g.translate(x,y-lift+hover);
    g.scale(bird.flip?-.38:.38,.38);
    if(bird.strike)g.rotate(-.32);
    blit(g,cells[i]);
    if(i===3)blit(g,cells[6]);
    g.restore();
  }
  return {load,release,draw};
})();
async function loadZora(){await zoraFlight.load()}
function releaseZora(){zoraFlight.release()}
function drawZora(g,recorded,night,age){zoraFlight.draw(g,recorded,night,age)}
