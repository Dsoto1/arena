#!/usr/bin/env python3
"""Build one fighter with the unchanged production image encoder and 436 validator.
A bake writes to assets/fighters/<fighter>-staged; then node tools/fighter-packs.js --seal <fighter>."""
from importlib.util import module_from_spec, spec_from_file_location
import argparse
from pathlib import Path
import json
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
spec = spec_from_file_location('cast', ROOT / 'tools/pack-cast.py')
cast = module_from_spec(spec)
spec.loader.exec_module(cast)
ROLES = {f['id']: f for f in json.loads((HERE / 'roles.json').read_text())}

# Draw the page boundaries and timings from the shipping profile. A staged actor
# gets its own ID, so a new one can be checked before it joins the live cast in 436.
CONTRACT = """
const F=require('./src/board/436-fighterpages');
const {role,data}=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const profile={...F.profiles.find(f=>f.id===role.rig),...role};
const frames={};
for(const [clip,keys] of Object.entries(profile.clips))for(const key of keys)
  frames[key]={pages:Array.from({length:8},(_,i)=>F.pageName(role.id,key===0?'idle':clip,i))};
if(data){
  const folder=data.cast1,grips=data.grips1;
  for(const name of Object.keys(F.limits)){
    const stock=folder[role.id+'-'+name+'.json'];
    const tier=F.withCast(name,{pages:{},cells:{}},profile,stock);
    F.withHands(name,tier,grips[role.id+'-enhanced.json'],{[role.id]:grips[role.id+'-sockets.json']},profile);
  }
}
console.log(JSON.stringify(frames));
"""


def contract(actor, data=None):
    frames = json.loads(subprocess.check_output(
        ['node', '-e', CONTRACT], cwd=ROOT, text=True,
        input=json.dumps({'role': ROLES[actor], 'data': data})))
    cast.require(len(frames) == 69, 'Incomplete rig')
    return frames


def strips(path, keys, bare):
    diagonals = json.loads((HERE / 'diagonal.json').read_text()).get(path.parent.name, [])
    size, anchor, suffix = (360, 258, '-empty') if bare else (480, 344, '')
    for key in keys:
        strip = cast.load(path / f'{key}{suffix}.png')
        cast.require(strip.size == (size*8, size), f'Invalid strip {key}')
        long_step = strip
        if not bare and str(key) in diagonals:
            long_step = cast.load(path / f'd{key}.png')
            cast.require(long_step.size == strip.size, f'Invalid longer step {key}')
        for face in range(8):
            # Even facings cross the diagonal of a board square.
            image = strip if face % 2 else long_step
            yield key, face, image.crop((size*face, 0, size*(face+1), size)), anchor


def audit(actor, files):
    tables = {k: {name: json.loads(b) for name, b in v.items() if name.endswith('.json')}
              for k, v in files.items()}
    keys = set(contract(actor, tables))
    cast.require(set(tables['grips1'][actor+'-sockets.json']) == keys, 'Incomplete hand frames')
    for folder, tiers in tables.items():
        seen = set(tiers)
        for filename, table in tiers.items():
            if filename.endswith('-sockets.json'):
                continue
            ppm = cast.PPM[filename.removesuffix('.json').split('-')[-1]]
            frames = table['cells'][actor]
            cast.require(set(frames) == keys and len(table['pages']) == 33, filename)
            for page in table['pages'].values():
                name = page['file']
                atlas = cast.load(cast.BytesIO(files[folder][name]))
                cast.require(atlas.size == (page['w'], page['h']), name)
                seen.add(name)
            for faces in frames.values():
                for page, x, y, w, h, ax, ay, unit in faces:
                    cast.require(0 < ax < w and 0 < ay < h and abs(unit-ppm*1.85*25.4/26) < 1e-6, page)
        cast.require(seen == set(files[folder]), 'Orphan files')
        print(folder, len(seen), sum(map(len, files[folder].values())), 'bytes')
    total = sum(len(blob) for group in files.values() for blob in group.values())
    print(actor, total, 'bytes')
    for tier in cast.PPM:
        name = f'{actor}-{tier}.json'
        idle = tables['cast1'][name]['pages'][actor+'-idle']['file']
        print(tier, 'first two files', len(files['cast1'][name])+len(files['cast1'][idle]), 'bytes')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('actor', choices=ROLES)
    cli.add_argument('work', type=Path, nargs='?', help='Omit to validate existing pack')
    args = cli.parse_args()
    actor = args.actor
    if args.work:
        source = args.work / actor / 'strips'
        keys = contract(actor)
        files = {folder: dict(cast.bake(actor, keys, strips(source, keys, bare), bare))
                 for folder, bare in [('cast1', False), ('grips1', True)]}
        files['grips1'][actor+'-sockets.json'] = (source / 'sockets.json').read_bytes()
    else:
        files = {folder: {f.name: f.read_bytes() for f in (cast.home(actor) / folder).glob(f'*{actor}-*')}
                 for folder in ['cast1', 'grips1']}
    audit(actor, files)
    if args.work:
        for folder, group in files.items():
            dest = cast.FIGHTERS / f'{actor}-staged' / folder
            dest.mkdir(exist_ok=True, parents=True)
            for name, blob in group.items():
                path = dest / name
                if path.exists():
                    cast.require(path.read_bytes() == blob, f'Different existing image {path}')
                else:
                    path.write_bytes(blob)


if __name__ == '__main__':
    main()
