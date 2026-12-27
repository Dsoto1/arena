// Exercise the same coordinate field the canvas uses, without browser timing
// noise. Read-only access to private sampling points for the geometry checks.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const url=js=>'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
const traits=url(read('traits.js'));
const catalog=url(read('catalog.js').replace('./traits.js',traits));
const {models,normalize}=await import(catalog);
const {groups}=await import(traits);
const {field,step,count}=await import(url(read('form.js').replace('./catalog.js',catalog)+'\nexport {field,step,count};'));
const choices=key=>groups.find(g=>g.key===key).values.keys();
let cases=0;
for(const m of models){
  const necks=[];
  const radius={lucia:65,valeria:66,vibius:82,felix:84}[m.id];
  const at=(x,y)=>2*(Math.round(y/step)*count+Math.round(x/step));
  for(const nk of choices('nk')){
    const draft=normalize({id:m.id,nk,ag:3,style:2});
    const original=field(m,draft);
    // Wider neck settings sample further inward at the right contour.
    necks.push(original[at(m.cx+radius,m.chin+14)]);
    for(const fs of choices('fs'))for(const jw of choices('jw')){
      const points=field(m,{...draft,fs,jw});
      const tag=m.id+' fs='+fs+' jw='+jw+' nk='+nk;
      for(const side of [-1,1]){
        for(let y=m.chin-8;y<=m.chin+32;y+=step){
          const p=at(m.cx+side*radius,y);
          assert(Math.abs(points[p]-original[p])<.1,'Neck changed with jaw or face shape. '+tag);
        }
        // The square choice must still move the actual jaw above the neck.
        if(fs===1&&jw===0){
          const p=at(m.cx+side*78,m.chin-51);
          assert(side*(original[p]-points[p])>2,'No square jaw. '+tag);
        }
      }
      // No reversals along a row through the lower jaw and neck.
      for(let y=m.chin-52;y<m.chin+42;y+=step){
        for(let x=m.cx-107;x<m.cx+107;x+=step){
          const p=at(x,y);
          assert(points[p+2]>points[p],'Folded contour. '+tag);
        }
      }
      cases++;
    }
  }
  const [normal,short,slim,bull]=necks;
  assert(bull<short&&short<normal&&normal<slim,'Unexpected neck widths on '+m.id);
}
console.log('PASS',cases,'face, jaw and neck combinations on the four painted bases');
