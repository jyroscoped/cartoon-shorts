# cartoon-shorts

Original 55-70 s vertical cartoon shorts (true science stories): flat bean-head characters in a toon-lit three.js
world, rendered with Remotion, with Kokoro narration and a synthesized score and SFX. Uploads are private-only.

**How to run it:** `AUTOMATE.md` (start lines per mode in its first table).

| Path | What |
|---|---|
| `src/engine/` | the shared look and renderer: `Short.tsx` (post chain), lighting (`lights`, `shade`, `grade`), `ink`, `lensblur`, `paint`, `build`, `toon` (character library) |
| `src/videos/<name>/` | one short: `story.ts` (timeline, shots, cameras), `world.ts`, `sets.ts`, `cast.ts`, `fx.ts`, `<Name>.tsx` (7 lines) |
| `audio/` | shared sound modules (`dsp`, `instruments`, `sfx_gen`, base `music`/`sfx`); `audio/<name>/` per short |
| `scripts/` | `new_short.sh` (scaffold), `finish_short.sh` (render + mux + QA), `storyparse.py`, TTS/alignment, QA, upload, `pipeline.sh` |
| `shorts/<name>/` | script with sources, result, YouTube metadata and upload record, features |
| `BATCH.md`, `batches/` | the current queue and finished batches |
| `analytics/` | performance reviews and the pattern ladder (`PATTERNS.md`) |
| `docs/` | the planning, review and FULL AUTO parts of `AUTOMATE.md` |

Each short's code lives on its branch `short/<name>`; `src/videos/franklin/` is kept here as the reference short.
`src/videos/vasa/` and `src/videos/bridge/` are the first two shorts, frozen with their own copies of the engine.

```bash
npm install
npx tsc --noEmit
STILL_DPR=0.5 COMP=FranklinShort node scripts/bridge-stills.mjs out/test/x_ 100,1750 0.5
```
