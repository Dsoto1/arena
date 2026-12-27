#!/usr/bin/env python3
"""Make the optional static Decimus + scutum proof after make-study.sh.

Run python3 tools/plans/soldier/print-proof.py from the checkout. Source is
the study's art/ directory. proof/ultra.json and its lossless pages follow
436's fixed-kit format. proof/profile.json is the one offline test profile.
No game actor, URL or loader is registered.
"""
from functools import lru_cache
from io import BytesIO
import json
from pathlib import Path
import subprocess

from PIL import Image

HERE = Path(__file__).resolve().parent
KIT = {"plinth", "base", "skin", "tunic", "face0", "straps", "tassets", "wraps",
       "belt", "helmet", "gladius", "shield"}
PAD, LIMIT = 2, 2048
# Fetch the production timing and page keys from 436 itself. Key 0 is a
# shared idle even at the ends of block, where its shield must stay on.
FIGHTERS = """
const F=require('../../../src/board/436-fighterpages.js');
const sword=F.profiles.find(p=>p.id==='cassius');
const profile={...sword,id:'decimus',name:'Decimus + scutum',shield:'scutum'};
const assert=require('node:assert/strict');
const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
if(input.tier){
  const files=F.validate('ultra',input.tier,[profile]);
  assert.equal(files.size,33);
  assert.equal(Object.keys(input.tier.pages).length,files.size);
  process.stdout.write(JSON.stringify(profile));
}else{
  const groups={};
  for(const [clip,keys] of Object.entries(profile.clips)){
    assert.deepEqual(input.clips[clip],keys.map(String));
    for(const key of keys){
      const pages=Array.from({length:8},(_,face)=>F.pageName(profile.id,key===0?'idle':clip,face));
      if(groups[key])assert.deepEqual(groups[key],pages);
      groups[key]=pages;
    }
  }
  assert.equal(Object.keys(groups).length,69);
  process.stdout.write(JSON.stringify(groups));
}
"""


def contract(**data):
    result = subprocess.run(["node", "-e", FIGHTERS], cwd=HERE, check=True,
                            input=json.dumps(data), stdout=subprocess.PIPE, text=True)
    return json.loads(result.stdout)


def arrange(cells):
    """One fixed page per group and direction, bounded by the game's texture limit."""
    order = sorted(cells, key=lambda c: -c[2].height)
    best = None
    for cols in range(1, len(order) + 1):
        placements = []
        w = h = 0
        for start in range(0, len(order), cols):
            x = 0
            for item in order[start:start+cols]:
                placements.append((x, h, item))
                x += item[2].width
            h += order[start][2].height
            w = max(w, x)
        if max(w, h) <= LIMIT and (not best or w*h < best[0]*best[1]):
            best = w, h, placements
    if not best:
        raise ValueError("Proof page exceeds 2048 pixels")
    return best


def export(source, dest):
    data = json.loads((source / "index.json").read_text())
    groups = contract(clips=data["clips"])
    scale = data["scale"]
    side, ppm = round(data["size"] * scale), data["ppm"] * scale
    cx, cy = side / 2, data["ay"] * scale
    unit = round(ppm * 1.85 * 25.4 / (.8 * 32.5), 6)
    if ppm != 104 or set(data["cells"]) != set(groups) or not (KIT - {"plinth"}).issubset(data["layers"]):
        raise ValueError("Expected the full Ultra Soldier study")

    @lru_cache(maxsize=12)
    def sheet(key):
        info = data["pages"][key]
        path = source / info["file"]
        if path.parent != source or path.is_symlink():
            raise ValueError("Unexpected page path")
        with Image.open(path, formats=["WEBP"]) as image:
            if image.mode != "RGBA" or image.size != (info["w"], info["h"]):
                raise ValueError(f"Invalid source page {key}")
            return image.copy()

    buckets = {}
    margin = side
    # Sweep one direction at a time to keep directional source sheets hot.
    for face in range(8):
        for key, names in groups.items():
            page = names[face]
            view = Image.new("RGBA", (side, side))
            parts = data["cells"][key][face]
            # Preserve each view's measured painter order, including the
            # optional common plinth. Decimus needs no colour multiplication.
            for layer, (src, x, y, w, h, dx, dy) in parts.items():
                if layer not in KIT:
                    continue
                image = sheet(src)
                ox, oy = cx + dx, cy + dy
                if not (0 <= x < x+w <= image.width and 0 <= y < y+h <= image.height
                        and ox == int(ox) and oy == int(oy)
                        and 0 <= ox < ox+w <= side and 0 <= oy < oy+h <= side):
                    raise ValueError(f"Bad source crop or registration {key}/{face}/{layer}")
                view.alpha_composite(image, (int(ox), int(oy)), (x, y, x+w, y+h))
            box = view.getchannel("A").getbbox()
            if not box or "base" not in parts or "shield" not in parts:
                raise ValueError(f"Missing Decimus or scutum {key}/{face}")
            l, t, r, b = box
            margin = min(margin, l, t, side-r, side-b)
            if margin < PAD:
                raise ValueError(f"Clipped proof {key}/{face}")
            rect = (l-PAD, t-PAD, r+PAD, b+PAD)
            cell = view.crop(rect)
            buckets.setdefault(page, []).append((key, face, cell, cx-rect[0], cy-rect[1]))
    sheet.cache_clear()

    pages, cells, files = {}, {}, {}
    for page, group in buckets.items():
        w, h, layout = arrange(group)
        atlas = Image.new("RGBA", (w, h))
        for x, y, (key, face, cell, ax, ay) in layout:
            atlas.paste(cell, (x, y))
            cells.setdefault(key, [None]*8)[face] = [page, x, y, *cell.size, ax, ay, unit]
        name = f"ultra-{page}.webp"
        pages[page] = {"file": name, "w": w, "h": h}
        out = BytesIO()
        atlas.save(out, "WEBP", lossless=True, quality=88, method=1, exact=True)
        files[name] = out.getvalue()
        with Image.open(BytesIO(files[name])) as decoded:
            for x, y, (key, face, cell, _, _) in layout:
                crop = decoded.crop((x, y, x+cell.width, y+cell.height))
                if crop.tobytes() != cell.tobytes():
                    raise ValueError(f"RGBA mismatch {key}/{face}")

    tier = {"pages": pages, "cells": {"decimus": cells}}
    profile = contract(tier=tier)
    for name, obj in [("ultra.json", tier), ("profile.json", profile)]:
        files[name] = json.dumps(obj, separators=(",", ":"), allow_nan=False).encode()
    if dest.is_symlink() or any((dest / f).is_symlink() for f in files):
        raise ValueError("Unexpected output symlink")
    dest.mkdir(parents=True, exist_ok=True)
    for name, payload in files.items():
        (dest / name).write_bytes(payload)

    sizes = {k: 4*v["w"]*v["h"] for k, v in pages.items()}
    largest = max(sizes, key=sizes.get)
    print(f"{profile['name']} • 436 Ultra passed • {len(cells)} poses × 8 views • "
          f"{len(pages)} pages • {sum(map(len, files.values())):,} bytes including both JSON files")
    print(f"{ppm:g} px/m • {unit:g} px/tile • source anchor ({cx:g}, {cy:g}) minus padded crop origin • "
          f"minimum clear border {margin}px • clipped 0 • RGBA matched every composed cell")
    print(f"Idle {sizes['decimus-idle']:,} decoded bytes • largest {largest} "
          f"{pages[largest]['w']}×{pages[largest]['h']} at {sizes[largest]:,} decoded bytes")


if __name__ == "__main__":
    export(HERE / "art", HERE / "proof")
