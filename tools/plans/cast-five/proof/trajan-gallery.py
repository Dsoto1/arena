"""Build a private Trajan and Cato gallery outside the game and repository."""
import argparse
import json
from pathlib import Path
import shutil

here = Path(__file__).resolve().parent
repo = here.parents[3]
proof = repo / 'docs/audits/astra/trajan'
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('game', type=Path, help='Staged game with Trajan and Cato from preview.py')
cli.add_argument('out', type=Path, help='New directory for the standalone review')
args = cli.parse_args()
game, out = args.game.resolve(), args.out.resolve()
if any(p == out or p in out.parents for p in (game, repo)):
    cli.error('Choose a new directory outside the repository and game')

# Copy only the selected fighters and pages used by the pose viewer.
files = {
    'grips1/trajan-sockets.json': game / 'assets/fighters/grips1/trajan-sockets.json',
}
for name in ('facings.jpg', 'strike.jpg', 'short.jpg', 'counter.jpg', 'poster.jpg', 'duel.mp4'):
    files[name] = proof / name
for name in ('marcellus-sc-latin-400-normal.woff2', 'alegreya-sans-latin-500-normal.woff2'):
    files[name] = game / 'assets' / name
for name in ('venatore_figure.webp', 'veteranus_figure.webp'):
    files[name] = repo / 'tools/art/ptokens81' / name
for folder, quality in [('cast1', 'ultra'), ('grips1', 'enhanced')]:
    source = game / 'assets/fighters' / folder
    for role in ('trajan', 'cato'):
        index = source / f'{role}-{quality}.json'
        files[f'{folder}/{index.name}'] = index
        pages = json.loads(index.read_text())['pages']
        for page in pages.values():
            name = page['file']
            if Path(name).name != name or not name.startswith(f'{quality}-{role}-') or not name.endswith('.webp'):
                cli.error(f'Unexpected page {name} in {index}')
            files[f'{folder}/{name}'] = source / name
for file in files.values():
    if not file.is_file():
        cli.error(f'Missing {file}')
# Use exactly the spear renderer that went into the staged game.
template = (here / 'trajan.html').read_text(encoding='utf-8')
renderer = (here.parent / 'hasta.js').read_text(encoding='utf-8')
if template.count('/* HASTA_SOURCE */') != 1 or '</script' in renderer.lower():
    cli.error('Cannot embed the spear renderer')
out.mkdir(parents=True, exist_ok=False)
(out / 'index.html').write_text(template.replace('/* HASTA_SOURCE */', renderer), encoding='utf-8')
for name, file in files.items():
    target = out / name
    target.parent.mkdir(exist_ok=True)
    shutil.copyfile(file, target)
