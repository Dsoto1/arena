/* A9. Changed hand equipment for the fitted figures. One set of vector
   paths per item, in local millimetres. The hand matrices come from the
   same poses as the sprites. Keep paint independent of the game clock. */
var Hand446=(()=>{
  const gold='#da963b',light='#ffe09a',bronze='#875123',ink='#2b1d17',
    silver='#c3d3d9',bright='#fff5dc',blue='#4b6177',dark='#253143';
  const shapes=new Map(),yaw=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  const variants=new Set(['falcata','rudis','scissor','pilum','stones','psykhe','severedArm','severedLeg']);

  function make(type,back,signature){
    const paths=[];
    let round=false;
    function path(d,fill,edge,width=0){
      paths.push({round,p:typeof d==='string'?new Path2D(d):d,fill,edge,width});
    }
    const line=(d,c,w)=>path(d,null,c,w);
    const dot=(x,y,r,c,edge,w)=>{
      const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);path(p,c,edge,w);
    };
    function band(y,r=21){
      const d=`M-${r} ${y}H${r}`;
      round=true;line(d,bronze,19);line(d,light,8);round=false;
    }
    // Leave the centre of the haft inside the closed fist.
    function shaft(lo,hi,color='#794021',rim='#d99552',r=16){
      const d=`M0 ${lo}V-43M0 43V${hi}`;
      round=true;line(d,ink,2*r+9);line(d,color,2*r);line(d,rim,6);round=false;
    }
    function hilt(short=false){
      round=true;
      dot(0,-65,short?21:27,bronze,ink,7);dot(-6,-59,13,light);
      const d=short?'M-33 59H33':'M-52 61H52';
      line(d,ink,31);line(d,gold,20);line(d,light,6);round=false;
    }
    function blade(length,width,wood=false){
      const y=length-94;
      path(`M-${width} 69L-${width+5} 183L-${width-4} ${y}L0 ${length}L${width-4} ${y}L${width+5} 183L${width} 69Z`,
        wood?'#d49a50':silver,wood?ink:dark,9);
      path(`M0 69V${length}L${width-5} ${y}L${width+3} 183L${width} 69Z`,wood?bronze:blue);
      line(`M-${width-4} 75L-${width-1} 183L-${width-10} ${y}L0 ${length-5}`,wood?light:bright,9);
    }
    function boss(){
      dot(0,0,100,bronze,gold,12);dot(0,0,79,gold,ink,8);
      dot(-18,23,47,'#efbb60');dot(-34,42,18,bright);
    }
    if(signature && type==='dagger'){
      // Gold and blue pugio, measured from the fist to the leaf tip.
      path('M-44 89Q-26 150 -51 216Q-56 295 0 417Q56 295 51 216Q26 150 44 89Z',silver,dark,8);
      path('M-36 89Q-18 150 -43 216Q-48 295 0 417V89Z',blue);
      line('M0 96V301',light,5);
      round=true;
      line('M0 -88V-46M0 46V79',ink,30);
      line('M-51 79H51',bronze,29);line('M-51 79H51',gold,16);
      for(const s of [-1,1])dot(51*s,77,13,light,bronze,6);
      for(const y of [-88,79])dot(0,y,y<0?22:16,'#12427a',gold,12);
    }else if(signature && type==='rudis'){
      // Cato's practice sword has a rounded end and a visible wood grain.
      path('M-50 103Q-37 345 -55 628Q-56 728 0 733Q56 728 55 628Q37 345 50 103Z','#dda05f','#5a311c',8);
      path('M-42 104Q-30 345 -48 628Q-50 709 0 728V104Z','#b66a37');
      line('M-23 116C-12 271 -34 493 -21 667M14 107C4 227 24 481 13 694','#8b4725',4);
      line('M42 108Q30 339 46 620Q46 688 23 708','#ffdc96',6);
      round=true;
      line('M0 -91V-46M0 46V81','#834528',30);
      line('M-65 86H65','#6a351f',43);line('M-65 86H65','#bc6735',32);
      for(const s of [-1,1])dot(65*s,86,17,'#e2a667');
      dot(0,-91,30,'#e2a667','#723b20',6);
    }else if(signature && type==='parma'){
      const panel='M-230 -276Q-228 -311 -140 -310H140Q228 -311 230 -276V276Q228 311 140 310H-140Q-228 311 -230 276Z';
      path(panel,back?'#593522':'#115338',ink,34);
      line(panel,'#afb5a5',23);line(panel,'#ede1bf',7);
      if(back){
        for(const x of [-72,72]){
          line('M'+x+' -262V262','#8b5734',24);
          for(const y of [-258,-140,140,258])dot(x,y,9,bronze);
        }
        line('M-80 0H80',ink,42);line('M-80 0H80','#a76935',24);
        for(const i of [-72,72])dot(i,0,18,gold);
      }else{
        // The five enamel bands follow the same taper as the sculpt.
        for(const [i,c] of ['#327235','#4d8939','#639536','#819f37','#9ba93c'].entries()){
          const x=230*(.98-(i+1)*.109),y=310*(.98-(i+1)*.086);
          const tint=new Path2D();
          tint.moveTo(-x,-y+15);tint.quadraticCurveTo(0,-y-12,x,-y+15);
          tint.lineTo(x,y-15);tint.quadraticCurveTo(0,y+12,-x,y-15);tint.closePath();
          path(tint,c);
        }
        line('M-205 -254Q-201 -282 -139 -282H139Q201 -282 205 -254V254Q201 282 139 282H-139Q-201 282 -205 254Z','#093326',10);
        for(const s of [-1,1])for(const d of [-1,1]){
          const bolt=new Path2D();
          bolt.moveTo(35*s,78*d);
          bolt.bezierCurveTo(124*s,133*d,60*s,210*d,169*s,256*d);
          bolt.bezierCurveTo(92*s,210*d,172*s,133*d,81*s,78*d);
          path(bolt,'#15332c');
          const seam=new Path2D();
          seam.moveTo(35*s,78*d);seam.bezierCurveTo(124*s,133*d,60*s,210*d,169*s,256*d);
          line(seam,'#e3ac47',8);
        }
        dot(0,0,118,'#444e43',ink,9);dot(0,0,104,bronze,gold,12);
        dot(0,0,80,'#afbeae',light,6);dot(-13,17,49,'#e3daba');
        dot(0,0,37,'#185b3f',ink,6);
        for(let i=0;i<12;i++)dot(98*Math.cos(i*Math.PI/6),98*Math.sin(i*Math.PI/6),7,light);
      }
    }else if(signature && type==='sica'){
      // Curve in local +X. Keep the grip inside the fist and the cutting
      // point at (+192, +572) even when just the shield has been lost.
      path('M-44 94V304Q-40 439 192 572Q46 357 44 304V94Z','#c4c9b5',dark,8);
      path('M-36 94V304Q-25 439 192 572Q0 391 0 304V94Z','#59605b');
      line('M33 96V304Q38 356 188 567',bright,7);
      round=true;
      line('M0 -88V-46M0 46V83',ink,30);
      line('M-58 83H58',ink,29);line('M-58 83H58',gold,19);
      for(const s of [-1,1])dot(56*s,81,14,light,bronze,6);
      dot(0,-88,27,gold,ink,6);dot(-6,-81,12,light);
    }else if(type==='round'||type==='parma'||type==='scutum'){
      const red=type==='scutum',sun=type==='parma';
      const panel='M-221 -409H221Q264 -409 264 -366V366Q264 409 221 409H-221Q-264 409 -264 366V-366Q-264 -409 -221 -409Z';
      const field=back?'#5c3425':red?'#9a261e':sun?'#142332':'#174880';
      if(red){
        path(panel,field,ink,40);line(panel,gold,26);line(panel,light,7);
      }else{
        dot(0,0,324,field,ink,38);dot(0,0,324,null,gold,25);
        dot(0,0,323,null,light,8);dot(0,0,297,null,bronze,9);
      }
      if(back){
        line('M-96 0H96',ink,70);line('M-96 0H96','#ae7242',33);
        dot(-89,0,20,gold);dot(89,0,20,gold);
      }else if(sun){
        // Sol, Aulus's black lacquer disc and alternating gilt rays.
        const rays=new Path2D(),facets=new Path2D(),rivets=new Path2D();
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a),r=i%2?195:256;
          const x=c*88,y=s*88;
          rays.moveTo(x+s*23,y-c*23);rays.lineTo(c*r,s*r);rays.lineTo(x-s*23,y+c*23);rays.closePath();
          facets.moveTo(x,y);facets.lineTo(c*r,s*r);facets.lineTo(x-s*23,y+c*23);facets.closePath();
          rivets.moveTo(c*275+11,s*275);rivets.arc(c*275,s*275,11,0,Math.PI*2);
        }
        path(rays,gold);path(facets,light);path(rivets,light);boss();
      }else{
        // Cassius's silver wings and the taller red legionary scutum.
        const wings=new Path2D(),feathers=new Path2D();
        for(const sign of [-1,1]){
          const n=red?388:241;
          path(`M0 ${sign*90}L-26 ${sign*141}L0 ${sign*n}L26 ${sign*141}Z`,gold);
          for(let j=0;j<5;j++){
            const p=j%2?feathers:wings,a=sign*(red?223-j*11:187-j*8),h=red?280-j*97:156-j*77;
            p.moveTo(sign*69,54-j*25);p.quadraticCurveTo(a*.78,h*.6,a,h);
            p.quadraticCurveTo(a*.88,h*.52-41,sign*69,21-j*25);p.closePath();
          }
        }
        path(wings,red?light:bright);path(feathers,gold);
        if(red)path('M-119 -113H119V113H-119Z',bronze,light,10);
        else dot(0,0,270,null,light,9);
        boss();
      }
    }else if(type==='axe'||type==='labrys'){
      const twin=type==='labrys',y=twin?720:393;
      shaft(twin?-193:-132,y+54,'#78341f','#d67836',21);
      round=true;line('M0 -118V-46M0 46V143','#981f12',36);round=false;
      for(const v of [-116,146,y-70,y+62])band(v,27);
      for(const side of twin?[-1,1]:[1]){
        const edge=new Path2D(),iron=new Path2D(),ridge=new Path2D();
        // The wrist frame directs local +X into the cut. Preserve the
        // sign when looking across the edge from the opposite side.
        iron.moveTo(0,y-53);iron.quadraticCurveTo(side*155,y-25,side*156,y-171);
        iron.quadraticCurveTo(side*381,y,side*156,y+171);
        iron.quadraticCurveTo(side*155,y+25,0,y+53);iron.closePath();
        edge.moveTo(side*156,y-171);edge.quadraticCurveTo(side*277,y,side*156,y+171);
        edge.quadraticCurveTo(side*381,y,side*156,y-171);
        ridge.moveTo(0,y);ridge.lineTo(side*213,y);ridge.lineTo(side*156,y-171);ridge.quadraticCurveTo(side*155,y-25,0,y-53);
        path(iron,'#99afbf',dark,12);path(ridge,blue);path(edge,bright);
      }
      if(!twin){line('M-81 393H0',dark,100);line('M-73 347V439',gold,11)}
      round=true;dot(0,y,47,bronze,ink,8);dot(0,y,33,gold);dot(-7,y+7,17,light);
    }else if(['spear','trident','jade','pilum'].includes(type)){
      const j=type==='jade',tr=type==='trident',pilum=type==='pilum';
      shaft(pilum?-567:-729,pilum?658:1043,j?'#227c5c':'#784025',j?'#74d5af':'#dd9d67',14);
      band(pilum?625:968);band(pilum?-558:-719);
      if(tr){
        line('M-102 1020H102',dark,33);line('M-102 1020H102',gold,16);
        for(const x of [-100,0,100]){
          line(`M${x} 1020V1241`,dark,24);line(`M${x} 1020V1241`,silver,13);
          path(`M${x-21} 1232L${x} 1298L${x+21} 1232Z`,bright,blue,5);
        }
      }else if(pilum){
        line('M0 650V1241',dark,24);line('M0 650V1241',silver,11);
        dot(0,675,27,bronze);path('M-20 1225L0 1295L20 1225Z',bright,blue,6);
      }else{
        path('M0 1018L-34 1124L0 1290L34 1124Z',j?'#39ab80':silver,dark,8);
        path('M0 1021L-29 1124L0 1280Z',j?'#acffe2':bright);
        if(j)path('M-27 1010L-56 862L-4 937L32 845L21 1010Z','#b33220',bronze,5);
      }
    }else if(type==='bow'||type==='crossbow'){
      if(type==='bow'){
        line('M-207 -458V458',light,7);
        const arc='M-207 -458Q-54 -314 -18 -159L0 -45M0 45L-18 159Q-54 314 -207 458';
        line(arc,ink,34);line(arc,'#ad6335',22);line(arc,light,6);
        dot(-207,-458,16,gold);dot(-207,458,16,gold);
      }else{
        shaft(-124,472,'#874627',gold,25);
        line('M-238 358Q0 752 238 358',dark,32);
        line('M-238 358Q0 752 238 358',silver,13);
        line('M-238 358H238',light,7);line('M0 251V592',gold,13);
        path('M-18 565L0 625L18 565Z',bright,blue,6);
      }
    }else if(type==='mace'||type==='flail'||type==='hammer'){
      const h=type==='hammer',f=type==='flail';
      shaft(-101,f?355:h?610:505,f?'#cc8d45':'#693921',light,19);
      band(f?342:h?517:426);band(-91);
      if(h){
        path('M-121 543H121V655H-121Z',dark,ink,12);
        path('M-120 611H120V653H-120Z',blue);
        line('M-119 648H119',silver,10);band(600,27);
      }else for(const n of f?[-1,0,1]:[0]){
        const x=n*84,y=f?540-Math.abs(n)*80:516,r=f?33:72;
        if(f)line(`M0 343L${x} ${y}`,blue,15);
        dot(x,y,r,dark,ink,8);dot(x-r*.25,y+r*.26,r*.55,blue);
        for(let i=0;i<6;i++){
          const a=Math.PI*i/3;
          dot(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.26,silver,blue,5);
        }
      }
    }else if(type==='scissor'){
      line('M0 -160V98',dark,90);line('M0 -153V98',blue,49);
      line('M-95 195Q0 0 95 195',blue,39);line('M-95 195Q0 0 95 195',bright,21);
    }else if(type==='lyre'){
      const d='M-99 331C-162 214 -99 20 0 38C99 20 162 214 99 331Z';
      line(d,bronze,35);line(d,gold,23);
      for(const i of [-60,-20,20,60])line(`M${i} 330V81`,light,6);
    }else if(type==='sling'){
      line('M-13 -38Q-64 -183 0 -316Q55 -157 13 -38',light,10);
      dot(0,-312,41,bronze,ink,10);dot(0,-311,26,blue);
    }else if(type==='stones'){
      for(const i of [-1,1,0])dot(39*i,74-29*Math.abs(i),31,'#b19a7d','#5b4e40',8);
    }else if(type==='severedLeg'||type==='severedArm'){
      const leg=type==='severedLeg';
      line(leg?'M0 43L34 344L0 641M0 -44V-112':'M0 43L28 254L0 476M0 -43V-87','#9d6145',leg?102:76);
      line(leg?'M0 43L34 344L0 641':'M0 43L28 254L0 476','#cd8d63',leg?57:37);
      line(leg?'M0 572V657H102':'M0 409V476L31 505',leg?ink:'#ba8159',70);
    }else{
      const small=type==='dagger',wood=type==='rudis'||type==='club';
      if(type==='falcata'||type==='sica'){
        const cut=type==='falcata'?'M-22 69Q-43 322 17 566Q70 493 22 69Z':'M-21 69L-14 268L-46 501Q54 407 23 69Z';
        path(cut,silver,dark,8);
        line(type==='falcata'?'M-17 78Q-34 323 16 546':'M-13 76L-6 268L-37 482',bright,10);
      }else if(type==='psykhe'){
        line('M0 69Q65 238 0 377T0 709','#373465',55);
        line('M0 69Q65 238 0 377T0 709','#a7bfff',25);
      }else blade(small?271:type==='flavgl'?675:570,small?19:32,wood);
      if(type==='flavgl')line('M0 90V531',gold,11);
      hilt(small);
    }
    return {paths,flat:paths.filter(p=>!p.round),round:paths.filter(p=>p.round)};
  }

  // In the bake, yaw is followed by a 30 degree camera elevation.
  // Ground y=0 in the caller is the bottom of the stone base.
  const factor=.8*32.5/(1.85*25.4),floor=3.2*1.85/32.5,cos30=Math.sqrt(.75);
  // The shield projects forward of the palm. Show its post when
  // the camera sees the back of the shield or skims the rim.
  function brace(g,m,c,s,X,Y,x,y,scale){
    const kx=c*m[9]+s*m[11],ky=(c*m[11]-s*m[9])*.5-(m[10]+floor)*cos30;
    const dx=x+scale*kx-X,dy=y+scale*ky-Y;
    const p=new Path2D();
    p.moveTo(X,Y);p.lineTo(X+dx*.84,Y+dy*.84);
    g.lineWidth=scale*.046;g.strokeStyle=ink;g.stroke(p);
    g.lineWidth=scale*.025;g.strokeStyle=gold;g.stroke(p);
  }
  function paint(g,socket,face,key,hand,role,x,y,tw,front,point){
    if(!key||key==='chariotCard'||!socket||!yaw[face]||!(tw>0))return;
    const type=variants.has(key)?key:t93Weapon(key)?.t;
    if(!type)return;
    const shield=type==='scutum'||type==='parma'||type==='round';
    const m=shield&&hand==='L'?socket.shield:socket[hand];
    if(!m)return;
    let [xx,xy,xz,yx,yy,yz,zx,zy,zz,cx,cy,cz]=m;
    if(shield){
      // A shield on the right faces out from the knuckles. Its centre
      // rides ahead of the closed grip just like the left-hand post.
      if(hand==='R'){
        zx=xx;zy=xy;zz=xz;
      }
      const pad=(role==='aulus' ? .063 : 0)+(hand==='R' ? .106 : 0);
      cx+=zx*pad;cy+=zy*pad;cz+=zz*pad;
      if(type==='scutum'||hand==='R'){
        // The scutum stays upright in its shield plane as the wrist rolls.
        const h=Math.hypot(zx,zz);
        if(h>.001){
          xx=zz/h;xy=0;xz=-zx/h;
          yx=zy*xz;yy=h;yz=-zy*xx;
        }else{
          xx=1;xy=xz=yx=yy=0;yz=-zy;
        }
      }
    }

    const [c,s]=yaw[face],depth=c*cz-s*cx;
    // Two passes give the body its proper occluding side for each facing.
    if(!point&&(depth>0)!==front)return;
    const nz=(c*zz-s*zx)*cos30+zy*.5,back=shield&&nz<0;
    const signature=role==='thraex'&&(key==='sica'||key==='thracian')||role==='varinius'&&key==='pugio'||role==='cato'&&key==='rudis';
    const id=(signature?role+'-':'')+type+(back?'-back':'');
    let item=shapes.get(id);
    if(!item){item=make(type,back,signature);shapes.set(id,item)}
    let a=c*xx+s*xz,b=(c*xz-s*xx)*.5-xy*cos30;
    const u=c*yx+s*yz,v=(c*yz-s*yx)*.5-yy*cos30;
    // Give a foreshortened edge its physical thickness. Do not reverse
    // the socket or the cutting face even on a nearly edge-on view.
    const width=shield ? .067 : signature ? .14 : type==='axe'||type==='labrys' ? .20 :
      type==='bow'||type==='crossbow'||type==='lyre' ? .14 : .52;
    const area=a*v-b*u,len=Math.hypot(u,v);
    if(len>.001&&Math.abs(area)<width*len){
      const t=((area<0?-width:width)-area/len)/len;
      a+=t*v;b-=t*u;
    }
    const scale=tw*factor,k=scale/1000;
    if(point)return {
      x:scale*(c*cx+s*cz)+k*(a*point[0]+u*point[1]),
      y:scale*(depth*.5-(cy+floor)*cos30)+k*(b*point[0]+v*point[1])
    };
    g.save();
    try{
      const X=x+scale*(c*cx+s*cz),Y=y+scale*(depth*.5-(cy+floor)*cos30);
      g.lineJoin='round';g.lineCap='round';
      const post=shield&&Math.abs(nz)<.68&&socket[hand];
      if(post&&!back)brace(g,post,c,s,X,Y,x,y,scale);
      // Keep a round haft round. A flat axe bit can be nearly edge-on
      // without reducing its shaft to a hairline.
      const cylinder=len>.01&&Math.abs(area)<len*.77;
      for(let pass=0;pass<2;pass++){
        const round=pass===1;
        if(round&&(!cylinder||!item.round.length))break;
        const paths=cylinder?(round?item.round:item.flat):item.paths;
        g.save();
        try{
          if(round)g.transform(k*v/len,-k*u/len,u*k,v*k,X,Y);
          else g.transform(a*k,b*k,u*k,v*k,X,Y);
          for(const part of paths){
            if(part.fill){g.fillStyle=part.fill;g.fill(part.p)}
            if(part.edge){g.strokeStyle=part.edge;g.lineWidth=part.width;g.stroke(part.p)}
          }
        }finally{g.restore()}
      }
      if(post&&back)brace(g,post,c,s,X,Y,x,y,scale);
    }finally{g.restore()}
  }
  function tip(socket,face,role,key,point){
    return paint(null,socket,face,key,'R',role,0,0,1,false,point);
  }
  return {paint,tip};
})();
