"""A37 · Rebuild Tholo, Commodus and Zora in a fresh pack.
From the repository root with g++, libwebp, Python 3, Pillow and Node:

  g++ -std=c++17 -O3 -fopenmp tools/art/arena/champions.cpp -l:libwebp.so.7 -o /tmp/champions
  OMP_NUM_THREADS=2 /tmp/champions /tmp/champion-strips
  python3 tools/art/arena/pack-champions.py /tmp/champion-strips
  node tools/fighter-packs.js --seal champions

Use a fresh strip directory. The current A36 pack must already be sealed.
Rebuild the page and run tchampions438 and tfauna438 after sealing.
"""
from pathlib import Path
import runpy
import subprocess
import sys

if __name__ == "__main__":
    baker = runpy.run_path(str(Path(__file__).with_name("pack-fauna.py")))
    previous = subprocess.check_output(
        ["node", "-p", "require('./src/board/436-fighterpages').fauna.pack"],
        cwd=baker["ROOT"], text=True).strip()
    baker["prepare"](Path(sys.argv[1]), ("tholo", "commodus", "zora"), "champions", previous)
