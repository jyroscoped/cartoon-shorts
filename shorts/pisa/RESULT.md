# pisa: Saved by a War (RESULT)

| Item | Value |
|---|---|
| Duration | 69.000 s (2070 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 95 MB |
| Words / speed | 252 words, 3.65 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 42 (2 %) |
| QA pops | 5 flagged, all planned: 186 the next storey snapping on during the build ("and the city"), 794 the plumb line appearing on "To fix", 832 the new floors popping on "build", 1111 the dashed 1990 lean outline appearing on "1990", 1641 the drill and spoil pile appearing on "high side" |
| Verifier round 1 | colour day 6, colour golden 5, lighting 5, ink 6, textures 5, characters 5, depth 6, composition 5, story 5, overall 5. Fixed: card label overlaps (soil, loop, "2001 = 1800s"), plumb line, CLOSED tape readable, snail shot pulled back, warmer golden tower, auger drill with spoil pile, 1990 ghost outline |
| Verifier round 2 | colour day 7, colour golden 6, lighting 6, ink 7, textures 6, characters 6, depth 7, composition 5, story 6, overall 6. Fixed after: tall stroked banana, swords with halo, onlookers in 1990, mattress kid, low hook/finale cameras held above ground, 3/4 front sun on the tower shots, DOF focus on the subjects |
| Final | `out/pisa/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/pisa/music.py`, `sfx.py`, `mix.py`); cue list in `audio/pisa/cues.md`.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`.
- Not landed from round 2: the mattress kid's leg lift (the march pose barely reads).
