# weigh: How Heavy Is the Earth? (RESULT)

| Item | Value |
|---|---|
| Duration | 70.000 s, 2100 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 255 words in 68.48 s, 3.72 w/s (Kokoro am_michael at 1.32); 22 lines aligned, 0 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 1 (2079-2094: the crane-out ending resting on its last view, planned), held frames 27 (1%) |
| QA pops | 9 flagged, all planned: 483/485/487 (Michell's blueprint flipping onto the card), 771, 972, 1033, 1352, 1425, 1787 (explainer card panels changing) |
| Verifier round 1 | overall 5.4 (mean of areas): day 7, golden 4, lighting 4, ink 7, textures 5, characters 7, depth 4, composition 5. Fixed: a warmer amber golden hour lit from over the camera's shoulder (the shed front had been in plum shade), the twist close-up reframed from above, a crane-out ending instead of a second close-up, a stray foreground pot moved out of the golden wide |
| Verifier round 2 | overall 6.0 (fresh Opus verifier): day 7, golden 7, lighting 5, ink 6, textures 6, characters 7, depth 5, composition 5. Then: twist close-up pulled back, crane-out raised higher |
| Final | `out/weigh/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/weigh/music.py`, `sfx.py`, `mix.py`): our own tiptoeing G major tune at 104 bpm; street, house, garden, sealed-room, card and dusk beds; the knock at the door, coins, the paper notes, the housekeeper's steps and the scurry up the back stairs, the lead balls swinging in, the wire, the draught, the iron bar, the telescope. Voice-over-bed margins 9.6-12.0 LU in all sections.
- Not landed (verifier round 2): motivated light pools (lamp halos, window shafts), more foreground depth, lawn texture, heavier ink on the scenery (an engine-wide change).
- Not deleted (outside `out/`, FULL AUTO rule): `audio/weigh/stem_*.wav`, `mix.wav` (ignored by git); `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked before and were left alone.
