#!/usr/bin/env python3
"""Pack a bake-match.js export into trimmed, independently fetched WebP pages."""
import argparse
import json
import math
from pathlib import Path
import re

from PIL import Image


TIERS = {"standard": 0.5, "enhanced": 0.75, "ultra": 1}
GROUPS = {"idle": "idle", "launch": "stride", "walk": "stride",
          "plant": "stride", "stop": "stride", "attack": "attack",
          "block": "block", "stance": "recover", "hit": "recover"}
LIMIT = 2048
PAD = 2
FACES = 8


def frames(actor, clips):
    """Idle appears at clip boundaries. Verify all aliases before packing it once."""
    if not re.fullmatch(r"[a-z][a-z0-9]*", actor):
        raise ValueError(f"Invalid fighter ID {actor!r}")
    seen = {}
    for name, group in GROUPS.items():
        if not clips.get(name):
            raise ValueError(f"Missing {actor} {name}")
        for frame in clips[name]:
            m = re.fullmatch(actor + r"-([lwpsgh]?[0-9]+)\.webp", frame["file"])
            if not m:
                raise ValueError(f"Invalid strip for {actor} {name}")
            key = m[1]
            if key in seen:
                if frame != seen[key] or key != "0":
                    raise ValueError(f"Conflicting strip {actor} {key}")
                continue
            if (key == "0") != (group == "idle"):
                raise ValueError("Expected a shared idle pose")
            w, h = frame["w"], frame["h"]
            if not (type(w) is type(h) is int and 0 < w <= LIMIT and 0 < h <= LIMIT
                    and all(math.isfinite(frame[k]) for k in ("ax", "ay", "unit"))
                    and 0 <= frame["ax"] <= w and 0 <= frame["ay"] <= h and frame["unit"] > 0):
                raise ValueError(f"Invalid geometry {actor} {key}")
            seen[key] = frame
            yield key, frame, group


def collect(source, actor, clips):
    pages = {tier: {} for tier in TIERS}
    for key, frame, group in frames(actor, clips):
        path = source / frame["file"]
        w, h = frame["w"], frame["h"]
        if path.is_symlink():
            raise ValueError(f"Unexpected link {path}")
        with Image.open(path, formats=["WEBP"]) as strip:
            if strip.size != (FACES*w, h) or strip.mode != "RGBA":
                raise ValueError(f"Invalid eight-view strip {path}")
            for face in range(FACES):
                page = f"{actor}-{group}" + ("" if group == "idle" else f"-{face}")
                original = strip.crop((face*w, 0, (face+1)*w, h))
                for tier, scale in TIERS.items():
                    # Scale before trimming, avoiding independent rounding of
                    # the painted pixels and the base registration point.
                    size = (round(w*scale), round(h*scale))
                    if size != (w*scale, h*scale):
                        raise ValueError("Strip dimensions must be multiples of four")
                    img = original if scale == 1 else original.resize(size, Image.Resampling.LANCZOS)
                    box = img.getbbox()
                    if not box:
                        raise ValueError(f"Empty view {path} facing {face}")
                    left, top, right, bottom = box
                    left -= PAD
                    top -= PAD
                    cell = img.crop((left, top, right+PAD, bottom+PAD))
                    ax, ay = frame["ax"]*scale-left, frame["ay"]*scale-top
                    pages[tier].setdefault(page, []).append(
                        (key, face, cell, ax, ay, frame["unit"]*scale))
    return pages


def arrange(cells):
    # Try a few shelf widths. Use the actual right edge, not the shelf
    # width, when scoring. The size limit applies to both axes.
    order = sorted(cells, key=lambda c: -c[2].height)
    best = None
    for limit in range(128, LIMIT+1, 16):
        rows = []
        height = 0
        layout = []
        for item in order:
            w, h = item[2].size
            if w > limit:
                break
            for row in rows:
                if row[0]+w <= limit:
                    break
            else:
                row = [0, height]
                rows.append(row)
                height += h
            layout.append((row[0], row[1], item))
            row[0] += w
        else:
            width = max(row[0] for row in rows)
            if height <= LIMIT and (best is None or width*height < best[0]*best[1]):
                best = width, height, layout
    if best is None:
        raise ValueError("Page exceeds texture limit")
    return best


def pack(source, dest):
    if source.resolve() == dest.resolve():
        raise ValueError("Keep the original bake in a separate directory")
    original = json.loads((source / "manifest.json").read_text())
    if not original:
        raise ValueError("Empty roster")
    dest.mkdir(parents=True, exist_ok=True)
    tiers = {tier: {"pages": {}, "cells": {}} for tier in TIERS}
    for actor, clips in original.items():
        for tier, pages in collect(source, actor, clips).items():
            index = tiers[tier]["cells"][actor] = {}
            for page, cells in pages.items():
                w, h, layout = arrange(cells)
                atlas = Image.new("RGBA", (w, h))
                for x, y, (key, face, cell, ax, ay, unit) in layout:
                    atlas.paste(cell, (x, y))
                    angles = index.setdefault(key, [None]*FACES)
                    angles[face] = [page, x, y, cell.width, cell.height, ax, ay, unit]
                file = f"{tier}-{page}.webp"
                path = dest / file
                if path.is_symlink():
                    raise ValueError(f"Unexpected link {path}")
                atlas.save(path, lossless=tier == "ultra", quality=88, method=1)
                tiers[tier]["pages"][page] = {"file": file, "w": w, "h": h}
    target = dest / "manifest.json"
    if target.is_symlink():
        raise ValueError(f"Unexpected link {target}")
    target.write_text(json.dumps({"version": 1, "tiers": tiers}, separators=(",", ":")))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    args = parser.parse_args()
    pack(args.source, args.dest)
