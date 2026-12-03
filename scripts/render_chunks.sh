#!/bin/bash
# usage: bash scripts/render_chunks.sh <Comp> <name> <frames> [chunk=400]
# Renders out/<name>/video.mp4 (1080x1920, h264 crf 16) in chunks of <chunk> frames, one Remotion process per chunk
# with a 120 s frame timeout, so one slow frame never kills a whole 2,000-frame render (seen on bigben: "Timeout
# (30000ms) exceeded" at frame 805). Finished chunks (out/<name>/parts/p_XXXXX.mp4) are skipped on a re-run; a failed
# chunk is retried twice. The concat list is rebuilt from the finished parts at the end, so a stopped and restarted
# run can never list a part twice.
# The webpack bundle is built once per run into out/<name>/bundle and every chunk renders from it (it used to be
# rebuilt for every chunk). It is rebuilt at the start of each run that still has chunks to render, so code changes
# made since the last run are picked up.
COMP=$1; NAME=$2; TOTAL=$3; CH=${4:-400}
cd "$(dirname "$0")/.."
export REMOTION_TMP=${REMOTION_TMP:-C:/Users/$USERNAME/remotion-tmp} REMOTION_GL=${REMOTION_GL:-angle}
export TEMP=$REMOTION_TMP TMP=$REMOTION_TMP
D=out/$NAME/parts; B=out/$NAME/bundle; mkdir -p "$D"
BUILT=
for ((a=0; a<TOTAL; a+=CH)); do
  b=$((a+CH-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  P=$D/p_$(printf %05d $a).mp4
  [ -s "$P" ] && continue
  if [ -z "$BUILT" ]; then
    echo "[$(date +%H:%M:%S)] bundling once into $B"
    rm -rf "$B"
    npx remotion bundle src/index.ts --out-dir "$B" > "$D/log_bundle.txt" 2>&1 || { echo "FAILED bundle (see $D/log_bundle.txt)"; exit 1; }
    BUILT=1
  fi
  for try in 1 2 3; do
    [ -s "$P" ] && break
    [ -f out/pipeline.lock ] && touch out/pipeline.lock  # FULL AUTO heartbeat: a long render is not a dead run
    echo "[$(date +%H:%M:%S)] chunk $a-$b try $try"
    npx remotion render "$B" "$COMP" "$P.tmp.mp4" --codec h264 --crf 16 --scale 1 --gl=angle --concurrency=50% \
      --timeout=120000 --frames=$a-$b > "$D/log_$a.txt" 2>&1 && mv "$P.tmp.mp4" "$P"
  done
  [ -s "$P" ] || { echo "FAILED chunk $a-$b"; exit 1; }
done
# Every part must be the same size (a resumed run must not mix old 1440x2560 parts with new 1080x1920 ones).
SIZES=$(for f in "$D"/p_*.mp4; do ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f"; done | sort -u)
[ "$(echo "$SIZES" | wc -l)" -eq 1 ] || { echo "FAILED parts have mixed sizes: $SIZES (delete $D/p_*.mp4 and re-run)"; exit 1; }
: > "$D/list.txt"
# video only: each part carries a silent AAC track a few ms longer than its video, which shifted every later chunk
for ((a=0; a<TOTAL; a+=CH)); do
  n=$(printf %05d $a); ffmpeg -y -loglevel error -i "$D/p_$n.mp4" -map 0:v:0 -c copy "$D/v_$n.mp4" || exit 1
  echo "file 'v_$n.mp4'" >> "$D/list.txt"
done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$D/list.txt" -c copy "out/$NAME/video.mp4" &&
  echo "DONE $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "out/$NAME/video.mp4") frames"
