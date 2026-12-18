#!/usr/bin/env python3
"""Pack gear-free strips and their 3D sockets into shared Enhanced pages."""
import argparse
from io import BytesIO
import json
import math
from pathlib import Path
import runpy

from PIL import Image


HERE = Path(__file__).resolve().parent
V1 = HERE.parents[2] / "assets/fighters/v1"
# Reuse the eight-view packer's shelf layout and 2048 px texture limit.
arrange = runpy.run_path(str(HERE.parent / "anim100b/pack-npcs.py"))["arrange"]
SCALE, PAD, FACES = .75, 2, 8


def read(path):
    if path.is_symlink():
        raise ValueError(f"Unexpected link {path}")
    return json.loads(path.read_text())


def views(path, frame):
    w, h = frame["w"], frame["h"]
    if (path.is_symlink() or type(w) is not int or type(h) is not int
            or not 0 < w <= 1024 or not 0 < h <= 1024 or w % 4 or h % 4
            or not 0 <= frame["ax"] <= w or not 0 <= frame["ay"] <= h
            or not 0 < frame["unit"] < math.inf):
        raise ValueError(f"Invalid strip geometry {path}")
    with Image.open(path, formats=["WEBP"]) as strip:
        if strip.mode != "RGBA" or strip.n_frames != 1 or strip.size != (FACES*w, h):
            raise ValueError(f"Invalid eight-view strip {path}")
        for face in range(FACES):
            original = strip.crop((face*w, 0, (face+1)*w, h))
            # Scale the entire cell, including its anchor, before trimming.
            image = original.resize((int(w*SCALE), int(h*SCALE)), Image.Resampling.LANCZOS)
            box = image.getchannel("A").getbbox()
            if not box:
                raise ValueError(f"Empty strip {path} face {face}")
            l, t, r, b = box
            cell = image.crop((l-PAD, t-PAD, r+PAD, b+PAD))
            yield cell, frame["ax"]*SCALE-l+PAD, frame["ay"]*SCALE-t+PAD, frame["unit"]*SCALE


def collect(source, actor, clips, keys, sockets):
    frames = {}
    for clip in clips.values():
        if isinstance(clip, list):
            for frame in clip:
                file = frame["file"]
                if frames.setdefault(file, frame) != frame:
                    raise ValueError(f"Conflicting frame {file}")
    pages = {}
    for key, faces in keys.items():
        # Use v1's canonical filenames and page assignments. Repeated idle
        # frames and all aliases must resolve to the same socket and image.
        file = f"{actor}-{key}.webp"
        if file not in frames or len(faces) != FACES:
            raise ValueError(f"Missing frame {file}")
        for slot in ("R", "L", "shield"):
            matrix = sockets[key][slot]
            if len(matrix) != 12 or not all(math.isfinite(x) for x in matrix):
                raise ValueError(f"Invalid {file} socket {slot}")
        for i, (image, ax, ay, unit) in enumerate(views(source / file, frames[file])):
            pages.setdefault(faces[i][0], []).append((image, key, i, ax, ay, unit))
    return pages


def check_budget(pages):
    # Both sets of idle guards must fit alongside the largest action page.
    for name, mib in (("standard", 10), ("enhanced", 20), ("ultra", 36)):
        pinned = largest = 0
        for group in (pages, read(V1 / (name + ".json"))["pages"]):
            for key, info in group.items():
                size = info["w"] * info["h"] * 4
                if key.endswith("-idle"):
                    pinned += size
                else:
                    largest = max(largest, size)
        if pinned + largest > mib * 1024 * 1024:
            raise ValueError(f"Over {name} cache budget")
        print(f"{name}: {pinned} pinned + {largest} largest decoded page")


def pack(source, dest, idle_only):
    if dest.resolve() in (source.resolve(), V1.resolve()):
        raise ValueError("Keep the original bake and v1 pages separate")
    manifest = read(source / "manifest.json")
    raw = read(source / "sockets.json")
    pages, cells, files, sockets = {}, {}, {}, {}
    for actor, keys in read(V1 / "enhanced.json")["cells"].items():
        if idle_only:
            keys = {"0": keys["0"]}
        index = cells[actor] = {}
        groups = collect(source, actor, manifest[actor], keys, raw[actor])
        sockets[actor] = {k: raw[actor][k] for k in keys}
        for page, entries in groups.items():
            w, h, layout = arrange(entries)
            atlas = Image.new("RGBA", (w, h))
            for x, y, (image, key, i, ax, ay, unit) in layout:
                atlas.paste(image, (x, y))
                index.setdefault(key, [None]*FACES)[i] = [page, x, y, image.width, image.height, ax, ay, unit]
            file = f"enhanced-{page}.webp"
            data = BytesIO()
            atlas.save(data, format="WEBP", quality=86, method=4)
            files[file] = data.getvalue()
            pages[page] = {"file": file, "w": w, "h": h}
    check_budget(pages)
    for name, item in [("sockets", sockets), ("enhanced", {"pages": pages, "cells": cells})]:
        files[name+".json"] = json.dumps(item, separators=(",", ":"), allow_nan=False).encode()
    dest.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        path = dest / name
        if path.is_symlink() or (path.exists() and path.read_bytes() != data):
            raise ValueError(f"Use a new output directory for changed art: {path}")
    for name, data in files.items():
        (dest / name).write_bytes(data)
    print(f"{len(pages)} pages, {sum(map(len, files.values()))} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("--idle-only", action="store_true", help="Generate guard pages for a local preview")
    args = parser.parse_args()
    pack(args.source, args.dest, args.idle_only)
