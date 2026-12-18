#!/usr/bin/env python3
"""Pack eight-view NPC strips into idle, directional walk and action WebP pages."""

import argparse
from io import BytesIO
import json
import math
from pathlib import Path
import re

from PIL import Image


FACES = 8
PAD = 2
LIMIT = 2048
POSES = {"idle": 1, "walk": 6, "attack": 5, "hit": 3, "die": 5}


def strips(source, key):
    pages = {}
    for clip, count in POSES.items():
        for i in range(count):
            pose = f"{clip}{i}"
            path = source / f"{key}-{pose}.webp"
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"Missing or linked strip {path}")
            with Image.open(path, formats=["WEBP"]) as strip:
                size = strip.height
                if (strip.mode != "RGBA" or strip.n_frames != 1 or
                        strip.width != FACES * size or size > LIMIT):
                    raise ValueError(f"Expected eight square RGBA views in {path}")
                for face in range(FACES):
                    x = face * size
                    image = strip.crop((x, 0, x + size, size))
                    box = image.getchannel("A").getbbox()
                    if not box:
                        raise ValueError(f"Empty sprite in {path}, facing {face}")
                    l, t, r, b = box
                    if l == 0 or t == 0 or r == size or b == size:
                        raise ValueError(f"Clipped sprite in {path}, facing {face}")
                    # Crop relative to this facing. Padding must never pick up
                    # another view, even when the outline is one pixel away.
                    image = image.crop((l - PAD, t - PAD, r + PAD, b + PAD))
                    ax = size / 2 - l + PAD
                    ay = round(size * .64) - t + PAD
                    group = "rest" if clip == "idle" else f"walk-{face}" if clip == "walk" else f"act-{face}"
                    pages.setdefault(f"{key}-{group}", []).append((image, pose, face, ax, ay))
    return pages


def arrange(items):
    # Tall cells first. Choose the smallest actual rectangle across shelf widths.
    order = sorted(items, key=lambda entry: -entry[0].height)
    best = None
    for limit in range(128, LIMIT + 1, 16):
        shelves = []
        layout = []
        height = 0
        for entry in order:
            w, h = entry[0].size
            if w > limit:
                break
            for shelf in shelves:
                if shelf[0] + w <= limit:
                    break
            else:
                shelf = [0, height]
                shelves.append(shelf)
                height += h
            layout.append((shelf[0], shelf[1], entry))
            shelf[0] += w
        else:
            width = max(s[0] for s in shelves)
            if height <= LIMIT and (best is None or width * height < best[0] * best[1]):
                best = width, height, layout
    if not best:
        raise ValueError(f"Page exceeds {LIMIT} pixels")
    return best


def pack(source, dest):
    if source.resolve() == dest.resolve():
        raise ValueError("Use a separate destination for pages")
    pages, cells, files = {}, {}, {}
    for meta in sorted(source.glob("*.json")):
        key = meta.stem
        if not re.fullmatch(r"[a-z][a-z0-9_-]*", key) or meta.is_symlink():
            raise ValueError(f"Invalid NPC metadata path {meta}")
        px = json.loads(meta.read_text())["px"]
        if type(px) not in (float, int) or not math.isfinite(px) or px <= 0:
            raise ValueError(f"Invalid pixels per mm for {key}")
        poses = cells[key] = {}
        for page, entries in strips(source, key).items():
            w, h, layout = arrange(entries)
            atlas = Image.new("RGBA", (w, h))
            for x, y, (image, pose, face, ax, ay) in layout:
                atlas.paste(image, (x, y))
                views = poses.setdefault(pose, [None] * FACES)
                views[face] = [page, x, y, image.width, image.height, ax, ay, px]
            file = page + ".webp"
            buffer = BytesIO()
            atlas.save(buffer, format="WEBP", quality=90, method=4)
            files[file] = buffer.getvalue()
            pages[page] = {"file": file, "w": w, "h": h}
    if not cells:
        raise ValueError("No NPC metadata found")
    # Validate the entire input before writing anything. Publish the index last.
    files["index.json"] = json.dumps({"pages": pages, "cells": cells}, separators=(",", ":")).encode()
    dest.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        path = dest / name
        if path.is_symlink():
            raise ValueError(f"Unexpected link {path}")
        path.write_bytes(data)
    print(f"{len(cells)} NPCs, {len(pages)} pages, {sum(map(len, files.values()))} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    args = parser.parse_args()
    pack(args.source, args.dest)
