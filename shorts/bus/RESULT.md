# bus: Albert Didn't Brake (RESULT)

| Item | Value |
|---|---|
| Duration | 65.333 s, 1960 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC, 67 MB |
| Words / speed | about 238 words in 63.52 s, 3.75 w/s (Kokoro am_michael at 1.33); 21/21 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 64 (3%, the card holds and the speaker's pauses) |
| QA pops | 37 flagged, all planned: 460-462 the driver's blink, 704-730 and 950-1023 the bus rocking on the rising leaf and the moving water texture, 1128/1190/1269/1378 the cards popping in, 1582 the watching gent stepping into frame, 1761 and 1795-1796 the door edge wiping past in the office |
| Verifier round 1 | overall 5.0 (mean of areas): colour day 5, colour golden 4, lighting 4, ink 7, textures 5, characters 6, depth 4, composition 5. Fixed: depth of field on the speaker, warmer golden key, deeper day sky, the office ceiling facing down, chair fabric, several reframes (hut shots, crane, low jump angle) |
| Verifier round 2 | overall 5.7 (mean of areas): colour day 6, colour golden 4.5, lighting 5, ink 7, textures 5, characters 7, depth 5.5, composition 5.5. Fixed after: bus roof along the body (it lay across), the golden room keeps its golden light (the pool override skipped it), Albert seated in the chair at the end, a cream hut with green trim, the jump camera tracks the bus, a lower cab camera |
| Final | `out/bus/final.mp4` |
| YouTube | https://youtube.com/shorts/wyPs5Ev_PIg (private) |
| Thumbnail | thumbnail set in Studio: frame 1810 (Albert grinning with the medal), file `out/bus/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/bus/music.py`, `sfx.py`, `mix.py`): our own D major tune at 112 bpm. Voice-over-bed margins 9.1-11.9 LU in all sections.
- The final render's chunk 800-1199 timed out at frame 1115 three times under `render_chunks.sh` (--concurrency=50%, 120 s timeout), and the card shots in 1200-1959 timed out at the first frame. Those three chunks were rendered by hand from the same bundle with `--concurrency=2 --timeout=300000` into `out/bus/parts/`, and `finish_short.sh` then muxed and checked them (1960 frames).
- Not landed from round 2 (AUTOMATE allows two rounds): red still shades toward magenta in the shadows, the water reads as flat boxes, plain clouds, slight parquet jitter in the office, the office lamp is not lit, and the crowd shot doubles the sight line.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/bus/stem_*.wav` and `mix.wav` (mix by-products, ignored by git).
