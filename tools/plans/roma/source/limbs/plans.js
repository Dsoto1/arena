function woundPlans(){
 const living=[],defeat=[];
 for(const side of [0,1])for(let mask=0;mask<16;mask++){
  const left=!(mask&1),right=!(mask&2);
  if(left||right){
    living.push([side,mask,'idle',4],[side,mask,'move',5],[side,mask,'taunt',4]);
    if(right)living.push([side,mask,'attack',11]);
    if(left){
      if(side===0&&!right)living.push([side,mask,'block',9]);
      else living.push([side,mask,'bash',11]);
    }
  }
  defeat.push([side,mask,'collapse',8]);
 }
 const primary=[[0,0,'fallen',8],[1,0,'fallen',8],
   [0,1,'throw',11],[0,1,'bareIdle',4],[0,1,'bareMove',5],[0,1,'bareHit',6],[0,1,'bareDodge',7],
   [1,13,'hit',6],[1,13,'dodge',7],[1,13,'high',11]];
 return {living,primary,defeat};
}
if(typeof module!=='undefined')module.exports=woundPlans;
