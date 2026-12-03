# balloon: The Sheep Who Flew First (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s (2040 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 131 MB |
| Words / speed | 251 words, 3.72 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.8 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 1: frame 1326, planned (diagram card switches from "smoke / flame" to "hot air" on the word "hot") |
| Verifier round 1 | story 6, framing 5, characters 7, world 6, overall 6. Fixed: kick framing (1206), sheep / rooster framing, palace wings, diagram spread, fuel throws, twist callback |
| Verifier round 2 | overall 7.5, no must-fixes; shipped |
| Final | `out/balloon/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/balloon/music.py`, `sfx.py`, `mix.py`); cue list in `audio/balloon/cues.md`.
- Push needs GitHub credentials on this machine (not entered).
