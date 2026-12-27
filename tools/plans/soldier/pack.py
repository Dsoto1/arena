#!/usr/bin/env python3
"""Build the Soldier study's directional WebP pages from layered PNG strips.

Input strips are <frame>-<layer>.png with eight square views left to right.
Each output cell is [page, x, y, width, height, dx, dy]. The final two values
are *signed offsets* from the foot anchor in scaled pixels, padding included.
The input's ppm, size and ay remain in bake units. Multiply by index.scale.
"""
import argparse
from dataclasses import dataclass
from io import BytesIO
import json
import gzip
import math
from pathlib import Path
import re

from PIL import Image, ImageChops, ImageMath

VIEWS = 8
PAD = 2
LIMIT = 2048
AREA = 3 * 1024 * 1024 // 4  # RGBA pixels, including packer waste


@dataclass
class Cell:
    frame: str
    face: int
    layer: str
    image: Image.Image
    dx: float
    dy: float


def resize_body(view, side, state):
    """Apply raster.cpp's disjoint coverage rule again at the new resolution."""
    # Filter *visible* areas, then recover source-over alpha, front to back.
    # Shrinking two adjacent opaque surfaces independently leaves a translucent
    # seam (two 50% samples cover only 75% of the destination).
    available, remaining = state
    coverage = ImageChops.multiply(view.getchannel("A"), available)
    state[0] = ImageChops.subtract(available, coverage)
    view.putalpha(coverage)
    view = view.resize((side, side), Image.Resampling.LANCZOS)
    reduced = view.getchannel("A")
    state[1] = ImageChops.subtract(remaining, reduced)
    alpha = ImageMath.lambda_eval(
        lambda d: (d["area"] * 255 + d["room"] / 2) / d["max"](d["room"], 1),
        area=reduced, room=remaining)
    view.putalpha(alpha.convert("L"))
    return view


def collect(source, meta, side):
    """Read each unique frame once. Even an all-transparent strip is required."""
    size = meta["size"]
    scale = side / size
    seen = set()
    groups = {}
    clips = meta["clips"]
    for clip in ["idle", *(k for k in clips if k != "idle")]:
        for key in clips[clip]:
            frame = str(key)
            if frame in seen:
                continue
            seen.add(frame)
            layers = meta["layers"]
            body = layers[:3] == ["base", "skin", "tunic"] and side != size
            if body:
                layers = layers[:3][::-1] + layers[3:]
                state = [[Image.new("L", (size, size), 255), Image.new("L", (side, side), 255)]
                         for _ in range(VIEWS)]
            for n, layer in enumerate(layers):
                path = source / f"{frame}-{layer}.png"
                with Image.open(path, formats=["PNG"]) as strip:
                    if (strip.mode != "RGBA" or strip.size != (size * VIEWS, size)
                            or getattr(strip, "is_animated", False)):
                        raise ValueError(f"Bad eight-view RGBA strip {path}")
                    for i in range(VIEWS):
                        view = strip.crop((i * size, 0, (i + 1) * size, size))
                        if not view.getchannel("A").getbbox():
                            continue
                        # Resample on one shared grid before trimming. Rounding each
                        # layer independently would shift wrists, seams and grips.
                        if body and n < 3:
                            view = resize_body(view, side, state[i])
                        elif side != size:
                            view = view.resize((side, side), Image.Resampling.LANCZOS)
                        box = view.getchannel("A").getbbox()
                        if not box:
                            continue
                        x, y, r, b = box
                        x -= PAD
                        y -= PAD
                        img = view.crop((x, y, r + PAD, b + PAD))
                        group = "idle" if clip == "idle" and side < 600 else f"{clip}-{i}"
                        cell = Cell(frame, i, layer, img, x - side / 2, y - meta["ay"] * scale)
                        groups.setdefault(group, {}).setdefault((frame, i), []).append(cell)
    return seen, groups


def arrange(cells):
    """Choose the lowest decoded area among deterministic first-fit shelves."""
    if sum(c.image.width * c.image.height for c in cells) > AREA:
        return None
    ordered = sorted(cells, key=lambda c: (-c.image.height, -c.image.width))
    best, least = None, AREA + 1
    for width in range(LIMIT, max(c.image.width for c in cells) - 1, -16):
        heights, placements = [], []
        w = h = 0
        for c in ordered:
            a, b = c.image.size
            # Descending height guarantees that every existing row is tall enough.
            for row in heights:
                if row[0] + a <= width:
                    break
            else:
                row = [0, h]
                heights.append(row)
                h += b
            placements.append((row[0], row[1], c))
            row[0] += a
            w = max(w, row[0])
            if h > LIMIT or w * h >= least:
                break
        else:
            least = w * h
            best = w, h, placements
    return best


def layouts(poses):
    """Keep consecutive poses together. Only split layers for an oversized pose."""
    cells = []
    for pose in poses:
        if arrange(cells + pose):
            cells.extend(pose)
            continue
        if cells:
            yield arrange(cells)
            cells = []
        for c in pose:
            if not arrange(cells + [c]):
                if not cells:
                    raise ValueError(f"Cell exceeds page limit: {c.frame}/{c.face}/{c.layer}")
                yield arrange(cells)
                cells = []
                if not arrange([c]):
                    raise ValueError(f"Cell exceeds page limit: {c.frame}/{c.face}/{c.layer}")
            cells.append(c)
    if cells:
        yield arrange(cells)


def order(layers, votes):
    """Insert each removable part at the depth with the fewest inverted pixels."""
    n = len(layers)
    if len(votes) != n*n:
        raise ValueError("Bad depth vote matrix")
    parts = []
    for item in range(3, n):
        def error(pos):
            return sum(votes[other*n+item] if i < pos else votes[item*n+other]
                       for i, other in enumerate(parts))
        at = min(range(len(parts), -1, -1), key=error)
        parts.insert(at, item)
    labels = layers[:3] + [layers[k] for k in parts]
    # The rear rim of the belt can win the vote against the low scales in
    # foreshortened views. Tuck it behind the plate without moving the hands.
    if "lorica" in labels and "belt" in labels and labels.index("belt") > labels.index("lorica"):
        labels.remove("belt")
        labels.insert(labels.index("lorica"), "belt")
    return labels


def split_plinth(poses):
    """Factor out just the identical pixels of the base, boots and contact shadow."""
    bases = [next(c for c in pose if c.layer == "base") for pose in poses]
    x0 = min(c.dx for c in bases)
    y0 = min(c.dy for c in bases)
    w = int(max(c.dx + c.image.width for c in bases) - x0)
    h = int(max(c.dy + c.image.height for c in bases) - y0)
    aligned = []
    for c in bases:
        im = Image.new("RGBA", (w, h))
        im.paste(c.image, (int(c.dx-x0), int(c.dy-y0)))
        aligned.append(im)

    changed = Image.new("L", (w, h))
    for im in aligned[1:]:
        for channel in ImageChops.difference(im, aligned[0]).split():
            changed = ImageChops.lighter(changed, channel)
    changed = changed.point([0] + [255]*255)
    shared = aligned[0].copy()
    shared.paste((0, 0, 0, 0), mask=changed)
    if not shared.getbbox():
        return
    def trim(im):
        box = im.getbbox()
        if not box:
            return Image.new("RGBA", (1, 1)), x0, y0
        l, t, r, b = box
        return (im.crop((l-PAD,t-PAD,r+PAD,b+PAD)), x0+l-PAD, y0+t-PAD)
    fixed = trim(shared)
    for pose, c, im in zip(poses, bases, aligned):
        dynamic = Image.new("RGBA", (w,h))
        dynamic.paste(im, mask=changed)
        # Exact equality here is a build invariant. Encoding may change color,
        # but both coverage and the sculpt are fixed before compression.
        clear = Image.new("RGBA", im.size)
        if Image.alpha_composite(Image.alpha_composite(clear, shared), dynamic).tobytes() != Image.alpha_composite(clear, im).tobytes():
            raise ValueError("Plinth split changed a pixel")
        c.image, c.dx, c.dy = trim(dynamic)
        pose.append(Cell(c.frame, c.face, "plinth", *fixed))


def reuse(groups, aliases):
    """Group optional gear separately. Keep the original eight-view idle atlas."""
    by_page = {}
    for group, poses in groups.items():
        if group.startswith("idle"):
            by_page[group] = poses
            continue
        split_plinth(list(poses.values()))
        seen = {}
        for key, pose in poses.items():
            for c in pose:
                sig = (c.layer, c.image.size, c.image.tobytes())
                if sig in seen:
                    aliases.append((c, seen[sig]))
                    continue
                seen[sig] = c
                suffix = "-kit" if c.layer in ("greaves", "shield", "pugio", "lorica") else ""
                by_page.setdefault(group+suffix, {}).setdefault(key, []).append(c)
    return by_page


def unique_poses(source, meta):
    """Reuse held poses only when every raw layer and every occlusion vote matches."""
    from hashlib import sha256
    known, aliases = {}, {}
    for clip in meta["clips"].values():
        for k in clip:
            f = str(k)
            if f in aliases:
                continue
            paths = [source / f"{f}-{layer}.png" for layer in meta["layers"]]
            paths.append(source / f"{f}-depth.txt")
            key = tuple(sha256(p.read_bytes()).digest() for p in paths)
            aliases[f] = known.setdefault(key, f)
    return {k:v for k,v in aliases.items() if k!=v}



def pack(source, dest, scale, compact=False):
    if source.resolve() == dest.resolve():
        raise ValueError("Keep the raw strips and packed output separate")
    meta = json.loads((source / "index.json").read_text())
    size = meta["size"]
    if (type(size) is not int or not 0 < size <= LIMIT or not 0 < meta["ppm"] < math.inf
            or not 0 <= meta["ay"] <= size or not 0 < scale <= LIMIT / size):
        raise ValueError("Invalid bake size, projection or scale")
    side = round(size * scale)
    clips, layers = meta["clips"], meta["layers"]
    if (not side or not isinstance(layers, list) or not layers or len(set(layers)) != len(layers)
            or not isinstance(clips, dict) or "idle" not in clips
            or any(not isinstance(v, list) or not v for v in clips.values())):
        raise ValueError("Expected layers and nonempty clips including idle")
    for key in [*layers, *clips, *(str(f) for clip in clips.values() for f in clip)]:
        if not re.fullmatch(r"[a-zA-Z0-9_-]+", key):
            raise ValueError(f"Invalid strip key {key!r}")

    twins = unique_poses(source, meta) if compact else {}
    input_data = dict(meta, clips={k:[f for f in v if str(f) not in twins] for k,v in clips.items()})
    frames, groups = collect(source, input_data, side)
    shared = []
    if compact:
        groups = reuse(groups, shared)
    cells = {k: [{} for _ in range(VIEWS)] for k in sorted(frames)}
    pages, files = {}, {}
    for group, poses in groups.items():
        for n, (w, h, layout) in enumerate(layouts(poses.values()), 1):
            page = group if n == 1 else f"{group}-part{n}"
            if page in pages:
                raise ValueError(f"Ambiguous page name {page}")
            atlas = Image.new("RGBA", (w, h))
            for x, y, c in layout:
                atlas.paste(c.image, (x, y))
                cells[c.frame][c.face][c.layer] = [page, x, y, *c.image.size, c.dx, c.dy]
            data = BytesIO()
            atlas.save(data, format="WEBP", quality=92, method=4)
            with Image.open(BytesIO(data.getvalue()), formats=["WEBP"]) as check:
                if (check.size != atlas.size or check.mode != "RGBA"
                        or check.getchannel("A").tobytes() != atlas.getchannel("A").tobytes()):
                    raise ValueError(f"Alpha or geometry changed on {page}")
            file = page + ".webp"
            files[file] = data.getvalue()
            pages[page] = {"file": file, "w": w, "h": h, "bytes": len(files[file])}
    if not pages:
        raise ValueError("No visible sprites")
    for dest_cell, source_cell in shared:
        page, x, y, w, h, _, _ = cells[source_cell.frame][source_cell.face][source_cell.layer]
        c = dest_cell
        cells[c.frame][c.face][c.layer] = [page, x, y, w, h, c.dx, c.dy]
    # Preserve the painter's order even if the shelf layout changes.
    for frame, poses in cells.items():
        depth = (source / f"{frame}-depth.txt").read_text().splitlines()
        if len(depth) != VIEWS:
            raise ValueError("Expected eight depth tables")
        for i, pose in enumerate(poses):
            labels = ["plinth"] + order(layers, list(map(int, depth[i].split())))
            poses[i] = {k: pose[k] for k in labels if k in pose}
    if twins:
        meta["aliases"] = twins
        for f, alias in twins.items():
            cells[f] = cells[alias]
    meta.update(scale=side / size, pages=pages, cells=cells)
    files["index.json"] = json.dumps(meta, separators=(",", ":"), allow_nan=False).encode()
    if compact:
        files["index.gz"] = gzip.compress(files["index.json"], mtime=0)
    dest.mkdir(parents=True, exist_ok=True)
    for name in files:
        if (dest / name).is_symlink():
            raise ValueError(f"Unexpected symlink in output: {name}")
    for name, data in files.items():
        (dest / name).write_bytes(data)
    decoded = {k: 4 * p["w"] * p["h"] for k, p in pages.items()}
    idle = sum(v for k, v in decoded.items() if k.startswith("idle"))
    print(f"{len(cells)} frames × {VIEWS} directions, {len(pages)} pages at {meta['scale']:.4g}×")
    print(f"{sum(len(b) for k,b in files.items() if k != "index.gz"):,} bytes including index, "
          f"{idle / 2**20:.2f} MiB idle, {max(decoded.values()) / 2**20:.2f} MiB largest page")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("--scale", type=float, default=.75)
    parser.add_argument("--compact", action="store_true")
    args = parser.parse_args()
    pack(args.source, args.dest, args.scale, args.compact)
