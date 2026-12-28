#!/usr/bin/env python3
"""Stage a standalone local test tree. Run BUILD_REQUIRE_MIN=1 sh build.sh there."""
import argparse
import json
from pathlib import Path
import shutil


def patch(path, *changes):
    text = path.read_text()
    for old, new in changes:
        if text.count(old) != 1:
            raise ValueError(f'Review {path.name} before staging. Expected one occurrence of {old!r}')
        text = text.replace(old, new)
    path.write_text(text)


def pack_files(packs, actor):
    """Copy only the selected actor and only the files named by its manifests."""
    for folder, tiers in [('cast1', ('standard', 'enhanced', 'ultra')), ('grips1', ('enhanced',))]:
        source = packs / folder
        for tier in tiers:
            manifest = source / f'{actor}-{tier}.json'
            pages = json.loads(manifest.read_text())['pages']
            if len(pages) != 33:
                raise ValueError(f'Incomplete pack {manifest}')
            yield manifest
            for page, info in pages.items():
                filename = info['file']
                if (Path(filename).name != filename or not page.startswith(actor + '-')
                        or filename != f'{tier}-{page}.webp'):
                    raise ValueError(f'Unexpected page {filename} in {manifest}')
                yield source / filename
    yield packs / 'grips1' / f'{actor}-sockets.json'


def practice(dest, roles):
    # The original practice sheet has five portraits. Use the staged idle
    # frame for extra seats, outside assets/ so pack measurements stay exact.
    from PIL import Image
    classes = [r['cls'] for r in roles]
    for role in roles:
        actor = role['id']
        folder = dest / 'assets/fighters/cast1'
        data = json.loads((folder / f'{actor}-ultra.json').read_text())
        key, x, y, w, h, *_ = data['cells'][actor]['0'][0]
        with Image.open(folder / data['pages'][key]['file']) as sheet:
            sheet.crop((x, y, x+w, y+h)).save(dest / f"lineup-{role['cls']}.png")
    columns = 6 if len(roles) == 1 else (6 + len(roles)) // 2
    old = "['soldier','amazonia','slave']"
    anchor = "figure.className='figure439';"
    patch(dest / 'src/playnow/439-duel.js',
          (old, json.dumps(['soldier', 'amazonia', 'slave', *classes])),
          ('repeat(5,minmax(0,1fr))', f'repeat({columns},minmax(0,1fr))'),
          (anchor, anchor + "\n      if(i>=5)figure.style.background="
           "'url(lineup-'+k.cls+'.png) center / contain no-repeat';"))


def blade_fx(dest, study, actors):
    """Use the rig data only for equipped weapons in the isolated build."""
    tracks = {}
    for actor in actors:
        if actor in ('thraex', 'varinius', 'cato'):
            tracks[actor] = json.loads((study / f'{actor}-tips.json').read_text())
    if 'trajan' in actors:
        tracks['trajan'] = {'weapon': 'hasta'}
    if not tracks:
        return
    # Let the changed-kit painter project the tip through the same axes
    # it uses to place the weapon, even when it widens a thin profile.
    patch(dest / 'src/board/446-handgear.js',
          ('function paint(g,socket,face,key,hand,role,x,y,tw,front){',
           'function paint(g,socket,face,key,hand,role,x,y,tw,front,point){'),
          ('if((depth>0)!==front)return;', 'if(!point&&(depth>0)!==front)return;'),
          ('    const scale=tw*factor,k=scale/1000;', """    const scale=tw*factor,k=scale/1000;
    if(point)return {
      x:scale*(c*cx+s*cz)+k*(a*point[0]+u*point[1]),
      y:scale*(depth*.5-(cy+floor)*cos30)+k*(b*point[0]+v*point[1])
    };"""),
          ('  return {paint};', """  function tip(socket,face,role,key,point){
    return paint(null,socket,face,key,'R',role,0,0,1,false,point);
  }
  return {paint,tip};"""))
    lib = (study / 'blade-trail.js').read_text()
    if 'trajan' in actors:
        # Starting gear does not fetch the full changed-hand manifest.
        # Its right grip and shaft are the same six values, taken directly
        # from the bake, including walk, pivot, hit and recovery.
        mounts = json.loads((study / 'packs/grips1/trajan-sockets.json').read_text())
        grip = {key: row['R'][3:6]+row['R'][9:] for key, row in mounts.items()}
        lib += (study / 'hasta.js').read_text()
        lib += 'const hastaGrips=' + json.dumps(grip, separators=(',', ':')) + ';\n'
        lib += (study / 'hasta-board.js').read_text()
        patch(dest / 'src/board/437-fitted.js',
              ('if(p.wR)Hand446.paint(', "if(p.wR&&!(src.role==='trajan'&&p.wR.key==='hasta'))Hand446.paint("),
              ('    if(socket)gear(src,p,socket,face,x,y,opt,false);',
               """    const spear=src.role==='trajan' && p?.wR?.key==='hasta' &&
      readyHasta(p,socket,face,image?key:0,P.name);
    if(spear)drawHasta(spear,x,y,opt,false);
    if(socket)gear(src,p,socket,face,x,y,opt,false);"""),
              ('    if(socket)gear(src,p,socket,face,x,y,opt,true);',
               """    if(spear){
      drawHasta(spear,x,y,opt,true);
      if(image&&P.name==='attack'&&top!=null)hastaLight(p,src,P,changed,face,x,y,spear);
    }
    if(socket)gear(src,p,socket,face,x,y,opt,true);"""))
        patch(dest / 'src/board/437-fitted.js',
              ('  an100Slash = function(p, row, src, target) {',
               """  an100Slash = function(p, row, src, target) {
    pendingHasta.delete(p);"""),
              ('    shots.set(p,shot);',
               """    shots.set(p,shot);
    if(shot.blade?.weapon==='hasta')pendingHasta.set(p,q);"""))
    tables = json.dumps(tracks, separators=(',', ':'))
    patch(dest / 'src/board/437-fitted.js',
          ('  const slash = an100Slash;',
           f'  const bladeTracks={tables};\n{lib}\n  const slash = an100Slash;'),
          ('    shots.set(p,shot);', """    const track=bladeTracks[actor.role];
    if(track && track.weapon===src.w.key && track.weapon===p.wR?.key && row!=='attack'){
      // A recognized attack owns this effect, including when FX are off.
      // Never queue an independent tile arc over a fallback or the trail.
      shot.bladeRow=row;
      if(SETTINGS.fx!==false){
        shot.blade=track;
        AN100.stats.vfx=(AN100.stats.vfx||0)+1;
      }
    }
    shots.set(p,shot);"""),
          ('    an100Kick(true);\n    return slash.apply(this, arguments);',
           '    an100Kick(true);\n    if(!shot.bladeRow)return slash.apply(this, arguments);'),
          ('src.frames[P.name]?.[P.i]?.[face]',
           'src.frames[P.name]?.[strikeCell(src,P,changed,P.i)]?.[face]'),
          ('    drawn.set(p,{role:src.role,',
           """    if(image && P.name==='attack' && top!=null)bladeTrail(p,src,P,changed,face,x,y);
    drawn.set(p,{role:src.role,"""))

    if 'trajan' in actors:
        patch(dest / 'src/board/437-fitted.js',
              ('    const key=src.profile.clips[P.name]?.[P.i]??0;',
               """    const at=hastaCell(p,src,P);
    const key=src.profile.clips[P.name]?.[at]??0;"""),
              ('strikeCell(src,P,changed,P.i)]?.[face]', 'strikeCell(src,P,changed,at)]?.[face]'))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('dest', type=Path, help='New, unused directory outside the checkout')
    p.add_argument('actors', nargs='+', help='Staged actor IDs, e.g. varinius')
    p.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[3])
    p.add_argument('--practice', action='store_true', help='Also add local Practice buttons (Pillow)')
    args = p.parse_args()
    root, dest = args.root.resolve(), args.dest.resolve()
    if dest == root or root in dest.parents or dest.exists() or args.dest.is_symlink():
        p.error('Use a new directory outside the checkout')
    study = root / 'tools/plans/cast-five'
    registry = {r['id']: r for r in json.loads((study / 'roles.json').read_text())}
    if len(set(args.actors)) != len(args.actors) or not set(args.actors) <= registry.keys():
        p.error('Select distinct actors from ' + ', '.join(registry))
    roles = [registry[k] for k in args.actors]
    files = [f for actor in args.actors for f in pack_files(study / 'packs', actor)]
    for f in files:
        if not f.is_file():
            p.error(f'Missing {f}')
    dest.mkdir(parents=True)
    for name in ('src', 'assets', 'server'):
        shutil.copytree(root / name, dest / name)
    for name in ('build.sh', 'version.json'):
        shutil.copy2(root / name, dest)
    shutil.copytree(root / 'tools', dest / 'tools',
                    ignore=shutil.ignore_patterns('plans', 'art', 'deploy', 'release.sh',
                                                  'node_modules', '.esb', 'reg', '__pycache__'))
    for f in files:
        target = dest / 'assets/fighters' / f.parent.name / f.name
        if target.exists():
            raise ValueError(f'Already registered in this checkout: {f.name}')
        shutil.copy2(f, target)
    # Put the null default before the class data so Thraex keeps his Thracian shield.
    anchor = '\n  ].map(f=>({...FIGHTERS'
    patch(dest / 'src/board/436-fighterpages.js',
          (anchor, ',\n    ' + ',\n    '.join(map(json.dumps, roles)) + anchor),
          ('...f,shield:null', 'shield:null,...f'))
    if 'trajan' in args.actors:
        patch(dest / 'src/board/437-fitted.js',
              ("p.wR?.key==='trident'?p.wR.r:1", "['trident','hasta'].includes(p.wR?.key)?p.wR.r:1"))
    patch(dest / 'tools/tests/tfitCast.js',
          ('Object.keys(pack.pages).length,330', 'Object.keys(pack.pages).length,66*(F.profiles.length+F.cast.length)'),
          ('Object.keys(pack.hands.cells).length,5', 'Object.keys(pack.hands.cells).length,F.profiles.length+F.cast.length'))
    if {'thraex', 'varinius', 'cato', 'trajan'}.intersection(args.actors):
        from thraex_gear import dress
        dress(dest / 'src/board/446-handgear.js')
        blade_fx(dest, study, args.actors)
    if 'damnatio' in args.actors:
        import sling_stage
        sling_stage.stage(dest, study, patch)
    if 'thraex' in args.actors:
        patch(dest / 'tools/perf95/cast-game.cjs', ('[...cast,null]', "[...cast,'thraex']"))
    if 'cato' in args.actors:
        import guard_cache
        guard_cache.stage(dest, patch)
    if args.practice:
        practice(dest, roles)
    print(f'Staged {len(files)} files ({sum(f.stat().st_size for f in files):,} bytes) in {dest}')
    print('Run BUILD_REQUIRE_MIN=1 sh build.sh in that directory, then serve it over local HTTP.')


if __name__ == '__main__':
    main()
