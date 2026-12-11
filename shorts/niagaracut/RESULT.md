# niagaracut: the 39 s cut of "The Day the Army Switched Off Niagara Falls" (RESULT)

| Item | Value |
|---|---|
| Duration | 38.933 s, 1168 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 135 words in 37.49 s, 3.60 w/s (Kokoro 1.33, hook line at HOOK_SPEED 1.45); hook sentence 2.10 s (8 words); 10/10 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS (limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 20 (2%), pops 5, all planned: the half card popping in (288), the hard cut to the truck close-up (540), the report card (862-863), the books card (990) |
| Verifier round 1 | overall 4.9: day 5, golden 5, lighting 4, ink 5, textures 5, characters 6, depth 5, composition 4; frame 0 PASS. Fixed: a close golden ending on the engineer (was a copy of the golden wide), the rope shot reframed with the ropes and workers closer together |
| Verifier round 2 | overall 5.0 (fresh Opus verifier): day 5, golden 6, lighting 4, ink 6, textures 4, characters 6, depth 5, composition 4; frame 0 PASS (no round 3 in the process) |
| Payoff | the falls slow to a trickle at 23.9 s (61 %) |
| Final | `out/niagaracut/final.mp4` |

## How it is built
- The cut reuses niagara's world, cast, cameras and props unchanged (`pstory.ts` is the parent's timeline). `story.ts` is the cut's own timeline: 17 shots, each playing one parent shot from a chosen parent frame, through a new optional engine hook `mapAt(id, f)` in `src/engine/Short.tsx` (other shorts are unaffected).
- Music and SFX are niagara's original synthesized score and effects, re-timed to the cut's words.

## Notes
- Not landed (verifier round 2): a textured dry cliff with rappelling poses in the rope shot, depth-writing falls behind the back boulders, head-and-shoulders close-ups, a stronger day grade, ink on the aerial city, one rubble embankment for the dam, a tighter camp crop.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/niagaracut/stem_*.wav`, `mix.wav` (ignored by git); untracked `audio/libertycut/`, `audio/pisa/`, `scripts/__pycache__/*.pyc`, `voice/` left alone.

## Upload
- NOT uploaded: the YouTube token has expired (uploader exit 2). Run `python scripts/youtube_upload.py auth --no-browser`, open the printed link in Chrome, then `python scripts/youtube_upload.py pending` uploads it (private).
- thumbnail NOT set: frame 10, file `out/niagaracut/thumbnail.jpg`, set it in Studio: Content > Shorts > the short > Thumbnail > Upload file (after the upload).
- PUBLISH_AT: 2026-12-17 10:00 PT (planned; the cut goes first this pair, its parent niagara 24 h later)
