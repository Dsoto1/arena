"""Build a standalone Damnatio and Trajan motion review from the staged fighters."""
import argparse
import json
from pathlib import Path
import shutil

here = Path(__file__).resolve().parent
repo = here.parents[3]
proof = repo / 'docs/audits/astra/damnatio'
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('game', type=Path, help='Staged Practice game with Damnatio and Trajan')
cli.add_argument('out', type=Path, help='New directory outside the game and checkout')
args = cli.parse_args()
game, out = args.game.resolve(), args.out.resolve()
if any(p == out or p in out.parents for p in (game, repo)):
    cli.error('Review destination must be outside the repository and game')

files = {}
for name in ('facings.jpg', 'release.jpg', 'impact.jpg', 'counter.jpg', 'poster.jpg', 'duel.mp4'):
    files[name] = proof / name
for name in ('marcellus-sc-latin-400-normal.woff2', 'alegreya-sans-latin-500-normal.woff2'):
    files[name] = game / 'assets' / name
for name in ('damnatio_figure.webp', 'venatore_figure.webp'):
    files[name] = repo / 'tools/art/ptokens81' / name
for role in ('damnatio', 'trajan'):
    source = game / 'assets/fighters'
    sockets = f'grips1/{role}-sockets.json'
    files[sockets] = source / sockets
    for folder, quality in [('cast1', 'ultra'), ('grips1', 'enhanced')]:
        index = source / folder / f'{role}-{quality}.json'
        files[f'{folder}/{index.name}'] = index
        data = json.loads(index.read_text())
        # Only the idle, stride and attack pages used by the pose controls.
        keys = ('0', 'w2') if folder == 'grips1' else (
            '0', 'w2', '42', '45', '47', '49', '51', '52', '53', '54', '56', '59', '61', '63', '66')
        pages = {cell[0] for key in keys for cell in data['cells'][role][key]}
        for page in sorted(pages):
            name = data['pages'][page]['file']
            if Path(name).name != name or not name.startswith(f'{quality}-{role}-') or not name.endswith('.webp'):
                cli.error(f'Unexpected page {name} in {index}')
            files[f'{folder}/{name}'] = source / folder / name
for file in files.values():
    if not file.is_file():
        cli.error(f'Missing {file}')

# Share both game painters with the inspector. No second set of weapon artwork.
template = (here / 'damnatio.html').read_text(encoding='utf-8')
for lib in ('hasta', 'sling'):
    renderer = (here.parent / f'{lib}.js').read_text(encoding='utf-8')
    marker = '/* ' + lib.upper() + '_SOURCE */'
    if template.count(marker) != 1 or '</script' in renderer.lower():
        cli.error(f'Cannot embed {lib}')
    template = template.replace(marker, renderer)

out.mkdir(parents=True, exist_ok=False)
for name, file in files.items():
    target = out / name
    target.parent.mkdir(exist_ok=True)
    shutil.copyfile(file, target)
(out / 'index.html').write_text(template, encoding='utf-8')
