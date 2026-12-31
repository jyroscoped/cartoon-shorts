#!/usr/bin/env bash
# Helper for AUTOMATE.md FULL AUTO mode (hands-free plan -> build -> private upload).
#   bash scripts/pipeline.sh preflight   checks the machine; exit 0 ok, 1 hard failure, 3 a safety stop is set
#   bash scripts/pipeline.sh lock        takes out/pipeline.lock; exit 4 if another run holds it (fresh heartbeat)
#   bash scripts/pipeline.sh beat [msg]  refreshes the lock heartbeat and appends msg to out/pipeline.log
#   bash scripts/pipeline.sh unlock      releases the lock
#   bash scripts/pipeline.sh status      prints the queue (BATCH.md rows) and uploads still missing
#   bash scripts/pipeline.sh stop "why"  writes STOPPED.md (safety stop): every later run exits until you delete it
# Nothing here deletes files outside out/.
cd "$(dirname "$0")/.." || exit 1
LOCK=out/pipeline.lock LOG=out/pipeline.log STALE_H=${PIPELINE_STALE_H:-4}
mkdir -p out
now() { date -u +%Y-%m-%dT%H:%M:%SZ; }
log() { echo "[$(now)] $*" | tee -a "$LOG"; }

case "$1" in
preflight)
  fail=0
  ok()  { echo "ok    $*"; }
  bad() { echo "FAIL  $*"; fail=1; }
  warn(){ echo "warn  $*"; }
  if [ -f STOPPED.md ]; then echo "STOPPED.md exists (safety stop):"; cat STOPPED.md; exit 3; fi
  for t in node npx python ffmpeg ffprobe git; do command -v $t >/dev/null && ok "$t" || bad "$t not on PATH"; done
  python -c "import onnxruntime, kokoro_onnx, soundfile, numpy, scipy, PIL" 2>/dev/null \
    && ok "python audio deps (onnxruntime $(python -c 'import onnxruntime;print(onnxruntime.__version__)'))" \
    || bad "python deps: pip install numpy scipy pillow kokoro-onnx soundfile pocketsphinx onnxruntime==1.20.1"
  python -c "import googleapiclient, google_auth_oauthlib" 2>/dev/null && ok "google api client" \
    || bad "pip install google-api-python-client google-auth-oauthlib google-auth-httplib2"
  K=${KOKORO_DIR:-$HOME/models/kokoro}
  [ -s "$K/kokoro-v1.0.onnx" ] && [ -s "$K/voices-v1.0.bin" ] && ok "kokoro model in $K" || bad "kokoro model missing in $K"
  kc=$(git -C "$HOME/kit" rev-parse HEAD 2>/dev/null)
  [ "$kc" = e3b817b6afc6cd413466d43f11ba31209e034bbf ] && ok "kit at e3b817b" || bad "~/kit missing or not at e3b817b ($kc)"
  [ -d node_modules ] && ok "node_modules" || bad "node_modules missing: npm install"
  free=$(df -Pk . | awk 'NR==2{print int($4/1048576)}')
  [ "${free:-0}" -ge 20 ] && ok "disk ${free} GB free" || bad "only ${free} GB free (need 20)"
  br=$(git rev-parse --abbrev-ref HEAD)
  [ "$br" = claude/cartoon-short ] || [[ "$br" == short/* ]] && ok "git branch $br" || warn "git branch is $br"
  git config user.email >/dev/null && ok "git identity" || warn "no git identity: commit with -c user.name=Claude -c user.email=noreply@anthropic.com"
  git -c push.negotiate=true push --dry-run origin HEAD >/dev/null 2>&1 && ok "git push access" || bad "git push access (credentials)"
  yt=$(python scripts/youtube_upload.py check 2>&1); rc=$?
  if [ $rc -eq 0 ]; then case "$yt" in *WARNING*) warn "youtube: $yt";; *) ok "youtube: $yt";; esac
  else warn "youtube not authorised: uploads will be skipped and caught up later ($yt)"; fi
  exit $fail ;;
lock)
  if [ -f "$LOCK" ]; then
    age=$(( $(date +%s) - $(stat -c %Y "$LOCK") ))
    if [ $age -lt $((STALE_H * 3600)) ]; then
      echo "locked by another run, heartbeat $((age / 60)) min ago: $(cat "$LOCK")"; exit 4
    fi
    log "stale lock ($((age / 3600)) h old) taken over: $(cat "$LOCK")"
  fi
  echo "run started $(now)" > "$LOCK"; log "lock taken" ;;
beat)
  shift; touch "$LOCK"; [ -n "$*" ] && log "$*" ;;
unlock)
  rm -f "$LOCK"; log "lock released" ;;
status)
  if [ -f BATCH.md ]; then grep -E '^\| [0-9]+ \|' BATCH.md | awk -F'|' 'NF>=8 {s=$(NF-1); gsub(/ /,"",$3); gsub(/^ +| +$/,"",s); print $3, s}'
  else echo "no BATCH.md (next run plans a new batch)"; fi
  python scripts/youtube_upload.py pending --dry-run 2>/dev/null | grep -E '^[a-z0-9_-]+: |nothing' ;;
stop)
  shift; { echo "# Safety stop $(now)"; echo; echo "$*"; echo; echo "Delete this file to let FULL AUTO runs continue."; } > STOPPED.md
  log "SAFETY STOP: $*" ;;
*) sed -n 2,9p "$0"; exit 1 ;;
esac
