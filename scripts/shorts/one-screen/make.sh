#!/usr/bin/env bash
# One still notice-style screen + the Telugu voice -> out/aphc-one-screen-te.mp4 (+ -thumb.jpg, .txt).
set -euo pipefail
d=$(cd "$(dirname "$0")" && pwd); mkdir -p out
node "$d/still.cjs" out/screen.png
node "$d/record.mjs" voice
len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 voice/seg-0.wav)
total=$(python3 -c "print(round($len + 0.5, 2))")
ffmpeg -y -loglevel error -loop 1 -framerate 30 -i out/screen.png -i voice/seg-0.wav \
  -filter_complex "[1:a]adelay=150|150,apad,atrim=0:$total,loudnorm=I=-14:TP=-1.5[a]" -map 0:v -map "[a]" \
  -t "$total" -c:v libx264 -preset slow -tune stillimage -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -movflags +faststart out/aphc-one-screen-te.mp4
ffmpeg -y -loglevel error -i out/screen.png -q:v 2 out/aphc-one-screen-te-thumb.jpg
cp "$d/short.txt" out/aphc-one-screen-te.txt
echo "length ${total}s"
