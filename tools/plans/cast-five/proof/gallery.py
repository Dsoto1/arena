"""Assemble the private review in a new directory using staged assets only."""
from pathlib import Path
import argparse
import shutil

here = Path(__file__).resolve().parent
proof = here.parents[3] / 'docs/audits/astra/thraex'
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('game', type=Path, help='Local game created by preview.py')
cli.add_argument('out', type=Path, help='Unused directory outside the project')
args = cli.parse_args()
game, out = args.game.resolve(), args.out.resolve()
if any(p == out or p in out.parents for p in (game, here.parents[3])):
    cli.error('Choose a new directory outside the repository and game')
out.mkdir(parents=True, exist_ok=False)
for name in ('tip.jpg', 'effects.mp4', 'facings.jpg', 'rounds.jpg', 'round-blocks.jpg', 'diagonal.jpg', 'strike.jpg', 'block.jpg', 'poster.jpg', 'duel.mp4'):
    shutil.copyfile(proof / name, out / name)
for name in ('marcellus-sc-latin-400-normal', 'alegreya-sans-latin-500-normal'):
    shutil.copy(game / 'assets' / (name + '.woff2'), out)
for folder, quality in [('cast1', 'ultra'), ('grips1', 'enhanced')]:
    source = game / 'assets/fighters' / folder
    dest = out / folder
    dest.mkdir()
    for person in ('varinius', 'thraex'):
        for file in [source / f'{person}-{quality}.json', *source.glob(f'{quality}-{person}-*.webp')]:
            shutil.copy(file, dest)
        if folder == 'grips1':
            shutil.copy(source / f'{person}-sockets.json', dest)
shutil.copyfile(game / 'src/board/446-handgear.js', out / 'gear.js')
shutil.copy(here / 'index.html', out)
