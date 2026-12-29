#!/bin/sh
# From the root of Arena after baking to $1. Four-pixel gutters prevent bleed on angled and scaled draws.
set -eu
convert -size 720x524 xc:none \
  "$1/column.png" -geometry +4+4 -composite \
  "$1/cup.png" -geometry +200+4 -composite \
  "$1/door.png" -geometry +460+4 -composite \
  "$1/open.png" -geometry +200+200 -composite \
  "$1/sealed.png" -geometry +460+200 -composite \
  "$1/iron.png" -geometry +200+364 -composite \
  "$1/bronze.png" -geometry +460+364 -composite \
  -define webp:method=6 -quality 92 assets/arena463-01.webp
