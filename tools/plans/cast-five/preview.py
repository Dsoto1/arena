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
    if {'thraex', 'varinius'}.intersection(args.actors):
        from thraex_gear import dress
        dress(dest / 'src/board/446-handgear.js')
    if 'thraex' in args.actors:
        patch(dest / 'tools/perf95/cast-game.cjs', ('[...cast,null]', "[...cast,'thraex']"))
    if args.practice:
        practice(dest, roles)
    print(f'Staged {len(files)} files ({sum(f.stat().st_size for f in files):,} bytes) in {dest}')
    print('Run BUILD_REQUIRE_MIN=1 sh build.sh in that directory, then serve it over local HTTP.')


if __name__ == '__main__':
    main()
