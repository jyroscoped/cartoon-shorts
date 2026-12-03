#!/usr/bin/env bash
# usage: bash scripts/new_short.sh <name> [prev=franklin]
# Scaffolds a new short on branch short/<name> (created from the current HEAD, normally claude/cartoon-short):
#   src/videos/<name>/  story, world, sets, cast, fx (+ any hero file) copied from <prev>, and a fresh <Name>.tsx
#                       (makeShort from src/engine/Short.tsx: the renderer is shared, never copied)
#   audio/<name>/       music.py, sfx.py, mix.py from <prev>; timeline.py generated from story.ts (never hand-copied)
#   src/Root.tsx        <Name>Short registered (1080x1920, 30 fps)
#   SCRIPT.md           from shorts/<name>/SCRIPT.md when it exists
# <prev> is read from this checkout if src/videos/<prev> is here, else from branch short/<prev> (local or origin).
# A <prev> made before src/engine/ existed has its own copies of the engine files: they are dropped and its
# imports pointed at ../../engine/. Ends with npx tsc --noEmit. Deletes nothing outside the new folders.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=${1:?usage: new_short.sh <name> [prev]}; PREV=${2:-franklin}
[[ "$NAME" =~ ^[a-z][a-z0-9]*$ ]] || { echo "name must be one lowercase word"; exit 1; }
[ -e "src/videos/$NAME" ] && { echo "src/videos/$NAME already exists"; exit 1; }
CAP="$(tr '[:lower:]' '[:upper:]' <<< "${NAME:0:1}")${NAME:1}"; UP=$(tr '[:lower:]' '[:upper:]' <<< "$NAME")
ENGINE="shade cardshade lensblur ink grade paint lights build toon"

br=$(git rev-parse --abbrev-ref HEAD)
if [ "$br" != "short/$NAME" ]; then git checkout -b "short/$NAME"; fi

D=src/videos/$NAME A=audio/$NAME
mkdir -p "$D" "$A"
if [ -d "src/videos/$PREV" ]; then
  cp src/videos/"$PREV"/*.ts "$D"/
  for f in music sfx mix; do [ -f "audio/$PREV/$f.py" ] && cp "audio/$PREV/$f.py" "$A/"; done
else
  REF=short/$PREV; git rev-parse -q --verify "$REF" >/dev/null || REF=origin/short/$PREV
  for f in $(git ls-tree --name-only "$REF" "src/videos/$PREV/" | grep '\.ts$'); do git show "$REF:$f" > "$D/$(basename "$f")"; done
  for f in music sfx mix; do git show "$REF:audio/$PREV/$f.py" > "$A/$f.py" 2>/dev/null || rm -f "$A/$f.py"; done
fi
for e in $ENGINE; do rm -f "$D/$e.ts"; done
sed -i -E 's#from "\./(shade|cardshade|lensblur|ink|grade|paint|lights|build|toon)"#from "../../engine/\1"#' "$D"/*.ts
cat > "$D/$CAP.tsx" <<TSX
// $NAME: the renderer, post chain and look are the shared engine (src/engine/Short.tsx); this short is its story,
// world, sets, cast and fx.
import { makeShort } from "../../engine/Short";
import { World, loadKit } from "./world";
import * as story from "./story";

export const ${UP}_FRAMES = story.TOTAL;
export const ${CAP}Short = makeShort({ name: "$NAME", World, loadKit, story });
TSX
cp scripts/templates/timeline.py "$A/timeline.py"

# register the composition (top of the list)
grep -q "${CAP}Short" src/Root.tsx || {
  sed -i "/^import { Composition } from \"remotion\";/a import { ${CAP}Short, ${UP}_FRAMES } from \"./videos/$NAME/$CAP\";" src/Root.tsx
  sed -i "0,/      <Composition /s##      <Composition id=\"${CAP}Short\" component={${CAP}Short} durationInFrames={${UP}_FRAMES} fps={30} width={1080} height={1920} />\n      <Composition #" src/Root.tsx
}
[ -f "shorts/$NAME/SCRIPT.md" ] && cp "shorts/$NAME/SCRIPT.md" SCRIPT.md
echo "scaffolded $D ($(ls "$D" | wc -l) files, $(cat "$D"/* | wc -l) lines) and $A from $PREV; composition ${CAP}Short"
npx tsc --noEmit && echo "tsc ok"
