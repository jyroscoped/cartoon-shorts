# franklin: Can Oil Stop a Storm? (RESULT)

| Item | Value |
|---|---|
| Duration | 68.000 s, 2040 frames at 30 fps |
| Size | 1440x2560, h264 crf 16 + AAC 320k, 118 MB |
| Words / speed | 252 words, 3.77 w/s (Kokoro am_michael, speed 1.33) |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.3 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 10 flagged, all planned: 1218-1225 the walking-stick card popping in, 1325 the wind card, 1557 the tablecloth card, 1804 the one-molecule card |
| Verifier round 1 | overall 6.7 (mean of areas): colour day 8, colour golden 6, lighting 6, ink 7, textures 6, characters 7, depth 7.5, composition 6. Fixed: spoon pivots on the hand and is no longer clipped, calmer teal-violet evening water, trough film quieter and wavy, wood grain and lamp glow in the night room, church windows, door and clock, speckled bank with a wet edge, oil visibly blowing back, onlookers spread out, golden wide recomposed, crisp wind lines |
| Verifier round 2 | overall 7.8 (mean of areas): colour day 8, colour golden 8, lighting 7, ink 8, textures 7.5, characters 8.5, depth 8, composition 7.5. Fixed after: no oil patch before "flattened", soft pale water blobs removed, golden sun disc removed (glow kept), balance pans hung from strings, lamp glow moved off the window, glint on the magnifier |
| Final | `out/franklin/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/franklin/music.py`, `sfx.py`, `mix.py`). Voice-over-bed margins 8.0-13.0 LU in all 12 sections.
- Shared fixes: `scripts/align_words.py` (pronunciations for dishwater, Clapham, Rayleigh); `scripts/render_chunks.sh` now joins video-only chunk copies, because each chunk's silent audio track stretched the joined video (68.21 s for 68.00 s of audio) and drifted picture against sound.
- Not landed from round 2: the lower part of the day wides is still plain grass, the night room is still lit fairly flat (no real lamp light or vignette), the near path in the evening wide is flat orange.
- Hardware: during the render Windows reported a thermal zone at 101 C (unlabelled sensor; the chip's rated maximum is 105 C) and the render slowed in places. Worth checking cooling before the next batch.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/franklin/stem_*.wav` (mix by-products, ignored by git).
