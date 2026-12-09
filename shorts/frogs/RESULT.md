# frogs: The Frog That Wasn't Electric (RESULT)

| Item | Value |
|---|---|
| Duration | 68.167 s, 2045 frames at 30 fps |
| Size | 1080x1920 (QA probe), h264 + AAC 48 kHz stereo |
| Words / speed | 253 words in 66.43 s, 3.81 w/s (Kokoro am_michael at 1.36); 22 lines aligned, line 20 on the fallback |
| Loudness | -15.0 LUFS integrated, LRA 1.3 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 |
| QA pops | 9 flagged, all planned: 393, 878, 972/973/975, 1118, 1531, 1766 (explainer cards popping in), 1741 (Galvani's laugh on 'rival') |
| Verifier round 1 | overall 5.0 (mean of areas): day 5, golden 6, lighting 4, ink 6, textures 4, characters 6, depth 4, composition 5. The fresh verifier agent stopped on an API usage limit (5-hour limit), so both rounds were scored by the building session itself against the same reference sheets. Fixed: moodier 1790s rooms (deeper warm shade, a window pool on the floor and a lamp pool along the bench), darker cobbled streets under the terrace, more haze in the city wides |
| Verifier round 2 | overall 5.25 (self-scored): day 5, golden 6, lighting 5, ink 6, textures 4, characters 6, depth 5, composition 5 |
| Final | `out/frogs/final.mp4` |
| YouTube | https://youtube.com/shorts/lHGrMO3QIRU (private) |
| Thumbnail | thumbnail set in Studio: frame 1725 (Galvani's big shocked face as Volta names the new electricity after his rival), file `out/frogs/thumbnail.jpg`; Studio showed "Changes saved" with the new thumbnail in the slot |

## Notes
- All music and SFX are original and synthesized (`audio/frogs/music.py`, `sfx.py`, `mix.py`): our own bouncy F major tune at 116 bpm; lab, study, city, card and sunset beds; frog croaks, the leg's twitch, the brass hook on the iron, sparks, a disc clink for each of the 18 cells of the pile, the letter's flight. Voice-over-bed margins 9.8-11.9 LU in all sections.
- Not landed: the city ground between the house rows still reads as a flat plain under the railing; walls and floors are flat (textures 4); the study and the lab share one room plan.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/frogs/stem_*.wav`, `mix.wav` (ignored by git); `audio/pisa/`, `scripts/__pycache__/align_words.cpython-312.pyc` and `voice/` were untracked before and were left alone.
