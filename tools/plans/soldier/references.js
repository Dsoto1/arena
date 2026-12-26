'use strict';
// Offline reference deck. No texture is resampled or re-encoded. The review
// viewer can draw a rectangle straight from the same WebP the game uses.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {profiles,validate}=require('../../../src/board/436-fighterpages.js');
const root=path.join(__dirname,'../../../assets/fighters/v1');
const dest=path.join(__dirname,'references');
const tier=JSON.parse(fs.readFileSync(path.join(root,'ultra.json'),'utf8'));
const fighters=['aulus','cassius'].map(id=>profiles.find(p=>p.id===id));
const pages=validate('ultra',tier,fighters);
const clips=Object.fromEntries(Object.entries(fighters[1].clips).map(([key,frames])=>[key,frames.map(String)]));
const ppm=104,cells={};
// 437 turns a page unit into px/mm. 311 then cancels that conversion,
// drawing at tile width / unit, anchored at the centre of the base.
const unit=ppm*1.85*25.4/(.8*32.5);
for(const {id,clips:source} of fighters){
  const frames=cells[id]={};
  for(const [clip,keys] of Object.entries(clips)){
    // The axeman's attack is the swordsman's block on the duel timeline.
    // Compare the same action and phase, not the same numeric duel key.
    assert.equal(source[clip].length,keys.length);
    for(const [i,key] of keys.entries()){
      const row=tier.cells[id][source[clip][i]].map(([page,x,y,w,h,ax,ay,u])=>{
        assert(Math.abs(u-unit)<1e-6,'Unexpected Ultra scale');
        return ['references/'+tier.pages[page].file,x,y,w,h,-ax,-ay];
      });
      if(frames[key])assert.deepEqual(frames[key],row);
      frames[key]=row;
    }
  }
  assert.equal(Object.keys(frames).length,69);
}
fs.mkdirSync(dest,{recursive:true});
for(const file of pages)fs.copyFileSync(path.join(root,file),path.join(dest,file));
fs.writeFileSync(path.join(dest,'index.json'),JSON.stringify({ppm,clips,cells}));
console.log('Ultra board references: 2 fighters × 69 poses × 8 facings, '+pages.size+' original pages');
