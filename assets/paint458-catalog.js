import {groups,pack,unpack,skinTones,hairColors,eyeColors} from './paint458-traits.js';

// Coordinates are local to a single 418 px square. Men and women have their
// own plates, landmarks and option lists. There is no cross-portrait blending.
export const SIZE=418;
export const models=[
  {id:'lucia',name:'Lucia',female:true,cx:211,eyeY:167,leftEye:171,rightEye:252,lipY:251,chin:304,lobes:[[124,230],[302,230]],
    skin:3,hair:2,eye:1,cloak:0,styles:['Ivory band','Curls','Braided crown','Short','Loose waves','Twin braids'],role:'Recruiter'},
  {id:'valeria',name:'Valeria',female:true,cx:215,eyeY:174,leftEye:175,rightEye:254,lipY:254,chin:310,lobes:[[132,239],[302,237]],
    skin:7,hair:1,eye:0,cloak:1,styles:['Ivory band','Curls','Braided crown','Shaved','Loose waves','Twin braids'],role:'Gladiator'},
  {id:'vibius',name:'Vibius',female:false,cx:219,eyeY:136,leftEye:179,rightEye:259,lipY:216,chin:278,lobes:[[125,212],[311,211]],
    skin:5,hair:1,eye:1,cloak:1,styles:['Swept back','Curls','Caesar','Bald'],role:'Doctore'},
  {id:'felix',name:'Felix',female:false,cx:211,eyeY:138,leftEye:170,rightEye:253,lipY:218,chin:283,lobes:[[118,205],[307,204]],
    skin:11,hair:0,eye:0,cloak:2,styles:['Close curls','Full curls','Braids','Bald'],role:'Gladiator'}
];
export const mantles=['#b47832','#912e22','#2c625b','#334963','#684257','#5a4d39'];
export const mantleNames=['Ochre','Madder','Malachite','Indigo','Tyrian','Walnut'];
export const marks=['none','scar','scarX','freckles','woad','kohl','mole','paint','brand','tattoo','patch','blind','tears','cheek','bruise'];
export const earrings=['none','gold','hoop','pearl','stud'];
// Indices within the three additional 3 x 3 sheets. Keep the original
// positions stable for existing characters and the old study token format.
export const helmets=['none','laurel','galea','crested','horned','murmillo','iron','flavian','hunter','diadem','band','lion','hood','circlet','thraex','provocator','pileus','pelt','veil','plumed','hoplo','secutor','phrygian','turban','kerchief','flowers','goldwreath','knot'];
export const garments=['','eagle','musculata','gryphon','manica','lorica','scale','falcon','ash','fur','toga','bare','chain','cape','leopard','robe','pteruges'];
export const faces=['original','decimus','varinius','thraex','trajan','cato','gallic','tullia','meroe','junia',
  'octavius','mors','acer','silanus','liang','manu','oleg','amaru','brennus','arun',
  'mei','moana','mila','killa','livia','asha'];
// Append-only indices preserve every earlier portrait token, including the
// three women at positions 7 to 9 on the first likeness sheet.
const femaleFaces=new Set(['tullia','meroe','junia','mei','moana','mila','killa','livia','asha']);
export const beards=['none','stubble','stache','goatee','full','forked','braided','chin','mutton','longbeard'];
export const hairpieces=['','long','crop','braid','crest','bald','bun','ponytail','topknot','wild','twinbraid'];
export const necklaces=['','torque','bulla','chain','pearls','fang','collar'];
export const facial=['','nosering','brow','goldtooth'];
export const modelOf=id=>models.find(m=>m.id===id)||models[0];
const pick=(list,val,alt=0)=>Number.isInteger(val)&&val>=0&&val<list.length?val:alt;
const member=(list,val)=>list.includes(val)?val:list[0];

// Validate every boundary, including links sent by older versions of the study.
export function normalize(input={}){
  if(!input || typeof input!=="object")input={};
  const m=modelOf(input.id),o={id:m.id,...unpack(pack(input)),kh:input.kh===true,
    style:pick(m.styles,input.style),skin:pick(skinTones,input.skin,m.skin),
    hair:pick(hairColors,input.hair,m.hair),eye:pick(eyeColors,input.eye,m.eye),
    cloak:pick(mantles,input.cloak,m.cloak),helm:member(helmets,input.helm),
    ear:member(earrings,input.ear),mark:member(marks,input.mark),
    noseRing:input.noseRing===true,grin:input.grin===true,
    necklace:member(necklaces,input.necklace),piercing:member(facial,input.piercing),
    hairpiece:member(hairpieces,input.hairpiece),
    second:['scar','paint','scar paint','paint scar'].includes(input.second)?input.second:'' };
  const face=faces.indexOf(input.likeness);
  o.likeness=face>0&&m.female===femaleFaces.has(faces[face])?faces[face]:'original';
  o.garb=member(garments,input.garb);
  // Only the painter receives this transient field. token() omits it.
  if([1,2,3].includes(input.aftermath)){
    o.aftermath=input.aftermath;
    // Alternate the impact by likeness, clear of an authored black eye or patch.
    o.hitLeft=!!((models.indexOf(m)+faces.indexOf(o.likeness))%2)&&!['patch','blind','bruise'].includes(o.mark);
  }
  if(!m.female)o.beard=member(beards,input.beard);
  return o;
}
export function initial(id){return normalize({id,beard:id==='vibius'?'full':'none'})}
export function variation(o,r=Math.random){
  const m=modelOf(o.id),n=k=>Math.floor(r()*k),d={id:m.id};
  for(const g of groups)d[g.key]=r()<.44?0:n(g.values.length);
  d.style=n(m.styles.length);d.skin=Math.max(0,Math.min(12,m.skin+n(7)-3));
  d.hair=n(8);d.eye=n(6);d.cloak=n(mantles.length);
  d.ear=r()<.45?earrings[n(earrings.length)]:'none';
  d.helm=r()<.26?helmets[1+n(2)]:'none';d.noseRing=r()<.09;
  d.mark=r()<.65?marks[n(marks.length)]:'none';
  if(!m.female)d.beard=beards[n(beards.length)];
  return normalize(d);
}
// Only the fx segment is shared with the game. No game persistence or keys.
export function token(o){
  const d=normalize(o);
  const extras=[d.style,d.skin,d.hair,d.eye,d.cloak,helmets.indexOf(d.helm),
    marks.indexOf(d.mark),earrings.indexOf(d.ear),+d.noseRing];
  if(!modelOf(d.id).female)extras.push(beards.indexOf(d.beard));
  const more=[hairpieces.indexOf(d.hairpiece),necklaces.indexOf(d.necklace),facial.indexOf(d.piercing),+d.grin,
    ['','scar','paint','scar paint','paint scar'].indexOf(d.second)];
  if(d.garb||d.likeness!=='original'||more.some(Boolean))extras.push(faces.indexOf(d.likeness),garments.indexOf(d.garb));
  if(more.some(Boolean))extras.push(...more);
  return [d.id,pack(d),extras.map(v=>v.toString(36)).join('')].join('.');
}
export function fromToken(s){
  if(typeof s!=="string" || !/^[a-z]{1,10}\.[a-z0-9]{0,13}\.[a-z0-9]{9,17}$/.test(s))return null;
  const [id,fx,rest]=s.split('.');
  if(modelOf(id).id!==id)return null;
  const base=modelOf(id).female?9:10;
  if(rest.length!==base&&rest.length!==base+2&&rest.length!==base+7)return null;
  const values=[...rest].map(c=>parseInt(c,36));
  const [style,skin,hair,eye,cloak,h,m,e,n,b]=values;
  const [hp,nk,fc,gr,second]=values.slice(base+2);
  return normalize({id,...unpack(fx),hairpiece:hairpieces[hp],necklace:necklaces[nk],piercing:facial[fc],
    grin:gr===1,second:['','scar','paint','scar paint','paint scar'][second],style,skin,hair,eye,cloak,helm:helmets[h],
    likeness:faces[values[base]],garb:garments[values[base+1]],mark:marks[m],ear:earrings[e],noseRing:n===1,beard:beards[b]});
}
