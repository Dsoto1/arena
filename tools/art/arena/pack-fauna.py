"""Rebuild the six articulated animal actors, without touching wild1.

From the repository root on Linux with g++, libwebp, Python 3 and Pillow:
  g++ -std=c++17 -O3 -fopenmp tools/art/arena/fauna.cpp -l:libwebp.so.7 -o /tmp/fauna
  OMP_NUM_THREADS=3 /tmp/fauna /tmp/fauna-strips
  python3 tools/art/arena/pack-fauna.py /tmp/fauna-strips
  node tools/fighter-packs.js --seal fauna
  BUILD_REQUIRE_MIN=1 sh build.sh
Use an empty strip directory. Commit the pack, fronts, manifest, 436, 438 and build together.
"""
import json
from pathlib import Path
import re
import runpy
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ASSETS = ROOT / "assets"
PACKS = ASSETS / "fighters"
ANIMALS = ("leo", "leaena", "ursa", "brutum", "valencia", "moechus")
atlas = runpy.run_path(str(HERE.parent / "anim100b/pack-npcs.py"))


def write(path, data):
    tmp = path.with_name(path.name + ".new")
    tmp.write_bytes(data)
    tmp.replace(path)


def prepare(source, actors=ANIMALS, name='fauna', previous='wild1'):
    if sorted(p.stem for p in source.glob("*.json")) != sorted(actors):
        raise ValueError(f"Expected strips for {actors}")
    original = json.loads((PACKS / previous / "index.json").read_text())
    renderer = ROOT / "src/board/438-wild.js"
    js = renderer.read_text()
    dest = PACKS / f"{name}-staged"
    if dest.exists():
        raise ValueError(f"Seal or move {dest} first")
    with TemporaryDirectory(dir=PACKS) as folder:
        stage = Path(folder)
        atlas["pack"](source, stage)
        new = json.loads((stage / "index.json").read_text())
        # One index fetch. Keep every earlier page URL for unchanged actors.
        for field in ("cells", "pages"):
            assert new[field].keys() <= original[field].keys()
            original[field].update(new[field])
        pages = original["pages"]
        rests = sum(p["w"] * p["h"] * 4 for k, p in pages.items() if k.endswith("-rest"))
        largest = max(p["w"] * p["h"] * 4 for k, p in pages.items() if not k.endswith("-rest"))
        print("Decoded RGBA bytes with all rests and two actions", rests, "+", 2 * largest)
        if rests + 2 * largest > 14 * 1024**2:
            raise ValueError("Wild438 budget exceeded")
        (stage / "index.json").write_text(json.dumps(original, separators=(",", ":")))
        for key in actors:
            front = new["cells"][key]["idle0"][7]
            numbers = ",".join(f"{x:g}" for x in front[5:])
            js, count = re.subn(r"\b" + key + r":\[[\d.,]+\]", f"{key}:[{numbers}]", js)
            if count != 1:
                raise ValueError(f"Unknown front anchor for {key}")
        stage.rename(dest)
    for key in actors:
        image, pose, direction, *_ = atlas["strips"](source, key)[key + "-rest"][7]
        assert (pose, direction) == ("idle0", 7)
        path = ASSETS / f"figure437_{key}.webp"
        tmp = path.with_suffix(".new")
        image.save(tmp, format="WEBP", quality=94, method=4)
        tmp.replace(path)
    write(renderer, js.encode())


if __name__ == "__main__":
    prepare(Path(sys.argv[1]))
