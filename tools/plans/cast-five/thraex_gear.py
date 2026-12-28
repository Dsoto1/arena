"""Keep the printed fighter's own gear in the local 446 preview."""

# These shapes use the same millimetre coordinates as the three sculpts. Keep the
# shared items and cache entries untouched when another class holds a sica,
# pugio, rudis or Thracian shield. The main renderer still owns the sockets, projection and depth.
SHAPES = """    if(signature && type==='dagger'){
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
    }else if(type==='round'||type==='parma'||type==='scutum'){"""


def dress(path):
    """Patch the temporary preview's hand painter before running build.sh."""
    changes = (
        ('function make(type,back){', 'function make(type,back,signature){'),
        ("    if(type==='round'||type==='parma'||type==='scutum'){", SHAPES),
        ("    const id=back?type+'-back':type;",
         "    const signature=role==='thraex'&&(key==='sica'||key==='thracian')||role==='varinius'&&key==='pugio'||role==='cato'&&key==='rudis';\n"
         "    const id=(signature?role+'-':'')+type+(back?'-back':'');"),
        ('item=make(type,back);', 'item=make(type,back,signature);'),
        ('const width=shield ? .067 :', 'const width=shield ? .067 : signature ? .14 :'),
    )
    source = path.read_text()
    for before, after in changes:
        if source.count(before) != 1:
            raise ValueError(f'Unexpected {path.name} at {before!r}')
        source = source.replace(before, after)
    path.write_text(source)
