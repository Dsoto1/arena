// Mirror the Studio's packed fx order and English controls. Index 0 is the
// original feature. Tests check both tables against the game's own source.
export const groups = [
  {key:'fs', label:'Face',       values:['Oval','Square','Round','Long','Heart','Diamond']},
  {key:'jw', label:'Jaw',        values:['Usual','Narrow','Wide','Strong']},
  {key:'ck', label:'Cheekbones', values:['Usual','High','Flat']},
  {key:'br', label:'Brows',      values:['Usual','Thick','Thin','Arched','Straight','Scar-split','Unibrow']},
  {key:'ey', label:'Eyes',       values:['Usual','Almond','Round','Hooded','Narrow','Deep-set']},
  {key:'es', label:'Eye set',    values:['Usual','Wide-set','Close-set']},
  {key:'ns', label:'Nose',       values:['Usual','Roman','Broad','Button','Long','Broken']},
  {key:'lp', label:'Lips',       values:['Usual','Thin','Full','Wide','Small','Downturned','Smirk']},
  {key:'ea', label:'Ears',       values:['Usual','Small','Large','Protruding','Cauliflower']},
  {key:'nk', label:'Neck',       values:['Usual','Short-thick','Long-slim','Bull']},
  {key:'ag', label:'Age',        values:['Usual','Young','Weathered','Old']},
  {key:'ln', label:'Lines',      values:['None','Forehead','Cheeks','Both']}
];

export const skinTones = [
  '#f6dcc0','#f1c9a5','#e8bd93','#e0ac7e','#d29b6e','#c68e5f','#b97f52',
  '#a86b43','#96603b','#7d4b2c','#6b3f24','#5a341e','#4a2a18'
];
export const skinNames = [
  'Alpine fair','Gallic fair','Latin light','Latin olive','Etruscan tan','Iberian bronze',
  'Illyrian bronze','Numidian brown','Syrian brown','Egyptian deep','Kushite deep',
  'Nubian dark','Aethiopian dark'
];
export const hairColors = [
  '#1f1510','#2e2019','#4a2c17','#7a4a22','#9a6a30','#b07a3a','#d8c28a','#e8dca8',
  '#8a8a8a','#d8d8d8','#a3281f','#7a3a5a','#2f4f8a','#3a6a3a','#e07a2a','#f2f0e6'
];
export const hairNames = [
  'Raven black','Umbrian dark','Dark brown','Chestnut','Tawny','Auburn','Gallic blond','Germanic flaxen',
  'Iron gray','Silver','Tyrrhenian red','Dyed madder','Woad blue','Druid green','Henna orange','Chalk white'
];
export const eyeColors = ['#1a120c','#5a3a1e','#3a6a4a','#3a5a8a','#8a7a3a','#7a7a7a'];
export const eyeNames = ['Dark','Brown','Green','Blue','Amber','Gray'];

function index(value, group) {
  return Number.isInteger(value) && value >= 0 && value < group.values.length ? value : 0;
}

// One base-36 digit per feature. The optional 13th digit preserves the
// selected hair color when aging. Trailing zeroes are implicit.
export function pack(draft) {
  let fx = '';
  for (const group of groups) fx += index(draft?.[group.key], group).toString(36);
  return (fx + (draft?.kh ? '1' : '0')).replace(/0+$/, '');
}

export function unpack(fx) {
  const code = String(fx || '');
  const draft = {};
  groups.forEach((group, i) => {
    draft[group.key] = index(parseInt(code[i], 36), group);
  });
  draft.kh = code[groups.length] === '1';
  return draft;
}
