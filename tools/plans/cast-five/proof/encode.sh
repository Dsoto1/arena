#!/usr/bin/env bash
# Usage: bash encode.sh /absolute/path/to/output 1 5
set -euo pipefail
cd "$1";shift
runs=()
for angle;do
  test -s "$angle/143.jpg"
  ffmpeg -nostdin -loglevel error -threads 2 -filter_threads 1 -y -framerate 24 -i "$angle/%03d.jpg" -vframes 144 -vf "scale=iw:ih:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 16 -preset medium -threads 2 -an -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$angle.mp4"
  runs+=("file '$angle.mp4'")
done
printf '%s\n' "${runs[@]}" > snippets.txt
ffmpeg -nostdin -loglevel error -y -f concat -i snippets.txt -c copy -movflags +faststart duel.mp4
ffprobe -loglevel error -select_streams v:0 -show_entries stream=duration,width,height,nb_frames duel.mp4
