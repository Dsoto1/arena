// The new panels standing still, one kind of style off at a time (animations, shadows, filters, gradients and pictures, blend modes): which of them costs the frames that mac-still.js shows?
const {seq}=require('./_seq.js'),where=process.env.WHERE||'retina',env={EV:'familia',SECS:'4',WARM:'12'};
seq(`Familia with eight, no panel update, the new panels taken apart, ${where==='ipad'?'iPad':'Mac'} size`,[['new panels, one kind of style off at a time','panel-idle.cjs',[where],{...env,ROUNDS:'6'}]]);
