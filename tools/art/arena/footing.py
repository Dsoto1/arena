"""Bake ankle contours for the hosted fighter atlases, including cold fronts.
Run from the repo root using Python with opencv-python-headless and numpy.
Original model atlases, hand layers, scale and combat coordinates do not change.
The radius and colours below are specific to the existing cast / wild renders.
Regenerate on changes to the models or to their bronze and terracotta discs.
"""

from pathlib import Path
from functools import lru_cache
import cv2
import numpy as np
import glob
import json
import os
from base64 import b64encode
import gzip

BASE = "assets/fighters/"


def cells(wild=False, bare=False):
    for f in sorted(
        glob.glob(BASE + "wild1/index.json")
        if wild
        else (
            glob.glob(BASE + "hands1/enhanced.json")
            + glob.glob(BASE + "*/grips1/*enhanced.json")
            if bare
            else glob.glob(BASE + "v1/ultra.json")
            + glob.glob(BASE + "*/cast1/*ultra.json")
        )
    ):
        a = json.load(open(f))
        last = {}
        d = os.path.dirname(f)
        for name, poses in a["cells"].items():
            for key, row in poses.items():
                for face, (i, x, y, w, h, ax, ay, u) in enumerate(row):
                    if bare and name not in ("cato", "thraex"):
                        continue
                    if i not in last:
                        last[i] = cv2.imread(os.path.join(d, a["pages"][i]["file"]), -1)
                    yield name, key, face, last[i][y : y + h, x : x + w], ax, ay, u


# Fallen NPCs cross the entire bronze lip. Align the eight old resting
# views around their shared foot anchor. The median isolates their rim.
@lru_cache(None)
def rim_reference(role):
    folder = Path(BASE) / "wild1"
    table = json.loads((folder / "index.json").read_text())
    rows = table["cells"][role]["idle0"]
    image = cv2.imread(str(folder / table["pages"][rows[0][0]]["file"]), -1)
    frames = []
    for _, left, top, w, h, ax, ay, _ in rows:
        x = int(left + ax)
        y = int(top + ay)
        frames.append(image[y - 48 : y + 34, x - 66 : x + 66])
    return np.median(frames, axis=0).astype("int16")


def fallen(im, x, y, name):
    h, w = im.shape[:2]
    dy, dx = np.ogrid[:h, :w]
    dy = dy + 0.5 - y
    dx = dx + 0.5 - x
    b, g, r, a = cv2.split(im.astype("int16"))
    # Predict which pixels include the rim of the base standing behind a fallen limb.
    ref = np.zeros_like(im, dtype="int16")
    x = int(x)
    y = int(y)
    y0 = min(y, 48)
    y1 = min(h - y, 34)
    ref[y - y0 : y + y1, x - 66 : x + 66] = rim_reference(name)[48 - y0 : 48 + y1]
    delta = np.abs(ref[:, :, :3] - im[:, :, :3]).sum(axis=2)
    z = (dx / 63.5) ** 2 + ((dy + 14.7) / 31.75) ** 2
    top = (r > 196) & (g > 126) & (b < 125) & (r - g > 48) & (g - b > 50)
    actor = (delta > 56) & ~top
    actor &= ~((r < 82) & (g < 40) & (b < 48) & (z > 0.94) & (dy > -14))
    cut = (ref[:, :, 3] > 0) & (z > 0.81) & ~actor
    cut |= (z <= 0.81) & top
    mask = (a > 100) & ~cut
    mask = cv2.morphologyEx(
        mask.astype("uint8"), cv2.MORPH_CLOSE, np.ones((5, 5), "uint8")
    )
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), "uint8"))
    # Fill small accidental pinholes in helmet highlights.
    n, l, m, _ = cv2.connectedComponentsWithStats(1 - mask)
    mask[(m[l, 4] < 128) & (l != 0)] = 1
    n, l, m, _ = cv2.connectedComponentsWithStats(mask)
    return ((m[l, 4] > 45) & (l != 0)).astype("uint8")


def isolate(role, key, f, im, x, y, u, wild):
    if wild and role in ("tholo", "commodus") and key.startswith("die"):
        return fallen(im, x, y, role)
    h, w = im.shape[:2]
    dy, dx = np.ogrid[:h, :w]
    dy = dy + 0.5 - y
    dx = dx + 0.5 - x
    b, g, r, a = cv2.split(im.astype("int16"))
    if wild:
        small = u == 5
        if small:
            rx = ry = 12.7 * u
        elif role in ("ursa", "brutum"):
            rx, ry = 23.5 * u, 37.5 * u
        else:
            rx, ry = 21 * u, 36 * u
        t = f * np.pi / 4
        U, V = (
            dx * np.cos(t) - (dy + u * 2.94) * 2 * np.sin(t),
            dx * np.sin(t) + (dy + u * 2.94) * 2 * np.cos(t),
        )
        z = (U / rx) ** 2 + (V / ry) ** 2
        actor = (r < 195) | (g < 125) | (b > 122) | ((r - g) < 48)
        cut = (z > 0.88) & (z < 1.22) & (dy > -u * 3.9)
        cut |= (z < 1.22) & (~actor)
        cut |= (
            (dy > -3 * u)
            & (z >= 1.22)
            & ((dx / max(rx, ry)) ** 2 + (dy * 2 / max(rx, ry)) ** 2 < 1.12)
        )
        if key.startswith("die"):
            # A fallen limb can hang outside the front lip. Preserve anything
            # beyond the true projected extent, even below the base centre.
            mask0 = (dx * np.cos(t) - dy * 2 * np.sin(t)) ** 2 / rx**2 + (
                dx * np.sin(t) + dy * 2 * np.cos(t)
            ) ** 2 / ry**2
            cut &= (z < 1.14) | (mask0 < 1.14)
        mask = (a > 100) & ~cut
    else:
        k = u / 187.96
        X = dx / k
        Y = dy / k
        z = (X / 75) ** 2 + ((Y + 16) / 37.5) ** 2
        actor = (
            (g < 57)
            | ((r - g) < 34)
            | (b * 1.8 > g + 8)
            | (b * 1.7 > g + 1) & (r < 158)
        )
        cut = (z > 0.89) & (z < 1.21) & (Y > -20)
        cut |= (z < 1.21) & (~actor)
        cut |= (Y > -16) & (z >= 1.21) & (np.abs(X) < 79)
        mask = (a > 100) & ~cut
    if wild and role in ("leaena", "leo", "glykon"):
        mask = cv2.morphologyEx(
            mask.astype("uint8"), cv2.MORPH_CLOSE, np.ones((5, 3), "uint8")
        )
    mask = cv2.morphologyEx(
        mask.astype("uint8"), cv2.MORPH_CLOSE, np.ones((3, 3), "uint8")
    )
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), "uint8"))
    if not wild:
        # Eliminate narrow fragments of mortar following the bottom of a boot.
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7 if k > 0.8 else 5, 5))
        smooth = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
        mask = np.where(Y > -32, smooth, mask)
    n, l, m, _ = cv2.connectedComponentsWithStats(mask)
    return ((m[l, 4] > 45) & (l != 0)).astype("uint8")


def clip(role, key, f, im, x, y, u, wild):
    mask = isolate(role, key, f, im, x, y, u, wild)
    # Draw original upper body above a conservative ankle band. Contours
    # only describe where to keep pixels in the old plinth's footprint.
    sc = 1 if wild else 187.96 / u
    top = int(max(0, y - (69 if wild else 62) / sc))
    mask[:top] = 0
    # The lowest points of the soles cast tight contact shadows. Use
    # distinct runs of columns so side-on feet give one shadow, not two.
    soles = []
    if not wild:
        y0 = int(y - 33 / sc)
        last = len(mask) - 1 - np.argmax(mask[::-1], axis=0)
        runs = np.flatnonzero((last > y0) & mask.any(axis=0))
        for cols in np.split(runs, np.flatnonzero(np.diff(runs) > 1) + 1):
            if len(cols) < 6:
                continue
            bottom = last[cols]
            near = cols[bottom >= bottom.max() - 4]
            xx = round((near.mean() + 0.5 - x) * sc)
            yy = round((last[near].mean() + 0.5 - y) * sc)
            if abs(xx) < 65 and -31 < yy < 14:
                soles.append((xx + 128, yy + 128))
    ring = [len(soles)]
    for pair in soles:
        ring.extend(pair)
    outlines, _ = cv2.findContours(mask, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    for c in outlines:
        if abs(cv2.contourArea(c)) < 10:
            continue
        p = cv2.approxPolyDP(c, 1.65 / sc, True)[:, 0].astype(float)
        if len(p) < 3:
            continue
        p[:, 0] = (p[:, 0] - x + 0.5) * sc
        p[:, 1] = (p[:, 1] - y + 0.5) * sc
        p = np.clip(np.rint(p), -127, 127).astype("int16")
        ring.extend([len(p), *(p + 128).flatten()])
    return b64encode(bytes([round((top - y + 0.5) * sc) + 128, *ring])).decode()


def write():
    idle = {}
    moving = {}
    for wild, bare in [(False, False), (True, False), (False, True)]:
        for name, key, f, im, x, y, u in cells(wild, bare):
            if bare and (
                name not in ["cato", "thraex"]
                or key not in ["49", "51", "52", "53", "54", "56", "59", "61", "63"]
                or f % 2
            ):
                continue
            who = ("-" if bare else "") + name
            dest = idle if key in ("idle0", "0") else moving
            dest.setdefault(who, {}).setdefault(key, [""] * 8)[f] = clip(
                who, key, f, im, x, y, u, wild
            )
    for n, cls in enumerate(
        [
            "aulus",
            "cassius",
            "soldier",
            "amazonia",
            "slave",
            "royalty",
            "hero",
            "veteranus",
            "venatore",
            "damnatio",
        ]
    ):
        im = cv2.imread(
            "assets/menu452_duel.webp"
            if n < 2
            else "assets/figure437_" + cls + ".webp",
            -1,
        )
        if n < 2:
            im = im[:, 152 * n : 152 * (n + 1)]
        idle[cls + "F"] = clip(cls, "front", 0, im, 76, 165, 140.97, False)
    for file, data in [("moving", moving), ("idle", idle)]:
        s = json.dumps(data, separators=(",", ":"))
        print(file, len(s), len(gzip.compress(s.encode())), flush=True)

        if file == "moving":
            Path("assets/foot437-01.json").write_text(s + "\n")
        else:
            p = Path("src/board/437-fitted.js")
            before, after = p.read_text().split("  const rest=", 1)
            p.write_text(before + "  const rest=" + s + ";\n" + after.split("\n", 1)[1])


if __name__ == "__main__":
    write()
