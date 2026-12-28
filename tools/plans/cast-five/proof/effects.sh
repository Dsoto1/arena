#!/usr/bin/env bash
# Assemble the same diagonal exchange at 40% speed from the two raw
# Practice captures. Three and a half seconds per strike. No inserted frames.
set -euo pipefail
before=$1
after=$2
out=$3
font=$(cd "$(dirname "$0")/../../../.." && pwd)/assets/marcellus-sc-latin-400-normal.woff2
test -s "$before/2/113.jpg"
test -s "$after/2/113.jpg"
ffmpeg -nostdin -loglevel error -filter_complex_threads 1 -y \
  -framerate 12 -i "$before/2/%03d.jpg" -framerate 12 -i "$after/2/%03d.jpg" \
  -filter_complex "
    [0:v]crop=640:534:224:38[a];
    [1:v]crop=640:534:224:38[b];
    [a][b]hstack=inputs=2,select='lt(n,42)+between(n,72,113)',setpts=N,
    scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,
    pad=1280:600:0:66:color=0x111d1d,
    drawbox=x=0:y=64:w=1280:h=2:color=0x96764a:t=fill,
    drawbox=x=638:y=0:w=4:h=600:color=0x111d1d:t=fill,
    drawtext=fontfile='$font':text='Previous':fontsize=30:fontcolor=0xcabda9:x=320-text_w/2:y=32-text_h/2,
    drawtext=fontfile='$font':text='Revised':fontsize=30:fontcolor=0xffdda2:x=960-text_w/2:y=32-text_h/2" \
  -r 12 -an -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 15 -preset medium -threads 2 -movflags +faststart "$out"
ffprobe -loglevel error -select_streams v:0 -show_entries stream=duration,width,height,nb_frames "$out"
