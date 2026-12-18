#!/usr/bin/env python3
"""Reconstruct the input cells from the atlas and check every view at all levels."""
import argparse
from functools import lru_cache
import json
from pathlib import Path

from PIL import Image, ImageChops


def verify(source, dest):
    original = json.loads((source / "manifest.json").read_text())
    manifest = json.loads((dest / "manifest.json").read_text())
    assert manifest["version"] == 1
    for tier, scale in (("standard", 0.5), ("enhanced", 0.75), ("ultra", 1)):
        packed = manifest["tiers"][tier]
        pages = packed["pages"]
        assert packed["cells"].keys() == original.keys()

        @lru_cache(maxsize=10)
        def load(page):
            meta = pages[page]
            file = meta["file"]
            assert file == f"{tier}-{page}.webp"
            with Image.open(dest / file, formats=["WEBP"]) as atlas:
                assert atlas.size == (meta["w"], meta["h"]) and max(atlas.size) <= 2048
                return atlas.convert("RGBA")

        used = set()
        count = 0
        for actor, clips in original.items():
            frames = {f["file"]: f for clip, seq in clips.items() if clip != "contact" for f in seq}
            keys = packed["cells"][actor]
            assert {f"{actor}-{k}.webp" for k in keys} == frames.keys()
            for key, angles in keys.items():
                assert len(angles) == 8
                frame = frames[f"{actor}-{key}.webp"]
                w, h = frame["w"], frame["h"]
                with Image.open(source / frame["file"], formats=["WEBP"]) as strip:
                    for face, (page, x, y, cw, ch, ax, ay, unit) in enumerate(angles):
                        assert page.startswith(actor+"-")
                        assert page.endswith("-idle" if key == "0" else "-"+str(face))
                        atlas = load(page)
                        assert 0 <= x < x+cw <= atlas.width and 0 <= y < y+ch <= atlas.height
                        assert unit == frame["unit"]*scale
                        left, top = frame["ax"]*scale-ax, frame["ay"]*scale-ay
                        assert int(left) == left and int(top) == top
                        crop = atlas.crop((x, y, x+cw, y+ch))
                        assert crop.getbbox() == (2, 2, cw-2, ch-2)
                        ref = strip.crop((face*w, 0, (face+1)*w, h))
                        if scale < 1:
                            ref = ref.resize((int(w*scale), int(h*scale)), Image.Resampling.LANCZOS)
                        cell = Image.new("RGBA", ref.size)
                        cell.paste(crop, (int(left), int(top)))
                        # RGB under alpha zero is immaterial to WebP. Preserve
                        # all silhouette samples and every visible Ultra value.
                        diff = ImageChops.difference(cell, ref)
                        assert diff.getchannel("A").getbbox() is None
                        if scale == 1:
                            mask = ref.getchannel("A").point(lambda v: 255 if v else 0)
                            rgb = diff.convert("RGB")
                            rgb.paste((0, 0, 0), (0, 0, w, h), ImageChops.invert(mask))
                            assert rgb.getbbox() is None
                        used.add(page)
                        count += 1
        assert used == pages.keys()
        load.cache_clear()
        pixels = sum(p["w"]*p["h"] for p in pages.values())
        size = sum((dest / p["file"]).stat().st_size for p in pages.values())
        print(f"{tier} passed {count} views, {len(used)} pages, {size} bytes, {pixels*4/2**20:.2f} MiB RGBA")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    args = parser.parse_args()
    verify(args.source, args.dest)
