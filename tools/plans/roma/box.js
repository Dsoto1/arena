/* Roma study · Flavius. Origin at the balcony lip. The chair is fixed, the
   shoulders shift with the torso, and the forearms pivot about the elbows. */
window.RomaBox=(()=>{
'use strict';
const figures=new Map(),strokes=new Map(), tau=2*Math.PI;
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const arch=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c));
function art(g,action,t){
  const dark='#250f15',ink='#482122',gold='#ffc858',shine='#fff2ad',pale='#fff3cb';
  function gradient(x,y,u,v,...cs){
    const f=g.createLinearGradient(x,y,u,v);
    cs.forEach((s,i)=>f.addColorStop(i/(cs.length-1),s));return f;
  }
  const skin=()=>gradient(-22,15,18,60,'#fff6b4','#ffcc80','#c96a39','#81311b','#36171a');
  const leaf=()=>gradient(0,-6,0,5,shine,gold,'#ae5418','#562312');
  const brass=()=>gradient(0,-12,0,12,'#874017',gold,'#fcf3a9','#c4721c','#6a2f16','#e6a838');
  function paint(p,col,s,w){if(col){g.fillStyle=col;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w||1.35;g.stroke(p)}}
  function d(cmd,col,s,w){let p=strokes.get(cmd);if(!p){p=new Path2D(cmd);strokes.set(cmd,p)}paint(p,col,s,w)}
  function line(cmd,s,w){d(cmd,null,s,w)}
  function dot(x,y,a,b,col,s,w){const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);paint(p,col,s,w)}
  function at(x,y,a,z,cb){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);cb();g.restore()}
  function stripe(cmd,a,b,w){line(cmd,a,w);line(cmd,b,w*.45)}
  const idle=action==='idle',shock=action==='surprise',favor=action==='favor';
  const lift=idle?0:arch(t,.11,.36,.68,.98);
  const prep=idle?0:arch(t,0,.09,.11,.22);
  const lurch=shock?arch(t,.005,.18,.23,.58):0;
  const nod=favor?arch(t,.33,.45,.48,.66):0;
  const pulse=idle?.5-.5*Math.cos(t*tau):.25*Math.sin(tau*t)**2;
  const lean=4*prep-5*lift+11*lurch-3*nod;
  const elevation=3*prep-4*lift+2*lurch-2.7*pulse;
  g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.rect(-200,-24,400,224);g.clip();
  // The sella. Sun catches the left edge, the carved bronze turns to red in shade.
  d('M-94 194L-85 69 Q-83 51 -35 44 L42 44 Q83 48 88 65L98 196Z',gradient(-70,47,68,167,'#ffe495','#c77119','#622115','#f1ac43','#5a1d0e'),dark,4);
  d('M-80 174L-72 68 Q-70 54 0 54 Q71 54 74 69L82 174Z',gradient(-40,60,48,154,'#a43e3a','#3c101f','#19111d'),'#713112',4);
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    d('M80 62L93 62L99 152L83 152Z',gradient(81,64,94,63,'#6b3119','#ffb13b','#f8d169','#672012'),dark,1.5);
    at(86,59,.1,1,()=>{dot(0,0,9,10,brass(),ink);dot(2,-4,3,3,shine)});
    d('M64 161L119 132L137 152L123 208L95 208Z',gradient(102,138,115,182,'#eba841','#602318','#270e0a'),ink);
    g.restore();
  }
  // Body folds cast deeper shadows near the armpits and belt.
  const left=armGeometry(-1),right=armGeometry(1);
  function armGeometry(side){
    const u=side<0?lift:(shock?lift*.62:0);
    const x=side*51+lean,y=102+elevation;
    const a=.85-u*.48+prep*.06;
    const ex=x+side*54*Math.cos(a),ey=y+54*Math.sin(a);
    let b=.57-u*1.96+prep*.09;
    if(side<0&&favor)b+=lift*.26;
    b+=u*.042*Math.sin(t*tau*2);
    const len=43+14*u;
    return {side,u,x,y,a,ex,ey,b,len,hx:ex+side*len*Math.cos(b),hy:ey+len*Math.sin(b)};
  }
  function sleeve({x,y,a,side}){
    g.save();g.translate(x,y);g.scale(side,1);g.rotate(a);
    d('M22 -17 Q59 -26 69 -5 Q78 8 64 20Q40 23 14 12Z',gradient(20,-15,29,18,'#ffca7a','#ce784d','#792e1b','#331312'),dark,2);
    d('M-21 -21 Q1 -33 14 -31Q27 -27 30 -24L50 -23Q33 -6 45 22Q17 30 -19 20Z',gradient(10,-32,4,20,'#cb976b',pale,'#edcda0','#9d5e3a','#522123'),ink,1.5);
    d('M0 -20 Q24 -27 32 -20Q16 -24 12 -17 Q30 -20 43 -12Q21 -16 0 -1 L23 -7Z',pale);
    d('M-2 -2 Q19 -13 31 -10L10 -3 Q21 10 35 -1Q23 15 5 12L26 23L1 27Z','#763627');
    stripe('M39 -23Q29 -7 38 21','#651b21',gold,6);
    g.restore();
  }
  sleeve(left);sleeve(right);
  g.save();g.translate(lean,elevation);g.transform(1,0,-lean*.008,1,lean*.8,0);
  d('M-48 79Q-22 68 10 70L63 83Q84 105 68 163L85 206L-91 208Q-70 183 -63 148Q-78 107 -60 86Z',gradient(-52,82,50,177,'#fffad8','#edd2a5','#b07550','#59272c'),dark,2);
  d('M-56 81Q-51 101 -36 108L-52 99Q-49 113 -26 126Q-48 121 -63 103Q-63 87 -56 81M-65 116Q-52 126 -38 134Q-51 132 -65 120M-61 147Q-49 160 -24 151Q-44 167 -53 165Z','#fff2d3');
  d('M-52 82Q-45 104 -16 105Q18 103 32 78Q17 118 -8 116Q-33 116 -52 82M-45 112Q-16 127 7 113Q-15 135 -35 123M-60 119Q-41 141 -10 132Q-31 156 -60 119M-67 129Q-45 151 -10 142 L-46 160Q-53 156 -67 129','#924e32');
  d('M-27 60Q-13 80 -44 83Q-40 101 -15 104Q9 101 35 80L21 68L23 37Z',gradient(-28,72,12,92,'#683019','#bc6334','#6f2a17','#3b1111','#823c20'),ink);
  d('M-26 81Q-6 85 -8 96L8 96Q-21 110 -40 88Z','#f2a559');
  d('M-41 88Q-11 112 23 82Q-10 119 -41 88','#f1c576');
  stripe('M-42 85Q-35 105 -16 103Q3 104 26 84','#633127',gold,3.8);
  // Striped purple mantle caught by a garnet brooch.
  d('M17 77Q40 62 57 76L86 96Q58 87 64 130Q57 151 71 173L96 207L-48 211L-67 166 Q-13 170 17 77Z',gradient(20,84,65,156,'#ab5474','#5c214d','#301736','#431435','#7d2f5a','#341735'),dark,2);
  d('M27 80Q49 66 61 84Q26 73 2 126Q11 94 27 80M-26 145Q-52 168 -63 166Q-42 173 -26 145M62 86Q49 89 35 113Q60 87 76 95Z','#da8291');
  d('M30 86Q6 156 -52 173Q-6 152 30 86M47 96Q34 151 -21 169Q19 148 47 96M63 99Q43 148 42 158L30 174 Q62 133 63 99M64 140 Q48 160 67 185L39 187Q55 161 64 140','#260d26');
  d('M15 119 Q-5 160 -45 168Q-18 157 15 119 M49 96Q37 133 8 150Q24 134 49 96 M50 127Q41 165 -15 174 Q24 160 50 127M42 161Q18 180 -2 179Q34 186 42 161','#a54870');
  stripe('M-64 168 Q-9 174 25 86Q33 63 59 78','#83351f','#ffc15b',5.6);
  line('M-63 173 Q-6 179 30 87','#efb35a',1.5);
  d('M-65 169Q-38 173 8 177Q41 180 71 165L77 192Q-34 208 -70 192Z',gradient(-68,175,74,178,'#622c1a','#ffc962','#6e2d19','#360e12','#bd6338'),dark,2);
  stripe('M-65 172Q18 190 69 170','#6f2916',gold,3.8);
  d('M-89 206Q-66 171 -23 183L20 193L66 189L89 210Z',gradient(-27,177,-20,208,'#f9e5b4','#b17344','#4b1c18'),ink,2);
  d('M-71 203Q-55 188 -33 191L-46 193Q-29 195 -18 202L-43 196Z',pale);
  at(31,85,0,1,()=>{dot(0,0,10,10,brass(),ink,2);dot(0,0,6,6,'#641a21',gold);dot(-2,-2,2,2,shine)});
  // Strong left-facing profile, prominent brow, short dark beard and olive wreath.
  const chin=nod*8+prep*2-(shock?lurch*4:lift*3);
  const raise=shock?lift*4:0;
  const blink=idle?arch(t,.61,.64,.65,.68):prep;
  at(-4+lift*2,chin,.02+lift*.025-.18*nod-.12*lurch+.018*pulse,1,()=>{
    d('M-30 40Q-37 23 -27 13 Q-16 -2 8 3Q27 2 35 20Q45 38 29 65L20 73L-17 60Z',gradient(-22,14,31,39,'#754127','#3d251e','#1c0f18','#100b11'),dark,2.4);
    d('M-27 24L9 21Q20 31 24 44L24 59Q12 75 -9 81L-24 79L-27 62L-27 47Q-30 40 -30 32Z',skin(),ink,1.8);
    d('M-29 27L0 25L4 32L-16 34L-18 38L-21 33L-29 37Z','#ffda93');
    d('M-17 40L-22 52L-26 54L-25 57L-19 55L-12 57L-10 54L-14 52L-13 41Z','#a34923');
    d('M-19 37L-22 50L-28 55L-22 55L-18 53Z','#ffe7af');
    d('M-25 56L-21 59L-12 56L-18 56L-21 55L-23 56Z','#53170f');
    d('M-12 44Q0 50 10 41L3 49L-6 51Z','#ffce82');
    d('M-9 52L9 46L4 55L-3 59Z','#cd6032');
    d('M0 45L15 40L9 29Q19 35 23 46L12 58L4 63L-3 60Q13 47 0 45','#80361e');
    at(21,47,-.2,1,()=>{dot(1,1,6,10,'#ac5229',ink,2);d('M-2 3Q-1 -10 5 -3L1 1L2 5Z','#552013');line('M-3 -3Q0 -10 4 -5','#f4ae61',1.5)});
    // Face planes and gray tips.
    d('M-27 58L-23 59L-19 57L-12 57L-4 61L0 65L12 57L18 40L20 51L15 66Q8 77 -9 82L-23 81Q-31 76 -28 67Z',gradient(-26,52,12,68,'#955032','#4e281f','#27151b','#110b12'),dark,1.2);
    d('M-26 67L-22 61L-15 60L-8 65L-5 72L-14 70L-17 72L-22 69L-26 73Z','#d08045');
    d('M-26 73L-20 76L-12 75L-7 72L-8 75L1 71L-9 79L-23 78Z','#946040');
    d('M-26 74L-22 76L-21 74L-18 78L-13 74L-12 78L-8 76L-11 80L-23 79Z','#ce9454');
    d('M-4 64L-7 62L-9 58L-16 56L-15 60L-7 64L-6 66M-18 57L-26 59L-28 66L-21 61L-18 60Z','#3b1a18');
    if((shock||action==='hail')&&lift>.24){
      dot(-17,65,5.8,1+4.4*lift,'#260f13','#6f2012');
      if(!shock)d('M-22 63L-13 63L-14 65L-21 64Z','#f6cb90');
    } else {
      line(favor&&lift>.33?'M-25 64Q-18 67 -10 63':'M-24 65Q-18 63 -10 66','#301217',2);
      line('M-22 67L-15 67','#facc88',1.6);
    }
    for(const [x,k] of [[-25,.64],[-4,1]]){
      at(x,41,0,k,()=>{
        d('M-9 -3Q0 -4 10 -2L4 4L-4 5L-7 2Z','#763119');
        if(blink<.5){
          dot(0,0,5.7,1.8+raise*.28,'#ffebcc');dot(-1.8,.2,2.5,2.6,'#241118');
          dot(-2,-.7,.75,.7,shine);
        }
        line(blink<.5?'M-6 -1Q0 -3 6 -1':'M-6 1Q1 3 6 0',dark,1.8);
        at(0,-raise,0,1,()=>d('M-10 -5L-1 -8L8 -8L12 -4L5 -5L-8 -2Z','#36151a',ink,.8));
      });
    }
    d('M-30 33L-34 21Q-25 3 -6 7Q27 7 30 27L35 40L27 36L19 44L18 49L13 53L12 40L9 33L1 30L-6 25L-11 30L-16 25L-20 28L-22 25L-28 29Z',gradient(-28,12,19,22,'#684321','#31191b','#271116','#120b12'),dark,1.5);
    for(let i=0;i<8;i++){
      const z=i*6-27;
      at(z,22+.012*z*z-.18*z,(z+5)*-.024,.78+.12*Math.sin(i),()=>{
        d('M-3 4Q-6 -3 3 -7Q-1 0 2 6L-1 3L-3 6Z',i<6?'#845037':'#4c2d22');line('M-3 2Q-4 -2 2 -6','#b17b4f',1);
      });
    }
    stripe('M-33 21Q-21 -4 9 8Q19 11 36 27','#764021','#d8993b',4);
    for(let i=0;i<13;i++){
      const x=-34+i*5.8,y=8+.012*(x+6)*(x+6);
      at(x,y,(x< -20?-.92:(i%2===0?.05:1.03))+.012*x,.88,()=>{
        d('M-7 0Q-1 -8 9 0Q2 6 -7 0Z',leaf(),'#794115',1.1);line('M-5 -1L5 0',shine,.9);
      });
    }
    dot(30,22,3,3,'#ffe383','#8d4415');
  });
  g.restore();
  for(const arm of [left,right]){
    const {side,ex,ey,u,b,len,hx,hy}=arm;
    at(side*119,182,0,1,()=>{
      d('M-20 0L-19 -18L16 -18L20 16L14 18L14 25L-15 25L-11 14Z',gradient(-15,0,17,3,'#853719',gold,'#712b15','#4e1b10'),dark,2);
      dot(0,-4,19,18,brass(),ink,2);dot(0,-4,13,13,'#824215','#ffd678',2);
      d('M-11 -3Q-6 -17 5 -15Q19 -9 9 4Q2 11 -3 5Q-10 0 0 -6L7 -4L-1 -3Q-3 3 5 0Q7 -8 1 -9Q-8 -8 -9 4Z',gold);
      dot(-7,-12,3,2,shine);
    });
    g.save();g.translate(ex,ey);g.scale(side,1);g.rotate(b);g.scale(len/52,1);
    d('M-9 -7Q-5 -18 16 -15L40 -9L56 -9L57 9L46 9L28 12Q-12 21 -9 -7Z',gradient(-2,-18,5,15,'#fadd8b','#f0a15a','#b45627','#7b2d1f','#471822'),ink,1.9);
    d('M-6 -7Q0 -17 14 -13L31 -8Q0 -12 -6 -7 M32 -2 L5 7L-5 6L10 8Z','#ffcf83');
    d('M33 -11L44 -10Q38 -1 43 10L32 12Q27 2 33 -11Z',brass(),ink,1.5);
    stripe('M36 -10Q32 1 35 10','#80431f',gold,2);
    g.restore();
    if(u<.04){
      at(hx,hy,0,1,()=>{
        g.scale(side,1);
        d('M-3 -10Q7 -8 12 -4L18 1L17 10L14 13L11 15L8 15L3 16L-3 13L-6 6L-12 2L-10 -8Z',gradient(-4,-7,9,14,'#ffc975','#d37338','#94341f'),ink,1.6);
        line('M1 5L3 13M6 4L8 14M10 2L13 13M14 2L16 9','#602318',1.4);
        line('M-8 -6Q2 -9 10 -2','#ffdc94',2.4);
        dot(8,7,2.6,1.8,gold,'#975110',1);
      });
    }else{
      const thumbs=favor&&side<0;
      at(hx,hy,side*.85*(b+Math.PI/2),1,()=>{
        g.scale(-side,.44+.56*smooth(u*2.5));
        if(thumbs){
          d('M-9 5L-17 -4Q-20 -7 -18 -11L-19 -19Q-19 -25 -14 -25L-2 -24L-2 -34Q0 -42 4 -39Q7 -37 6 -30L11 -19L10 -7L7 5Z',gradient(-12,-33,8,0,'#ffe595','#f39f59','#c56430','#782318'),ink,1.6);
          line('M-18 -19L-4 -18M-18 -14L-5 -13M-16 -8L-6 -7M-2 -24L-4 -16Q-3 -10 4 -9','#802c1c',1.7);
          line('M-15 -23L-5 -22M0 -27L1 -36','#ffdd86',2);
          dot(-10,-11,2.5,2,gold,'#733821');
        }else{
          d('M-8 5L-13 -5L-17 -20L-21 -34Q-21 -39 -17 -35L-11 -22L-14 -41Q-13 -45 -10 -42L-5 -24L-5 -46Q-2 -51 0 -46L1 -24L4 -41Q6 -44 8 -41L7 -19Q9 -17 13 -22Q20 -30 21 -25L13 -10L10 -6L7 5Z',gradient(-9,-35,6,-2,'#ffdf8c','#f8a45d','#cd7135','#82331f'),ink,1.55);
          line('M-11 -18Q-4 -20 1 -17M8 -19Q0 -16 0 -7M-11 -15Q-4 -14 -2 -9','#ab4825',1.65);
          line('M-15 -21L-17 -29M2 -10Q1 -14 8 -17M-4 -27L-4 -44','#ffe093',1.65);
          dot(-10,-25,3,1.9,gold,'#773a18');
        }
      });
    }
  }
}
function draw(ctx,x,y,h,action='idle',t=0){
  if(!(h>0))return;
  const f=Math.round(sat(t)*32);
  if(!f||f===32)action='idle';
  const key=action+':'+(action==='idle'&&f>16&&Math.abs(f-20)>1?32-f:f);
  let tile=figures.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=300;tile.height=168;
    const c=tile.getContext('2d');c.translate(150,18);c.scale(.75,.75);art(c,action,f/32);
    if(figures.size>=24)figures.delete(figures.keys().next().value);
    figures.set(key,tile);
  }
  ctx.drawImage(tile,x-h,y-h*1.12,h*2,h*1.12);
}
return {draw};
})();
