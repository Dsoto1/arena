"""Optional codec test on raw art. Keep output in the bake scratch folder."""
import json
from io import BytesIO
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageStat
from pack import order

scratch = Path(sys.argv[1])
raw = scratch / "render"
layers = json.loads((scratch / "inspect/index.json").read_text())["layers"]
profiles = [("webp92", dict(format="WEBP", quality=92, method=4)),
            ("avif75", dict(format="AVIF", quality=75, speed=6, subsampling="4:4:4", max_threads=1)),
            ("avif80", dict(format="AVIF", quality=80, speed=6, subsampling="4:4:4", max_threads=1))]
# Atlas the same fully composed native-resolution cells. This measures
# visible loss at a constant crop, not the download size of a cast.
plate = Image.new("RGBA", (230*4, 276*3))
for row, key in enumerate(["0", "52", "20"]):
    votes = (raw / (key + "-depth.txt")).read_text().splitlines()
    for col, face in enumerate([0, 1, 2, 7]):
        names = order(layers, list(map(int, votes[face].split())))
        piece = Image.new("RGBA", (384, 384))
        skip = {"pugio", "straps"}
        skip.update({"face0", "helmet"} if col==3 else {"head","hair","longhair","beard","scar","paint"})
        for name in names:
            if name in skip:
                continue
            with Image.open(raw / (key + "-" + name + ".png")) as strip:
                piece.alpha_composite(strip.crop((face*384, 0, (face+1)*384, 384)))
        sprite = piece.crop(piece.getbbox())
        assert sprite.width <= 230 and sprite.height <= 276
        plate.paste(sprite, (230*col+(230-sprite.width)//2, 276*row+276-sprite.height))
background = Image.new("RGBA", plate.size, "#be9a73")
flatten = lambda p: Image.alpha_composite(background, p).convert("RGB")
truth = flatten(plate)
mask = plate.getchannel("A").point([0]+[255]*255)
proof = Image.new("RGB", (230*3, 276*4))
for i, (name, options) in enumerate([("raw",None)]+profiles):
    decoded = plate
    if options:
        buf = BytesIO()
        plate.save(buf, **options)
        decoded = Image.open(BytesIO(buf.getvalue())).convert("RGBA")
        diff = ImageChops.difference(truth, flatten(decoded))
        hi = ImageChops.lighter
        worst = hi(hi(diff.getchannel(0), diff.getchannel(1)), diff.getchannel(2))
        hist = worst.histogram(mask)
        print(name, len(buf.getvalue()), 'bytes, RGB MAE',
              round(sum(ImageStat.Stat(diff, mask).mean)/3,3),
              'max channel >32, %',round(sum(hist[33:])*100/sum(hist),3),
              'peak alpha error',ImageChops.difference(plate.getchannel("A"),decoded.getchannel("A")).getextrema()[1])
    for j, col in enumerate([3,2,1]):
        proof.paste(flatten(decoded).crop((col*230,j*276,(col+1)*230,(j+1)*276)),(j*230,i*276))
proof.save(scratch / "codec.png")
