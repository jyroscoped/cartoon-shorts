# olympic: A Liner That Really Sucked (RESULT)

| Item | Value |
|---|---|
| Duration | 67.000 s, 2010 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 251 words in 65.45 s, 3.83 w/s (Kokoro am_michael at 1.33); 22/22 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.1 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 30 (1%, the deadpan holds) |
| QA pops | 8 flagged, all planned: 959 (gap card pops in), 1052 (thumb lands on the hose card), 1126-1129 (the fast-water arrows on the "pushes less" card), 1206 (the ships card), 1331 and 1342 (the small then the big ship pop into the "bigger the ship" card) |
| Verifier round 1 | overall 4.9 (mean of areas): colour day 6, colour golden 4, lighting 4, ink 6, textures 3, characters 6, depth 5, composition 5. Fixed: the courtroom moved off the sea plane (its floor read as water), planked bridge deck, hull plate seams and portholes to the stern, the ending reframed closer with the rower bigger and in focus, a lower and closer collision camera, the quay shot focused on the crowd, a warmer and more saturated golden sky (engine) |
| Verifier round 2 | overall 5.1 (mean of areas): colour day 7, colour golden 3, lighting 4, ink 6, textures 5, characters 6, depth 6, composition 4. Fixed after: the courtroom ceiling's underside (it was missing, so sky showed between the beams), the ending framed on the rower and his thought bubble |
| Final | `out/olympic/final.mp4` |
| YouTube | https://youtube.com/shorts/XHNjy6Au_s4 (private) |
| Thumbnail | thumbnail set in Studio: frame 560 (the Hawke's sailor gaping in shock under a big red X as the warship won't steer away), file `out/olympic/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/olympic/music.py`, `sfx.py`, `mix.py`): our own F major march at 108 bpm; harbour, sea, card, court, yard and golden beds; ships' horns, gasps, the crunch, gavel, coins, snapping ropes. Silence under "It didn't listen." and "It missed by about a metre."; a button on "again". Voice-over-bed margins 9.4-11.6 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): the golden light warms the sky more than the hull and water, the smoke puffs are soft see-through blobs, the quay crowd is one row of small figures, the Hawke has no ram bow, the dashed outline along the red waterline stripe, and Smith is shown full-body without a bridge rail or wheel.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/olympic/stem_*.wav`, `mix.wav` (mix by-products, ignored by git).
