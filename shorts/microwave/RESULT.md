# microwave: A Pocketful of Radar (RESULT)

| Item | Value |
|---|---|
| Duration | 64.000 s audio, 1920 video frames at 30 fps (the concatenated video stream reports 64.17 s; QA decodes 1925 frames) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 102 MB |
| Words / speed | 254 words, 3.97 w/s (Kokoro am_michael, speed 1.36) |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 5 (0 %) |
| QA pops | 28 flagged, all planned: 506 / 1162 camera cuts, 585 / 743 / 835 / 1027 / 1073 hard shot changes, 130-134 / 705-709 / 1673-1679 cards popping in, 949-957 the patent sliding in and its seal, 1213-1274 the twist card's waves switching on and speeding up, 1483 the hands card |
| Verifier round 1 | colour 6, lighting 5, ink 7, textures 5, characters 7, depth 6, composition 4. Fixed: lab ceiling (box had no underside), wider hook with all five men and a taller oven with door, window, dials and rivets, side-on magnetron with a solid copper horn and deeper red magnet, hip pocket with a candy bar and a drip, popcorn at the tube with lumpy kernels, bills in his raised hand, a criss-cross candy tower, kitchen table slab removed and kitchen reframed, warmer brick, shot 11 restaged from a low side angle |
| Verifier round 2 | colour 6, lighting 5, ink 7, textures 5, characters 7, depth 6, composition 5. Fixed after: lab walls double-sided (no sky through the side), solid lamp shades, bigger waves, popcorn shot dollied in, dollars shot recentred |
| Final | `out/microwave/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/microwave/music.py`, `sfx.py`, `mix.py`). Voice-over-bed margins 8.3-12.7 LU in all 12 sections.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`.
- Not landed from round 2: lighting stays flat (no pendant light pools, window patches or vignette), no seesaw to show the oven's weight, the kitchen is still flat bands with a small microwave, the lab brick still reads purple-ish in close-ups, the study has no desk lamp.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/microwave/stem_*.wav` (mix by-products, left untracked).
