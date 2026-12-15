#!/bin/sh
# Phone film: the upright slice (x 45%..88%) of the 2560x1440 master, at full resolution (1104x1440), as an
# H.264 video phones decode in hardware. src/lib/videoPlayer.js (PHONE_SLICE) must match the crop.
# Re-run whenever film/preview_flight.mp4 changes:  npm run film:phone
set -e
mkdir -p public/film/phone
ffmpeg -v error -y -i film/preview_flight.mp4 -vf "crop=1104:1440:1152:0" -an \
  -c:v libx264 -profile:v high -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart \
  public/film/phone/flight.mp4
ls -la public/film/phone/flight.mp4
