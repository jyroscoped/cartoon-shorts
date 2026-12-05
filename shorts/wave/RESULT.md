# wave: The Wave That Wouldn't Stop (RESULT)

| Item | Value |
|---|---|
| Duration | 66.667 s, 2000 frames at 30 fps |
| Size | 1080x1920, h264 + AAC, 84 MB |
| Words / speed | 244 words, 3.73 w/s (Kokoro am_michael, speed 1.33, 65.4 s of voice); 18/18 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 (0%) |
| QA pops | 7 flagged, all planned card animation: 1149 the speed card settles; 1262 the pancake card settles; 1315 and 1316 the pan pops in on "pancake"; 1348 the catching card settles; 1439 the balance card settles; 1627 the fibre card settles. One glitch, at 405 (a bright patch popped onto the water as the hump began to form), was fixed and chunk 400-799 re-rendered. |
| Verifier round 1 | colour day 7, colour golden 5, lighting 6, ink 7, textures 6, characters 6, depth 7, composition 6, overall 6.25 (mean of the eight areas). Round 2 was not needed (mean >= 6, no area < 5). Fixed afterwards (not re-scored): amber golden hour with gold water, warm crest and foot-foam on the hump, less blur and a tighter hook, jointed horse legs, passengers on the boat, olive patchy grass without inked tufts, cleaner smoke, taller room walls, lighter road |
| Final | `out/wave/final.mp4` |
| Video (private) | https://youtube.com/shorts/oKffddgf1ZQ |

## Notes
- All music and SFX are original and synthesized (`audio/wave/music.py`, `sfx.py`, `mix.py`):
  - a G major canal tune at 112 bpm in 10 sections
  - 119 SFX cues and beds: gallops, whinnies, splashes, the bow slap, the stone plop, computer beeps, the ribbon snip, cheers, passing cars
  - The voice sits 8.8-11.8 LU over music+SFX in every section.
- Shared fixes:
  - `scripts/tts_kokoro.py` and `scripts/align_words.py` now handle "1834" and "1995".
- Not landed from the verifier list:
  - The hump still reads more solid than watery; it has no sky reflection or translucency.
  - No cast shadows from fences and houses; room lamps throw little light.
  - Horses still have simple, stiff legs.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/wave/stem_*.wav` and `mix.wav`. These are mix by-products and are ignored by git.
