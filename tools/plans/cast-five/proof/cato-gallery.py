"""Build a private Cato and Thraex gallery outside the game and repository."""
import argparse
import json
from pathlib import Path
import shutil

here = Path(__file__).resolve().parent
repo = here.parents[3]
proof = repo / 'docs/audits/astra/cato'
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('game', type=Path, help='Staged game with Cato and Thraex from preview.py')
cli.add_argument('out', type=Path, help='New directory for the standalone review')
args = cli.parse_args()
game, out = args.game.resolve(), args.out.resolve()
if any(p == out or p in out.parents for p in (game, repo)):
    cli.error('Choose a new directory outside the repository and game')

# Copy only the selected fighters and pages used by the pose viewer.
files = {'index.html': here / 'cato.html', 'gear.js': game / 'src/board/446-handgear.js'}
for name in ('facings.jpg', 'strike.jpg', 'block.jpg', 'poster.jpg', 'duel.mp4'):
    files[name] = proof / name
for name in ('marcellus-sc-latin-400-normal.woff2', 'alegreya-sans-latin-500-normal.woff2'):
    files[name] = game / 'assets' / name
for name in ('hero_figure.webp', 'veteranus_figure.webp'):
    files[name] = repo / 'tools/art/ptokens81' / name
for folder, quality in [('cast1', 'ultra'), ('grips1', 'enhanced')]:
    source = game / 'assets/fighters' / folder
    for role in ('cato', 'thraex'):
        index = source / f'{role}-{quality}.json'
        files[f'{folder}/{index.name}'] = index
        pages = json.loads(index.read_text())['pages']
        for page in pages.values():
            name = page['file']
            if Path(name).name != name or not name.startswith(f'{quality}-{role}-') or not name.endswith('.webp'):
                cli.error(f'Unexpected page {name} in {index}')
            files[f'{folder}/{name}'] = source / name
        if folder == 'grips1' and role == 'thraex':
            files['grips1/thraex-sockets.json'] = source / 'thraex-sockets.json'
for file in files.values():
    if not file.is_file():
        cli.error(f'Missing {file}')
out.mkdir(parents=True, exist_ok=False)
for name, file in files.items():
    target = out / name
    target.parent.mkdir(exist_ok=True)
    shutil.copyfile(file, target)
