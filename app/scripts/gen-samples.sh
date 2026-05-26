#!/usr/bin/env bash
# Generate a small set of self-contained sample assets bundled with the
# app so users can test overlays / music mix / captions without having
# to find their own files. Outputs to app/public/samples/.
#
# Re-run with:   bash scripts/gen-samples.sh

set -euo pipefail
cd "$(dirname "$0")/.."

BROLL=public/samples/broll
MUSIC=public/samples/music
mkdir -p "$BROLL" "$MUSIC"

W=480
H=854
DUR=6
FPS=24

# Each b-roll is a synthetic visual source (built into ffmpeg) layered with
# a soft color tint via blend so it has a distinct feel. Tuned with CRF 32
# and a 600k cap so every clip stays well under 500KB.
# Args: name, source_filter, tint_color
make_broll () {
  local name=$1; local src=$2; local tint=$3
  ffmpeg -y -hide_banner -loglevel error \
    -f lavfi -i "${src}" \
    -f lavfi -i "color=c=${tint}:s=${W}x${H}:d=${DUR}:r=${FPS}" \
    -filter_complex "[0:v]scale=${W}:${H},format=yuv420p[v];[1:v]format=yuv420p[t];[v][t]blend=all_mode=multiply:all_opacity=0.55,format=yuv420p,gblur=sigma=1" \
    -t $DUR -an \
    -c:v libx264 -preset veryfast -pix_fmt yuv420p \
    -crf 32 -maxrate 600k -bufsize 1200k \
    -movflags +faststart \
    "${BROLL}/${name}.mp4"
}

# 6 b-roll clips, IDs match src/lib/seed.ts STOCK_BROLL.
make_broll "br1" "testsrc2=size=${W}x${H}:rate=${FPS}:duration=${DUR}" "#ffd6a3"  # kitchen warm
make_broll "br2" "cellauto=size=${W}x${H}:rate=${FPS}:rule=110"          "#fff2a8"  # morning sun
make_broll "br3" "life=size=${W}x${H}:rate=${FPS}:mold=10"               "#dfa07d"  # coffee pour
make_broll "br4" "smptebars=size=${W}x${H}:rate=${FPS}:duration=${DUR}"  "#5a5a5a"  # chopping board
make_broll "br5" "mandelbrot=size=${W}x${H}:rate=${FPS}"                 "#7eb2ff"  # city skyline
make_broll "br6" "rgbtestsrc=size=${W}x${H}:rate=${FPS}:duration=${DUR}" "#b48cff"  # abstract texture

# Music: ~24s loopable MP3s built from sine chords. ~50KB each.
make_music () {
  local name=$1; local freqs=$2; local trem=$3; local bpm=$4
  ffmpeg -y -hide_banner -loglevel error \
    -f lavfi -i "${freqs},tremolo=f=${trem}:d=0.5,aresample=44100,volume=0.18" \
    -t 24 -c:a libmp3lame -b:a 96k \
    -metadata title="${name}" -metadata artist="reel demo" -metadata BPM="${bpm}" \
    "${MUSIC}/${name}.mp3"
}

make_music "m1" \
  "sine=f=220[a];sine=f=330[b];sine=f=440[c];[a][b][c]amix=inputs=3:duration=longest" \
  "1.5" "88"
make_music "m2" \
  "sine=f=261[a];sine=f=329[b];sine=f=392[c];[a][b][c]amix=inputs=3:duration=longest" \
  "4" "124"
make_music "m3" \
  "sine=f=110[a];sine=f=164[b];sine=f=220[c];[a][b][c]amix=inputs=3:duration=longest" \
  "0.5" "72"
make_music "m4" \
  "sine=f=196[a];sine=f=247[b];sine=f=294[c];sine=f=392[d];[a][b][c][d]amix=inputs=4:duration=longest" \
  "6" "140"

echo "Generated:"
ls -lh "$BROLL"/*.mp4 "$MUSIC"/*.mp3 | awk '{print "  "$9"  ("$5")"}'
