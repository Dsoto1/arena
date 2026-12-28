#!/usr/bin/env python3
"""Bake the three printed digital loadouts in the 436 directional page format.

Run the Phase 2B study (a417c1a559) in a separate, clean worktree, using
tools/plans/cast2b/make.sh with an empty scratch directory. Pass that worktree's
tools/plans/cast2b/public, tools/plans/soldier/art, and scratch/soldier/render
to this script, in order. The second directory supplies the measured layer
order, the third the original Soldier PNGs, before WebP quantization.
For the changed-hands sheets, use --grips decimus ART RENDER with the same
two Soldier directories, or --grips tullia STRIPS / --grips don STRIPS with
the corresponding 78 px/m empty-handed renders (one 8-column PNG per key).
Use --check --grips NAME to validate a single set. Run --check for stock only
or --check-all to include changed-hand sets, sockets and combined budgets.
A bake writes to assets/fighters/<fighter>-staged. Seal it with
node tools/fighter-packs.js --seal <fighter>, which names the folder after its content.
Python 3, Pillow (13.0.0, libwebp 1.6.0 for identical bytes), Node. No bake is
needed to play, build or deploy.
"""
import argparse
from collections import defaultdict
from functools import lru_cache
from io import BytesIO
import json
from pathlib import Path
import subprocess

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FIGHTERS = ROOT / 'assets/fighters'
PPM = {'standard': 52, 'enhanced': 78, 'ultra': 104}
ROLES = ('decimus', 'tullia', 'don')
# Baked by tools/plans/cast-five/pack.py with the same encoder. Checked here with the rest.
CAST = ROLES + ('varinius', 'thraex', 'cato', 'trajan', 'damnatio')
SOLDIER = {'base', 'skin', 'tunic', 'face0', 'straps', 'tassets', 'wraps',
           'belt', 'helmet', 'gladius'}
PAD = 2

# Ask the game for the exact clip-to-key and clip-to-page mappings. In
# particular attack6 denotes a different numeric key for axe and sword.
CONTRACT = r"""
const F = require('./src/board/436-fighterpages.js');
const data = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));
const schema = {};
for (const id of data.ids) {
  const profile = F.cast.find(f => f.id === id);
  const frames = schema[id] = {};
  for (const [clip,keys] of Object.entries(profile.clips)) keys.forEach((key,i) => {
    const tag = key === 0 ? 'idle' : clip+i;
    frames[key] = {tag, pages:Array.from({length:8}, (_,face) =>
      F.pageName(id,key === 0 ? 'idle' : clip,face))};
  });
  if (Object.keys(frames).length !== 69) throw Error('Unexpected pose count');
  if (data.tier) {
    const pack = data.tier[id];
    const files = F.validate(data.name,pack,[profile]);
    if (files.size !== 33 || Object.keys(pack.pages).length !== files.size ||
        Object.keys(pack.cells).length !== 1 || Object.keys(pack.cells[id]).length !== 69)
      throw Error('Unexpected page or pose count for '+id);
  }
}
if (data.tier) {
  let merged = F.withHands(data.name,require('./assets/fighters/v1/'+data.name+'.json'),
    require('./assets/fighters/hands1/enhanced.json'),require('./assets/fighters/hands1/sockets.json'));
  // At most eight seats. Standard may release a guard nobody is wearing.
  if (data.name === 'standard') merged.guards = () => new Set(data.ids.map(id => id+'-idle'));
  for (const id of data.ids) {
    const profile = F.cast.find(f => f.id === id);
    if (!data.bare) merged = F.withCast(data.name,merged,profile,data.tier[id]);
    if (data.all) {
      const hands = require('./assets/fighters/'+profile.pack+'/grips1/'+id+'-enhanced.json');
      const sockets = require('./assets/fighters/'+profile.pack+'/grips1/'+id+'-sockets.json');
      merged = F.withHands(data.name,merged,hands,{[id]:sockets},profile);
    }
  }
  let pinned=0,largest=0;
  for (const [page,{w,h}] of Object.entries(merged.pages)) {
    if (page.endsWith('-idle')) pinned += 4*w*h;
    else largest = Math.max(largest,4*w*h);
  }
  console.log(JSON.stringify({pinned,largest,limit:F.limits[data.name]*1024*1024}));
} else console.log(JSON.stringify(schema));
"""


def contract(ids=ROLES, **data):
    result = subprocess.run(['node', '-e', CONTRACT], cwd=ROOT, check=True, text=True,
                            input=json.dumps(dict(ids=ids, **data)), stdout=subprocess.PIPE)
    return json.loads(result.stdout)


def require(ok, what):
    if not ok:
        raise ValueError(what)


def load(path):
    with Image.open(path) as im:
        return im.convert('RGBA')


def soldier_frames(keys, art, strips, bare=False):
    study = json.loads((art / 'index.json').read_text())
    n, ay = study['size'], study['ay']
    require(study['scale'] == 1 and study['ppm'] == 104, 'Expected the 104 px/m Soldier')
    kit = SOLDIER - {'gladius'} if bare else SOLDIER
    for key in keys:
        layers = {k: load(strips / f'{key}-{k}.png') for k in kit}
        require(all(v.size == (n*8, n) for v in layers.values()), 'Soldier strip size')
        for face, order in enumerate(study['cells'][key]):
            require(SOLDIER.issubset(order), f'Missing Soldier layer {key}/{face}')
            view = Image.new('RGBA', (n, n))
            for part in order:
                if part in layers:
                    view.alpha_composite(layers[part], (0, 0), (n*face, 0, n*(face+1), n))
            yield key, face, view, ay


def cast_frames(keys, actor, public):
    # Only the digital layers. Never bake the alternate card blade or Don's
    # upper wraps into a figure who did not start the match wearing them.
    data = json.loads((public / 'views.json').read_text())[actor]
    layers = ['base', 'game'] if actor == 'don' else ['base']
    sheet = lru_cache(maxsize=2)(load)
    for face in range(8):
        for key, row in keys.items():
            view = Image.new('RGBA', (480, 480))
            parts = data[row['tag']][face]
            for layer in layers:
                require(parts[layer], f'Missing {actor} {key}/{face}/{layer}')
                for file, x, y, w, h, dx, dy, ppm in parts[layer]:
                    require(Path(file).name == file and ppm == 104, f'Invalid page {file}')
                    page = sheet(public / 'art' / file)
                    require(0 <= x < x+w <= page.width and 0 <= y < y+h <= page.height and
                            0 <= 240+dx < 240+dx+w <= 480 and 0 <= 344+dy < 344+dy+h <= 480,
                            f'Bad crop {file}')
                    view.alpha_composite(page, (240+dx, 344+dy), (x, y, x+w, y+h))
            yield key, face, view, 344


def hand_frames(keys, strips):
    for key in keys:
        strip = load(strips / f'{key}.png')
        require(strip.size == (8*360, 360), f'Bad strip dimensions {key}')
        for face in range(8):
            yield key, face, strip.crop((face*360, 0, (face+1)*360, 360)), 258


def arrange(group):
    # Try different shelf widths. Keep two clear pixels on every edge so
    # scaling never interpolates another pose into the sampled rectangle.
    order = sorted(group, key=lambda item: -item[2].height)
    best = None
    for cols in range(1, len(order)+1):
        layout, w, h = [], 0, 0
        for start in range(0, len(order), cols):
            x = 0
            for item in order[start:start+cols]:
                layout.append((x, h, item))
                x += item[2].width
            h += order[start][2].height
            w = max(w, x)
        if max(w, h) <= 2048 and (not best or w*h < best[0]*best[1]):
            best = w, h, layout
    require(best, 'Page exceeds texture limit')
    return best


def bake(actor, keys, frames, bare=False):
    buckets = {name: defaultdict(list) for name in (['enhanced'] if bare else PPM)}
    source_ppm = 78 if bare and actor != 'decimus' else 104
    for key, face, view, ay in frames:
        for name in buckets:
            ppm = PPM[name]
            n = view.width * ppm // source_ppm
            image = view if ppm == source_ppm else view.resize((n, n), Image.Resampling.LANCZOS)
            l, t, r, b = image.getchannel('A').getbbox()
            require(min(l, t, n-r, n-b) >= PAD, f'Clipped {actor}/{key}/{face}')
            rect = (l-PAD, t-PAD, r+PAD, b+PAD)
            page = keys[key]['pages'][face]
            buckets[name][page].append((key, face, image.crop(rect), n//2-rect[0], ay*ppm//source_ppm-rect[1]))

    for name, groups in buckets.items():
        pages, cells = {}, {}
        unit = round(PPM[name] * 1.85 * 25.4 / (.8 * 32.5), 6)
        for page, group in groups.items():
            w, h, layout = arrange(group)
            atlas = Image.new('RGBA', (w, h))
            for x, y, (key, face, image, ax, ay) in layout:
                atlas.paste(image, (x, y))
                cells.setdefault(key, [None]*8)[face] = [page, x, y, *image.size, ax, ay, unit]
            file = f'{name}-{page}.webp'
            pages[page] = dict(w=w, h=h, file=file)
            buf = BytesIO()
            atlas.save(buf, 'WEBP', quality=88, method=4, alpha_quality=100)
            require(load(BytesIO(buf.getvalue())).getchannel('A').tobytes() ==
                    atlas.getchannel('A').tobytes(), f'Changed coverage {file}')
            yield file, buf.getvalue()
        table = dict(pages=pages, cells={actor: cells})
        yield f'{actor}-{name}.json', json.dumps(table, separators=(',', ':')).encode()


def check(read, names, bare=None, full=False, actors=ROLES):
    expected = set()
    for name in (['enhanced'] if bare else PPM):
        ppm = PPM[name]
        tier = {}
        for actor in ([bare] if bare else actors):
            filename = f'{actor}-{name}.json'
            expected.add(filename)
            tier[actor] = json.loads(read(filename))
        budget = contract(ids=list(tier), name=name, tier=tier, bare=bare, all=full)
        for actor, table in tier.items():
            size = len(read(f'{actor}-{name}.json'))
            for page, info in table['pages'].items():
                file = info['file']
                require(file == f'{name}-{page}.webp' and Path(file).name == file, file)
                expected.add(file)
                raw = read(file)
                size += len(raw)
                with Image.open(BytesIO(raw), formats=['WEBP']) as im:
                    require(im.mode == 'RGBA' and im.size == (info['w'], info['h']), file)
                    im.load()
            for faces in table['cells'][actor].values():
                for page, x, y, w, h, ax, ay, unit in faces:
                    require(abs(unit-ppm*1.85*25.4/26) < 1e-6 and 0 < ax < w and 0 < ay < h,
                            f'Bad anchor or scale {page}')
            print(name, actor, size, 'bytes', flush=True)
        if not bare:
            print('Combined idle + largest page', budget['pinned']+budget['largest'], '/', budget['limit'])
    require(expected == names, f'Unexpected or missing files {expected ^ names}')


def home(actor):
    found = list(FIGHTERS.glob(f'{actor}-????????'))
    require(len(found) == 1, f'Expected one sealed pack for {actor}')
    return found[0]


def audit(bare=None, full=False):
    files = {p.name: p for actor in ([bare] if bare else CAST)
             for p in (home(actor) / ('grips1' if bare else 'cast1')).iterdir()
             if not p.name.endswith('-sockets.json')}
    check(lambda f: files[f].read_bytes(), set(files), bare, full, CAST)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--check-all', action='store_true')
    parser.add_argument('--grips', choices=CAST)
    parser.add_argument('inputs', type=Path, nargs='*', metavar='DIRECTORY')
    args = parser.parse_args()
    bare = args.grips
    if args.check_all:
        if args.check or args.inputs or bare:
            parser.error('Use --check-all by itself')
        audit(full=True)
        for actor in CAST:
            audit(actor)
        return
    if args.check and not args.inputs:
        audit(bare)
        return
    require(not bare or bare in ROLES, 'Bake this fighter with tools/plans/cast-five/pack.py')
    count = 3 if not bare else 2 if bare == 'decimus' else 1
    if args.check or len(args.inputs) != count:
        parser.error(f'Expected --check or {count} source directories (see --help)')
    files = {}
    for actor, keys in contract().items():
        if bare and actor != bare:
            continue
        if actor == 'decimus':
            frames = soldier_frames(keys, *args.inputs[-2:], bare=bool(bare))
        elif bare:
            frames = hand_frames(keys, args.inputs[0])
        else:
            frames = cast_frames(keys, actor, args.inputs[0])
        files.update(bake(actor, keys, frames, bool(bare)))
        print('Packed', actor, flush=True)
    check(files.__getitem__, set(files), bare)
    for name, payload in files.items():
        actor = next(a for a in ROLES if a in name.removesuffix('.json').split('-'))
        output = FIGHTERS / f'{actor}-staged' / ('grips1' if bare else 'cast1')
        output.mkdir(parents=True, exist_ok=True)
        (output/name).write_bytes(payload)


if __name__ == '__main__':
    main()
