#!/usr/bin/env bash
# usage: bash scripts/stills2.sh <name> <outdir> <f1,f2,...> [dpr=0.5]   previews in two parallel halves + a review sheet per 5
set -e; cd "$(dirname "$0")/.."; . scripts/env.sh
N=$1 O=$2 D=${4:-0.5}; mkdir -p "$O"; IFS=, read -ra F <<< "$3"; h=$(( (${#F[@]}+1)/2 ))
export STILL_DPR=$D REMOTION_GL=angle COMP="$(tr '[:lower:]' '[:upper:]' <<< "${N:0:1}")${N:1}Short"
j(){ local IFS=,; echo "$*"; }
node scripts/bridge-stills.mjs "$O/x_" "$(j "${F[@]:0:h}")" 0.5 > "$O/a.log" 2>&1 & A=$!
[ ${#F[@]} -gt 1 ] && { node scripts/bridge-stills.mjs "$O/x_" "$(j "${F[@]:h}")" 0.5 > "$O/b.log" 2>&1 & B=$!; wait $B || tail -5 "$O/b.log"; }
wait $A || tail -5 "$O/a.log"
for ((i=0;i<${#F[@]};i+=5)); do python scripts/sbs_sheet.py "$O/s$((i/5+1)).jpg" --ours $(for f in "${F[@]:i:5}"; do echo "$O/x_$f.jpg"; done) --h 760 & done; wait
grep -h "error\|warning" "$O"/[ab].log | sort | uniq -c | head -5 || true
