# shadow: The Librarian Who Measured the World (RESULT)

| Item | Value |
|---|---|
| Duration | 64.833 s, 1945 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 253 words in 63.25 s, 4.00 w/s (Kokoro am_michael at 1.36); 21/22 lines aligned (line 19 on the even-spread fallback) |
| Loudness | -15.0 LUFS integrated, LRA 1.6 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 (0%) |
| QA pops | 12 flagged, all planned card moments: 796 (the flat ground bends on 'unless'), 837/838/840 (the rays card pops in), 936 (pencils card), 1024 (orange card), 1124 (angle card), 1177 (the angle card turns to the 1/50 circle on 'fiftieth'), 1221/1222/1224 (trip card), 1474 (the fifty slices start ticking round). Two earlier pops at 769 and 1150 were a real bug (a rounding step switched those two cards a second before their words); fixed and those chunks re-rendered |
| Verifier round 1 | overall 5.0 (mean of areas): day 5, golden 5, lighting 4, ink 6, textures 5, characters 6, depth 4, composition 5. Fixed: deeper cool day shade, the golden ending backlit by a low sun with the stick's long shadow running toward the lens, scroll shelves in the Library instead of bottles, a red sash on Eratosthenes, foreground jars in shots 7 and 10, the road seam's ink line across the sand removed, the scholars kept inside the frame |
| Verifier round 2 | overall 5.5 (mean of areas): day 6, golden 4, lighting 5, ink 7, textures 5, characters 7, depth 5, composition 5 |
| Final | `out/shadow/final.mp4` |
| YouTube | https://youtube.com/shorts/eAH1kmDJ_5k (private) |
| Thumbnail | thumbnail set in Studio: frame 1795 (Eratosthenes in shock under the blue Beta badge while a scholar grins behind him), file `out/shadow/thumbnail.jpg`; checked after a reload |

## Notes
- All music and SFX are original and synthesized (`audio/shadow/music.py`, `sfx.py`, `mix.py`): our own D major tune at 100 bpm that climbs like a rising sun; courtyard, Library, desert, well and card beds; the stick tapped and pushed into the ground, a drop echoing down the well, pencils, the orange, four surveyors stepping in unison, the scholars' laugh and the medal. Silence under "No shadow at all."; a button on the last "stick". Voice-over-bed margins 8.7-11.7 LU in all sections.
- Not landed from round 2 (AUTOMATE allows two rounds): the golden ending reads dusty pink rather than gold, the day light is still fairly flat with walls close behind subjects, textures are clean and tiled, no bloom or practical lamp light in the Library, the thought bubble in the golden shot is cropped at the frame edge.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/shadow/stem_*.wav`, `mix.wav` (mix by-products, ignored by git); `audio/pisa/` and `voice/gimli_tts.log` were untracked before this run and were left alone.
