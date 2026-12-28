/* 460-castgear: the hand weapons of the printed fighters that are drawn live (A12, Astra's studies hasta.js, sling.js and blade-trail.js in
   tools/plans/cast-five). Pure geometry and paint: Trajan's spear, Damnatio's sling and stone, and the rig points of the blades of
   Varinius, Thraex and Cato for the light on the cut. No clock, no board state; 437-fitted owns when each one is drawn.
   hastaGrips / slingGrips / bladeTracks are numbers from the offline bake: tests/tfitGear.js compares them with the packs. */
const CastGear460=(()=>{
  const bladeTracks={
    varinius:{"weapon":"pugio","local":[0,417,0],"points":{"0":[-440,1525,543],"42":[-400,1496,343],"45":[-352,1490,217],"47":[-352,1480,198],"49":[-443,1398,614],"51":[-307,1239,1162],"52":[-256,1200,1241],"53":[-249,1172,1270],"54":[-276,1159,1299],"56":[-320,1187,1244],"59":[-399,1351,955],"61":[-438,1427,737],"63":[-441,1506,557],"66":[-440,1534,523]},"grips":{"0":[-355,1178,328],"42":[-311,1175,92],"45":[-267,1175,-43],"47":[-263,1171,-67],"49":[-348,1097,341],"51":[-235,1040,803],"52":[-196,1019,870],"53":[-188,995,897],"54":[-205,970,934],"56":[-236,959,905],"59":[-312,1048,682],"61":[-351,1100,494],"63":[-359,1162,337],"66":[-357,1183,313]}},
    thraex:{"weapon":"sica","local":[192,572,0],"points":{"0":[-496,1711,690],"42":[-659,1881,535],"45":[-651,2198,80],"47":[-624,2241,26],"49":[-551,2282,516],"51":[-209,1927,1090],"52":[6,1415,1361],"53":[43,1337,1386],"54":[142,1271,1279],"56":[-69,1325,1170],"59":[-451,1476,945],"61":[-508,1602,791],"63":[-533,1731,659],"66":[-530,1739,644],"d49":[-526,2265,605],"d51":[-153,1900,1315],"d52":[-24,1446,1639],"d53":[-1,1372,1672],"d54":[186,1294,1526],"d56":[7,1366,1305],"d59":[-370,1476,1041],"d61":[-470,1606,840],"d63":[-516,1737,674]}},
    cato:{"weapon":"rudis","local":[0,733,0],"points":{"0":[-428,1904,602],"42":[-630,2072,471],"45":[-557,2351,-30],"47":[-494,2403,-128],"49":[-507,2439,328],"51":[-473,2226,578],"52":[13,1404,1202],"53":[155,1326,1185],"54":[-143,1797,537],"56":[-469,1921,541],"59":[-579,1778,706],"61":[-464,1777,756],"63":[-475,1922,568],"66":[-460,1935,546],"d49":[-488,2425,426],"d51":[-376,2178,871],"d52":[-6,1401,1675],"d53":[55,1320,1694],"d54":[-179,1551,1031],"d56":[-450,1878,803],"d59":[-512,1764,827],"d61":[-431,1779,800],"d63":[-467,1919,590]}},
    trajan:{"weapon":"hasta"},
  };
  // One rigid spear, in the same metres and camera as the character sculpt.
  // Only the distance of the grip along the shaft changes. A diagonal corner
  // and an offset destination can share a pose but never share a target ray.
  const Hasta=(()=>{
    const k=26/(1.85*25.4),elevation=Math.sqrt(.75),floor=3.2*1.85/32.5;
    const length=2.92;
    const views=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
    // Turn the point onto the line first. Arrest it at the two contact
    // keys, pull back along that line, then lift it clear of the opponent.
    // [aim, advance of the point from the set, raise back into guard]
    const stroke={
      42:[.48,.10,.55],45:[.90,.03,.10],47:[1,0,0],49:[1,.36,0],
      51:[1,.87,0],52:[1,1,0],53:[1,1,0],54:[1,.94,0],56:[.97,.69,.03],
      59:[.74,.40,.26],61:[.43,.26,.57],63:[.15,.16,.85],66:[0,0,1]
    };
    function pose(socket,face,key,tiles=2,delta){
      const m=socket.R,[a,b]=views[face];
      const x=a*m[9]+b*m[11],y=m[10],z=a*m[11]-b*m[9];
      let u=a*m[3]+b*m[5],v=m[4],w=a*m[5]-b*m[3];
      const beat=stroke[key];
      let forward=1.57;
      if(beat){
        const [aim,drive,raise]=beat;
        const distance=tiles*(face%2?Math.SQRT1_2:1);
        const dx=(delta?delta.x:b*distance)/k,dz=(delta?2*delta.y:a*distance)/k;
        const span=Math.hypot(dx,dz),inset=1-.14/span;
        // At contact the point stops on the near face of the cuirass.
        // Wind-up and recovery stay on the same side of the body as the fist.
        const tx=dx*inset-x,ty=1.17-y,tz=dz*inset-z;
        const reach=Math.hypot(tx,ty,tz);
        const travel=Math.min(1.65,span*.63);
        const lead=Math.max(.405,reach-(1-drive)*travel);
        forward=raise*forward+(1-raise)*lead;
        u+=(tx/reach-u)*aim;v+=(ty/reach-v)*aim;w+=(tz/reach-w)*aim;
      }
      const n=Math.hypot(u,v,w);u/=n;v/=n;w/=n;
      // Keep the ferrule above the ground as the hand repositions.
      forward=Math.min(length-.085,Math.max(forward,v>0?length-(y-.05)/v:0));
      const grip={x:k*x,y:k*(z*.5-(y+floor)*elevation)};
      const sx=k*u,sy=k*(w*.5-v*elevation);
      const point=t=>({x:grip.x+sx*t,y:grip.y+sy*t});
      const tip=point(forward),butt=point(forward-length);
      return {tip,butt,grip,forward,length,depth:z,dz:w,scale:Math.hypot(sx,sy)};
    }
    // Cut the shaft around the fingers. Draw the forward and rear portions
    // against the body in two passes. No extra image or offscreen surface.
    function paint(g,p,x,y,tw,front){
      const {grip,tip,forward,scale,depth,dz}=p,back=forward-length;
      const ahead=depth+dz*forward*.53>0,behind=depth+dz*back*.53>0;
      if(ahead!==front&&behind!==front)return;
      const angle=Math.atan2(tip.y-grip.y,tip.x-grip.x);
      g.save();
      try{
        g.translate(x+tw*grip.x,y+tw*grip.y);
        g.rotate(angle);
        g.scale(tw*scale,tw*k);
        const rect=(a,b,y,h,color)=>{g.fillStyle=color;g.fillRect(a,y,b-a,h)};
        const poly=(color,...xy)=>{
          g.fillStyle=color;g.beginPath();g.moveTo(xy[0],xy[1]);
          for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
          g.closePath();g.fill();
        };
        function wood(l,r){
          rect(l,r,-.022,.044,'#301913');
          rect(l,r,-.016,.026,'#92512a');
          rect(l,r,-.013,.010,'#e49d52');
          rect(l,r,-.011,.004,'#ffda8d');
        }
        function ring(at,r){
          rect(at-.012,at+.012,-r,2*r,'#6b371a');
          rect(at-.009,at+.008,-r,1.65*r,'#dd9344');
          rect(at-.009,at+.008,-.84*r,.6*r,'#fff1b8');
        }
        if(behind===front){
          wood(back+.09,-.045);
          poly('#362b30',back,0,back+.14,-.028,back+.14,.028);
          poly('#bcc6ce',back,0,back+.14,-.021,back+.14,-.004);
          ring(back+.14,.027);
        }
        if(ahead===front){
          const f=forward;
          wood(.045,f-.30);
          rect(f-.49,f-.31,-.026,.052,'#462056');
          rect(f-.49,f-.31,-.017,.014,'#a862bd');
          for(const d of [.49,.45,.335])ring(f-d,.031);
          poly('#231923',f-.33,-.024,f-.229,-.067,f,0,f-.229,.067,f-.33,.024);
          poly('#7e8a9c',f-.321,-.019,f-.228,-.059,f,0,f-.228,.057,f-.321,.019);
          poly('#f2f4ed',f-.32,0,f-.228,-.058,f,0);
          poly('#fffde4',f-.233,-.058,f-.203,-.056,f,0);
          poly('#3d4456',f-.32,.002,f,0,f-.229,.041);
          poly('#ffe7af',f-.33,-.006,f,0,f-.33,.006);
        }
      }finally{g.restore()}
    }
    return {pose,paint};
  })();
  const hastaGrips={"0":[-0.18431,0.76436,0.61788,-0.31997,1.29376,0.27355],"11":[-0.20082,0.79736,0.56912,-0.33072,1.30946,0.2755],"15":[-0.24018,0.81774,0.52308,-0.34531,1.31298,0.30168],"17":[-0.2493,0.83879,0.48403,-0.34731,1.32521,0.3288],"18":[-0.25857,0.84096,0.47533,-0.34926,1.32759,0.33314],"19":[-0.25188,0.84162,0.47774,-0.34868,1.32996,0.33853],"20":[-0.26761,0.84081,0.47057,-0.35426,1.32877,0.33525],"21":[-0.27116,0.84293,0.46469,-0.34379,1.32287,0.30582],"22":[-0.25647,0.84785,0.46408,-0.3118,1.30885,0.25449],"24":[-0.25515,0.84024,0.47844,-0.2944,1.25313,0.16961],"27":[-0.2256,0.8222,0.52259,-0.29804,1.23337,0.16371],"29":[-0.19301,0.79676,0.57264,-0.30119,1.25256,0.20301],"31":[-0.20758,0.78189,0.58785,-0.32192,1.27907,0.23729],"33":[-0.20016,0.77773,0.59588,-0.32303,1.29296,0.25622],"42":[-0.18751,0.30201,0.93468,-0.25945,1.14541,0.06688],"45":[-0.1486,-0.02523,0.98857,-0.21361,1.04886,-0.08989],"47":[-0.14748,-0.09649,0.98435,-0.20265,1.02826,-0.11701],"49":[-0.39772,0.35164,0.84744,-0.34127,1.11557,0.27607],"51":[-0.42536,0.11823,0.89727,-0.27762,1.13961,0.73577],"52":[-0.38957,0.01976,0.92078,-0.23901,1.10436,0.79987],"53":[-0.31344,0.51779,0.79602,-0.30769,1.06708,0.61043],"54":[-0.43105,0.06649,0.89988,-0.24852,1.06192,0.86263],"56":[-0.46437,0.2579,0.84726,-0.27562,1.07106,0.83778],"59":[-0.41752,0.57616,0.70265,-0.32872,1.1663,0.61141],"61":[-0.3219,0.68046,0.65829,-0.33817,1.21827,0.43207],"63":[-0.23469,0.75187,0.61613,-0.33021,1.27888,0.2774],"66":[-0.18628,0.7736,0.60567,-0.32314,1.29709,0.25594],"l1":[-0.16628,0.77154,0.61406,-0.33182,1.27912,0.24043],"l2":[-0.19089,0.77068,0.60795,-0.34247,1.25984,0.21656],"l3":[-0.17644,0.76865,0.61486,-0.33574,1.27159,0.26685],"l4":[-0.17834,0.77505,0.60621,-0.33627,1.29429,0.30011],"l5":[-0.1831,0.7712,0.60969,-0.32318,1.31601,0.30555],"w0":[-0.1373,0.80029,0.58368,-0.31367,1.32776,0.27881],"w1":[-0.166,0.7831,0.59933,-0.29209,1.30128,0.28807],"w2":[-0.18297,0.76813,0.6136,-0.28133,1.33164,0.30642],"w3":[-0.21956,0.74478,0.63016,-0.28645,1.34121,0.32311],"w4":[-0.2279,0.74483,0.62713,-0.31404,1.31656,0.31705],"w5":[-0.20276,0.74793,0.63205,-0.3354,1.28365,0.31418],"w6":[-0.1842,0.77034,0.61044,-0.34918,1.31419,0.29525],"w7":[-0.14801,0.78118,0.6065,-0.34277,1.33541,0.28315],"p0":[-0.17226,0.77044,0.6138,-0.35003,1.32633,0.31097],"p1":[-0.15226,0.77679,0.61107,-0.32491,1.27059,0.39737],"p2":[-0.09221,0.76727,0.63466,-0.25219,1.21249,0.48131],"p3":[0.03886,0.7639,0.64417,-0.13109,1.192,0.49941],"p4":[0.18162,0.75566,0.62928,-0.05525,1.20252,0.47499],"p5":[0.26688,0.75955,0.59317,-0.03701,1.24334,0.42591],"p6":[0.29833,0.76505,0.57071,-0.05649,1.30492,0.39807],"s0":[-0.17226,0.77044,0.6138,-0.35003,1.32633,0.31097],"s1":[-0.17825,0.77679,0.604,-0.3416,1.27059,0.38311],"s2":[-0.18237,0.76727,0.61485,-0.31868,1.21249,0.44011],"s3":[-0.18651,0.7639,0.6178,-0.29585,1.192,0.42316],"s4":[-0.17447,0.75566,0.6313,-0.2956,1.20252,0.37588],"s5":[-0.19049,0.75955,0.62193,-0.30867,1.24334,0.2958],"s6":[-0.1926,0.76505,0.6145,-0.32142,1.30492,0.24153],"g1":[-0.19807,0.79735,0.5701,-0.32873,1.30542,0.22214],"g2":[-0.1756,0.81663,0.54981,-0.31575,1.31628,0.167],"g3":[-0.1756,0.81663,0.54981,-0.31675,1.30828,0.164],"g4":[-0.17511,0.79673,0.5784,-0.31593,1.29185,0.19844],"g5":[-0.17941,0.77009,0.61219,-0.31996,1.26858,0.23533],"g6":[-0.20407,0.75524,0.62287,-0.32241,1.25906,0.25784],"g7":[-0.1996,0.73242,0.65094,-0.31328,1.25916,0.28278],"g8":[-0.18832,0.74248,0.64285,-0.30876,1.2748,0.29848],"g9":[-0.20065,0.75509,0.62416,-0.31956,1.28582,0.28381],"h1":[-0.20404,0.72794,0.65457,-0.35881,1.23047,0.22072],"h2":[-0.20766,0.68566,0.69767,-0.3853,1.16209,0.18053],"h3":[-0.23588,0.66132,0.71206,-0.39512,1.11559,0.13842],"h4":[-0.2109,0.66782,0.71382,-0.37109,1.13279,0.14997],"h5":[-0.21284,0.68764,0.69416,-0.34743,1.18611,0.20595],"h6":[-0.20081,0.73222,0.65079,-0.32872,1.24989,0.2501]};
  // One grip, two braided cords and a leather cradle. Positions use the
  // same metres, 30 degree elevation and eight cameras as the baked figure.
  const Sling=(()=>{
    const k=26/(1.85*25.4),floor=3.2*1.85/32.5,cos30=Math.sqrt(.75);
    const view=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
    // The right arm leads the pouch. Until the cast, the loose end is
    // pinched beside the finger loop. It whips free as the stone leaves.
    // [angle from vertical, spread of loose cord, loose-end angle]
    const turns={42:[.33,0],45:[.63,0],47:[1.08,0],49:[1.69,0],51:[2.38,0],
      52:[3.065,0,-.04],53:[3.81,.78,1.36],54:[4.59,1,2.39],56:[5.55,1,3.66],
      59:[6.4,.95,4.83],61:[6.65,.69,5.04],63:[6.45,.31,5.69],66:[6.30,.08,6.26]};
    function pose(socket,face,key,loaded=true,opening=0){
      const m=socket.R,[a,b]=view[face];
      const sway=String(key)[0]==='w'?.28*Math.sin(Number(key.slice(1))*Math.PI/4):0;
      let [angle,open,tail=0]=turns[key]||[sway,0];
      if(+key===52&&opening>0){angle+=opening*.55;open=.64*opening;tail+=opening*1.16}
      const x=m[9],y=m[10],z=m[11];
      const pt=(r,h,v)=>({x:k*(a*r+b*v),y:k*((a*v-b*r)*.5-(h+floor)*cos30)});
      const grip=pt(x,y,z);
      const rear=-.10-.08*Math.max(0,Math.sin(angle));
      const span=Math.sqrt(.64**2-rear**2);
      const X=x+rear,Y=y-Math.cos(angle)*span,Z=z-Math.sin(angle)*span;
      const pouch=pt(X,Y,Z),end=pt(X-.08,Y-.54*Math.cos(tail),Z-.54*Math.sin(tail));
      const loose={x:grip.x+open*(end.x-grip.x),y:grip.y+open*(end.y-grip.y)};
      const stone=loaded&&open===0?pouch:null;
      return {grip,pouch,loose,stone,open,ground:k*(a*Z-b*X)*.5,
        front:(a*z-b*x)*.55+(a*Z-b*X)*.45>0};
    }
    function rock(g,x,y,unit){
      const r=unit*.044;
      g.fillStyle='#241c19';
      g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
      const shade=g.createRadialGradient(x-r*.34,y-r*.43,r*.06,x,y,r*.87);
      shade.addColorStop(0,'#fff6df');shade.addColorStop(.28,'#d1c3aa');
      shade.addColorStop(.63,'#8c8272');shade.addColorStop(1,'#453f3c');
      g.fillStyle=shade;g.beginPath();g.arc(x,y,r*.84,0,2*Math.PI);g.fill();
    }
    function paint(g,p,x,y,tw,front,show=true){
      if(p.front!==front)return;
      g.save();
      try{
        g.translate(x,y);g.scale(tw,tw);
        g.lineJoin='round';g.lineCap='round';
        const {grip:h,pouch:b,loose:l,open}=p;
        const dx=b.x-h.x,dy=b.y-h.y,len=Math.hypot(dx,dy)||1;
        const nx=-dy/len,ny=dx/len;
        function cord(q,s){
          const root=s>0?0:.02;
          const offset=s*.021*(1-open*.55);
          const path=new Path2D();
          path.moveTo(q.x+dx*root,q.y+dy*root);
          path.quadraticCurveTo((q.x+b.x)/2+offset*nx,(q.y+b.y)/2+offset*ny+.011*open,
            b.x+s*nx*.024,b.y+s*ny*.024);
          g.strokeStyle='#261713';g.lineWidth=.013;g.stroke(path);
          g.strokeStyle='#b57c42';g.lineWidth=.007;g.stroke(path);
          g.setLineDash([.004,.011]);g.strokeStyle='#ffdfa0';g.lineWidth=.004;g.stroke(path);
          g.setLineDash([]);
        }
        cord(h,-1);cord(l,1);
        if(open>.1){
          g.fillStyle='#44231b';g.beginPath();g.arc(l.x,l.y,.012,0,Math.PI*2);g.fill();
          g.fillStyle='#edbd6f';g.beginPath();g.arc(l.x,l.y,.006,0,Math.PI*2);g.fill();
        }
        g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(dy,dx)+open*1.6);
        const width=.042-.019*open;
        g.beginPath();g.ellipse(0,0,.058,width,0,0,Math.PI*2);
        g.fillStyle='#3b1e17';g.fill();g.lineWidth=.008;g.strokeStyle='#1b1110';g.stroke();
        g.strokeStyle='#cd9051';g.lineWidth=.004;g.stroke();
        g.restore();
        if(p.stone&&show)rock(g,b.x,b.y,1);
        // The leather lip retains the stone on the outer edge of the arc.
        if(!open){
          g.beginPath();g.moveTo(b.x-nx*.042,b.y-ny*.042);
          g.quadraticCurveTo(b.x+dx/len*.082,b.y+dy/len*.082,b.x+nx*.042,b.y+ny*.042);
          g.strokeStyle='#4a251a';g.lineWidth=.012;g.stroke();
          g.strokeStyle='#deac6b';g.lineWidth=.004;g.stroke();
        }
      }finally{g.restore()}
    }
    return {pose,paint,rock};
  })();
  const slingGrips={"0":[-0.34967,1.20337,0.3417],"11":[-0.35805,1.23061,0.35808],"15":[-0.37032,1.27638,0.39646],"17":[-0.35839,1.30329,0.43981],"18":[-0.36453,1.31365,0.44284],"19":[-0.36366,1.31693,0.44754],"20":[-0.36487,1.3256,0.44793],"21":[-0.35883,1.31801,0.41708],"22":[-0.32319,1.30114,0.36629],"24":[-0.30739,1.22532,0.28073],"27":[-0.31318,1.19116,0.26624],"29":[-0.32762,1.18728,0.28935],"31":[-0.34624,1.20365,0.3163],"33":[-0.35192,1.20406,0.3271],"42":[-0.44705,1.3195,0.0378],"45":[-0.49808,1.60515,-0.3685],"47":[-0.51508,1.68653,-0.44845],"49":[-0.63627,1.73166,-0.10571],"51":[-0.5128,1.74207,0.41087],"52":[-0.35382,1.58993,0.79862],"53":[-0.24087,1.33914,0.93175],"54":[-0.12089,1.04549,0.96033],"56":[0.04714,0.85962,0.80072],"59":[-0.06916,0.92958,0.69801],"61":[-0.27001,1.005,0.57129],"63":[-0.36318,1.16055,0.36461],"66":[-0.35134,1.20217,0.324],"l1":[-0.35926,1.18939,0.3106],"l2":[-0.37542,1.17466,0.2858],"l3":[-0.36705,1.18669,0.33668],"l4":[-0.36619,1.21031,0.3717],"l5":[-0.35227,1.22591,0.37507],"w0":[-0.34364,1.26547,0.32598],"w1":[-0.32356,1.23734,0.33746],"w2":[-0.30823,1.23922,0.37547],"w3":[-0.31147,1.22914,0.40843],"w4":[-0.34079,1.1971,0.41099],"w5":[-0.36161,1.17577,0.40046],"w6":[-0.37979,1.22585,0.3644],"w7":[-0.37198,1.27424,0.33452],"p0":[-0.38173,1.23702,0.37926],"p1":[-0.35229,1.18305,0.46873],"p2":[-0.27448,1.12398,0.5532],"p3":[-0.13889,1.0978,0.57165],"p4":[-0.04554,1.11389,0.54831],"p5":[-0.01253,1.15328,0.49572],"p6":[-0.02826,1.21452,0.46694],"s0":[-0.38173,1.23702,0.37926],"s1":[-0.37202,1.18305,0.45324],"s2":[-0.35106,1.12398,0.50807],"s3":[-0.32817,1.0978,0.48824],"s4":[-0.32568,1.11389,0.44344],"s5":[-0.33629,1.15328,0.36443],"s6":[-0.35016,1.21452,0.3102],"g1":[-0.35432,1.21193,0.29506],"g2":[-0.3467,1.22372,0.24166],"g3":[-0.34222,1.21565,0.24108],"g4":[-0.34064,1.1977,0.27133],"g5":[-0.35504,1.17868,0.30165],"g6":[-0.35561,1.16815,0.32294],"g7":[-0.3482,1.17266,0.34632],"g8":[-0.34576,1.18999,0.36252],"g9":[-0.3492,1.20146,0.35357],"h1":[-0.39366,1.13313,0.28914],"h2":[-0.42065,1.06172,0.241],"h3":[-0.42291,1.00971,0.20128],"h4":[-0.40393,1.03357,0.21475],"h5":[-0.38292,1.08596,0.26679],"h6":[-0.36693,1.14519,0.31373]};
  return {Hasta,Sling,bladeTracks,hastaGrips,slingGrips};
})();
if(typeof module!=='undefined'&&module.exports && typeof window==='undefined')module.exports=CastGear460;
