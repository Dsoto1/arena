"""Install the release and flight painter only in the local review tree."""
import json


def stage(dest, study, patch):
    root = dest / 'src/board'
    # Read the active hand directly from the sculpt, including empty-hand
    # poses. A new kit needs no duplicate embedded left-hand table.
    sockets = json.loads((study / 'packs/grips1/damnatio-sockets.json').read_text())
    grips = {k: v['R'][9:] for k, v in sockets.items()}
    lib = (study / 'sling.js').read_text()
    lib += 'const slingGrips=' + json.dumps(grips, separators=(',', ':')) + ';\n'
    lib += (study / 'sling-board.js').read_text()
    path = root / '437-fitted.js'
    current = path.read_text()
    reach = "['trident','hasta'].includes(p.wR?.key)" if "'trident','hasta'" in current else "p.wR?.key==='trident'"
    patch(path,
          ('  const slash = an100Slash;', lib + '\n  const slash = an100Slash;'),
          (reach + '?p.wR.r:1', '('+reach+"||p.wR?.key==='sling')?p.wR.r:1"),
          ('    const q = target?.ref;', """    const q = target?.ref;
    if(armSling(p,src,target,actor,row))return;"""),
          ('    if(now>shot.impact){', '    if(!shot.sling&&now>shot.impact){'),
          ('    const {start,impact,hold,end,outcome} = shot;', """    if(shot.sling)return slingPose(shot,p,src,now);
    const {start,impact,hold,end,outcome} = shot;"""),
          ("Hand446.paint(ctx,socket,face,p.wR.key,'R',src.role,x,y,TW,front);",
           "if(src.role!=='damnatio'||p.wR.key!=='sling')Hand446.paint(ctx,socket,face,p.wR.key,'R',src.role,x,y,TW,front);"),
          ('    if(socket)gear(src,p,socket,face,x,y,opt,false);',
           """    const sling=src.role==='damnatio'&&p?.wR?.key==='sling'&&
      slingCell(p,socket,image?key:0,face,x,y,changed);
    if(sling)slingPaint(sling,x,y,opt,false);
    if(socket)gear(src,p,socket,face,x,y,opt,false);"""),
          ('    if(socket)gear(src,p,socket,face,x,y,opt,true);',
           """    if(sling)slingPaint(sling,x,y,opt,true);
    if(socket)gear(src,p,socket,face,x,y,opt,true);"""),
          ('  return {available:!kill', '  return {ownsSling,paintStone,finishSling:q=>slingFeedback.delete(q),available:!kill'))
    # Reuse the projectile queue, RAF and retirement in both painters.
    # One entry, one impact. Retain the original cosmetic random draws.
    base = root / '55-anim.js'
    patch(base,
          ('let kind=null,before=null,locBefore=null;', 'let kind=null,before=null,locBefore=null,slingOwned=false;'),
          (';projectile(kind,from,to,{arc:kind===', """;slingOwned=kind==='stone'&&Fitted437.ownsSling(p,src,t);
    if(!slingOwned)projectile(kind,from,to,{arc:kind==="""),
          ("if(hit)STUCK.push({kind,ref:tgt,loc:'chest'", "if(slingOwned){Fitted437.finishSling(tgt);return r;}\n      if(hit)STUCK.push({kind,ref:tgt,loc:'chest'"))
    for file in [base, root / '323-v101proj.js']:
        patch(file,
              ('const P=PROJ[i];const k=(now-P.t0)/P.dur;', """const P=PROJ[i];
    if(P.sling437){
      if(!Fitted437.paintStone(P.sling437))PROJ.splice(i,1);
      continue;
    }
    const k=(now-P.t0)/P.dur;"""))
    patch(dest / 'src/ui/11-extra.js',
          ('HITFX.splice(i,1);continue}const m=center(h.r,h.c);',
           'HITFX.splice(i,1);continue}if(k<0)continue;const m=center(h.r,h.c);'),
          ("h.kind==='pillar'?m.y-TW*0.6:m.y-TW*0.45", "h.kind==='pillar'?m.y-TW*0.6:m.y-TW*(h.slingHeight??.45)"))
