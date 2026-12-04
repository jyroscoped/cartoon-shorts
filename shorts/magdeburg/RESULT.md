# magdeburg: Beaten by Nothing (RESULT)

| Item | Value |
|---|---|
| Duration | 68.933 s, 2068 frames at 30 fps |
| Size | 1080x1920, h264 + AAC, 119 MB |
| Words / speed | 249 words, 3.68 w/s (Kokoro am_michael, speed 1.33, 67.6 s of voice); 18/18 lines aligned |
| Loudness | -15.0 LUFS integrated, LRA 1.4 LU |
| True peak | -1.4 dBFS (ffmpeg ebur128 on final.mp4; limiter ceiling -1.5 dBTP) |
| QA | silences 0, black 0, unplanned white 0, frozen spans 0, held frames 0 (0%) |
| QA pops | 6 flagged, all planned. 691: the drivers switch to shouting with whips up on "shout". 867: the lead horse turns puzzled with a "?" on "losing". 956: the mayor's walk ends and he stands at the tap. 1186: the ball card pops in. 1294: the air card's arrows start on "presses". 1436: the cup card pops in. One glitch, at 2045, was fixed and that chunk re-rendered: the girl vanished because the camera pushed inside the 2.2 m cull. |
| Verifier round 1 | colour day 7.5, colour golden 6, lighting 6, ink 7, textures 6.5, characters 7.5, depth 7, composition 6.5 (mean 6.75). Round 2 was not needed (mean >= 6, no area < 5). Fixed: warmer golden key and shade, a pull-back on the straining teams so the heads, chains and ball read, museum framing |
| Final | `out/magdeburg/final.mp4` |

## Notes
- All music and SFX are original and synthesized (`audio/magdeburg/music.py`, `sfx.py`, `mix.py`):
  - an F major march score at 112 bpm in 11 sections
  - 103 SFX cues: whinnies, snorts, hooves, whips, chains, pump strokes, the valve hiss, the copper clang, crowd gasps and laughs, card pops
  - The voice sits 9.4-11.8 LU over music+SFX in every section.
- Shared fixes:
  - `scripts/tts_kokoro.py` and `scripts/align_words.py` now handle "1654", "Guericke" and "Regensburg".
- Not landed from the verifier list:
  - Copper bowls have no metallic specular.
  - The environment ink is thinner than the character ink.
  - The wide square has no mid-ground hero group.
  - The museum still has bare walls and a sterile case.
  - The golden shots still lean mauve because the stand cloth is purple.
- Not deleted (outside `out/`, FULL AUTO rule): `audio/magdeburg/stem_*.wav` and `mix.wav`. These are mix by-products and are ignored by git.
