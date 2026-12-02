# bigben: The Bong Is Broken (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s (2040 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 124 MB |
| Words / speed | 246 words, 3.62 w/s |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 6 (0 %) |
| QA pops | 25 flagged, all planned: 243-245 the 30-frame tilt up to the tower (S2c), 452 / 573 / 673 / 753 cuts and shot changes, 879 / 1708 / 1983 the crack appearing on "broken" / "crack", 1139-1141 / 1189-1190 / 1208-1209 spoon taps on the glass, 1274-1278 the card swapping to the heavier hammer, 1520 "someone" appears, 1597 hammer strike, 1829 music notes change on "slightly" |
| Verifier round 1 | colour day 6.5, colour golden 6.5, lighting 6, ink 6, textures 6.5, characters 7.5, depth 6, composition 5.5, story 6, overall 6. Fixed: bell not cracked before the test, crack visible (turned to camera), tower lit at golden hour, city behind the tower instead of a plain, framing, DOF keys |
| Verifier round 2 | colour day 8, colour golden 8.5, lighting 7.5, ink 8.5, textures 7.5, characters 8, depth 8, composition 7, story 8, overall 8. Fixed: shot 11 crack + plaster turned to camera, worker back in frame, crack close-up faces in frame |
| Final | `out/bigben/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/bigben/music.py`, `sfx.py`, `mix.py`); cue list in `audio/bigben/cues.md`.
- The final render ran in 400-frame chunks (one Remotion process per chunk, 120 s frame timeout, retries) because a single 2040-frame render timed out at frame 805 on this machine.
- Push needs GitHub credentials on this machine (not entered).
