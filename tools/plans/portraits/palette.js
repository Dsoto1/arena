// The game's swatches stay at their original indices. These RGB values are
// painted midtones in the amber light of the studio, not flat overlays.
const flesh=[
  [230,170,134],[219,153,119],[209,139,100],[195,121,78],
  [188,116,75],[180,110,72],[176,107,68],[171,102,65],
  [159,94,62],[146,85,57],[132,75,50],[118,67,45],[97,55,39]
];
const locks=[
  [38,30,26],[59,42,31],[76,50,34],[100,59,35],[125,82,43],
  [126,63,37],[154,116,67],[174,140,95],[109,101,94],[157,145,130],
  [124,51,38],[100,51,65],[50,62,81],[53,73,52],[151,73,37],[180,165,144]
];
const lum=([r,g,b])=>.3*r+.6*g+.1*b;
const clamp=x=>Math.max(0,Math.min(1,x));

export function complexion(from,to){
  if(from===to)return null;
  // Move shadows and midtones together while rolling off the change into
  // reflected highlights. Preserve the brushwork and the hue of lip pigment.
  const src=flesh[from],dst=flesh[to],pivot=lum(src),shift=lum(dst)-pivot;
  const table=new Float32Array(256*3);
  for(let i=0;i<256;i++){
    const weight=i<pivot?Math.pow(i/pivot,.93):Math.pow((255-i)/(255-pivot),1.45);
    const fade=clamp((i-pivot)/(255-pivot));
    for(let c=0;c<3;c++){
      const delta=dst[c]-src[c];
      table[i*3+c]=weight*(1-.12*clamp(Math.abs(shift)/85))*(delta+(shift-delta)*fade);
    }
  }
  return table;
}

export function hairPigment(index,age){
  const table=new Float32Array(256*3);
  for(let i=0;i<256;i++){
    // Retain dark roots and warm rim light in blond and silver hair.
    const depth=Math.pow(clamp(i/65),1.25);
    const shine=1-Math.pow(1-clamp((i-65)/190),1.17);
    for(let c=0;c<3;c++){
      const tone=locks[index][c]*(1-age)+locks[9][c]*age;
      table[3*i+c]=tone*depth+(255-tone)*shine;
    }
  }
  return table;
}
