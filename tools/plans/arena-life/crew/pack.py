"""Pack a sheet per worker, with no blank square cells or extra draw passes."""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
MODULE = ROOT/'src/board/238-v96clean.js'
SIDE, FOOT = 552, 360
SIZE = 368  # 108 -> 72 px/metre
ROLES = ('slave', 'charun', 'guard')


def pack(sprites, span):
    boxes = {}
    x = top = height = width = 0
    for key in sorted(sprites, key=lambda k: -sprites[k][0].height):
        im, ox, oy = sprites[key]
        if x + im.width > span:
            x, top = 0, height
        boxes[key] = [x, top, im.width, im.height, ox, oy]
        x += im.width
        width, height = max(width, x), max(height, top+im.height)
    return width*height, width, height, boxes


def bake(tmp, role, labels):
    folder = tmp/role
    poses = json.loads((folder/'rows.json').read_text())
    assert list(poses) == labels
    sprites = {}
    for j, (name, info) in enumerate(poses.items()):
        assert info['ok'], (name, 'elbow')
        if name.startswith('push'):
            for side, x in [('L', 320), ('R', -320)]:
                error = max(abs(a-b) for a,b in zip(info[side], [x,960,500]))
                assert error <= 15, (name, side, 'cart handle miss in mm', error)
        if name.startswith('rake'):
            assert info['tip'][1] == 105, (name, 'rake teeth off ground')
        if name == 'strike':
            x,y,z = info['tip']
            assert abs(x) < 25 and y == 156 and abs(z-1000) < 50, 'mallet strike'
        row = Image.open(folder/(name+'.png')).convert('RGBA')
        assert row.size == (8*SIDE, SIDE)
        for i in range(8):
            src = row.crop((i*SIDE, 0, (i+1)*SIDE, SIDE))
            im = src.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
            x,y,r,b = im.getbbox()
            assert min(x,y,SIZE-r,SIZE-b) >= 3
            x -= 3
            y -= 3
            im = im.crop((x,y,r+3,b+3))
            sprites[j,i] = im, SIZE//2-x, FOOT*SIZE//SIDE-y
    _,w,h,boxes = min(pack(sprites,width) for width in range(512,1537,8))
    atlas = Image.new('RGBA', (w,h))
    for key, (x,y,*_) in boxes.items():
        atlas.paste(sprites[key][0], (x,y))
    target = ROOT/'assets'/('crewLife_'+role+'.webp')
    atlas.save(target, quality=87, method=4)
    print(role, w,h, target.stat().st_size,'bytes',round(w*h/262144,2),'MiB')
    saved = Image.open(target).convert('RGBA')
    assert saved.getchannel('A').tobytes() == atlas.getchannel('A').tobytes()
    entries = []
    for j in range(len(poses)):
        row = [v for i in range(8) for v in boxes[j,i]]
        entries.append('    '+json.dumps(row,separators=(',',':')))
    return '  '+role+': [\n'+',\n'.join(entries)+']'


if __name__ == '__main__':
    module = MODULE.read_text()
    poses = module.split('const CREW96_ROWS = ')[1].split('};')[0]
    tables = []
    for role in ROLES:
        names = re.findall(r"'(\w+)'",poses.split(role+': [')[1].split(']')[0])
        tables.append(bake(Path(sys.argv[1]),role,names))
    start = module.index('const CREW96_META = ')
    end = module.index('const CREW96_ROWS = ')
    MODULE.write_text(module[:start]+'const CREW96_META = {\n'+',\n'.join(tables)+' };\n'+module[end:])
