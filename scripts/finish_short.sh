#!/usr/bin/env bash
# usage: bash scripts/finish_short.sh <name> [chunk=400]
# Phase 6 steps 1-4 in one resumable command (run it in the background; re-run after any failure, finished render
# chunks and the mix cache are kept):
#   1. chunked render -> out/<name>/video.mp4         (scripts/render_chunks.sh, <Name>Short, TOTAL from story.ts)
#   2. mux audio/<name>/mix.wav -> out/<name>/final.mp4 (no -shortest: it dropped the last 8-10 frames before)
#   3. frame count of final.mp4 must equal TOTAL
#   4. shots.json from story.ts + scripts/short_qa.py -> out/<name>/qa/report.md
# Exit 0 = all four done; the report still needs reading (POPS frames: planned or glitch?).
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=${1:?usage: finish_short.sh <name> [chunk]}; CH=${2:-400}
CAP="$(tr '[:lower:]' '[:upper:]' <<< "${NAME:0:1}")${NAME:1}"
STORY=src/videos/$NAME/story.ts MIX=audio/$NAME/mix.wav O=out/$NAME
[ -f "$STORY" ] || { echo "no $STORY"; exit 1; }
[ -f "$MIX" ] || { echo "no $MIX: run  cd audio/$NAME && python mix.py  first"; exit 1; }
PY=$(command -v python || command -v python3)
TOTAL=$($PY -c "import sys; sys.path.insert(0, 'scripts'); from storyparse import parse; print(parse('$STORY')['TOTAL'])")
echo "[$(date +%H:%M:%S)] $NAME: ${CAP}Short, $TOTAL frames"
bash scripts/render_chunks.sh "${CAP}Short" "$NAME" "$TOTAL" "$CH"
ffmpeg -y -loglevel error -i "$O/video.mp4" -i "$MIX" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k "$O/final.mp4"
N=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$O/final.mp4" | tr -dc 0-9)
[ "$N" = "$TOTAL" ] || { echo "FAILED final.mp4 has $N frames, story.ts TOTAL is $TOTAL"; exit 1; }
$PY scripts/bridge_shots.py "$STORY" "$O/shots.json"
mkdir -p "$O/qa"
$PY scripts/short_qa.py "$O/final.mp4" "$O/qa" "$O/shots.json" > "$O/qa/log.txt" 2>&1 || { echo "FAILED short_qa (see $O/qa/log.txt)"; exit 1; }
echo "[$(date +%H:%M:%S)] DONE $O/final.mp4 ($N frames); QA report: $O/qa/report.md"
