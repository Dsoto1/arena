#!/bin/sh
# From the game checkout at 4cc1c43, use "sh /path/to/extract.sh assets /path/to/output".
# ImageMagick 6, WebP support. Native resolution throughout. All cells are zero-based.
set -eu
src=${1:-assets}
dest=${2:-$(dirname "$0")}
mkdir -p "$dest"
# armor2.webp is a 9 x 5 atlas of 330 px square cells.
# src/gear/90-armfit.js + src/gear/103-v74.js
armor(){
  convert "$src/armor2.webp" -crop "$2" +repage -define webp:lossless=true "$dest/$1.webp"
}
armor helmet 133x302+758+1004   # centurion, 29
armor lorica 198x294+2703+18    # scaled chest armor, 8
armor belt 216x150+387+1080     # balteus, 28
armor wraps 178x296+1393+348    # wraps, 13
armor tassets 123x300+434+675   # legwrapsU, 19
# Greaves use the higher resolution standalone asset from src/gear/123-v81art.js.
convert "$src/arm81_greaves.webp" -define webp:lossless=true "$dest/greaves.webp"
# weapons.jpg uses opaque 600 x 416 cards, nine columns by three rows.
# W.img IDs in src/core/02-data.js. Clip masks are in crop-local pixel coordinates.
# Only alpha changes inside each crop. The opaque card and its drop shadow are omitted.
weapon(){
  convert "$src/weapons.jpg" -crop "$2" +repage \
    \( +clone -fill black -colorize 100 -fill white -stroke none -draw "path '$3'" \) \
    -alpha off -compose CopyOpacity -composite -trim +repage -define webp:lossless=true "$dest/$1.webp"
}
# Cell 0, origin 0,0
weapon gladius 424x266+70+91 'M20,17 L79,33 Q84,34 92,39 L305,162.5 L312,160 L318,163 L318,166 Q330,167 329,185 L334,192 L339,192 L346,197 L354,200 L361,205 L368,209 L378,212 Q392,204 402,217 Q407,225 403,234 L408,237 L404,244 L398,242 Q387,252 374,244 Q366,239 368,227 L357,223 L344,216 L339,212 L331,209 L325,204 L317,201 Q306,208 296,203 L293,205 L286,201 L288,195 L70,65 Q67,64 63,60 Z'
# Cell 14, origin 3000,416
weapon pugio 240x228+3179+518 'M26,24 Q42,34 68,56.5 L138,118 Q142,116 144,120 L150,124 L153,130 L159,126 L156,122 Q165,115 173,121 L174,125 L177,128 L174,132 L164,136 L161,141 L163,146 L197,180 L201,179 L205,182 L208,179 Q215,187 210,192 L204,194 Q203,204 196,203 L193,202 L195,199 L189,198 L193,193 L191,187 L154,151 L149,152 L141,162 L143,166 L140,167 Q134,178 129,167 Q125,159 131,152 L134,157 L142,153 L145,148 L137,142 L133,135 L127,132 L59,62 Q38,41 26,24 Z'
# Cell 16, origin 4200,416
weapon shield 184x328+4406+477 'M28,45 C29,29 51,20 89,20 Q139,20 153,30 Q165,37 165,54 L163,106 L162,199 L162,254 L163,291 Q158,306 139,311 Q105,321 55,314 Q29,310 25,293 L26,176 Z'
