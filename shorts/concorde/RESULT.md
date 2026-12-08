# concorde: Concorde Ate Their Hats (RESULT)

| Item | Value |
|---|---|
| Duration | 65.667 s, 1970 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC |
| Words / speed | 239 words in 64.81 s, 3.69 w/s (Kokoro am_michael at 1.29); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.5 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 62 (3%, the card holds) |
| QA pops | 20 flagged, all planned: 639-642 the boiling card popping in, 1042 the bar card, 1088-1091 the jar shaking, 1191 the lid card popping in, 1278-1299 the lid twisting off in steps, 1320 the ruler card, 1537 the "shrank" arrow popping |
| Verifier round 1 | overall 4.3 (mean of areas): colour day 5, colour golden 4, lighting 4, ink 5, textures 2.5, characters 5.5, depth 4.5, composition 4. Fixed: the wing and fin were see-through (three r175 ExtrudeGeometry has no caps without a bevel), the cockpit late shots lit by day light with warm window glows instead of a mauve golden wash, the cap ending as its own shot from 3/4 front, cabin focus on the stewardess, closer airport camera, sunset plane framed whole, heated plane from below |
| Verifier round 2 | overall 4.6 (mean of areas): colour day 5, colour golden 6, lighting 4, ink 5, textures 2, characters 6, depth 5, composition 4. Fixed after: the whole cap framed in the gap, a stronger orange nose heat glow, grey-green gauge panels, a smaller champagne sparkle (it covered a face) |
| Final | `out/concorde/final.mp4` |
| YouTube | https://youtube.com/shorts/XqC4CUvX1hY (private) |
| Thumbnail | thumbnail set in Studio: frame 1765 (the flight engineer laughing after tucking his cap into the gap), file `out/concorde/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/concorde/music.py`, `sfx.py`, `mix.py`): our own F major tune at 120 bpm; jet, cabin, flight deck and apron beds, a sonic boom, hull groans, paint rollers, champagne and the clunk of the closing gap. Voice-over-bed margins 9.1-11.9 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): textures stay sparse (no livery or panel lines on the plane, plain cabin seats and carpet, few apron markings), lighting is flat with no rim lights, the cockpit panel still reads blue-navy behind the navy uniform, the engineer's cap brim doubles in the close-up, and the airport crowd is three small figures.
- Shared code changed on this branch: `scripts/align_words.py` (EXTRA words) and `scripts/tts_kokoro.py` (SAY words for the next short).
- Not deleted (outside `out/`, FULL AUTO rule): `audio/concorde/stem_*.wav` and `mix.wav` (mix by-products, ignored by git).
