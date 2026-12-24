// The Enhanced cast's library, added up from what the Soldier study really weighs. Change an assumption, run it again.
//   node budget.cjs            kB per picture are measured (parts.py SCALE=.524, reuse.py, hidden.py); counts are the game's own; A = assumption
// One quality level, today's Enhanced density (a tile of 141 px), WebP 92. AVIF 75 weighs 77 % of it.
const POSES=69,DIRS=8,VIEWS=POSES*DIRS,MB=1000;
const kB={base:4.651,basePacked:4.651*.5,skin:4.850,tunic:1.183,soft:1.3,      // a picture of one pose and facing; soft = straps, tassets, belt
  head:35,sword:35,longWeapon:45,shield:94,helmet:65,shell:47,plate:2.2*96,frontHand:.234,frontShield:.578}; // shared views: 48 a piece (plate: 96, A)
const body=(packed=true)=>VIEWS*((packed?kB.basePacked:kB.base)+kB.skin+kB.tunic);
const rows=[ // name, low, expected, high (kB), what it stands on
  ['Four bodies, 69 poses × 8',4*body(),4*(body()+body(false))/2,4*body(false),'measured on 32 poses, scaled to 69; low = every pose packed as tightly as Astra packs one action'],
  ['Class guards (idle + 11 stance frames)',4*96*body()/VIEWS,6*96*body(false)/VIEWS,8*96*body(false)/VIEWS,'A: 4 to 8 classes own a guard'],
  ['Heads',8*kB.head+80,8*kB.head+160,8*POSES*DIRS*.68,'measured: 48 shared views; high = drawn per pose. Eight printed heads and 16 generated shapes from trait layers (A: 80 kB a set)'],
  ['Weapons and shields (26 + 3)',18*kB.sword+8*kB.longWeapon+3*kB.shield,18*kB.sword+8*kB.longWeapon+3*kB.shield+4*VIEWS*(kB.frontHand+kB.frontShield),2*(18*kB.sword+8*kB.longWeapon+3*kB.shield)+8*VIEWS*(kB.frontHand+kB.frontShield),'measured: 48 shared views (high 96) + the fingers and body parts that stand in front'],
  ['Helmets (9)',9*kB.helmet,9*kB.helmet,18*kB.helmet,'measured: 48 shared views (high 96); nothing ever stands in front'],
  ['Arm and leg pieces (14, both sides)',14*2*kB.shell,14*2*kB.shell*1.3,14*2*kB.shell*2.6,'measured on one greave: 48 views (high 96); A: sleeves need two shells'],
  ['Chest pieces and belts (9)',2*(6*kB.plate+3*VIEWS*kB.soft),4*6*kB.plate+2*3*VIEWS*kB.soft,4*(6*VIEWS*2.2+3*VIEWS*kB.soft),'soft pieces measured: per pose. A: six rigid plates share 96 views, 2 to 4 body shapes; high = everything per pose for four shapes'],
  ['Extra attack families',0,2*4*120*body()/VIEWS,3*4*120*body(false)/VIEWS,'A: none / two / three families of 15 frames on four bodies'],
  ['Sockets, order, manifests',300,500,800,'A12 figure, kept']];
const s=i=>rows.reduce((t,r)=>t+r[i],0),f=v=>(v/MB).toFixed(1);
console.log('| Line | low | expected | high | stands on |\n|---|---:|---:|---:|---|');for(const r of rows)console.log(`| ${r[0]} | ${f(r[1])} | ${f(r[2])} | ${f(r[3])} | ${r[4]} |`);
console.log(`| **Total MB, one level, WebP** | **${f(s(1))}** | **${f(s(2))}** | **${f(s(3))}** | |\n| the same in AVIF 75 | ${f(s(1)*.77)} | ${f(s(2)*.77)} | ${f(s(3)*.77)} | measured ratio |`);
console.log(`| at the study's own sharpness (a tile of 202 px) | ${f(s(1)*1.56)} | ${f(s(2)*1.56)} | ${f(s(3)*1.56)} | measured ratio 9525 / 6103 kB |`);
// the two smaller steps
const printed={bodies:4*(body()+body(false))/2,guards:rows[1][2],heads:8*kB.head+160,hands:7*kB.sword+2*kB.longWeapon+kB.shield+4*VIEWS*(kB.frontHand+kB.frontShield),helmets:4*kB.helmet,limbs:7*2*kB.shell*1.3,chest:3*kB.plate+2*VIEWS*kB.soft,data:300};
const soldier={body:(body()+body(false))/2,heads:kB.head+80,hands:18*kB.sword+8*kB.longWeapon+3*kB.shield+VIEWS*(kB.frontHand+kB.frontShield),helmets:9*kB.helmet,limbs:14*2*kB.shell*1.3,chest:6*kB.plate+3*VIEWS*kB.soft,data:120};
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),list=o=>Object.entries(o).map(([k,v])=>`${k} ${f(v)}`).join(' · ');
console.log(`\nThe eight printed classes with their own kits (25 of the 61 items), base attack only: ${f(sum(printed))} MB (${list(printed)})\nSoldiers only, every item fits: ${f(sum(soldier))} MB (${list(soldier)})`);
// what a player downloads. SHARE = how much of a body one match shows (used-poses.cjs, two classes on one body); an item's sheet holds all its views
const SHARE=+(process.env.SHARE||.72),view=(body()+body(false))/2/VIEWS,gear=7*kB.sword+2*kB.longWeapon+kB.shield+4*kB.helmet+7*2*kB.shell*1.3+3*kB.plate+8*kB.head;
const one=(body()+body(false))/2,soft=kB.frontHand+kB.frontShield+kB.soft,stand=(n,part)=>n*8*view+gear*n/8*part+n*8*(kB.frontHand+kB.frontShield+kB.soft*.5)+100;
// n fighters of different classes on b bodies, each body showing `share` of its pictures by the end of the match
const match=(n,b,share)=>stand(n,1)+b*(one+VIEWS*soft)*share;
console.log(`\nDownload, printed kits, one level: everybody standing 2 / 4 / 8 classes ${[2,4,8].map(n=>f(stand(n,1))).join(' / ')} MB with whole item sheets, ${[2,4,8].map(n=>f(stand(n,8/48))).join(' / ')} MB if the guard's views of an item are a sheet of their own`);
console.log(`Fought to the end: eight different classes on four bodies ${f(match(8,4,SHARE))} MB when a body shows ${Math.round(SHARE*100)} % of its pictures (AVIF ${f(match(8,4,SHARE)*.77)}, Standard ${f(match(8,4,SHARE)*.56)}), at most ${f(match(8,4,1))} · a duel on two bodies ${f(match(2,2,.5))} MB at 50 %`);
// if every item were drawn for every pose, as the study does
console.log(`Every item drawn for every pose, one body shape: ${f((29*.85+9*1.42+28*.93+9*1.3)*VIEWS)} MB of equipment alone`);
// decoded memory at this density
// one acting fighter's shared sheets, 48 views each: sword .38, helmet .61, shield 1.16, head .26, two shins and two forearms .40 (MiB at .75)
const D=(.524/.75)**2,M={view:.170*D,sheet:6.95*D,kit:(.38+.61+1.16+.26+4*.40)*D};for(const n of [2,4,8]){const idle=n*M.view,walk=8*M.view,duel=28*M.view;console.log(`${n} fighters: finished poses ${(idle+walk+duel).toFixed(1)} MiB (guards ${idle.toFixed(1)}, a walk ${walk.toFixed(1)}, a strike and its block ${duel.toFixed(1)}) + sheets being read ${M.sheet.toFixed(1)} + shared gear views of the two acting fighters ${(2*M.kit).toFixed(1)} = ${(idle+walk+duel+M.sheet+2*M.kit).toFixed(1)} MiB (Standard ${((idle+walk+duel+M.sheet+2*M.kit)*(94/141)**2).toFixed(1)}, the study's sharpness ${((idle+walk+duel+M.sheet+2*M.kit)/D).toFixed(1)})`)}
