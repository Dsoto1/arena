/* Printed fighters start fresh Characters. Nothing is registered or written
   until the player uses the regular Studio save button. */
function make459ClassDraft(key,portrait){
  if(!BASE_CLS.includes(key)||!portrait)return null;
  const C=CLASSES[key],look={...portrait};
  if(look.fem)clearPortraitBeard(look);
  if(!look.bg)look.bg=BGS[0];

  // Same class lean and pool as draftStats, with a private, repeatable roll.
  // Browsing a preset must never draw from the event's dice.
  const rng=mulberry32(hashStr('studio|'+key));
  const stats=fitBudget(rollStats(leanOf(key),70,()=>rng.next()));
  return applyClassToChar({
    id:null,name:C.hero,nickname:C.sub,city:C.city,color:C.color,classRef:'cls:'+key,
    portrait:look,stats,pers:{...(PERS_PRESETS[CLASS_PERS[key]]||PERS_PRESETS.balanced).v},
    backstory:'',events:[],trophies:0,rr:0,ff:false,status:'active'
  });
}
