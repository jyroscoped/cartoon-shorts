# aurora: Powered by the Sky (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s (2040 frames at 30 fps) |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 85 MB |
| Words / speed | 253 words, 3.74 w/s (Kokoro am_michael, speed 1.36) |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 6 (0 %) |
| QA pops | 27 flagged, all planned: 353 / 385 / 520 / 915 / 984 / 1019 / 1171 / 1780 / 1888 / 1905 camera cuts (+1 to +5 f), 774 / 837 / 956 / 1054 / 1109 hard shot changes, 520-529 / 1218-1230 / 1355-1367 / 1461-1473 / 1583-1595 / 1958-1971 explainer cards popping in, 604 the miners waking up |
| Verifier round 1 | colour day 6, colour night 5, lighting 3, ink 6, textures 5, characters 6, depth 5, composition 5. Fixed: sparks visible and bigger, stray lead-in wire removed, oil-lamp and campfire point lights, darker register, townsfolk re-staged along the view looking up, miners clear of the fire, hotter Sun on the board, shorter brass telescope, operator in a cream shirt, "!" bubble near his head, finer stars |
| Verifier round 2 | colour day 7, colour night 6, lighting 5, ink 6, textures 6, characters 6, depth 7, composition 6. Fixed after: warm ground glow round the campfire, the edge-cut townsfolk removed, the centre miner moved off the flame, a yellower flare and Sun centre |
| Final | `out/aurora/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/aurora/music.py`, `sfx.py`, `mix.py`). Voice-over-bed margins 7.0-12.2 LU in all 12 sections.
- Rendered in 400-frame chunks with `scripts/render_chunks.sh`.
- Not landed from round 2: the office still reads cool lilac (the point lights barely show through the two-tone world shader), the operators' arms are pale and lightly inked, the townsfolk's eyes look ahead rather than up, the outside shot's sky leans magenta, and dashed ink on the garden coping and window sills.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/aurora/stem_*.wav` (mix by-products, left untracked).
